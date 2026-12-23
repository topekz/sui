"""Steady-state model of a 2-2-1 (or n-n-1) dual-pressure combined cycle.

The constructor sizes all equipment at the configured design point. `solve`
then finds the balanced operating point for any ambient condition, GT load and
number of running GT/HRSG trains. All running trains carry the same load.

cooling="air" uses an air-cooled condenser, "water" a once-through water-cooled
one. Each is sized for its own design temperature, so they are separate designs.
"""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np
from scipy.optimize import root

from config import CCGT_PATH, PlantConfig
from equipment.condenser import Condenser
from equipment.cooling_system import AirCoolerFans
from equipment.gas_turbine import Ambient, GasTurbine, GTState
from equipment.hrsg import DualPressureHRSG, HRSGState
from equipment.pumps import CentrifugalPump, PumpState
from equipment.steam_turbine import SteamTurbine, STState
from thermodynamics.properties import WATER, WaterState


@dataclass(frozen=True)
class PlantState:
    """Flows marked 'per HRSG' are for one train; others are plant totals."""

    n: int
    ambient: Ambient
    load: float
    gt: GTState
    hrsg: HRSGState
    st: STState
    m_hp: float  # per HRSG
    m_lp: float  # per HRSG
    m_pegging: float  # per HRSG, LP steam to deaerator
    m_condensate: float  # per HRSG
    m_makeup: float  # per HRSG
    m_spray: float  # per HRSG, included in m_hp
    T_hp_steam: float  # after attemperation
    P_hp_drum: float
    P_lp_drum: float
    P_hp_line: float  # at turbine stop valve
    P_lp_line: float
    T_condensing: float
    Q_condenser: float
    pumps: dict[str, PumpState]
    P_cooling: float  # fans or cooling-water pumps
    P_aux: float
    P_gross: float
    P_net: float
    eta_gross: float
    eta_net: float
    ledger: dict[str, float]  # W
    warnings: tuple[str, ...]

    @property
    def fuel_power(self) -> float:
        return self.n * self.gt.fuel_power

    @property
    def closure_error(self) -> float:
        return (self.fuel_power - sum(self.ledger.values())) / self.fuel_power


