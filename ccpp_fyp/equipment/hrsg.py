"""Dual-pressure, natural-circulation HRSG with condensate preheater.

Gas path (series):
  HP superheater > HP evaporator > LP superheater > HP economizer 2 >
  LP evaporator > common economizer (HP + LP feedwater) > condensate preheater

Each section is a counter-flow exchanger, Q = eps C_min (T_g,in - T_c,in). Heat
capacity rates are secant values C = Q/dT, iterated to convergence, which makes
the result identical to Q = UA LMTD with real steam properties.
UA = UA_design (m_gas / m_gas,design)^n.
"""
from __future__ import annotations

import math
from dataclasses import dataclass, field

from thermodynamics.heat_transfer import TemperatureCrossError, effectiveness, lmtd
from thermodynamics.properties import WATER, GasMixture

SECTIONS = ("hp_superheater", "hp_evaporator", "lp_superheater", "hp_economizer",
            "lp_evaporator", "common_economizer", "preheater")


@dataclass(frozen=True)
class HRSGState:
    T_gas: tuple[float, ...]  # K, inlet then after each section
    Q: dict[str, float]  # W, to water/steam
    h_hp_steam: float
    T_hp_steam: float
    h_lp_steam: float
    T_lp_steam: float
    h_hp_feed_drum: float  # entering the HP drum
    h_lp_feed_drum: float
    T_eco: float  # HP feedwater leaving the common economizer
    h_condensate_out: float
    T_condensate_out: float
    Q_casing_loss: float
    # Rate at which each evaporator turns drum water into saturated steam
    evaporation_hp: float
    evaporation_lp: float

    @property
    def T_stack(self) -> float:
        return self.T_gas[-1]

    @property
    def Q_total(self) -> float:
        return sum(self.Q.values())


