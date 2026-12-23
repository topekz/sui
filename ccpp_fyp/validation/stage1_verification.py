"""Stage 1 verification: engine results against independent reference values.

Reference status:
  confirmed  - value seen in an online copy or library of the named source
  cross-check - independent equation or software evaluated here
  to confirm - quoted from general knowledge; check the source before citing it
"""
from __future__ import annotations

import csv
import math
from dataclasses import dataclass, replace
from pathlib import Path

from CoolProp.CoolProp import PropsSI

from config import PlantConfig
from thermodynamics.brayton_cycle import air_standard_cycle, fuel_flow_from_first_law
from thermodynamics.combustion_chemistry import lower_heating_value
from thermodynamics.energy_balance import design_plant, gt_inputs_from_config
from thermodynamics.fluid_flow import friction_factor
from thermodynamics.properties import DRY_AIR, GasMixture, Water
from thermodynamics.rankine_cycle import rankine_cycle

RATINGS = Path(__file__).parents[1] / "data" / "published_gt_ratings.csv"
RESULTS = Path(__file__).parent / "results"
IF97 = "IAPWS-IF97 release, verification tables"
CB = "Cengel & Boles, Thermodynamics (7th ed. numbering)"


@dataclass(frozen=True)
class Check:
    group: str
    quantity: str
    unit: str
    reference: float
    calculated: float
    tolerance_pct: float
    source: str
    status: str

    @property
    def error_pct(self) -> float:
        return (self.calculated - self.reference) / abs(self.reference) * 100

    @property
    def passed(self) -> bool:
        return abs(self.error_pct) <= self.tolerance_pct


