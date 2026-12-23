"""Working-fluid properties.

Water/steam : CoolProp. "HEOS" = IAPWS-95 (default), "IF97" = IAPWS-IF97.
Gases       : ideal-gas mixtures from NASA 7-coefficient polynomials,
              B.J. McBride, S. Gordon, M.A. Reno, NASA TM-4513 (1993),
              https://ntrs.nasa.gov/citations/19940013151
                cp/R = a1 + a2 T + a3 T^2 + a4 T^3 + a5 T^4
                h/RT = a1 + a2 T/2 + a3 T^2/3 + a4 T^3/4 + a5 T^4/5 + a6/T
                s0/R = a1 ln T + a2 T + a3 T^2/2 + a4 T^3/3 + a5 T^4/4 + a7

Gas enthalpies are ABSOLUTE (they include the enthalpy of formation), so the
combustor energy balance needs no separately supplied heating value.
"""
from __future__ import annotations

import math
from dataclasses import dataclass

import CoolProp
from CoolProp.CoolProp import AbstractState
from scipy.optimize import brentq

R_UNIVERSAL = 8.314462618  # J/(mol K), CODATA 2018
P_STANDARD = 100_000.0  # Pa, standard-state pressure of the polynomials
T_REF = 298.15  # K, reference temperature for heating values

_T_BREAK = 1000.0
T_GAS_MIN, T_GAS_MAX = 200.0, 6000.0

# species: (molar mass kg/mol, 200-1000 K coefficients, 1000-6000 K coefficients)
_NASA7 = {
    "N2": (28.0134e-3,
           (3.53100528, -1.23660987e-4, -5.02999437e-7, 2.43530612e-9, -1.40881235e-12, -1046.97628, 2.96747468),
           (2.95257626, 1.39690057e-3, -4.92631691e-7, 7.86010367e-11, -4.60755321e-15, -923.948645, 5.87189252)),
    "O2": (31.9988e-3,
           (3.78245636, -2.99673415e-3, 9.847302e-6, -9.68129508e-9, 3.24372836e-12, -1063.94356, 3.65767573),
           (3.66096083, 6.56365523e-4, -1.41149485e-7, 2.05797658e-11, -1.29913248e-15, -1215.97725, 3.41536184)),
    "Ar": (39.948e-3,
           (2.5, 0.0, 0.0, 0.0, 0.0, -745.375, 4.37967491),
           (2.5, 0.0, 0.0, 0.0, 0.0, -745.375, 4.37967491)),
    "CO2": (44.0095e-3,
            (2.35677352, 8.98459677e-3, -7.12356269e-6, 2.45919022e-9, -1.43699548e-13, -48371.9697, 9.90105222),
            (4.63659493, 2.74131991e-3, -9.95828531e-7, 1.60373011e-10, -9.16103468e-15, -49024.9341, -1.93534855)),
    "H2O": (18.01528e-3,
            (4.19864056, -2.0364341e-3, 6.52040211e-6, -5.48797062e-9, 1.77197817e-12, -30293.7267, -0.849032208),
            (2.67703787, 2.97318329e-3, -7.7376969e-7, 9.44336689e-11, -4.26900959e-15, -29885.8938, 6.88255571)),
    "CH4": (16.0425e-3,
            (5.14987613, -1.36709788e-2, 4.91800599e-5, -4.84743026e-8, 1.66693956e-11, -10246.6476, -4.64130376),
            (1.63552643, 1.00842795e-2, -3.36916254e-6, 5.34958667e-10, -3.15518833e-14, -10005.6455, 9.99313326)),
    "C2H6": (30.069e-3,
             (4.29142492, -5.5015427e-3, 5.99438288e-5, -7.08466285e-8, 2.68685771e-11, -11522.2055, 2.66682316),
             (4.04666674, 1.53538766e-2, -5.47039321e-6, 8.77826228e-10, -5.23167305e-14, -12447.3512, -0.968683607)),
    "C3H8": (44.0956e-3,
             (4.2110262, 1.71599803e-3, 7.06183472e-5, -9.19594116e-8, 3.64421372e-11, -14381.2106, 5.60930491),
             (6.66789363, 2.06120214e-2, -7.36553027e-6, 1.18440761e-9, -7.0695321e-14, -16274.8521, -13.1859503)),
}
SPECIES = tuple(_NASA7)


def molar_mass(species: str) -> float:
    """kg/mol"""
    return _NASA7[species][0]


