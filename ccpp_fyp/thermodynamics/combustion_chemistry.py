"""Complete, lean combustion of a gaseous fuel (no dissociation, CO or NOx).

CxHy + (x + y/4) O2 -> x CO2 + (y/2) H2O(g)

Energy balance over an adiabatic combustor with combustion efficiency eta_b:
  m_a h_a(T2) + m_f h_f(Tf) - (1 - eta_b) m_f LHV = (m_a + m_f) h_g(T3)
"""
from __future__ import annotations

from scipy.optimize import brentq

from .properties import T_GAS_MAX, T_REF, GasMixture, molar_mass

_ATOMS = {"CH4": (1, 4), "C2H6": (2, 6), "C3H8": (3, 8)}


class CombustionError(ValueError):
    """Requested combustion is not physically possible."""


def oxygen_demand(fuel: GasMixture) -> float:
    """mol O2 per kg fuel"""
    return sum(n * (_ATOMS[k][0] + _ATOMS[k][1] / 4)
               for k, n in fuel.moles_per_kg().items() if k in _ATOMS)


def lower_heating_value(fuel: GasMixture) -> float:
    """LHV at 25 degC, J/kg, from formation enthalpies (product water as vapour)."""
    lhv = 0.0
    for k, n in fuel.moles_per_kg().items():
        if k not in _ATOMS:
            continue
        c, h = _ATOMS[k]
        hm = lambda sp: GasMixture({sp: 1.0}).h(T_REF) * molar_mass(sp)
        lhv += n * (hm(k) + (c + h / 4) * hm("O2") - c * hm("CO2") - h / 2 * hm("H2O"))
    return lhv


def stoichiometric_far(air: GasMixture, fuel: GasMixture) -> float:
    """Stoichiometric fuel/air mass ratio."""
    return air.moles_per_kg().get("O2", 0.0) / oxygen_demand(fuel)


def mix_streams(*streams: tuple[float, GasMixture]) -> GasMixture:
    """Composition of a non-reacting blend of (mass flow, mixture) streams."""
    moles: dict[str, float] = {}
    for m, gas in streams:
        for k, n in gas.moles_per_kg().items():
            moles[k] = moles.get(k, 0.0) + m * n
    return GasMixture(moles)


def combustion_products(air: GasMixture, fuel: GasMixture, far: float) -> GasMixture:
    """Product mixture for fuel/air mass ratio `far` (lean only)."""
    if far < 0:
        raise CombustionError("Fuel/air ratio must be non-negative")
    moles = dict(air.moles_per_kg())
    for k, n in fuel.moles_per_kg().items():
        n *= far
        if k in _ATOMS:
            c, h = _ATOMS[k]
            moles["O2"] = moles.get("O2", 0.0) - n * (c + h / 4)
            moles["CO2"] = moles.get("CO2", 0.0) + n * c
            moles["H2O"] = moles.get("H2O", 0.0) + n * h / 2
        else:
            moles[k] = moles.get(k, 0.0) + n
    if moles["O2"] < -1e-12:
        raise CombustionError("Fuel-rich mixture: complete-combustion model is invalid")
    moles["O2"] = max(moles["O2"], 0.0)
    return GasMixture(moles)


def flame_temperature(air, T_air, fuel, T_fuel, far, eta_b=1.0) -> tuple[float, GasMixture]:
    """Combustor exit temperature (K) and product mixture."""
    products = combustion_products(air, fuel, far)
    h3 = (air.h(T_air) + far * (fuel.h(T_fuel) - (1 - eta_b) * lower_heating_value(fuel))) / (1 + far)
    return products.T_from_h(h3), products


def far_for_temperature(air, T_air, fuel, T_fuel, T3, eta_b=1.0) -> float:
    """Fuel/air mass ratio needed to reach T3."""
    if not T_air <= T3 <= T_GAS_MAX:
        raise CombustionError("T3 must be at or above the combustor inlet temperature")
    rich = stoichiometric_far(air, fuel) * (1 - 1e-9)
    f = lambda far: flame_temperature(air, T_air, fuel, T_fuel, far, eta_b)[0] - T3
    if f(rich) < 0:
        raise CombustionError(f"T3 = {T3:.0f} K exceeds the stoichiometric flame temperature")
    if T3 == T_air:
        return 0.0
    return brentq(f, 0.0, rich, xtol=1e-14, rtol=1e-12)
