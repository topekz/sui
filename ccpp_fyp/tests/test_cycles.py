from dataclasses import replace

import pytest

from config import PlantConfig
from thermodynamics.brayton_cycle import (air_standard_cycle, compress, expand, fuel_flow_from_first_law,
                                          gas_turbine_cycle)
from thermodynamics.combustion_chemistry import (CombustionError, combustion_products, far_for_temperature,
                                                 flame_temperature, stoichiometric_far)
from thermodynamics.energy_balance import gt_inputs_from_config
from thermodynamics.properties import DRY_AIR, GasMixture
from thermodynamics.rankine_cycle import rankine_cycle

CH4 = GasMixture({"CH4": 1})


@pytest.fixture
def gt():
    return gt_inputs_from_config(PlantConfig.load())


def test_combustion_conserves_elements():
    far = 0.03
    fuel = GasMixture({"CH4": 0.9, "C2H6": 0.05, "N2": 0.05})
    n = combustion_products(DRY_AIR, fuel, far).moles_per_kg()
    atoms = {"C": {"CO2": 1, "CH4": 1, "C2H6": 2}, "H": {"H2O": 2, "CH4": 4, "C2H6": 6},
             "O": {"O2": 2, "CO2": 2, "H2O": 1}, "N": {"N2": 2}}
    for a in atoms.values():
        before = sum(a.get(k, 0) * v for k, v in DRY_AIR.moles_per_kg().items())
        before += far * sum(a.get(k, 0) * v for k, v in fuel.moles_per_kg().items())
        assert (1 + far) * sum(a.get(k, 0) * v for k, v in n.items()) == pytest.approx(before, rel=1e-6)  # molar-mass rounding


def test_stoichiometric_methane():
    assert 1 / stoichiometric_far(DRY_AIR, CH4) == pytest.approx(17.2, abs=0.1)


def test_flame_temperature_round_trip_and_limits():
    far = far_for_temperature(DRY_AIR, 700, CH4, 300, 1600)
    assert flame_temperature(DRY_AIR, 700, CH4, 300, far)[0] == pytest.approx(1600)
    with pytest.raises(CombustionError):
        far_for_temperature(DRY_AIR, 700, CH4, 300, 3500)
    with pytest.raises(CombustionError):
        combustion_products(DRY_AIR, CH4, 0.08)


@pytest.mark.parametrize("far", [0.015, 0.025, 0.030])
def test_flame_temperature_against_cantera(far):
    """Optional check. Cantera uses the same TM-4513 data and product species;
    full equilibrium (NO, OH, CO) is a few kelvin cooler: see MATHEMATICAL_MODEL.md."""
    ct = pytest.importorskip("cantera")
    keep = {"N2", "O2", "Ar", "CO2", "H2O", "CH4"}
    gas = ct.Solution(thermo="ideal-gas",
                      species=[s for s in ct.Species.list_from_file("nasa_gas.yaml") if s.name in keep])
    # constant="HP": a combustor mixes at constant enthalpy, not Cantera's default constant U, V
    a, f = (ct.Quantity(gas, mass=m, constant="HP") for m in (1, far))
    a.TPX = 700, 15e5, DRY_AIR.x
    f.TPX = 300, 15e5, "CH4:1"
    mix = a + f
    mix.equilibrate("HP")
    assert flame_temperature(DRY_AIR, 700, CH4, 300, far)[0] == pytest.approx(mix.T, abs=0.05)


def test_compression_expansion_reversible():
    T2, wc = compress(DRY_AIR, 300, 15, 1.0)
    T1, wt = expand(DRY_AIR, T2, 15, 1.0)
    assert (T1, wt) == (pytest.approx(300), pytest.approx(wc))


def test_irreversibility_raises_entropy():
    T2, _ = compress(DRY_AIR, 300, 15, 0.85)
    assert DRY_AIR.s(T2, 15e5) > DRY_AIR.s(300, 1e5)
    T4, _ = expand(DRY_AIR, 1500, 15, 0.85)
    assert DRY_AIR.s(T4, 1e5) > DRY_AIR.s(1500, 15e5)


def test_cycle_below_carnot():
    assert air_standard_cycle(300, 1300, 8).efficiency < 1 - 300 / 1300


def test_gt_first_law_and_mass(gt):
    for phi in (0.0, 0.12):
        r = gas_turbine_cycle(replace(gt, cooling_fraction=phi, T3=1500.0))
        assert abs(r.energy_residual) < 1e-9 * r.fuel_power
        assert r.m_air + r.m_fuel == pytest.approx(r.m_exhaust)


def test_first_law_fuel_agrees_with_component_model(gt):
    r = gas_turbine_cycle(gt)
    assert fuel_flow_from_first_law(gt, r.P_electric, r.T_exhaust) == pytest.approx(r.m_fuel, rel=1e-6)


def test_gt_trends(gt):
    base = gas_turbine_cycle(gt)
    hot = gas_turbine_cycle(replace(gt, T3=gt.T3 + 50))
    assert hot.P_electric > base.P_electric and hot.T_exhaust > base.T_exhaust
    assert gas_turbine_cycle(replace(gt, eta_c=gt.eta_c - 0.03)).efficiency < base.efficiency


def test_rankine_trends_and_closure():
    base = rankine_cycle(80e5, 783.15, 5e3, 0.86, 0.78)
    assert abs(base.energy_residual) < 1e-3
    assert rankine_cycle(80e5, 783.15, 8e3, 0.86, 0.78).w_net < base.w_net
    dea = rankine_cycle(80e5, 783.15, 5e3, 0.86, 0.78, P_deaerator=1.5e5)
    assert abs(dea.energy_residual) < 1e-3
    assert dea.efficiency > base.efficiency  # regeneration
    assert dea.main_steam.s < dea.extraction.s < dea.exhaust.s


@pytest.mark.parametrize("args,kw", [((80e5, 500, 5e3), {}), ((80e5, 783.15, 5e3), {"eta_t": 1.1}),
                                     ((80e5, 783.15, 5e3), {"P_deaerator": 90e5}),
                                     ((80e5, 783.15, 5e3), {"P_feed": 70e5})])
def test_rankine_rejects_bad_input(args, kw):
    with pytest.raises(ValueError):
        rankine_cycle(*args, **kw)
