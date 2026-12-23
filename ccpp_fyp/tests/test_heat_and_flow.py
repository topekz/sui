import math

import pytest

from thermodynamics.fluid_flow import G, friction_factor, pipe_pressure_drop, pump_power
from thermodynamics.heat_transfer import (TemperatureCrossError, design_single_pressure_hrsg, effectiveness, lmtd)
from thermodynamics.properties import DRY_AIR, WATER


def test_lmtd():
    assert lmtd(20, 20) == 20
    assert lmtd(100, 50) == pytest.approx(50 / math.log(2))
    assert lmtd(20, 20 + 1e-4) == pytest.approx(20, abs=1e-3)
    with pytest.raises(TemperatureCrossError):
        lmtd(10, -1)


def test_ntu_and_lmtd_methods_agree():
    UA, Ch, Cc, Th, Tc = 5000.0, 2000.0, 3000.0, 500.0, 300.0
    Q = effectiveness(UA / Ch, Ch / Cc) * Ch * (Th - Tc)
    assert UA * lmtd(Th - (Tc + Q / Cc), (Th - Q / Ch) - Tc) == pytest.approx(Q)
    assert effectiveness(2, 0) == pytest.approx(1 - math.exp(-2))
    assert effectiveness(2, 1) == pytest.approx(2 / 3)


def hrsg(**kw):
    a = dict(gas=DRY_AIR, m_gas=130, T_gas_in=814.15, T_ambient=288.15, P_drum=84e5, P_steam=80e5, T_steam=783.15,
             h_feed=WATER.pt(92e5, 385).h, pinch=10, approach=6, casing_loss=0.005, blowdown=0.01)
    return design_single_pressure_hrsg(**{**a, **kw})


def test_hrsg_closure_and_ordering():
    d = hrsg()
    assert abs(d.energy_residual) < 1e-6 * d.Q_total
    assert d.T_gas_in > d.T_gas_evap_in > d.T_gas_pinch > d.T_stack
    assert d.m_feed == pytest.approx(d.m_steam + d.m_blowdown)


def test_hrsg_trends():
    d = hrsg()
    assert hrsg(T_gas_in=840).m_steam > d.m_steam
    assert hrsg(pinch=20).m_steam < d.m_steam
    assert hrsg(P_drum=63e5, P_steam=60e5).m_steam > d.m_steam
    with pytest.raises(TemperatureCrossError):
        hrsg(T_gas_in=780)


def test_friction():
    assert friction_factor(1000, 0.01) == 0.064
    f = friction_factor(1e5, 1e-3)
    assert 1 / math.sqrt(f) == pytest.approx(-2 * math.log10(1e-3 / 3.7 + 2.51 / (1e5 * math.sqrt(f))))


def test_pressure_drop_and_pump():
    a = (998, 1e-3, 0.3, 100, 4.5e-5)
    assert pipe_pressure_drop(200, *a) / pipe_pressure_drop(100, *a) == pytest.approx(4, rel=0.1)
    assert pipe_pressure_drop(-100, *a) == -pipe_pressure_drop(100, *a)
    assert pipe_pressure_drop(0, *a, dz=10) == pytest.approx(998 * G * 10)
    assert pump_power(100, 1e6, 1000, 0.8) == pytest.approx(125e3)
