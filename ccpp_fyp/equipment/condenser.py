"""Condenser with a single-phase coolant (air or water).

Isothermal condensation:  T_c = T_in + Q / (eps C),  eps = 1 - exp(-UA/C),  C = m cp
"""
from __future__ import annotations

import math
from dataclasses import dataclass

from thermodynamics.properties import WATER


@dataclass(frozen=True)
class Condenser:
    C_design: float  # W/K, coolant heat capacity rate
    UA_design: float  # W/K
    ua_exponent: float  # UA ~ (coolant flow)^n

    @classmethod
    def size(cls, Q: float, T_cond: float, T_coolant: float, rise: float, ua_exponent: float) -> "Condenser":
        itd = T_cond - T_coolant
        if not 0 < rise < itd:
            raise ValueError("Coolant temperature rise must be between 0 and T_cond - T_coolant")
        C = Q / rise
        return cls(C, -C * math.log(1 - rise / itd), ua_exponent)

    def condensing_temperature(self, Q: float, T_coolant: float, flow_ratio: float = 1.0,
                               cleanliness: float = 1.0) -> float:
        if flow_ratio <= 0:
            raise ValueError("Condenser needs coolant flow")
        C = self.C_design * flow_ratio
        eps = 1 - math.exp(-self.UA_design * flow_ratio**self.ua_exponent * cleanliness / C)
        return T_coolant + Q / (eps * C)

    def pressure(self, *args, **kwargs) -> float:
        return WATER.p_sat(self.condensing_temperature(*args, **kwargs))
