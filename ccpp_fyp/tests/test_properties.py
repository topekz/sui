import pytest

from thermodynamics.properties import DRY_AIR, SPECIES, WATER, GasMixture, humid_air


@pytest.mark.parametrize("sp", SPECIES)
def test_polynomials_continuous_at_1000K(sp):
    g = GasMixture({sp: 1})
    for f in (g.cp, g.h, g.s0):
        assert f(1000 - 1e-7) == pytest.approx(f(1000), rel=2e-4)


@pytest.mark.parametrize("T", [250.0, 700.0, 1400.0])
def test_h_and_s_are_integrals_of_cp(T):
    d = 0.01
    assert (DRY_AIR.h(T + d) - DRY_AIR.h(T - d)) / (2 * d) == pytest.approx(DRY_AIR.cp(T), rel=1e-6)
    assert (DRY_AIR.s0(T + d) - DRY_AIR.s0(T - d)) / (2 * d) == pytest.approx(DRY_AIR.cp(T) / T, rel=1e-6)


def test_air_constants():
    assert DRY_AIR.M == pytest.approx(28.965e-3, rel=1e-4)
    assert DRY_AIR.gamma(300) == pytest.approx(1.4, abs=0.002)


def test_inverse_functions():
    assert DRY_AIR.T_from_h(DRY_AIR.h(1234.5)) == pytest.approx(1234.5)
    T2 = DRY_AIR.T_isentropic(300, 20)
    assert DRY_AIR.s(T2, 20e5) == pytest.approx(DRY_AIR.s(300, 1e5))


def test_humid_air_is_lighter():
    wet = humid_air(303.15, 101325, 1.0)
    assert wet.x["H2O"] == pytest.approx(WATER.p_sat(303.15) / 101325)
    assert wet.M < DRY_AIR.M


@pytest.mark.parametrize("bad", [{"XX": 1}, {"N2": -1, "O2": 2}, {}])
def test_bad_mixture_rejected(bad):
    with pytest.raises(ValueError):
        GasMixture(bad)


def test_out_of_range_temperature_rejected():
    with pytest.raises(ValueError):
        DRY_AIR.h(150)


def test_water_quality_only_when_two_phase():
    assert WATER.pt(80e5, 783.15).x is None
    assert WATER.ph(5e3, 2.2e6).x == pytest.approx(0.852, abs=0.01)
