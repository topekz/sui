import math

import pytest

from config import CCGT_PATH, PlantConfig
from equipment.condenser import Condenser
from equipment.cooling_system import AirCoolerFans
from equipment.gas_turbine import Ambient, GasTurbine, OperatingLimitError
from equipment.generator import Generator
from equipment.pumps import CentrifugalPump
from equipment.steam_turbine import SteamTurbine
from thermodynamics.properties import WATER

ISO = Ambient(288.15, 101325, 0.6)
HOT = Ambient(308.15, 101325, 0.6)


@pytest.fixture(scope="module")
def cfg():
    return PlantConfig.load(CCGT_PATH)


@pytest.fixture(scope="module")
def gt(cfg):
    return GasTurbine(cfg)


def test_gt_reproduces_rating_without_duct_losses(cfg):
    s = GasTurbine(cfg.with_values(gt__dp_inlet=0, gt__dp_exhaust=0)).full_load(ISO)
    assert s.P_electric == pytest.approx(cfg["gt.P_electric"], rel=1e-6)
    assert s.T_exhaust == pytest.approx(cfg["gt.T_exhaust"], abs=1e-3)
    assert s.pressure_ratio == pytest.approx(cfg["gt.pressure_ratio"], rel=1e-6)


@pytest.mark.parametrize("amb", [ISO, HOT])
def test_gt_first_law_at_part_load(gt, amb):
    s = gt.at_load(amb, 0.65)
    comb = gt.combustor
    h_in = s.m_air * amb.air.h(amb.T) + s.m_fuel * comb.fuel.h(comb.T_fuel)
    assert h_in - s.m_exhaust * s.exhaust.h(s.T_exhaust) == pytest.approx(s.P_shaft + s.combustion_loss, rel=1e-8)


def test_gt_load_control_sequence(gt):
    s = {L: gt.at_load(ISO, L) for L in (1, 0.95, 0.8, 0.6, 0.4)}
    assert all(v.P_electric == pytest.approx(L * s[1].P_electric, rel=1e-6) for L, v in s.items())
    assert s[0.95].T3 == pytest.approx(gt.T3_max, abs=1e-3)  # firing temperature held first
    assert s[0.8].T_exhaust == pytest.approx(gt.T_exhaust_max, abs=1e-3)  # then exhaust temperature
    assert s[0.4].igv == gt.igv_min and s[0.4].T_exhaust < s[0.6].T_exhaust  # then fuel only
    eff = [s[L].efficiency for L in (1, 0.8, 0.6, 0.4)]
    assert eff == sorted(eff, reverse=True)


def test_gt_hot_day_loses_flow_power_and_efficiency(gt):
    a, b = gt.full_load(ISO), gt.full_load(HOT)
    assert b.m_air < a.m_air and b.P_electric < a.P_electric and b.efficiency < a.efficiency
    assert b.T_exhaust > a.T_exhaust


def test_surge_limit_closes_vanes_only_in_hot_air(gt):
    amb = lambda T: Ambient(T + 273.15, 101325, 0.6)
    assert gt.igv_max(amb(-10)) == gt.igv_max(amb(30)) == 1
    assert gt.igv_min <= gt.igv_max(amb(45)) < gt.igv_max(amb(38)) < 1
    assert gt.at_load(amb(40), 0.8).igv < gt.full_load(amb(40)).igv


def test_ambient_response_follows_published_curve():
    from validation.stage2_verification import ambient_comparison
    rows = ambient_comparison()
    assert all(abs(float(r[3])) < 3 for r in rows)
    assert all(abs(float(r[6])) < 2.5 for r in rows if r[6] != "-")


def test_gt_rejects_impossible_requests(gt):
    with pytest.raises(OperatingLimitError):
        gt.run(ISO, 2.0, 0.3)
    for f in (0, 1.2):
        with pytest.raises(OperatingLimitError):
            gt.at_load(ISO, f)


