"""Coolant movers for the condenser: air-cooler fans, or cooling-water pumps
(use equipment.pumps.CentrifugalPump for the latter)."""
from __future__ import annotations

from dataclasses import dataclass

from thermodynamics.properties import DRY_AIR


@dataclass(frozen=True)
class AirCoolerFans:
    """Constant volume flow at a given speed; affinity laws  Q ~ n, dp ~ rho n^2, P ~ rho n^3."""

    V_design: float  # m3/s
    dp_design: float  # Pa
    rho_design: float
    eta: float

    @classmethod
    def size(cls, C_design: float, T_air: float, P_air: float, dp: float, eta: float) -> "AirCoolerFans":
        rho = DRY_AIR.rho(T_air, P_air)
        return cls(C_design / DRY_AIR.cp(T_air) / rho, dp, rho, eta)

    def flow_ratio(self, T_air: float, P_air: float, speed: float = 1.0) -> float:
        """Air mass flow relative to design."""
        return DRY_AIR.rho(T_air, P_air) / self.rho_design * speed

    def power(self, T_air: float, P_air: float, speed: float = 1.0) -> float:
        """W electrical"""
        return (self.V_design * self.dp_design / self.eta
                * DRY_AIR.rho(T_air, P_air) / self.rho_design * speed**3)
