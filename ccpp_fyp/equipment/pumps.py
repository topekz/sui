"""Centrifugal pump: quadratic head curve, affinity laws, parabolic efficiency."""
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class PumpState:
    dp: float  # Pa developed
    P_shaft: float  # W
    P_electric: float  # W
    dh: float  # J/kg rise in fluid enthalpy (all shaft power heats or lifts the fluid)
    efficiency: float


@dataclass(frozen=True)
class CentrifugalPump:
    """dp = n^2 dp0 - (dp0 - dp_d) q^2,   eta = eta_d (2 q/n - (q/n)^2),   q = Q/Q_d

    n is speed relative to design. At zero flow the shaft power tends to the
    finite limit  Q_d dp0 / (2 eta_d).
    """

    m_design: float
    dp_design: float
    rho: float
    eta_design: float
    eta_motor: float
    head_ratio: float  # shut-off over design

    def run(self, m: float, n: float = 1.0) -> PumpState:
        if n <= 0:
            return PumpState(0.0, 0.0, 0.0, 0.0, 0.0)
        q = m / self.m_design
        dp0 = self.head_ratio * self.dp_design
        dp = n * n * dp0 - (dp0 - self.dp_design) * q * q
        x = q / n
        if not 0 <= x < 1.9 or dp < 0:
            raise ValueError(f"Pump flow {m:.2f} kg/s is outside its curve at speed {n:.2f}")
        eta = self.eta_design * (2 * x - x * x)
        shaft = n * self.m_design * dp / (self.rho * self.eta_design * (2 - x))
        return PumpState(dp, shaft, shaft / self.eta_motor, shaft / m if m > 0 else 0.0, eta)