class GasMixture:
    """Ideal-gas mixture of fixed composition (mole fractions, normalised)."""

    def __init__(self, mole_fractions: dict[str, float]):
        unknown = set(mole_fractions) - set(SPECIES)
        if unknown:
            raise ValueError(f"Unknown species: {sorted(unknown)}")
        if any(x < 0 for x in mole_fractions.values()):
            raise ValueError("Mole fractions must be non-negative")
        total = sum(mole_fractions.values())
        if total <= 0:
            raise ValueError("Mole fractions must sum to a positive value")
        self.x = {k: v / total for k, v in mole_fractions.items() if v > 0}
        self.M = sum(x * molar_mass(k) for k, x in self.x.items())  # kg/mol
        self.R = R_UNIVERSAL / self.M  # J/(kg K)
        # cp, h and s0 are linear in the coefficients, so blend them once.
        self._low, self._high = (
            tuple(sum(x * _NASA7[k][band][i] for k, x in self.x.items()) for i in range(7))
            for band in (1, 2)
        )
        self._s_mix = -sum(x * math.log(x) for x in self.x.values())

    @classmethod
    def from_moles(cls, moles: dict[str, float]) -> "GasMixture":
        return cls(moles)

    def moles_per_kg(self) -> dict[str, float]:
        return {k: x / self.M for k, x in self.x.items()}

    def _coef(self, T: float):
        if not T_GAS_MIN <= T <= T_GAS_MAX:
            raise ValueError(f"Gas temperature {T:.1f} K outside {T_GAS_MIN}-{T_GAS_MAX} K")
        return self._low if T < _T_BREAK else self._high

    def cp(self, T: float) -> float:
        """J/(kg K)"""
        a = self._coef(T)
        return self.R * (a[0] + T * (a[1] + T * (a[2] + T * (a[3] + T * a[4]))))

    def gamma(self, T: float) -> float:
        cp = self.cp(T)
        return cp / (cp - self.R)

    def h(self, T: float) -> float:
        """Absolute specific enthalpy, J/kg (includes formation enthalpy)."""
        a = self._coef(T)
        return self.R * (T * (a[0] + T * (a[1] / 2 + T * (a[2] / 3 + T * (a[3] / 4 + T * a[4] / 5)))) + a[5])

    def s0(self, T: float) -> float:
        """Standard-pressure specific entropy without mixing term, J/(kg K)."""
        a = self._coef(T)
        return self.R * (a[0] * math.log(T) + T * (a[1] + T * (a[2] / 2 + T * (a[3] / 3 + T * a[4] / 4))) + a[6])

    def s(self, T: float, P: float) -> float:
        """Specific entropy incl. ideal mixing, J/(kg K)."""
        return self.s0(T) - self.R * math.log(P / P_STANDARD) + self.R * self._s_mix

    def rho(self, T: float, P: float) -> float:
        """kg/m3"""
        return P / (self.R * T)

    def T_from_h(self, h: float, guess: float = 700.0) -> float:
        """Newton's method (dh/dT = cp); bracketing search if it leaves the range."""
        T = guess
        for _ in range(30):
            dT = (h - self.h(T)) / self.cp(T)
            T += dT
            if not T_GAS_MIN < T < T_GAS_MAX:
                break
            if abs(dT) < 1e-9 * T:
                return T
        return brentq(lambda T: self.h(T) - h, T_GAS_MIN, T_GAS_MAX, xtol=1e-9, rtol=1e-13)

    def T_isentropic(self, T1: float, pressure_ratio: float) -> float:
        """T2 such that s(T2, P1*pressure_ratio) = s(T1, P1), cp(T) included."""
        target = self.s0(T1) + self.R * math.log(pressure_ratio)
        return brentq(lambda T: self.s0(T) - target, T_GAS_MIN, T_GAS_MAX, xtol=1e-9, rtol=1e-13)


# Dry-air composition: US Standard Atmosphere 1976, minor species lumped in N2.
DRY_AIR = GasMixture({"N2": 0.78084 + 0.00005, "O2": 0.20948, "Ar": 0.00934, "CO2": 0.00033 - 0.00004})


def humid_air(T: float, P: float, relative_humidity: float) -> GasMixture:
    """Moist air; vapour mole fraction = RH * Psat(T) / P (Dalton)."""
    if not 0 <= relative_humidity <= 1:
        raise ValueError("Relative humidity must be 0-1")
    xw = relative_humidity * WATER.p_sat(T) / P if relative_humidity else 0.0
    if xw >= 1:
        raise ValueError("Vapour pressure exceeds total pressure")
    return GasMixture({**{k: x * (1 - xw) for k, x in DRY_AIR.x.items()}, "H2O": xw})


@dataclass(frozen=True)
class WaterState:
    P: float  # Pa
    T: float  # K
    h: float  # J/kg
    s: float  # J/(kg K)
    rho: float  # kg/m3
    x: float | None  # vapour quality; None when single-phase


class Water:
    """Water/steam states. Not thread-safe: use one instance per thread."""

    P_CRIT = 22.064e6  # Pa
    T_CRIT = 647.096  # K

    def __init__(self, backend: str = "HEOS"):
        self.backend = backend
        self._as = AbstractState(backend, "Water")

    def _state(self, pair, a: float, b: float) -> WaterState:
        self._as.update(pair, a, b)
        s = self._as
        two_phase = s.phase() == CoolProp.iphase_twophase or pair in (
            CoolProp.PQ_INPUTS, CoolProp.QT_INPUTS)
        return WaterState(s.p(), s.T(), s.hmass(), s.smass(), s.rhomass(),
                          s.Q() if two_phase else None)

    def pt(self, P, T) -> WaterState:
        return self._state(CoolProp.PT_INPUTS, P, T)

    def ph(self, P, h) -> WaterState:
        return self._state(CoolProp.HmassP_INPUTS, h, P)

    def ps(self, P, s) -> WaterState:
        return self._state(CoolProp.PSmass_INPUTS, P, s)

    def px(self, P, x) -> WaterState:
        return self._state(CoolProp.PQ_INPUTS, P, x)

    def tx(self, T, x) -> WaterState:
        return self._state(CoolProp.QT_INPUTS, x, T)

    def p_sat(self, T) -> float:
        return self.tx(T, 0.0).P

    def t_sat(self, P) -> float:
        return self.px(P, 0.0).T


WATER = Water()
