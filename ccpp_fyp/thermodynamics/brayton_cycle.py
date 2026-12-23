"""Brayton cycle: component relations, air-standard cycle, open GT cycle."""
from __future__ import annotations

from dataclasses import dataclass, replace

from scipy.optimize import brentq

from .combustion_chemistry import (CombustionError, combustion_products, far_for_temperature,
                                   flame_temperature, lower_heating_value, mix_streams)
from .properties import DRY_AIR, GasMixture


def _check_eta(eta: float, name: str) -> None:
    if not 0 < eta <= 1:
        raise ValueError(f"{name} must be in (0, 1], got {eta}")


def compress(gas: GasMixture, T1: float, pressure_ratio: float, eta_s: float) -> tuple[float, float]:
    """(T2, specific work input J/kg).  eta_s = (h2s - h1)/(h2 - h1)"""
    _check_eta(eta_s, "Compressor isentropic efficiency")
    if pressure_ratio < 1:
        raise ValueError("Compressor pressure ratio must be >= 1")
    w = (gas.h(gas.T_isentropic(T1, pressure_ratio)) - gas.h(T1)) / eta_s
    return gas.T_from_h(gas.h(T1) + w), w


def expand(gas: GasMixture, T3: float, expansion_ratio: float, eta_s: float) -> tuple[float, float]:
    """(T4, specific work output J/kg).  eta_s = (h3 - h4)/(h3 - h4s)"""
    _check_eta(eta_s, "Turbine isentropic efficiency")
    if expansion_ratio < 1:
        raise ValueError("Turbine expansion ratio must be >= 1")
    w = eta_s * (gas.h(T3) - gas.h(gas.T_isentropic(T3, 1 / expansion_ratio)))
    return gas.T_from_h(gas.h(T3) - w), w


def cold_air_efficiency(pressure_ratio: float, gamma: float = 1.4) -> float:
    """Ideal Brayton efficiency, constant cp: 1 - r^(-(gamma-1)/gamma)."""
    return 1 - pressure_ratio ** (-(gamma - 1) / gamma)


@dataclass(frozen=True)
class AirStandardResult:
    T2: float
    T4: float
    w_compressor: float  # J/kg
    w_turbine: float  # J/kg
    w_net: float  # J/kg
    q_in: float  # J/kg
    efficiency: float
    back_work_ratio: float


def air_standard_cycle(T1, T3, pressure_ratio, eta_c=1.0, eta_t=1.0, gas=DRY_AIR) -> AirStandardResult:
    """Closed air-standard cycle, variable cp, heat added externally."""
    T2, wc = compress(gas, T1, pressure_ratio, eta_c)
    T4, wt = expand(gas, T3, pressure_ratio, eta_t)
    q = gas.h(T3) - gas.h(T2)
    if q <= 0:
        raise ValueError("T3 must exceed the compressor outlet temperature")
    return AirStandardResult(T2, T4, wc, wt, wt - wc, q, (wt - wc) / q, wc / wt)


@dataclass(frozen=True)
class GasTurbineInputs:
    """Open-cycle GT. Pressures Pa, temperatures K, flows kg/s."""

    air: GasMixture
    fuel: GasMixture
    T_ambient: float
    P_ambient: float
    T_fuel: float
    m_exhaust: float
    pressure_ratio: float  # compressor discharge / compressor inlet
    T3: float  # combustor exit (mixed, before any cooling air returns)
    eta_c: float
    eta_t: float
    eta_b: float  # combustion efficiency
    cooling_fraction: float  # of compressor flow, bypassing combustor and turbine work
    dp_inlet: float  # Pa, intake + filter loss
    dp_combustor_fraction: float  # of combustor inlet pressure
    dp_exhaust: float  # Pa, HRSG + duct back-pressure
    eta_mech: float
    eta_gen: float


@dataclass(frozen=True)
class GasTurbineResult:
    m_air: float
    m_fuel: float
    m_exhaust: float
    far: float  # combustor fuel/air ratio
    exhaust: GasMixture
    P1: float
    P2: float
    P3: float
    P4: float
    T1: float
    T2: float
    T3: float
    T4: float  # turbine exit, before cooling air mixes in
    T_exhaust: float
    P_compressor: float  # W
    P_turbine: float  # W
    P_shaft: float  # W, turbine - compressor
    P_electric: float  # W, generator terminals
    lhv: float  # J/kg
    fuel_power: float  # W, LHV basis
    combustion_loss: float  # W
    efficiency: float  # electric / fuel LHV
    heat_rate: float  # J/J (multiply by 3600 for kJ/kWh)
    sfc: float  # kg/J of electric output
    energy_residual: float  # W, overall first-law closure


