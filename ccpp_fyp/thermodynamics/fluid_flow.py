"""Incompressible pipe flow and pump power (momentum/mechanical-energy balance)."""
from __future__ import annotations

import math

from scipy.optimize import brentq

G = 9.80665  # m/s2


def velocity(m_dot: float, rho: float, diameter: float) -> float:
    return m_dot / (rho * math.pi * diameter**2 / 4)


def friction_factor(reynolds: float, relative_roughness: float) -> float:
    """Darcy friction factor: 64/Re laminar (Re < 2300), else Colebrook-White.

    1/sqrt(f) = -2 log10( e/3.7D + 2.51/(Re sqrt(f)) )
    The 2300-4000 transition range uses the turbulent value (conservative).
    """
    if reynolds <= 0:
        raise ValueError("Reynolds number must be positive")
    if reynolds < 2300:
        return 64 / reynolds
    g = lambda y: y + 2 * math.log10(relative_roughness / 3.7 + 2.51 * y / reynolds)  # y = 1/sqrt(f)
    return brentq(g, 0.5, 50.0, xtol=1e-12) ** -2


def pipe_pressure_drop(m_dot, rho, mu, diameter, length, roughness, k_minor=0.0, dz=0.0) -> float:
    """Pa.  dp = (f L/D + K) rho V|V|/2 + rho g dz"""
    if m_dot == 0:
        return rho * G * dz
    V = velocity(abs(m_dot), rho, diameter)
    f = friction_factor(rho * V * diameter / mu, roughness / diameter)
    return math.copysign((f * length / diameter + k_minor) * rho * V**2 / 2, m_dot) + rho * G * dz


def pump_power(m_dot, dp, rho, eta_pump, eta_motor=1.0) -> float:
    """W.  P = m_dot dp / (rho eta_pump eta_motor)"""
    if not (0 < eta_pump <= 1 and 0 < eta_motor <= 1):
        raise ValueError("Pump and motor efficiency must be in (0, 1]")
    return m_dot * dp / (rho * eta_pump * eta_motor)
