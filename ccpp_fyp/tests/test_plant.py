import pytest

import main
from config import PlantConfig
from thermodynamics.energy_balance import design_plant
from validation.stage1_verification import collect


@pytest.fixture(scope="module")
def cfg():
    return PlantConfig.load()


@pytest.mark.parametrize("changes", [{}, {"cw__T_inlet": 30}, {"gt__cooling_fraction": 12}, {"steam__P_main": 50},
                                     {"site__T_ambient": 30, "fuel__T_supply": 30}, {"hrsg__blowdown": 5}])
def test_energy_closes(cfg, changes):
    assert abs(design_plant(cfg.with_values(**changes)).closure_error) < 1e-9


def test_loss_free_gt_reproduces_rating(cfg):
    g = design_plant(cfg.with_values(gt__dp_inlet=0, gt__dp_exhaust=0)).gt
    assert g.P_electric == pytest.approx(cfg["gt.P_electric"])
    assert g.T_exhaust == pytest.approx(cfg["gt.T_exhaust"], abs=0.01)


def test_duct_losses_cost_power_and_raise_exhaust_temperature(cfg):
    g = design_plant(cfg).gt
    assert g.P_electric < cfg["gt.P_electric"] and g.T_exhaust > cfg["gt.T_exhaust"]


def test_warm_cooling_water_costs_steam_turbine_power(cfg):
    a, b = design_plant(cfg), design_plant(cfg.with_values(cw__T_inlet=30))
    assert b.P_condenser > a.P_condenser and b.P_st_electric < a.P_st_electric


def test_config_documentation_and_limits(cfg):
    assert all(p.basis and p.description for p in cfg.parameters.values())
    with pytest.raises(ValueError):
        cfg.with_values(gt__eta_c=120)
    with pytest.raises(KeyError):
        cfg.with_values(nope=1)


@pytest.mark.parametrize("check", collect(), ids=lambda c: f"{c.group}-{c.quantity}")
def test_verification(check):
    assert check.passed, f"{check.error_pct:.4f} %"


def test_cli(capsys):
    assert main.main(["--set", "cw.T_inlet=30"]) == 0
    assert "Net efficiency" in capsys.readouterr().out
    assert main.main(["--set", "nope=1"]) == 2
    assert main.main(["--set", "steam.T_main=600"]) == 2  # hotter than the exhaust gas