class PlantModel:
    def __init__(self, c: PlantConfig | None = None, cooling: str = "air"):
        if cooling not in ("air", "water"):
            raise ValueError('cooling must be "air" or "water"')
        self.cooling = cooling
        c = c or PlantConfig.load(CCGT_PATH)
        self.c = c
        self.n_max = round(c["plant.n_gt"])
        self.design_ambient = Ambient(c["site.T_ambient"], c["site.P_ambient"], c["site.relative_humidity"])
        amb, n = self.design_ambient, self.n_max
        self.blowdown = b = c["hrsg.blowdown"]
        self.gas_turbine = GasTurbine(c)
        gt = self.gas_turbine.full_load(amb)

        P_hp, P_lp = c["steam.P_main"], c["steam.P_lp"]
        self._dp_hp, self._dp_lp = c["hrsg.dp_superheater"] * P_hp, c["hrsg.dp_lp_line"] * P_lp
        P_hpd, P_lpd = P_hp + self._dp_hp, P_lp + self._dp_lp
        self.P_hp_min, self.P_lp_min = c["st.P_hp_min"], c["st.P_lp_min"]
        self.dea: WaterState = WATER.px(c["dea.P"], 0.0)
        self.P_cep = c["pump.P_cep"]
        self.T_hp_max = max(c["steam.T_max"], c["steam.T_main"])
        self.subcooling = c["cond.subcooling"]
        self.T_cw_design = c["cw.T_inlet"]
        if cooling == "air":
            T_in, rise = amb.T, c["cond.air_rise"]
            T_c = T_in + c["cond.itd"]
        else:
            T_in, rise = self.T_cw_design, c["cw.rise"]
            T_c = T_in + rise + c["cond.ttd"]

        cond = WATER.tx(T_c - self.subcooling, 0.0)
        hotwell_P = WATER.p_sat(T_c)
        eta_p, motor, hr = c["pump.eta"], c["pump.eta_motor"], c["pump.head_ratio"]
        dp = {"HP feed": P_hpd * (1 + c["hrsg.dp_economizer"]) - self.dea.P,
              "LP feed": P_lpd * (1 + c["hrsg.dp_lp_feed"]) - self.dea.P,
              "Condensate": self.P_cep - hotwell_P}
        rho = {"HP feed": self.dea.rho, "LP feed": self.dea.rho, "Condensate": cond.rho}
        dh = {k: dp[k] / rho[k] / eta_p for k in dp}

        # Design deaerator balance per kg of feedwater
        h_ls = WATER.pt(P_lp, c["steam.T_lp"]).h
        h_c = WATER.pt(self.P_cep, c["hrsg.T_preheater_out"]).h
        mk = b / (1 + b)
        self.h_makeup = lambda T: WATER.pt(self.P_cep, max(T, 278.15)).h
        peg = (self.dea.h - (1 - mk) * h_c - mk * self.h_makeup(amb.T)) / (h_ls - h_c)
        if peg < 0:
            raise ValueError("Preheated condensate is hotter than the deaerator")

        self.hrsg, m_hp, m_lp = DualPressureHRSG.size(
            gt.exhaust, gt.m_exhaust, gt.T_exhaust, P_hpd, P_hp, c["steam.T_main"], P_lpd, P_lp, c["steam.T_lp"],
            self.dea.h + dh["HP feed"], self.dea.h + dh["LP feed"],
            WATER.ph(self.P_cep, cond.h + dh["Condensate"]).T, c["hrsg.T_preheater_out"], self.P_cep,
            1 - mk - peg, c["hrsg.pinch"], c["hrsg.approach"], c["hrsg.pinch_lp"], c["hrsg.approach_lp"],
            c["hrsg.casing_loss"], b, c["hrsg.ua_exponent"], self.dea.T - 3.0)
        F = (m_hp + m_lp) * (1 + b)
        flow = {"HP feed": m_hp * (1 + b), "LP feed": m_lp * (1 + b), "Condensate": (1 - mk - peg) * F}
        # One pump of each duty per train, running with its train.
        self.pumps = {k: CentrifugalPump(flow[k], dp[k], rho[k], eta_p, motor, hr) for k in dp}

        h_hs = WATER.pt(P_hp, c["steam.T_main"]).h
        self.steam_turbine = SteamTurbine(
            n * m_hp, h_hs, P_hp, n * (m_lp - peg * F), h_ls, P_lp, hotwell_P,
            c["st.eta_hp"], c["st.eta_lp"], c["st.baumann"], c["st.eta_mech"], c["st.eta_gen"])
        st = self.steam_turbine.run(n * m_hp, h_hs, n * (m_lp - peg * F), h_ls, hotwell_P)
        Q = n * (m_hp + m_lp - peg * F) * (st.exhaust.h - cond.h)
        # UA exponent: gas-side control for air; for water, tube side about half the resistance.
        self.condenser = Condenser.size(Q, T_c, T_in, rise, 0.6 if cooling == "air" else 0.4)
        C = self.condenser.C_design
        if cooling == "air":
            self.fans = AirCoolerFans.size(C, amb.T, amb.P, c["cond.fan_dp"], c["cond.fan_eta"])
        else:
            cw = WATER.pt(c["cw.P"], T_in)
            cp = (WATER.pt(c["cw.P"], T_in + rise).h - cw.h) / rise
            self.cw_pump = CentrifugalPump(C / cp, c["cw.dp"], cw.rho, eta_p, motor, hr)
        self._itd = T_c - T_in
        self._m_hp_d, self._m_lp_d = m_hp, m_lp
        self._x0 = np.array([m_hp, m_lp, WATER.t_sat(P_lpd) - c["hrsg.approach_lp"], P_hp, P_lp, T_c, peg * F, 0.0])
        self._scale = np.array([m_hp, m_lp, 100.0, P_hp, P_lp, 50.0, m_lp, m_lp])

    def drum_pressures(self, m_hp, P_hp, m_lp, P_lp) -> tuple[float, float]:
        """Line loss ~ m^2 v, with v ~ 1/P."""
        ref_hp, ref_lp = self._x0[3], self._x0[4]
        return (P_hp + self._dp_hp * (m_hp / self._m_hp_d) ** 2 * ref_hp / P_hp,
                P_lp + self._dp_lp * (m_lp / self._m_lp_d) ** 2 * ref_lp / P_lp)

    def _evaluate(self, x, amb, gt, n, T_coolant, coolant_flow, cleanliness, P_hp_min):
        m_hp, m_lp, T_eco, P_hp, P_lp, T_c, peg, spray = x
        b = self.blowdown
        P_hpd, P_lpd = self.drum_pressures(m_hp, P_hp, m_lp, P_lp)
        m_ev = m_hp - spray  # steam raised in the HP evaporator
        f_hp, f_lp = m_ev * (1 + b), m_lp * (1 + b)
        m_c = m_hp + m_lp - peg
        m_mk = b * (m_ev + m_lp)
        h_cond = WATER.tx(T_c - self.subcooling, 0.0).h
        pumps = {"HP feed": self.pumps["HP feed"].run(f_hp + spray), "LP feed": self.pumps["LP feed"].run(f_lp),
                 "Condensate": self.pumps["Condensate"].run(m_c)}
        hr = self.hrsg.run(gt.exhaust, gt.m_exhaust, gt.T_exhaust, P_hpd, P_hp, m_ev, P_lpd, P_lp, m_lp, T_eco,
                           f_hp, self.dea.h + pumps["HP feed"].dh, f_lp, self.dea.h + pumps["LP feed"].dh,
                           m_c, h_cond + pumps["Condensate"].dh, self.P_cep)
        # Attemperator: feedwater spray limits HP steam temperature.
        h_max, h_w = WATER.pt(P_hp, self.T_hp_max).h, self.dea.h + pumps["HP feed"].dh
        spray_new = max(0.0, m_ev * (hr.h_hp_steam - h_max) / (h_max - h_w))
        h_hs = (m_ev * hr.h_hp_steam + spray * h_w) / m_hp
        P_ex = WATER.p_sat(T_c)
        st = self.steam_turbine.run(n * m_hp, h_hs, n * (m_lp - peg), hr.h_lp_steam, P_ex)
        Q = n * m_c * (st.exhaust.h - h_cond)
        T_c_new = self.condenser.condensing_temperature(Q, T_coolant, coolant_flow, cleanliness)
        peg_new = ((f_hp + spray + f_lp) * self.dea.h - m_c * hr.h_condensate_out
                   - m_mk * self.h_makeup(amb.T)) / hr.h_lp_steam
        # Blowdown leaves as saturated drum water, so evaporation must equal steam flow.
        residual = np.array([hr.evaporation_hp - m_ev, hr.evaporation_lp - m_lp, hr.T_eco - T_eco,
                             max(st.P_hp_inlet, P_hp_min) - P_hp, max(st.P_lp_inlet, self.P_lp_min) - P_lp,
                             T_c_new - T_c, peg_new - peg,
                             spray_new - spray]) / self._scale
        return residual, (P_hpd, P_lpd, m_c, m_mk, pumps, hr, st, Q, h_hs)

    def solve(self, load: float = 1.0, ambient: Ambient | None = None, n_running: int | None = None,
              coolant_speed: float = 1.0, condenser_cleanliness: float = 1.0, P_hp_min: float | None = None,
              T_cooling_water: float | None = None) -> PlantState:
        """Balanced steady state. `load` is the fraction of GT full load at `ambient`;
        `P_hp_min` overrides the minimum HP pressure held by the control valves (Pa).
        `coolant_speed` is fan or cooling-water pump speed relative to design."""
        amb = ambient or self.design_ambient
        n = self.n_max if n_running is None else n_running
        if not 1 <= n <= self.n_max:
            raise ValueError(f"n_running must be 1-{self.n_max}")
        P_hp_min = self.P_hp_min if P_hp_min is None else P_hp_min
        gt = self.gas_turbine.at_load(amb, load)
        if self.cooling == "air":
            if T_cooling_water is not None:
                raise ValueError("T_cooling_water needs cooling='water'")
            T_in = amb.T
            flow = self.fans.flow_ratio(amb.T, amb.P, coolant_speed)
            P_cool = self.fans.power(amb.T, amb.P, coolant_speed)
        else:  # friction-only circuit: flow follows pump speed
            T_in, flow = T_cooling_water or self.T_cw_design, coolant_speed
            P_cool = self.cw_pump.run(self.cw_pump.m_design * coolant_speed, coolant_speed).P_electric
        args = (amb, gt, n, T_in, flow, condenser_cleanliness, P_hp_min)

        q = gt.m_exhaust * (gt.T_exhaust - 450) / (self.gas_turbine.rated.m_exhaust * (self.gas_turbine.rated.T_exhaust - 450))
        s = q * n / self.n_max
        x0 = self._x0 * np.array([q, q, 1, 1, 1, 1, q, 1])
        x0[3], x0[4] = max(x0[3] * s, P_hp_min), max(x0[4] * s, self.P_lp_min)
        x0[2] = WATER.t_sat(x0[4]) - 6
        x0[5] = T_in + self._itd * s / flow
        z = root(lambda z: self._evaluate(z * self._scale, *args)[0], x0 / self._scale, method="hybr",
                 options={"xtol": 1e-10, "eps": 1e-10})
        x = z.x * self._scale
        res, (P_hpd, P_lpd, m_c, m_mk, pumps, hr, st, Q, h_hs) = self._evaluate(x, *args)
        if np.max(np.abs(res)) > 1e-7:
            raise RuntimeError(f"Plant balance did not converge (residual {np.max(np.abs(res)):.1e}): {z.message}")
        m_hp, m_lp, _, P_hp, P_lp, T_c, peg, spray = map(float, x)
        spray = max(0.0, spray)

        pump_el = n * sum(p.P_electric for p in pumps.values())
        pump_fluid = n * sum(p.P_shaft for p in pumps.values())
        misc = self.c["bop.P_misc"]
        aux = pump_el + P_cool + misc
        gross = n * gt.P_electric + st.P_electric
        fuel = n * gt.fuel_power
        b = self.blowdown
        comb = self.gas_turbine.combustor
        inflow = gt.m_air * amb.air.h(amb.T) + gt.m_fuel * comb.fuel.h(comb.T_fuel)
        ledger = {
            "Net electrical output": gross - aux,
            "Condenser heat rejection": Q,
            "Stack loss (above ambient, LHV basis)":
                n * (gt.m_exhaust * gt.exhaust.h(hr.T_stack) - inflow + gt.fuel_power),
            "GT mechanical and generator losses": n * (gt.P_shaft - gt.P_electric),
            "ST mechanical and generator losses": st.P_shaft - st.P_electric,
            "Unburned fuel": n * gt.combustion_loss,
            "HRSG casing loss": n * hr.Q_casing_loss,
            "Blowdown (relative to make-up)": n * b * ((m_hp - spray) * WATER.px(P_hpd, 0).h + m_lp * WATER.px(P_lpd, 0).h)
                                              - n * m_mk * self.h_makeup(amb.T),
            "Auxiliary power not returned to the cycle": aux - pump_fluid,
        }
        warn = []
        for name, need in (("HP feed", P_hpd), ("LP feed", P_lpd)):
            if self.dea.P + pumps[name].dp < need * 1.01:
                warn.append(f"{name} pump cannot reach drum pressure")
        if peg < 0:
            warn.append("Condensate reaches the deaerator above saturation")
        if hr.h_hp_feed_drum > WATER.px(P_hpd, 0).h:
            warn.append("HP economizer is steaming")
        if st.exhaust.x is not None and st.exhaust.x < 0.86:
            warn.append(f"ST exhaust quality {st.exhaust.x:.3f} is below 0.86 (erosion risk)")
        return PlantState(n, amb, load, gt, hr, st, m_hp, m_lp, peg, m_c, m_mk, spray,
                          WATER.ph(P_hp, h_hs).T, P_hpd, P_lpd, P_hp, P_lp, T_c, Q,
                          pumps, P_cool, aux, gross, gross - aux, gross / fuel, (gross - aux) / fuel, ledger, tuple(warn))
