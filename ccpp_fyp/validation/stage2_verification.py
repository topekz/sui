"""Stage 2 verification: equipment and plant model at design and part load.

These checks test that the equations are solved correctly and that the design
point is reproduced. They are not a validation against plant measurements.
"""
from __future__ import annotations

import csv
import math
from concurrent.futures import ProcessPoolExecutor

from config import CCGT_PATH, PlantConfig
from equipment.gas_turbine import Ambient, GasTurbine
from equipment.hrsg import SECTIONS
from simulation.plant_model import PlantModel, PlantState
from thermodynamics.properties import WATER
from validation.stage1_verification import RESULTS, Check

AMBIENT_CURVE = CCGT_PATH.with_name("published_gt_ambient.csv")
SENSITIVITY = {  # parameter: (low, high), engineering units
    "gt.eta_c_curvature": (0, 1), "gt.speed_exponent": (0, 2), "gt.igv_min": (65, 80), "gt.surge_slope": (0, 10),
    "gt.T_exhaust_max": (580, 620), "hrsg.ua_exponent": (0.5, 0.8), "st.baumann": (0.4, 1.2),
    "st.P_hp_min": (40, 60), "cond.itd": (22, 32),
}


def _recomputed_duty(m: PlantModel, s: PlantState, name: str) -> float:
    """UA times the log-mean difference of the end temperatures of one HRSG section."""
    h, i = s.hrsg, SECTIONS.index(name)
    T_h, T_l = WATER.t_sat(s.P_hp_drum), WATER.t_sat(s.P_lp_drum)
    dh = {k: m.dea.h + s.pumps[k].dh for k in ("HP feed", "LP feed")}
    T_c = WATER.ph(m.P_cep, WATER.tx(s.T_condensing - m.subcooling, 0).h + s.pumps["Condensate"].dh).T
    cold = {"hp_superheater": (T_h, h.T_hp_steam), "hp_evaporator": (T_h, T_h),
            "lp_superheater": (T_l, h.T_lp_steam), "hp_economizer": (h.T_eco, WATER.ph(s.P_hp_drum, h.h_hp_feed_drum).T),
            "lp_evaporator": (T_l, T_l), "common_economizer": (WATER.ph(s.P_hp_drum, dh["HP feed"]).T, h.T_eco),
            "preheater": (T_c, h.T_condensate_out)}[name]
    a, b = h.T_gas[i] - cold[1], h.T_gas[i + 1] - cold[0]
    UA = m.hrsg.UA_design[name] * (s.gt.m_exhaust / m.hrsg.m_gas_design) ** m.hrsg.ua_exponent
    return UA * ((a - b) / math.log(a / b) if abs(a - b) > 1e-9 else a)


def _efficiency_with(change: tuple[str, float]) -> float:
    """Net efficiency at the sensitivity point with one parameter changed."""
    name, value = change
    c = PlantConfig.load(CCGT_PATH).with_values(**{name.replace(".", "__"): value})
    return PlantModel(c).solve(0.6, Ambient(306.15, c["site.P_ambient"], c["site.relative_humidity"])).eta_net


def ambient_comparison() -> list[list]:
    """GT output and heat rate relative to 15 degC against the published curve.
    Output was used to fit three constants; heat rate was not."""
    with open(AMBIENT_CURVE, newline="", encoding="utf-8") as f:
        data = [(r["quantity"], float(r["inlet_temp_C"]), float(r["value"])) for r in csv.DictReader(f)]
    c = PlantConfig.load(CCGT_PATH).with_values(gt__dp_inlet=0, gt__dp_exhaust=0)  # curve excludes duct losses
    gt = GasTurbine(c)
    at = lambda T: gt.full_load(Ambient(T + 273.15, c["site.P_ambient"], c["site.relative_humidity"]))
    ref = at(15)

    def curve(quantity, T):
        pts = [(t, v) for q, t, v in data if q == quantity]
        for (a, u), (b, w) in zip(pts, pts[1:]):
            if a <= T <= b:
                return u + (w - u) * (T - a) / (b - a)

    rows = []
    for T in (0.5, 10, 20, 30, 35, 40, 42, 45, 48):
        s = at(T)
        P = curve("power_MW", T) / curve("power_MW", 15)
        H = curve("heat_rate_kJ_per_kWh", T)
        p, h = s.P_electric / ref.P_electric, ref.efficiency / s.efficiency
        H = H and H / curve("heat_rate_kJ_per_kWh", 15)
        rows.append([f"{T:g}", f"{P:.3f}", f"{p:.3f}", f"{100 * (p / P - 1):+.1f}", f"{H:.3f}" if H else "-", f"{h:.3f}",
                     f"{100 * (h / H - 1):+.1f}" if H else "-", f"{100 * s.igv:.0f}"])
    return rows


