import pytest

import main
from config import CCGT_PATH, PlantConfig
from equipment.gas_turbine import Ambient
from simulation.plant_model import PlantModel
from thermodynamics.properties import WATER

AMB = lambda T: Ambient(T + 273.15, 101325, 0.6)


@pytest.fixture(scope="module")
def plant():
    return PlantModel()


@pytest.fixture(scope="module")
def water_plant():
    return PlantModel(cooling="water")


@pytest.fixture(scope="module")
def full(plant):
    return plant.solve()


def test_design_point_reproduced(plant, full):
    c = plant.c
    assert full.P_hp_line == pytest.approx(c["steam.P_main"], rel=1e-6)
    assert full.T_hp_steam == pytest.approx(c["steam.T_main"], abs=1e-3)
    assert full.hrsg.T_lp_steam == pytest.approx(c["steam.T_lp"], abs=1e-3)
    assert full.T_condensing - full.ambient.T == pytest.approx(c["cond.itd"], abs=1e-3)
    assert not full.warnings


@pytest.mark.parametrize("T,load,n", [(15, 1, 2), (33, 0.8, 2), (40, 0.6, 1), (5, 1, 1), (15, 0.4, 2), (-5, 1, 2)])
def test_energy_and_water_balance(plant, T, load, n):
    s = plant.solve(load, AMB(T), n)
    assert abs(s.closure_error) < 1e-8
    feed = (s.m_hp - s.m_spray + s.m_lp) * (1 + plant.blowdown) + s.m_spray
    assert s.m_condensate + s.m_pegging + s.m_makeup == pytest.approx(feed, rel=1e-6)
    assert all(a >= b for a, b in zip(s.hrsg.T_gas, s.hrsg.T_gas[1:]))  # gas only cools


def test_gt_load_change_propagates(plant, full):
    s = plant.solve(0.6)
    assert s.gt.m_fuel < full.gt.m_fuel and s.gt.m_exhaust < full.gt.m_exhaust
    assert s.hrsg.Q_total < full.hrsg.Q_total and s.m_hp < full.m_hp
    assert s.P_hp_line < full.P_hp_line and s.st.P_electric < full.st.P_electric
    assert s.P_net < full.P_net and s.eta_net < full.eta_net


def test_spray_limits_steam_temperature(plant):
    s = plant.solve(0.6, AMB(33))
    assert s.m_spray > 0 and s.hrsg.T_hp_steam > plant.T_hp_max
    assert s.T_hp_steam == pytest.approx(plant.T_hp_max, abs=1e-3)


def test_one_train_gives_better_vacuum_and_about_half_steam_power(plant, full):
    s = plant.solve(n_running=1)
    assert s.st.P_exhaust < full.st.P_exhaust
    assert 0.45 < s.st.P_electric / full.st.P_electric < 0.55


def test_minimum_pressure_held_at_low_load(plant):
    s = plant.solve(0.6, n_running=1)
    assert s.P_hp_line == pytest.approx(plant.P_hp_min) and s.st.P_hp_inlet < plant.P_hp_min


def test_fouling_and_fan_speed(plant, full):
    assert plant.solve(condenser_cleanliness=0.7).st.P_exhaust > full.st.P_exhaust
    slow = plant.solve(coolant_speed=0.7)
    assert slow.st.P_exhaust > full.st.P_exhaust and slow.P_cooling < 0.4 * full.P_cooling


def test_water_cooled_plant_responds_to_cooling_water(plant, water_plant):
    a, b = (water_plant.solve(T_cooling_water=T + 273.15) for T in (15, 30))
    assert b.st.P_exhaust > a.st.P_exhaust and b.st.P_electric < a.st.P_electric
    assert abs(b.closure_error) < 1e-8
    assert (a.gt.P_electric, a.gt.T_exhaust) == (b.gt.P_electric, b.gt.T_exhaust)  # the gas turbine does not see the cooling water
    with pytest.raises(ValueError):
        plant.solve(T_cooling_water=300.0)


def test_bad_arguments(plant):
    with pytest.raises(ValueError):
        plant.solve(n_running=3)
    with pytest.raises(ValueError):
        PlantModel(cooling="tower")


def test_config_extends_base():
    c = PlantConfig.load(CCGT_PATH)
    assert c["gt.P_electric"] == PlantConfig.load()["gt.P_electric"]
    assert all(p.basis and p.description for p in c.parameters.values())
    assert c["cond.fan_dp"] == 120


def test_command_line(capsys):
    assert main.main(["--plant", "--load", "70", "--ambient", "30", "--trains", "1", "--cooling", "water"]) == 0
    assert "Net heat rate" in capsys.readouterr().out
    assert main.main(["--plant", "--load", "0"]) == 2
