"""Plant design-point heat balance: GT + HRSG + ST + condenser + pumps.

Steady state only. It fixes the design quantities (flows, UA values, calibrated
GT parameters) that the Stage 2 equipment models and Stage 3 dynamics start from.
"""
from __future__ import annotations

from dataclasses import dataclass, replace

from config import PlantConfig

from .brayton_cycle import GasTurbineInputs, GasTurbineResult, calibrate_to_rating, gas_turbine_cycle
from .fluid_flow import pump_power
from .heat_transfer import HRSGDesign, design_single_pressure_hrsg
from .properties import WATER, GasMixture, humid_air
from .rankine_cycle import RankineResult, rankine_cycle


@dataclass(frozen=True)
class PlantDesign:
    gt_inputs: GasTurbineInputs
    gt: GasTurbineResult
    hrsg: HRSGDesign
    steam: RankineResult
    P_st_shaft: float  # W
    P_st_electric: float  # W, generator terminals
    P_pumps_electric: float  # W, condensate + feed + cooling water
    P_gross: float
    P_net: float
    eta_gross: float
    eta_net: float
    P_condenser: float  # Pa
    Q_condenser: float  # W
    m_cooling_water: float  # kg/s
    ledger: dict[str, float]  # W, where the energy entering the plant goes

    @property
    def energy_in(self) -> float:
        return self.gt.fuel_power

    @property
    def closure_error(self) -> float:
        """Unaccounted energy / fuel energy."""
        return (self.energy_in - sum(self.ledger.values())) / self.energy_in


def gt_inputs_from_config(c: PlantConfig) -> GasTurbineInputs:
    T, P = c["site.T_ambient"], c["site.P_ambient"]
    fuel = GasMixture({s: c[f"fuel.x_{s}"] for s in ("CH4", "C2H6", "C3H8", "CO2", "N2")})
    return GasTurbineInputs(
        air=humid_air(T, P, c["site.relative_humidity"]), fuel=fuel, T_ambient=T, P_ambient=P,
        T_fuel=c["fuel.T_supply"], m_exhaust=c["gt.m_exhaust"], pressure_ratio=c["gt.pressure_ratio"],
        T3=1600.0, eta_t=0.88,  # initial values only: calibrate_to_rating replaces both
        eta_c=c["gt.eta_c"], eta_b=c["gt.eta_b"], cooling_fraction=c["gt.cooling_fraction"],
        dp_inlet=c["gt.dp_inlet"], dp_combustor_fraction=c["gt.dp_combustor"], dp_exhaust=c["gt.dp_exhaust"],
        eta_mech=c["gt.eta_mech"], eta_gen=c["gt.eta_gen"])


def installed_gt(c: PlantConfig) -> GasTurbineInputs:
    """Calibrate at rating conditions, then apply the site duct losses.

    Published ratings exclude intake and exhaust losses. The fitted T3 and
    turbine efficiency are kept, and exhaust flow falls with compressor inlet
    pressure (constant corrected flow and pressure ratio).
    """
    site = gt_inputs_from_config(c)
    rated = calibrate_to_rating(replace(site, dp_inlet=0.0, dp_exhaust=0.0), c["gt.P_electric"], c["gt.T_exhaust"])
    return replace(rated, dp_inlet=site.dp_inlet, dp_exhaust=site.dp_exhaust,
                   m_exhaust=site.m_exhaust * (1 - site.dp_inlet / site.P_ambient))


def design_plant(c: PlantConfig) -> PlantDesign:
    gt_in = installed_gt(c)
    gt = gas_turbine_cycle(gt_in)

    # Condenser: Psat at (cooling-water inlet + rise + terminal difference)
    P_cond = WATER.p_sat(c["cw.T_inlet"] + c["cw.rise"] + c["cond.ttd"])
    P_main = c["steam.P_main"]
    P_drum = P_main * (1 + c["hrsg.dp_superheater"])
    P_feed = P_drum * (1 + c["hrsg.dp_economizer"])
    cyc = rankine_cycle(P_main, c["steam.T_main"], P_cond, c["st.eta_s"], c["pump.eta"], P_feed, c["dea.P"])
    hrsg = design_single_pressure_hrsg(
        gt.exhaust, gt.m_exhaust, gt.T_exhaust, gt.T1, P_drum, P_main, c["steam.T_main"], cyc.feedwater.h,
        c["hrsg.pinch"], c["hrsg.approach"], c["hrsg.casing_loss"], c["hrsg.blowdown"])

    # Blowdown is replaced by make-up at condensate temperature, so condensate
    # flow, deaerator steam and feed pump all scale with FEED flow.
    ms, mf = hrsg.m_steam, hrsg.m_feed
    y = cyc.extraction_fraction
    m_ext, m_cond_pumped = y * mf, (1 - y) * mf
    m_exh = ms - m_ext
    st_shaft = ms * cyc.main_steam.h - m_ext * cyc.extraction.h - m_exh * cyc.exhaust.h
    st_loss = 1 - c["st.eta_mech"] * c["st.eta_gen"]
    st_el = st_shaft * (1 - st_loss)
    Q_cond = m_exh * (cyc.exhaust.h - cyc.condensate.h)

    cw = WATER.pt(c["cw.P"], c["cw.T_inlet"])
    m_cw = Q_cond / (WATER.pt(c["cw.P"], c["cw.T_inlet"] + c["cw.rise"]).h - cw.h)
    w_cep = cyc.condensate_pumped.h - cyc.condensate.h
    w_bfp = cyc.feedwater.h - cyc.deaerated.h
    fluid_pumps = m_cond_pumped * w_cep + mf * w_bfp
    motor = c["pump.eta_motor"]
    cw_el = pump_power(m_cw, c["cw.dp"], cw.rho, c["pump.eta"], motor)
    pumps_el = fluid_pumps / motor + cw_el

    gross = gt.P_electric + st_el
    net = gross - pumps_el
    gas = gt.exhaust
    f_drum = WATER.px(P_drum, 0.0)
    ledger = {
        "Net electrical output": net,
        "Condenser heat rejection": Q_cond,
        "Stack loss (above ambient, LHV basis)":
            gt.m_exhaust * gas.h(hrsg.T_stack) - (gt.m_air * gt_in.air.h(gt.T1)
                                                  + gt.m_fuel * gt_in.fuel.h(gt_in.T_fuel)) + gt.fuel_power,
        "GT mechanical and generator losses": gt.P_shaft - gt.P_electric,
        "ST mechanical and generator losses": st_shaft - st_el,
        "Unburned fuel": gt.combustion_loss,
        "HRSG casing loss": hrsg.Q_casing_loss,
        "Blowdown (relative to make-up)": hrsg.m_blowdown * (f_drum.h - cyc.condensate.h),
        "Pump motor losses and cooling-water pumping": pumps_el - fluid_pumps,
    }
    return PlantDesign(gt_in, gt, hrsg, cyc, st_shaft, st_el, pumps_el, gross, net,
                       gross / gt.fuel_power, net / gt.fuel_power, P_cond, Q_cond, m_cw, ledger)
