"""Axial compressor at constant speed with variable inlet guide vanes."""
from __future__ import annotations

import math
from dataclasses import dataclass

from thermodynamics.brayton_cycle import compress
from thermodynamics.properties import GasMixture


@dataclass(frozen=True)
class Compressor:
    """Corrected flow  m sqrt(R T1)/P1  relative to design:

        phi = igv * (sqrt(R_d T1_d) / sqrt(R T1)) ** k

    `igv` is the guide-vane flow fraction (1 = open). The speed lines are taken
    as vertical: flow does not depend on pressure ratio.
    """

    m_design: float
    T1_design: float
    P1_design: float
    R_design: float
    eta_design: float
    speed_exponent: float
    eta_curvature: float

    def flow_ratio(self, air: GasMixture, T1: float, igv: float) -> float:
        return igv * math.sqrt(self.R_design * self.T1_design / (air.R * T1)) ** self.speed_exponent

    def mass_flow(self, air: GasMixture, T1: float, P1: float, igv: float) -> float:
        return (self.m_design * self.flow_ratio(air, T1, igv) * P1 / self.P1_design
                * math.sqrt(self.R_design * self.T1_design / (air.R * T1)))

    def efficiency(self, phi: float) -> float:
        return self.eta_design * (1 - self.eta_curvature * (1 - phi) ** 2)

    def outlet(self, air, T1, pressure_ratio, igv) -> tuple[float, float, float]:
        """(T2, specific work, efficiency)"""
        eta = self.efficiency(self.flow_ratio(air, T1, igv))
        T2, w = compress(air, T1, pressure_ratio, eta)
        return T2, w, eta