def test_generator_design_and_no_load_loss():
    g = Generator(100.0, 0.99, 0.98)
    assert g.electric(100.0) == pytest.approx(100 * 0.99 * 0.98)
    assert g.electric(0.0) == pytest.approx(-(1 + 0.99))  # 1 % mechanical + half of 1.98


def test_pump_curve_and_affinity_laws():
    p = CentrifugalPump(10, 1e6, 1000, 0.8, 0.95, 1.25)
    d = p.run(10)
    assert (d.dp, d.efficiency) == (pytest.approx(1e6), pytest.approx(0.8))
    assert d.P_shaft == pytest.approx(10 * 1e6 / 1000 / 0.8)
    h = p.run(5, 0.5)
    assert h.dp == pytest.approx(d.dp / 4) and h.P_shaft == pytest.approx(d.P_shaft / 8)
    assert p.run(0).dp == pytest.approx(1.25e6) and p.run(0).P_shaft == pytest.approx(10 * 1.25e6 / 1000 / 1.6)
    assert p.run(3).P_shaft < d.P_shaft
    with pytest.raises(ValueError):
        p.run(25)


def test_condenser_sizing_and_response():
    c = Condenser.size(80e6, 315.0, 288.0, 18.0, 0.6)
    assert c.condensing_temperature(80e6, 288.0) == pytest.approx(315.0)
    assert c.condensing_temperature(40e6, 288.0) == pytest.approx(288 + 13.5)  # rise proportional to duty
    assert c.condensing_temperature(80e6, 288.0, 0.7) > 315 < c.condensing_temperature(80e6, 288.0, 1, 0.8)
    with pytest.raises(ValueError):
        Condenser.size(80e6, 300.0, 288.0, 18.0, 0.6)


def test_fan_laws():
    f = AirCoolerFans.size(4e6, 288.15, 101325, 120, 0.6)
    assert f.flow_ratio(288.15, 101325) == pytest.approx(1)
    assert f.flow_ratio(308.15, 101325) == pytest.approx(288.15 / 308.15, rel=1e-6)
    assert f.power(288.15, 101325, 0.5) == pytest.approx(f.power(288.15, 101325) / 8)


@pytest.fixture(scope="module")
def st():
    h, l = WATER.pt(80e5, 803.15), WATER.pt(7e5, 523.15)
    return SteamTurbine(33, h.h, 80e5, 5, l.h, 7e5, 8e3, 0.87, 0.87, 0.8, 0.99, 0.98), h.h, l.h


def test_steam_turbine_design_and_energy_balance(st):
    t, h, l = st
    s = t.run(33, h, 5, l, 8e3)
    assert s.P_hp_inlet == pytest.approx(80e5, rel=1e-6) and s.P_lp_inlet == pytest.approx(7e5, rel=1e-6)
    assert s.P_shaft == pytest.approx(33 * h + 5 * l - 38 * s.exhaust.h, rel=1e-9)
    assert s.P_electric == pytest.approx(s.P_shaft * 0.99 * 0.98)


def test_steam_turbine_sliding_pressure_is_nearly_proportional_to_flow(st):
    t, h, l = st
    s = t.run(16.5, h, 2.5, l, 8e3)
    assert s.P_hp_inlet == pytest.approx(40e5, rel=0.03) and s.P_lp_inlet == pytest.approx(3.5e5, rel=0.03)


def test_baumann_lowers_efficiency_only_when_wet(st):
    t, h, l = st
    s = t.run(33, h, 5, l, 8e3)
    y = 1 - s.exhaust.x
    assert s.eta_hp == pytest.approx(0.87)
    assert s.eta_lp == pytest.approx(0.87 * (1 - 0.8 * y / 2), rel=1e-6)  # inlet of LP section is dry


def test_vacuum_loss_costs_power(st):
    t, h, l = st
    assert t.run(33, h, 5, l, 16e3).P_shaft < t.run(33, h, 5, l, 8e3).P_shaft
