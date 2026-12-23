"""Shaft-to-terminal losses of a turbine-generator at constant speed."""
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Generator:
    """L = L_mech + L_gen (1 + x^2)/2,  x = shaft power / design shaft power.

    Bearing, windage and core losses do not depend on load; copper loss varies
    with current squared. Half the design generator loss is assumed fixed.
    """

    P_shaft_design: float
    eta_mech: float
    eta_gen: float

    def electric(self, P_shaft: float) -> float:
        x = P_shaft / self.P_shaft_design
        mech = (1 - self.eta_mech) * self.P_shaft_design
        gen = (1 - self.eta_gen) * self.eta_mech * self.P_shaft_design
        return P_shaft - mech - gen * (1 + x * x) / 2
