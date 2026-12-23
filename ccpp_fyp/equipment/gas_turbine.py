"""Single-shaft gas turbine at design and part load.

Inputs that drive the machine are the real ones: fuel flow, guide-vane position
and ambient conditions. Power, pressure ratio and exhaust temperature follow.
"""
from __future__ import annotations

import math
from dataclasses import dataclass, replace

from scipy.optimize import brentq

from config import PlantConfig
from thermodynamics.brayton_cycle import calibrate_to_rating, expand, gas_turbine_cycle
from thermodynamics.combustion_chemistry import lower_heating_value
from thermodynamics.energy_balance import gt_inputs_from_config
from thermodynamics.properties import GasMixture, humid_air

from .combustion import Combustor
from .compressor import Compressor
from .generator import Generator


class OperatingLimitError(ValueError):
    """The requested operating point is outside what the machine can do."""


@dataclass(frozen=True)
class Ambient:
    T: float
    P: float
    relative_humidity: float

    @property
    def air(self) -> GasMixture:
        return humid_air(self.T, self.P, self.relative_humidity)


@dataclass(frozen=True)
class GTState:
    igv: float
    m_air: float
    m_fuel: float
    m_exhaust: float
    exhaust: GasMixture
    pressure_ratio: float
    T2: float
    T3: float
    P3: float
    T_exhaust: float
    eta_c: float
    eta_t: float
    P_compressor: float
    P_turbine: float
    P_shaft: float
    P_electric: float
    fuel_power: float
    combustion_loss: float

    @property
    def efficiency(self) -> float:
        return self.P_electric / self.fuel_power


