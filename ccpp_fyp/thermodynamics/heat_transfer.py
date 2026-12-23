"""Heat-exchanger relations and the single-pressure HRSG pinch analysis."""
from __future__ import annotations

import math
from dataclasses import dataclass

from .properties import WATER, GasMixture, Water


class TemperatureCrossError(ValueError):
    """The hot stream would have to be colder than the cold stream."""


def lmtd(dT_a: float, dT_b: float) -> float:
    """Log-mean temperature difference, K."""
    if dT_a <= 0 or dT_b <= 0:
        raise TemperatureCrossError(f"Non-positive terminal difference: {dT_a:.2f}, {dT_b:.2f} K")
    r = dT_a / dT_b
    if abs(r - 1) < 1e-6:
        return (dT_a + dT_b) / 2
    return (dT_a - dT_b) / math.log(r)


def effectiveness(ntu: float, c_ratio: float) -> float:
    """Counter-flow effectiveness; c_ratio = Cmin/Cmax, 0 for phase change."""
    if ntu < 0 or not 0 <= c_ratio <= 1:
        raise ValueError("Need NTU >= 0 and 0 <= Cr <= 1")
    if abs(1 - c_ratio) < 1e-9:
        return ntu / (1 + ntu)
    e = math.exp(-ntu * (1 - c_ratio))
    return (1 - e) / (1 - c_ratio * e)


@dataclass(frozen=True)
class HRSGDesign:
    m_steam: float
    m_feed: float
    m_blowdown: float
    P_drum: float
    T_sat: float
    T_gas_in: float
    T_gas_evap_in: float  # after superheater
    T_gas_pinch: float  # after evaporator
    T_stack: float
    T_economizer_out: float
    Q_superheater: float  # W, to water/steam
    Q_evaporator: float
    Q_economizer: float
    Q_total: float
    Q_casing_loss: float
    UA_superheater: float  # W/K
    UA_evaporator: float
    UA_economizer: float
    efficiency: float  # Q_total / exhaust sensible heat above ambient
    energy_residual: float


def design_single_pressure_hrsg(gas: GasMixture, m_gas, T_gas_in, T_ambient, P_drum, P_steam, T_steam,
                                h_feed, pinch, approach, casing_loss=0.0, blowdown=0.0,
                                water: Water = WATER) -> HRSGDesign:
    """Size steam flow and UA from pinch and approach.

    Gas path: superheater -> evaporator -> economizer (counter-flow).
      T_g,pinch = Tsat(P_drum) + pinch,  T_eco,out = Tsat - approach
    Balance over superheater + evaporator gives the steam flow:
      m_g (h_g,in - h_g,pinch)(1 - L) = m_s (h_s - h_eco) + m_bd (h_f - h_eco)
    `casing_loss` L is the fraction of gas-side heat lost to surroundings;
    `blowdown` is a fraction of steam flow, taken as saturated liquid.
    """
    if pinch <= 0 or approach < 0:
        raise ValueError("Pinch must be positive and approach non-negative")
    f, g = water.px(P_drum, 0.0), water.px(P_drum, 1.0)
    Tsat = f.T
    steam = water.pt(P_steam, T_steam)
    eco = f if approach == 0 else water.pt(P_drum, Tsat - approach)
    T_pp = Tsat + pinch
    if T_steam >= T_gas_in:
        raise TemperatureCrossError("Steam temperature must be below gas inlet temperature")
    if T_pp >= T_gas_in:
        raise TemperatureCrossError("Exhaust gas is too cold for this drum pressure")
    keep = 1 - casing_loss
    useful = m_gas * (gas.h(T_gas_in) - gas.h(T_pp)) * keep
    m_s = useful / ((steam.h - eco.h) + blowdown * (f.h - eco.h))
    m_bd = blowdown * m_s
    m_fw = m_s + m_bd
    Q_sh = m_s * (steam.h - g.h)
    Q_ev = useful - Q_sh
    Q_ec = m_fw * (eco.h - h_feed)
    drop = lambda Q: Q / (keep * m_gas)
    h_in = gas.h(T_gas_in)
    T_ev_in = gas.T_from_h(h_in - drop(Q_sh))
    T_stack = gas.T_from_h(gas.h(T_pp) - drop(Q_ec))
    T_feed = water.ph(P_drum, h_feed).T
    Q = Q_sh + Q_ev + Q_ec
    released = m_gas * (h_in - gas.h(T_stack))
    # Independent closure: water-side enthalpy rise vs gas-side enthalpy drop.
    absorbed = m_s * steam.h + m_bd * f.h - m_fw * h_feed
    return HRSGDesign(
        m_s, m_fw, m_bd, P_drum, Tsat, T_gas_in, T_ev_in, T_pp, T_stack, eco.T,
        Q_sh, Q_ev, Q_ec, Q, released * casing_loss,
        Q_sh / lmtd(T_gas_in - T_steam, T_ev_in - Tsat),
        Q_ev / lmtd(T_ev_in - Tsat, pinch),
        Q_ec / lmtd(T_pp - eco.T, T_stack - T_feed),
        Q / (m_gas * (h_in - gas.h(T_ambient))),
        released - released * casing_loss - absorbed)
