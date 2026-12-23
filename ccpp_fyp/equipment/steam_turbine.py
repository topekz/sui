"""Condensing steam turbine with LP steam admission.

Stodola's ellipse for each section:  m = K sqrt((P_in^2 - P_out^2) / (P_in v_in))
Baumann wetness correction:          eta = eta_dry (1 - a (1 - x_mean))
"""
from __future__ import annotations

import math
from dataclasses import dataclass

from thermodynamics.properties import WATER, WaterState

from .generator import Generator

# CoolProp's (P, h) flash repeats only to about 4e-10, so tighter limits can cycle for ever.
_TOL = 2e-9


@dataclass(frozen=True)
class STState:
    P_hp_inlet: float  # after control valve, set by Stodola
    P_lp_inlet: float
    P_exhaust: float
    hp_exhaust: WaterState
    mixed: WaterState
    exhaust: WaterState
    eta_hp: float
    eta_lp: float
    P_shaft: float
    P_electric: float


def _section(inlet: WaterState, P_out: float, eta_dry: float, a: float) -> tuple[WaterState, float]:
    """(outlet, efficiency). Mean moisture = average of inlet and outlet moisture."""
    ideal = inlet.h - WATER.ps(P_out, inlet.s).h
    y_in = 0.0 if inlet.x is None else 1 - inlet.x
    eta = eta_dry
    for _ in range(40):
        out = WATER.ph(P_out, inlet.h - eta * ideal)
        y = (y_in + (0.0 if out.x is None else 1 - out.x)) / 2
        new = eta_dry * (1 - a * y)
        if abs(new - eta) < 1e-11:
            break
        eta = new
    return out, eta


def _inlet_pressure(m: float, K: float, h: float, P_out: float, guess: float) -> float:
    P = guess
    for _ in range(60):
        new = math.sqrt(P_out**2 + (m / K) ** 2 * P / WATER.ph(P, h).rho)
        if abs(new / P - 1) < _TOL:
            return new
        P = new
    raise RuntimeError("Stodola inlet pressure did not converge")


class SteamTurbine:
    def __init__(self, m_hp, h_hp, P_hp, m_lp, h_lp, P_lp, P_exhaust, eta_hp, eta_lp, baumann, eta_mech, eta_gen):
        self.eta_hp, self.eta_lp, self.baumann = eta_hp, eta_lp, baumann
        self.P_hp_design, self.P_lp_design = P_hp, P_lp
        inlet = WATER.ph(P_hp, h_hp)
        out, _ = _section(inlet, P_lp, eta_hp, baumann)
        mixed = WATER.ph(P_lp, (m_hp * out.h + m_lp * h_lp) / (m_hp + m_lp))
        self.K_hp = m_hp / math.sqrt((P_hp**2 - P_lp**2) * inlet.rho / P_hp)
        self.K_lp = (m_hp + m_lp) / math.sqrt((P_lp**2 - P_exhaust**2) * mixed.rho / P_lp)
        self.generator = None
        shaft = self.run(m_hp, h_hp, m_lp, h_lp, P_exhaust).P_shaft
        self.generator = Generator(shaft, eta_mech, eta_gen)

    def run(self, m_hp, h_hp, m_lp, h_lp, P_exhaust) -> STState:
        """Pressures needed to pass the given flows, and the resulting power.

        Control-valve throttling is isenthalpic, so h_hp and h_lp may be taken
        upstream of the valves.
        """
        m = m_hp + m_lp
        P_lp, P_hp = self.P_lp_design, self.P_hp_design
        for _ in range(60):
            P_hp = _inlet_pressure(m_hp, self.K_hp, h_hp, P_lp, P_hp)
            inlet = WATER.ph(P_hp, h_hp)
            out, eta_hp = _section(inlet, P_lp, self.eta_hp, self.baumann)
            h_mix = (m_hp * out.h + m_lp * h_lp) / m
            new = _inlet_pressure(m, self.K_lp, h_mix, P_exhaust, P_lp)
            done = abs(new / P_lp - 1) < 10 * _TOL
            P_lp = new
            if done:
                break
        else:
            raise RuntimeError("Steam turbine pressures did not converge")
        mixed = WATER.ph(P_lp, h_mix)
        exhaust, eta_lp = _section(mixed, P_exhaust, self.eta_lp, self.baumann)
        shaft = m_hp * (h_hp - out.h) + m * (h_mix - exhaust.h)
        el = self.generator.electric(shaft) if self.generator else shaft
        return STState(P_hp, P_lp, P_exhaust, out, mixed, exhaust, eta_hp, eta_lp, shaft, el)