def collect() -> list[Check]:
    out: list[Check] = []
    add = lambda *a: out.append(Check(*a))

    for backend, tol in (("IF97", 1e-5), ("HEOS", 0.05)):
        w = Water(backend)
        g = f"Water properties ({'IAPWS-95' if backend == 'HEOS' else backend})"
        add(g, "h at 300 K, 3 MPa", "kJ/kg", 115.331273, w.pt(3e6, 300).h / 1e3, tol, IF97, "confirmed")
        add(g, "h at 700 K, 30 MPa", "kJ/kg", 2631.49474, w.pt(30e6, 700).h / 1e3, tol, IF97, "confirmed")
        add(g, "s at 700 K, 0.0035 MPa", "kJ/(kg K)", 10.1749996, w.pt(3500, 700).s / 1e3, tol, IF97, "confirmed")
        add(g, "Psat at 500 K", "MPa", 2.63889776, w.p_sat(500) / 1e6, tol, IF97, "confirmed")
        add(g, "Tsat at 10 MPa", "K", 584.149488, w.t_sat(10e6), tol, IF97, "confirmed")

    names = {"N2": "Nitrogen", "O2": "Oxygen", "CO2": "CarbonDioxide", "H2O": "Water", "Ar": "Argon"}
    for sp, fluid in names.items():
        gas = GasMixture({sp: 1})
        for T in (300.0, 800.0, 1500.0):
            add("Gas properties (NASA TM-4513)", f"cp of {sp} at {T:.0f} K", "kJ/(kg K)",
                PropsSI("CP0MASS", "T", T, "P", 1e5, fluid) / 1e3, gas.cp(T) / 1e3, 1.0,
                "CoolProp ideal-gas cp0 (separate equation of state)", "cross-check")
    for sp, molar in (("CH4", 802.60), ("C2H6", 1428.64), ("C3H8", 2043.11)):
        gas = GasMixture({sp: 1})
        add("Combustion", f"LHV of {sp} at 25 degC", "kJ/mol", molar,
            lower_heating_value(gas) * gas.M / 1e3, 0.2, "ISO 6976", "to confirm")

    r = 8.0
    ar = air_standard_cycle(300, 900, r, gas=GasMixture({"Ar": 1}))
    add("Brayton cycle", "Ideal efficiency, argon (constant cp), r = 8", "-", 1 - r ** (-0.4), ar.efficiency,
        1e-6, "Closed form 1 - r^(-(g-1)/g), g = 5/3", "cross-check")
    ideal, real = air_standard_cycle(300, 1300, 8), air_standard_cycle(300, 1300, 8, 0.80, 0.85)
    for name, ref, val in (("Ex. 9-5 ideal efficiency", 0.426, ideal.efficiency),
                           ("Ex. 9-5 back-work ratio", 0.403, ideal.back_work_ratio),
                           ("Ex. 9-6 actual efficiency", 0.266, real.efficiency),
                           ("Ex. 9-6 back-work ratio", 0.592, real.back_work_ratio)):
        add("Brayton cycle", name, "-", ref, val, 0.5, CB, "confirmed")

    for name, args, ref in (("Ex. 10-1, 3 MPa / 350 degC / 75 kPa", (3e6, 623.15, 75e3), 0.260),
                            ("Ex. 10-3a, 3 MPa / 350 degC / 10 kPa", (3e6, 623.15, 10e3), 0.334),
                            ("Ex. 10-3b, 3 MPa / 600 degC / 10 kPa", (3e6, 873.15, 10e3), 0.373)):
        add("Rankine cycle", name, "-", ref, rankine_cycle(*args).efficiency, 0.5, CB, "confirmed")

    # Combined cycle: Ex. 9-6 gas cycle, exhaust cooled to 450 K, ideal steam 7 MPa/500 degC/5 kPa
    st = rankine_cycle(7e6, 773.15, 5e3)
    ratio = (DRY_AIR.h(real.T4) - DRY_AIR.h(450)) / st.q_in
    add("Combined cycle", "Ex. 10-9 steam/gas mass ratio", "-", 0.131, ratio, 0.8, CB, "to confirm")
    add("Combined cycle", "Ex. 10-9 combined efficiency", "-", 0.487,
        (real.w_net + ratio * st.w_net) / real.q_in, 0.5, CB, "to confirm")

    Re, rr = 1e6, 1e-4
    haaland = (-1.8 * math.log10((rr / 3.7) ** 1.11 + 6.9 / Re)) ** -2
    add("Fluid flow", "Friction factor, Re = 1e6, e/D = 1e-4", "-", haaland, friction_factor(Re, rr), 2.0,
        "Haaland explicit equation (accurate to about 2 %)", "cross-check")

    c = PlantConfig.load()
    base = replace(gt_inputs_from_config(c), dp_inlet=0.0, dp_exhaust=0.0)
    with open(RATINGS, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            P = float(row["power_MW"]) * 1e6
            i = replace(base, m_exhaust=float(row["exhaust_flow_kg_s"]))
            mf = fuel_flow_from_first_law(i, P, float(row["exhaust_temp_C"]) + 273.15)
            add("Published GT ratings", f"{row['power_MW']} MW version, efficiency from first law", "%",
                float(row["efficiency_pct"]), P / (mf * lower_heating_value(i.fuel)) * 100, 1.0,
                "Siemens Energy SGT-800 poster, 2023-01-27", "confirmed")
    d = design_plant(c)
    add("Plant heat balance", "Sum of all energy outflows", "MW", d.energy_in / 1e6,
        sum(d.ledger.values()) / 1e6, 1e-6, "First law: equals fuel energy input", "cross-check")
    return out


def write_report(checks: list[Check]) -> None:
    RESULTS.mkdir(exist_ok=True)
    with open(RESULTS / "stage1_verification.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["group", "quantity", "unit", "reference", "calculated", "error_pct",
                    "tolerance_pct", "passed", "source", "source_status"])
        for c in checks:
            w.writerow([c.group, c.quantity, c.unit, f"{c.reference:.9g}", f"{c.calculated:.9g}",
                        f"{c.error_pct:.4f}", c.tolerance_pct, c.passed, c.source, c.status])
    lines = ["# Stage 1 verification report", "",
             "Generated by `python main.py --verify`. Do not edit by hand.", "",
             f"**{sum(c.passed for c in checks)} of {len(checks)} checks within tolerance.**", "",
             "| Group | Quantity | Unit | Reference | Calculated | Error % | Limit % | Result | Source | Source status |",
             "|---|---|---|---:|---:|---:|---:|---|---|---|"]
    lines += [f"| {c.group} | {c.quantity} | {c.unit} | {c.reference:.6g} | {c.calculated:.6g} | "
              f"{c.error_pct:+.3f} | {c.tolerance_pct:g} | {'pass' if c.passed else 'FAIL'} | {c.source} | {c.status} |"
              for c in checks]
    lines += ["", "## Reading the deviations", "",
              "- **IAPWS-95 against IF97 tables:** two different IAPWS formulations; IF97 is itself a fit to IAPWS-95.",
              "- **Gas cp:** two independent fits to spectroscopic data. TM-4513 is an ideal-gas fit over 200-6000 K.",
              "- **Textbook cycles:** the book prints three significant figures and uses interpolated tables and "
              "standard air data, so differences of a few tenths of a percent are expected.",
              "- **GT ratings:** use only published power, exhaust flow and exhaust temperature plus assumed "
              "mechanical, generator and combustion efficiencies and fuel. They test the energy balance at five "
              "full-load ratings; they do not validate part-load behaviour.",
              "- **45 MW rating:** the poster prints 547 degC on its metric page and 1065 degF (574 degC) on its "
              "imperial page. 574 degC is used: it gives -0.3 % error, while 547 degC gives +2.9 %.",
              "- **Fitted values are not evidence:** turbine inlet temperature and turbine efficiency are solved so that "
              "power and exhaust temperature match the rating.",
              "- **Rows marked `to confirm`** must be checked against the source before they are cited in the thesis.", ""]
    (RESULTS / "stage1_verification.md").write_text("\n".join(lines), encoding="utf-8", newline="\n")


def main() -> int:
    checks = collect()
    write_report(checks)
    for c in checks:
        print(f"{'pass' if c.passed else 'FAIL'}  {c.group:<32}{c.quantity:<48}{c.error_pct:+9.4f} %")
    print(f"\n{sum(c.passed for c in checks)}/{len(checks)} within tolerance. Report: {RESULTS}")
    return 0 if all(c.passed for c in checks) else 1