def collect() -> tuple[list[Check], dict, dict]:
    c = PlantConfig.load(CCGT_PATH)
    m = PlantModel(c)
    amb = lambda T: Ambient(T + 273.15, c["site.P_ambient"], c["site.relative_humidity"])
    out: list[Check] = []

    def add(group, quantity, unit, ref, calc, tol, source):
        out.append(Check(group, quantity, unit, ref, calc, tol, source, "cross-check"))

    d = m.solve()
    g = "Design point reproduced"
    add(g, "HP steam pressure at turbine", "bar", c["steam.P_main"] / 1e5, d.P_hp_line / 1e5, 1e-3, "Configuration")
    add(g, "HP steam temperature", "K", c["steam.T_main"], d.T_hp_steam, 1e-3, "Configuration")
    add(g, "LP admission pressure", "bar", c["steam.P_lp"] / 1e5, d.P_lp_line / 1e5, 1e-3, "Configuration")
    add(g, "LP steam temperature", "K", c["steam.T_lp"], d.hrsg.T_lp_steam, 1e-3, "Configuration")
    add(g, "Condensing temperature", "K", c["site.T_ambient"] + c["cond.itd"], d.T_condensing, 1e-3, "Configuration")
    add(g, "Condensate after preheater", "K", c["hrsg.T_preheater_out"], d.hrsg.T_condensate_out, 1e-3, "Configuration")
    add(g, "HP evaporator pinch", "K", c["hrsg.pinch"], d.hrsg.T_gas[2] - WATER.t_sat(d.P_hp_drum), 1e-2, "Configuration")
    r = m.gas_turbine.rated
    add(g, "GT rating power", "MW", c["gt.P_electric"] / 1e6, r.P_electric / 1e6, 1e-6, "SGT-800 poster [S1] (fitted)")

    p = m.solve(0.6, amb(30))
    for s in SECTIONS:
        add("HRSG at 60 % load, 30 degC: Q = UA LMTD", s, "kW", p.hrsg.Q[s] / 1e3, _recomputed_duty(m, p, s) / 1e3,
            1e-4, "Independent formula, same UA")
    big = m.solve(0.9, amb(30))
    inlet = WATER.pt(big.P_hp_line, big.T_hp_steam)
    K = big.n * big.m_hp / math.sqrt((big.P_hp_line**2 - big.st.P_lp_inlet**2) * inlet.rho / big.P_hp_line)
    add("Steam turbine at 90 % load", "Stodola constant, HP section", "-", m.steam_turbine.K_hp, K, 1e-4, "Recomputed")
    add("Gas turbine at 60 % load", "Swallowing capacity of first nozzle", "-", m.gas_turbine.swallowing,
        p.gt.m_exhaust * math.sqrt(p.gt.exhaust.R * p.gt.T3) / p.gt.P3, 1e-6, "Recomputed")

    points = {}
    for T in (15, 33):
        for n in (2, 1):
            for load in (1.0, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4):
                points[T, n, load] = m.solve(load, amb(T), n)
    worst = max(points.values(), key=lambda s: abs(s.closure_error))
    add("First law, 28 operating points", "Sum of all outflows, worst point", "MW", worst.fuel_power / 1e6,
        sum(worst.ledger.values()) / 1e6, 1e-6, "Equals fuel energy input")

    base = points[33, 2, 0.6].eta_net
    changes = [(k, v) for k, pair in SENSITIVITY.items() for v in pair]
    with ProcessPoolExecutor(max_workers=4) as pool:
        eta = list(pool.map(_efficiency_with, changes))
    sens = {k: (eta[2 * i] - base, eta[2 * i + 1] - base) for i, k in enumerate(SENSITIVITY)}
    return out, points, sens


