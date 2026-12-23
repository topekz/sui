"""Combustor: pressure loss plus the Stage 1 complete-combustion energy balance."""
from __future__ import annotations

from dataclasses import dataclass

from thermodynamics.combustion_chemistry import flame_temperature
from thermodynamics.properties import GasMixture


@dataclass(frozen=True)
class Combustor:
    fuel: GasMixture
    T_fuel: float
    eta: float
    dp_fraction: float  # of inlet pressure, taken as constant

    def outlet(self, air: GasMixture, T2: float, P2: float, far: float) -> tuple[float, float, GasMixture]:
        """(T3, P3, combustion gas)"""
        T3, gas = flame_temperature(air, T2, self.fuel, self.T_fuel, far, self.eta)
        return T3, P2 * (1 - self.dp_fraction), gas