@dataclass(frozen=True)
class DualPressureHRSG:
    UA_design: dict[str, float]
    m_gas_design: float
    ua_exponent: float
    casing_loss: float
    T_condensate_max: float  # preheater bypass keeps condensate below this
    guess: dict[str, float] = field(default_factory=dict)  # design duties

    # ---- sizing -------------------------------------------------------------
    @classmethod
    def size(cls, gas: GasMixture, m_gas, T_gas_in, P_hp_drum, P_hp, T_hp, P_lp_drum, P_lp, T_lp, h_hp_feed,
             h_lp_feed, T_condensate, T_condensate_out, P_condensate, condensate_ratio, pinch_hp, approach_hp,
             pinch_lp, approach_lp, casing_loss, blowdown, ua_exponent, T_condensate_max):
        """Return (hrsg, m_hp, m_lp): UA of every section and design steam flows.

        condensate_ratio = condensate flow / total feedwater flow.
        """
        w = WATER
        keep = 1 - casing_loss
        fH, gH = w.px(P_hp_drum, 0), w.px(P_hp_drum, 1)
        fL, gL = w.px(P_lp_drum, 0), w.px(P_lp_drum, 1)
        hs, ls = w.pt(P_hp, T_hp), w.pt(P_lp, T_lp)
        ecoH = w.pt(P_hp_drum, fH.T - approach_hp)
        eco1 = w.pt(P_hp_drum, fL.T - approach_lp)
        dh1 = eco1.h - h_hp_feed  # both feed streams get the same enthalpy rise
        h_lp_eco = h_lp_feed + dh1
        T_ppH, T_ppL = fH.T + pinch_hp, fL.T + pinch_lp
        if not T_gas_in > max(T_hp, T_ppH):
            raise TemperatureCrossError("Exhaust gas is too cold for the HP steam conditions")
        hg = gas.h
        b = blowdown
        m_hp = m_gas * keep * (hg(T_gas_in) - hg(T_ppH)) / ((hs.h - ecoH.h) + b * (fH.h - ecoH.h))
        Q2 = m_gas * keep * (hg(T_ppH) - hg(T_ppL))
        m_lp = ((Q2 - m_hp * (1 + b) * (ecoH.h - eco1.h))
                / ((ls.h - h_lp_eco) + b * (fL.h - h_lp_eco)))
        if m_lp <= 0:
            raise ValueError("No heat left for LP steam at these pressures")
        m_fH, m_fL = m_hp * (1 + b), m_lp * (1 + b)
        Q = {
            "hp_superheater": m_hp * (hs.h - gH.h),
            "hp_evaporator": m_hp * (gH.h - ecoH.h) + b * m_hp * (fH.h - ecoH.h),
            "lp_superheater": m_lp * (ls.h - gL.h),
            "hp_economizer": m_fH * (ecoH.h - eco1.h),
            "lp_evaporator": m_lp * (gL.h - h_lp_eco) + b * m_lp * (fL.h - h_lp_eco),
            "common_economizer": (m_fH + m_fL) * dh1,
            "preheater": condensate_ratio * (m_fH + m_fL)
                         * (w.pt(P_condensate, T_condensate_out).h - w.pt(P_condensate, T_condensate).h),
        }
        T = [T_gas_in]
        for s in SECTIONS:
            T.append(gas.T_from_h(hg(T[-1]) - Q[s] / keep / m_gas, T[-1]))
        ends = {  # (cold in, cold out)
            "hp_superheater": (fH.T, T_hp), "hp_evaporator": (fH.T, fH.T), "lp_superheater": (fL.T, T_lp),
            "hp_economizer": (eco1.T, ecoH.T), "lp_evaporator": (fL.T, fL.T),
            "common_economizer": (w.ph(P_hp_drum, h_hp_feed).T, eco1.T),
            "preheater": (T_condensate, T_condensate_out)}
        UA = {}
        for i, s in enumerate(SECTIONS):
            cold_in, cold_out = ends[s]
            try:
                UA[s] = Q[s] / lmtd(T[i] - cold_out, T[i + 1] - cold_in)
            except TemperatureCrossError as e:
                raise TemperatureCrossError(f"{s}: {e}") from None
        return cls(UA, m_gas, ua_exponent, casing_loss, T_condensate_max, dict(Q)), m_hp, m_lp

    # ---- rating -------------------------------------------------------------
    def _exchange(self, name, gas, m_gas, T_in, T_cold, m_cold=None, h_cold=None, P_cold=None):
        """(Q to cold side, T_gas_out). m_cold=None means boiling at T_cold."""
        if T_in <= T_cold or (m_cold is not None and m_cold <= 0):
            return 0.0, T_in
        keep = 1 - self.casing_loss
        UA = self.UA_design[name] * (m_gas / self.m_gas_design) ** self.ua_exponent
        h_in = gas.h(T_in)
        Cg = m_gas * gas.cp(T_in) * keep
        Cc = math.inf if m_cold is None else m_cold * 4300.0
        Q_old = 0.0
        for _ in range(100):
            Cmin, Cmax = min(Cg, Cc), max(Cg, Cc)
            Q = effectiveness(UA / Cmin, 0.0 if Cmax == math.inf else Cmin / Cmax) * Cmin * (T_in - T_cold)
            T_out = gas.T_from_h(h_in - Q / keep / m_gas, T_in)
            if abs(Q - Q_old) <= 1e-11 * abs(Q):
                break
            Cg = Q / (T_in - T_out)
            if m_cold is not None:
                rise = WATER.ph(P_cold, h_cold + Q / m_cold).T - T_cold
                Cc = Q / rise if rise > 1e-9 else math.inf
            Q_old = Q
        return Q, T_out

    def run(self, gas: GasMixture, m_gas, T_gas_in, P_hp_drum, P_hp, m_hp, P_lp_drum, P_lp, m_lp, T_eco,
            m_hp_feed, h_hp_feed, m_lp_feed, h_lp_feed, m_condensate, h_condensate, P_condensate) -> HRSGState:
        """March along the gas path for given pressures and flows.

        T_eco is the assumed common-economizer outlet temperature; the returned
        state carries the calculated one, and the caller closes the loop.
        """
        w = WATER
        fH, gH = w.px(P_hp_drum, 0), w.px(P_hp_drum, 1)
        fL, gL = w.px(P_lp_drum, 0), w.px(P_lp_drum, 1)
        Q, T = {}, [T_gas_in]

        def go(name, *cold):
            Q[name], t = self._exchange(name, gas, m_gas, T[-1], *cold)
            T.append(t)

        go("hp_superheater", fH.T, m_hp, gH.h, P_hp)
        go("hp_evaporator", fH.T)
        go("lp_superheater", fL.T, m_lp, gL.h, P_lp)
        h_eco = w.pt(P_hp_drum, T_eco).h
        go("hp_economizer", T_eco, m_hp_feed, h_eco, P_hp_drum)
        go("lp_evaporator", fL.T)
        m_feed = m_hp_feed + m_lp_feed
        go("common_economizer", w.ph(P_hp_drum, h_hp_feed).T, m_feed, h_hp_feed, P_hp_drum)
        T_c = w.ph(P_condensate, h_condensate).T
        go("preheater", T_c, m_condensate, h_condensate, P_condensate)
        limit = max(0.0, m_condensate * (w.pt(P_condensate, self.T_condensate_max).h - h_condensate))
        if Q["preheater"] > limit:  # part of the condensate bypasses the preheater
            Q["preheater"] = limit
            T[-1] = gas.T_from_h(gas.h(T[-2]) - limit / (1 - self.casing_loss) / m_gas, T[-1])

        dh1 = Q["common_economizer"] / m_feed if m_feed > 0 else 0.0
        h_hp_in = h_eco + (Q["hp_economizer"] / m_hp_feed if m_hp_feed > 0 else 0.0)
        h_lp_in = h_lp_feed + dh1
        hs = gH.h + (Q["hp_superheater"] / m_hp if m_hp > 0 else 0.0)
        ls = gL.h + (Q["lp_superheater"] / m_lp if m_lp > 0 else 0.0)
        h_c = h_condensate + (Q["preheater"] / m_condensate if m_condensate > 0 else 0.0)
        return HRSGState(
            tuple(T), Q, hs, w.ph(P_hp, hs).T, ls, w.ph(P_lp, ls).T, h_hp_in, h_lp_in,
            w.ph(P_hp_drum, h_hp_feed + dh1).T, h_c, w.ph(P_condensate, h_c).T,
            m_gas * (gas.h(T_gas_in) - gas.h(T[-1])) * self.casing_loss,
            # steam released when feedwater at h_in and saturated drum water share the heat
            (Q["hp_evaporator"] - m_hp_feed * (fH.h - h_hp_in)) / (gH.h - fH.h),
            (Q["lp_evaporator"] - m_lp_feed * (fL.h - h_lp_in)) / (gL.h - fL.h))
