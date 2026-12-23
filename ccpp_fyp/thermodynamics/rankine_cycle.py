"""Rankine cycle with optional deaerator (open feedwater heater)."""
from __future__ import annotations

from dataclasses import dataclass

from .properties import WATER, Water, WaterState


def pump(inlet: WaterState, P_out: float, eta_s: float, water: Water = WATER) -> tuple[WaterState, float]:
    """(outlet state, work input J/kg).  w = (h2s - h1)/eta_s"""
    if not 0 < eta_s <= 1:
        raise ValueError("Pump efficiency must be in (0, 1]")
    if P_out < inlet.P:
        raise ValueError("Pump outlet pressure is below inlet pressure")
    w = (water.ps(P_out, inlet.s).h - inlet.h) / eta_s
    return water.ph(P_out, inlet.h + w), w


def expand_steam(inlet: WaterState, P_out: float, eta_s: float, water: Water = WATER) -> tuple[WaterState, float]:
    """(outlet state, work output J/kg).  w = eta_s (h1 - h2s)"""
    if not 0 < eta_s <= 1:
        raise ValueError("Steam turbine efficiency must be in (0, 1]")
    if P_out > inlet.P:
        raise ValueError("Turbine exhaust pressure is above inlet pressure")
    w = eta_s * (inlet.h - water.ps(P_out, inlet.s).h)
    return water.ph(P_out, inlet.h - w), w


@dataclass(frozen=True)
class RankineResult:
    """Specific quantities are per kg of MAIN STEAM."""

    main_steam: WaterState
    exhaust: WaterState
    condensate: WaterState
    condensate_pumped: WaterState | None
    extraction: WaterState | None
    deaerated: WaterState | None
    feedwater: WaterState
    extraction_fraction: float
    w_turbine: float
    w_pumps: float
    w_net: float
    q_in: float
    q_out: float
    efficiency: float
    energy_residual: float


def rankine_cycle(P_main, T_main, P_cond, eta_t=1.0, eta_p=1.0, P_feed=None,
                  P_deaerator=None, water: Water = WATER) -> RankineResult:
    """Steady Rankine cycle.

    T_main=None gives dry saturated inlet steam. P_feed is the boiler-feed-pump
    discharge pressure (defaults to P_main). With P_deaerator set, turbine steam
    is extracted to bring condensate to saturation:  y = (h3 - h2)/(h6 - h2).
    """
    main = water.px(P_main, 1.0) if T_main is None else water.pt(P_main, T_main)
    if main.T < water.t_sat(P_main) - 1e-6:
        raise ValueError("Main steam temperature is below saturation")
    P_feed = P_main if P_feed is None else P_feed
    if P_feed < P_main:
        raise ValueError("Feed pressure must be at least main steam pressure")
    exhaust, w_full = expand_steam(main, P_cond, eta_t, water)
    cond = water.px(P_cond, 0.0)

    if P_deaerator is None:
        feed, wp = pump(cond, P_feed, eta_p, water)
        y, pumped, ext, dea, wt = 0.0, None, None, None, w_full
    else:
        if not P_cond < P_deaerator < P_main:
            raise ValueError("Deaerator pressure must lie between condenser and main steam")
        pumped, w1 = pump(cond, P_deaerator, eta_p, water)
        # Extraction point on the same eta_t expansion line from the inlet.
        ext, w_ext = expand_steam(main, P_deaerator, eta_t, water)
        dea = water.px(P_deaerator, 0.0)
        y = (dea.h - pumped.h) / (ext.h - pumped.h)
        feed, w2 = pump(dea, P_feed, eta_p, water)
        wp = (1 - y) * w1 + w2
        wt = y * w_ext + (1 - y) * w_full

    q_in = main.h - feed.h
    q_out = (1 - y) * (exhaust.h - cond.h)
    w_net = wt - wp
    return RankineResult(main, exhaust, cond, pumped, ext, dea, feed, y, wt, wp, w_net,
                         q_in, q_out, w_net / q_in, q_in - q_out - w_net)