def gas_turbine_cycle(i: GasTurbineInputs) -> GasTurbineResult:
    """Steady open Brayton cycle with real combustion products.

    Cooling air leaves at compressor discharge and re-joins after the last
    turbine stage, so it does no expansion work (conservative simplification).
    """
    if not 0 <= i.cooling_fraction < 1:
        raise ValueError("Cooling fraction must be in [0, 1)")
    P1 = i.P_ambient - i.dp_inlet
    P2 = P1 * i.pressure_ratio
    P3 = P2 * (1 - i.dp_combustor_fraction)
    P4 = i.P_ambient + i.dp_exhaust
    T1 = i.T_ambient
    T2, wc = compress(i.air, T1, i.pressure_ratio, i.eta_c)
    far = far_for_temperature(i.air, T2, i.fuel, i.T_fuel, i.T3, i.eta_b)
    gas = combustion_products(i.air, i.fuel, far)
    T4, wt = expand(gas, i.T3, P3 / P4, i.eta_t)

    # Mass balance: m_exh = m_air + m_fuel, with m_fuel = far (1 - phi) m_air
    burn = 1 - i.cooling_fraction
    m_air = i.m_exhaust / (1 + far * burn)
    m_fuel = far * burn * m_air
    m_hot, m_cool = burn * m_air + m_fuel, i.cooling_fraction * m_air
    exhaust = mix_streams((m_hot, gas), (m_cool, i.air))
    T_exh = exhaust.T_from_h((m_hot * gas.h(T4) + m_cool * i.air.h(T2)) / i.m_exhaust)

    Pc, Pt = m_air * wc, m_hot * wt
    shaft = Pt - Pc
    electric = shaft * i.eta_mech * i.eta_gen
    lhv = lower_heating_value(i.fuel)
    fuel_power = m_fuel * lhv
    loss_b = (1 - i.eta_b) * fuel_power
    residual = (m_air * i.air.h(T1) + m_fuel * i.fuel.h(i.T_fuel)
                - shaft - loss_b - i.m_exhaust * exhaust.h(T_exh))
    eff = electric / fuel_power if fuel_power else 0.0
    return GasTurbineResult(
        m_air, m_fuel, i.m_exhaust, far, exhaust, P1, P2, P3, P4, T1, T2, i.T3, T4, T_exh,
        Pc, Pt, shaft, electric, lhv, fuel_power, loss_b, eff,
        1 / eff if eff > 0 else float("inf"),
        m_fuel / electric if electric > 0 else float("inf"), residual)


def fuel_flow_from_first_law(i: GasTurbineInputs, P_electric: float, T_exhaust: float) -> float:
    """Fuel flow (kg/s) implied ONLY by the overall energy balance.

    Needs no pressure ratio, turbine-inlet temperature or component
    efficiency, so it independently tests a published rating:
      m_a h_a(T1) + m_f h_f - (1-eta_b) m_f LHV = P_shaft + m_exh h_exh(T_exh)
    """
    shaft = P_electric / (i.eta_mech * i.eta_gen)
    lhv = lower_heating_value(i.fuel)

    def residual(mf):
        ma = i.m_exhaust - mf
        products = combustion_products(i.air, i.fuel, mf / ma)
        return (ma * i.air.h(i.T_ambient) + mf * (i.fuel.h(i.T_fuel) - (1 - i.eta_b) * lhv)
                - shaft - i.m_exhaust * products.h(T_exhaust))

    return brentq(residual, 0.0, 0.04 * i.m_exhaust, xtol=1e-12, rtol=1e-13)


def calibrate_to_rating(i: GasTurbineInputs, P_electric: float, T_exhaust: float) -> GasTurbineInputs:
    """Return inputs with T3 and eta_t fitted so the cycle reproduces the rated
    power and exhaust temperature. These two outputs are then FITTED, not
    predicted; do not quote them as validation evidence."""
    m_fuel = fuel_flow_from_first_law(i, P_electric, T_exhaust)
    m_air = i.m_exhaust - m_fuel
    T2, _ = compress(i.air, i.T_ambient, i.pressure_ratio, i.eta_c)
    far = m_fuel / (m_air * (1 - i.cooling_fraction))
    T3, _ = flame_temperature(i.air, T2, i.fuel, i.T_fuel, far, i.eta_b)
    trial = replace(i, T3=T3)
    f = lambda eta: gas_turbine_cycle(replace(trial, eta_t=eta)).P_electric - P_electric
    if f(1.0) < 0:
        raise CombustionError("Rating unreachable: would need turbine efficiency > 100 %")
    return replace(trial, eta_t=brentq(f, 0.3, 1.0, xtol=1e-12))