class GasTurbine:
    def __init__(self, c: PlantConfig):
        # Rating conditions are the site.* parameters of the configuration.
        rating = replace(gt_inputs_from_config(c), cooling_fraction=0.0,
                         dp_inlet=c["gt.rating_dp_inlet"], dp_exhaust=c["gt.rating_dp_exhaust"])
        fitted = calibrate_to_rating(rating, c["gt.P_electric"], c["gt.T_exhaust"])
        r = gas_turbine_cycle(fitted)
        self.rated = r
        self.T3_max = r.T3
        self.eta_t_design = fitted.eta_t
        self.igv_min = c["gt.igv_min"]
        self.T_exhaust_max = max(c["gt.T_exhaust_max"], r.T4)
        self.lhv = r.lhv
        self.compressor = Compressor(r.m_air, r.T1, r.P1, rating.air.R, rating.eta_c,
                                     c["gt.speed_exponent"], c["gt.eta_c_curvature"])
        self.combustor = Combustor(rating.fuel, rating.T_fuel, rating.eta_b, rating.dp_combustor_fraction)
        self.generator = Generator(r.P_shaft, rating.eta_mech, rating.eta_gen)
        # Choked first nozzle: m3 sqrt(R T3)/P3 is constant.
        self.swallowing = r.m_exhaust * math.sqrt(r.exhaust.R * r.T3) / r.P3
        self._dh_design = r.exhaust.h(r.T3) - r.exhaust.h(r.exhaust.T_isentropic(r.T3, r.P4 / r.P3))
        self._surge_speed, self._surge_slope = c["gt.surge_speed"], c["gt.surge_slope"]
        # Installed duct losses, quadratic in flow.
        self._dp_in, self._dp_out, self._m_ref = c["gt.dp_inlet"], c["gt.dp_exhaust"], r.m_exhaust

    def run(self, amb: Ambient, m_fuel: float, igv: float) -> GTState:
        """Steady operating point for a given fuel flow and guide-vane position."""
        if not self.igv_min - 1e-9 <= igv <= 1 + 1e-9:
            raise OperatingLimitError(f"Guide-vane flow fraction {igv:.3f} outside {self.igv_min:.2f}-1")
        air = amb.air
        m_air = self.compressor.mass_flow(air, amb.T, amb.P, igv)
        P1 = amb.P - self._dp_in * (m_air / self._m_ref) ** 2
        m_air = self.compressor.mass_flow(air, amb.T, P1, igv)
        far = m_fuel / m_air
        m_ex = m_air + m_fuel
        P4 = amb.P + self._dp_out * (m_ex / self._m_ref) ** 2

        pr = self.rated.P2 / self.rated.P1 * igv
        for _ in range(60):  # pressure ratio from the choked-nozzle condition
            T2, wc, eta_c = self.compressor.outlet(air, amb.T, pr, igv)
            T3, P3, gas = self.combustor.outlet(air, T2, pr * P1, far)
            new = m_ex * math.sqrt(gas.R * T3) / self.swallowing / (1 - self.combustor.dp_fraction) / P1
            done = abs(new / pr - 1) < 1e-11
            pr = new
            if done:
                break
        else:
            raise RuntimeError("GT pressure ratio did not converge")
        if P3 <= P4:
            raise OperatingLimitError("Firing rate too low to sustain turbine expansion")
        # Parabolic efficiency over velocity ratio at constant speed: eta/eta_d = 2 nu - nu^2
        nu = math.sqrt(self._dh_design / (gas.h(T3) - gas.h(gas.T_isentropic(T3, P4 / P3))))
        eta_t = self.eta_t_design * (2 * nu - nu * nu)
        T4, wt = expand(gas, T3, P3 / P4, eta_t)
        Pc, Pt = m_air * wc, m_ex * wt
        fuel_power = m_fuel * self.lhv
        return GTState(igv, m_air, m_fuel, m_ex, gas, pr, T2, T3, P3, T4, eta_c, eta_t, Pc, Pt, Pt - Pc,
                       self.generator.electric(Pt - Pc), fuel_power, (1 - self.combustor.eta) * fuel_power)

    def igv_max(self, amb: Ambient) -> float:
        """Largest vane opening that keeps surge margin. Hot air lowers corrected
        speed; below a threshold the vanes must close in proportion."""
        c = self.compressor
        speed = math.sqrt(c.R_design * c.T1_design / (amb.air.R * amb.T))
        return max(self.igv_min, 1 - self._surge_slope * max(0.0, self._surge_speed - speed))

    def _fuel_for(self, amb: Ambient, igv: float, quantity, target: float) -> GTState:
        m0 = self.rated.m_fuel
        f = lambda mf: quantity(self.run(amb, mf, igv)) - target
        lo, hi = 0.15 * m0, 1.4 * m0
        for _ in range(12):  # lift the lower bound to the first self-sustaining point
            try:
                if f(lo) > 0:
                    raise OperatingLimitError("Requested point is below the model's minimum firing rate")
                break
            except OperatingLimitError:
                if lo > 0.6 * m0:
                    raise
                lo *= 1.15
        return self.run(amb, brentq(f, lo, hi, xtol=1e-10, rtol=1e-12), igv)

    def fire(self, amb: Ambient, igv: float) -> GTState:
        """Highest firing allowed at this vane position: rated turbine inlet
        temperature, or the exhaust temperature limit if that is reached first."""
        s = self._fuel_for(amb, igv, lambda s: s.T3, self.T3_max)
        if s.T_exhaust > self.T_exhaust_max:
            s = self._fuel_for(amb, igv, lambda s: s.T_exhaust, self.T_exhaust_max)
        return s

    def full_load(self, amb: Ambient) -> GTState:
        return self.fire(amb, self.igv_max(amb))

    def at_load(self, amb: Ambient, fraction: float) -> GTState:
        """Steady point at a fraction of the full-load output for these conditions.

        Guide vanes close first while firing stays at its limit (inlet
        temperature, then exhaust temperature), which keeps the HRSG hot. At the
        minimum vane position fuel alone reduces load.
        """
        full = self.full_load(amb)
        if not 0 < fraction <= 1:
            raise OperatingLimitError("GT load fraction must be in (0, 1]")
        if fraction == 1:
            return full
        target = fraction * full.P_electric
        if self.fire(amb, self.igv_min).P_electric < target:
            igv = brentq(lambda g: self.fire(amb, g).P_electric - target, self.igv_min, full.igv, xtol=1e-9)
            return self.fire(amb, igv)
        return self._fuel_for(amb, self.igv_min, lambda s: s.P_electric, target)