def write_report(checks, points, sens) -> None:
    RESULTS.mkdir(exist_ok=True)
    head = ["ambient_degC", "trains", "gt_load_pct", "gt_total_MW", "st_MW", "aux_MW", "net_MW", "net_eff_pct",
            "exhaust_degC", "hp_steam_kg_s", "hp_bar", "lp_steam_kg_s", "condenser_mbar", "stack_degC", "closure_error"]
    rows = [[T, n, f"{100 * L:.0f}", f"{n * s.gt.P_electric / 1e6:.2f}", f"{s.st.P_electric / 1e6:.2f}",
             f"{s.P_aux / 1e6:.2f}", f"{s.P_net / 1e6:.2f}", f"{100 * s.eta_net:.2f}", f"{s.gt.T_exhaust - 273.15:.1f}",
             f"{n * s.m_hp:.2f}", f"{s.P_hp_line / 1e5:.1f}", f"{n * s.m_lp:.2f}", f"{s.st.P_exhaust / 100:.0f}",
             f"{s.hrsg.T_stack - 273.15:.1f}", f"{s.closure_error:.0e}"] for (T, n, L), s in points.items()]
    with open(RESULTS / "stage2_operating_points.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(head)
        w.writerows([r[:-1] + [f"{s.closure_error:.3e}"] for r, s in zip(rows, points.values())])
    water = PlantModel(cooling="water").solve()
    table = lambda h, rs: ["| " + " | ".join(h) + " |", "|" + "---|" * len(h)] + ["| " + " | ".join(map(str, r)) + " |" for r in rs]
    c = PlantConfig.load(CCGT_PATH)
    lines = [
        "# Stage 2 verification report", "", "Generated by `python main.py --verify`. Do not edit by hand.", "",
        f"**{sum(k.passed for k in checks)} of {len(checks)} checks within tolerance.**", "",
        "These checks show that the equations are solved correctly and that the design point is reproduced. "
        "They do not show that the part-load assumptions match a real plant.", "",
        *table(["Group", "Quantity", "Unit", "Reference", "Calculated", "Error %", "Limit %", "Result", "Source"],
               [[k.group, k.quantity, k.unit, f"{k.reference:.6g}", f"{k.calculated:.6g}", f"{k.error_pct:+.1e}",
                 f"{k.tolerance_pct:g}", "pass" if k.passed else "FAIL", k.source] for k in checks]), "",
        "## Comparison with a published plant (different design, not a validation)", "",
        *table(["", "Output, MW", "Efficiency, %"],
               [["SCC-800 2x1, 50 MW rating, three-pressure, gross [S2]", "145.3", "58.3"],
                [f"This model, two-pressure, cooling water {c['cw.T_inlet'] - 273.15:.0f} degC, gross",
                 f"{water.P_gross / 1e6:.1f}", f"{100 * water.eta_gross:.1f}"],
                ["SCC-800 2x1, 47.5 MW rating, two-pressure, net [S3]", "135.4", "54.7"],
                ["SCC-800 2x1, 50.5 MW rating, two-pressure, net [S3]", "143.6", "55.4"],
                ["This model, as above, 50 MW rating, net", f"{water.P_net / 1e6:.1f}", f"{100 * water.eta_net:.1f}"]]), "",
        "The published cooling conditions are not stated. The GT ratings in [S3] are older versions with larger "
        "exhaust flow than the 50 MW rating used here, so more steam power is expected there.", "",
        "## GT output and heat rate against inlet temperature", "",
        "Reference: published curve, 50.5 MW rating, read from the chart in [S3] (reading error about 0.5 %). Values are "
        "relative to 15 degC. Three constants were fitted to the **output** curve, so agreement there is not "
        "validation. **Heat rate was not fitted**, so it is a test of the model.", "",
        *table(["Inlet, degC", "Output, published", "Output, model", "Error %", "Heat rate, published",
                "Heat rate, model", "Error %", "Guide vane flow, %"], ambient_comparison()), "",
        "## Operating points, air-cooled condenser", "", *table(head, rows), "",
        "## Sensitivity to assumed parameters", "",
        "Change in net efficiency (percentage points) at 60 % GT load, 33 degC, two trains.", "",
        *table(["Parameter", "Default", "Low", "Change", "High", "Change"],
               [[k, f"{c.parameters[k].value:g} {c.parameters[k].unit}", SENSITIVITY[k][0], f"{100 * v[0]:+.2f}",
                 SENSITIVITY[k][1], f"{100 * v[1]:+.2f}"] for k, v in sens.items()]), ""]
    (RESULTS / "stage2_verification.md").write_text("\n".join(lines), encoding="utf-8", newline="\n")


def main() -> int:
    checks, points, sens = collect()
    write_report(checks, points, sens)
    for k in checks:
        print(f"{'pass' if k.passed else 'FAIL'}  {k.group:<44}{k.quantity:<40}{k.error_pct:+10.1e} %")
    print(f"\n{sum(k.passed for k in checks)}/{len(checks)} within tolerance. Report: {RESULTS}")
    return 0 if all(k.passed for k in checks) else 1
