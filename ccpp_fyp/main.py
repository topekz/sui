"""CCPP simulator.

    python main.py --plant               2-2-1 plant (Stage 2), full load
    python main.py --plant --load 60 --ambient 33 --trains 1 --cooling air
    python main.py                       1x1 single-pressure design heat balance (Stage 1)
    python main.py --set cw.T_inlet=30   change a parameter (its own unit)
    python main.py --list                list parameters with their basis
    python main.py --verify              run and write both verification reports
"""
import argparse
import sys

from config import CCGT_PATH, DEFAULT_PATH, PlantConfig
from thermodynamics.energy_balance import PlantDesign, design_plant


def format_report(d: PlantDesign) -> str:
    g, h, s = d.gt, d.hrsg, d.steam
    C = lambda T: T - 273.15
    rows = [
        ("GAS TURBINE", None, None),
        ("Air mass flow", g.m_air, "kg/s"), ("Fuel mass flow", g.m_fuel, "kg/s"),
        ("Fuel lower heating value", g.lhv / 1e6, "MJ/kg"),
        ("Compressor outlet temperature", C(g.T2), "degC"),
        ("Turbine inlet temperature T3 (fitted)", C(g.T3), "degC"),
        ("Turbine isentropic efficiency (fitted)", d.gt_inputs.eta_t * 100, "%"),
        ("Exhaust temperature", C(g.T_exhaust), "degC"),
        ("Compressor power", g.P_compressor / 1e6, "MW"), ("Turbine power", g.P_turbine / 1e6, "MW"),
        ("GT electrical output, after duct losses", g.P_electric / 1e6, "MW"),
        ("GT efficiency", g.efficiency * 100, "%"),
        ("GT heat rate", g.heat_rate * 3600, "kJ/kWh"),
        ("HRSG", None, None),
        ("Drum pressure", h.P_drum / 1e5, "bar"), ("Saturation temperature", C(h.T_sat), "degC"),
        ("Steam flow", h.m_steam, "kg/s"), ("Feedwater temperature", C(s.feedwater.T), "degC"),
        ("Gas temperature at pinch", C(h.T_gas_pinch), "degC"), ("Stack temperature", C(h.T_stack), "degC"),
        ("Superheater duty", h.Q_superheater / 1e6, "MW"), ("Evaporator duty", h.Q_evaporator / 1e6, "MW"),
        ("Economizer duty", h.Q_economizer / 1e6, "MW"), ("HRSG efficiency", h.efficiency * 100, "%"),
        ("STEAM CYCLE", None, None),
        ("Main steam pressure", s.main_steam.P / 1e5, "bar"), ("Main steam temperature", C(s.main_steam.T), "degC"),
        ("Condenser pressure", d.P_condenser / 1e5, "bar"),
        ("Exhaust steam quality", (1 if s.exhaust.x is None else s.exhaust.x) * 100, "%"),
        ("ST electrical output", d.P_st_electric / 1e6, "MW"),
        ("Condenser duty", d.Q_condenser / 1e6, "MW"), ("Cooling water flow", d.m_cooling_water, "kg/s"),
        ("PLANT", None, None),
        ("Gross output", d.P_gross / 1e6, "MW"), ("Pump power", d.P_pumps_electric / 1e6, "MW"),
        ("Net output", d.P_net / 1e6, "MW"),
        ("Gross efficiency (LHV)", d.eta_gross * 100, "%"), ("Net efficiency (LHV)", d.eta_net * 100, "%"),
        ("WHERE THE FUEL ENERGY GOES", None, None),
        *((k, v / 1e6, "MW") for k, v in d.ledger.items()),
    ]
    out = [f"\n{n}" if u is None else f"  {n:<46}{v:>12.3f} {u}" for n, v, u in rows]
    return "\n".join(out) + f"\n  {'Closure error':<46}{d.closure_error:>12.1e} of fuel energy"


def format_plant(s) -> str:
    C = lambda T: T - 273.15
    x = s.st.exhaust.x
    rows = [
        (f"GAS TURBINE (each of {s.n})", None, None),
        ("Electrical output", s.gt.P_electric / 1e6, "MW"), ("Efficiency", s.gt.efficiency * 100, "%"),
        ("Fuel flow", s.gt.m_fuel, "kg/s"), ("Inlet guide vane air flow", s.gt.igv * 100, "% of open"),
        ("Pressure ratio", s.gt.pressure_ratio, "-"), ("Turbine inlet temperature", C(s.gt.T3), "degC"),
        ("Exhaust flow", s.gt.m_exhaust, "kg/s"), ("Exhaust temperature", C(s.gt.T_exhaust), "degC"),
        (f"HRSG (each of {s.n})", None, None),
        ("HP steam flow", s.m_hp, "kg/s"), ("  of which spray water", s.m_spray, "kg/s"),
        ("HP drum pressure", s.P_hp_drum / 1e5, "bar"), ("HP steam temperature", C(s.T_hp_steam), "degC"),
        ("LP steam flow", s.m_lp, "kg/s"), ("  of which to deaerator", s.m_pegging, "kg/s"),
        ("LP drum pressure", s.P_lp_drum / 1e5, "bar"), ("LP steam temperature", C(s.hrsg.T_lp_steam), "degC"),
        ("Heat recovered", s.hrsg.Q_total / 1e6, "MW"), ("Stack temperature", C(s.hrsg.T_stack), "degC"),
        ("STEAM TURBINE AND CONDENSER", None, None),
        ("Electrical output", s.st.P_electric / 1e6, "MW"), ("HP steam pressure", s.P_hp_line / 1e5, "bar"),
        ("LP admission pressure", s.P_lp_line / 1e5, "bar"),
        ("Exhaust steam quality", 100 * (1 if x is None else x), "%"),
        ("Condenser pressure", s.st.P_exhaust / 1e5, "bar"),
        ("Condensing temperature", C(s.T_condensing), "degC"), ("Condenser duty", s.Q_condenser / 1e6, "MW"),
        ("PLANT", None, None),
        ("Gross output", s.P_gross / 1e6, "MW"), ("Auxiliary power", s.P_aux / 1e6, "MW"),
        ("Net output", s.P_net / 1e6, "MW"), ("Net efficiency (LHV)", s.eta_net * 100, "%"),
        ("Net heat rate (LHV)", 3600 / s.eta_net, "kJ/kWh"),
        ("WHERE THE FUEL ENERGY GOES", None, None),
        *((k, v / 1e6, "MW") for k, v in s.ledger.items()),
    ]
    out = [f"\n{n}" if u is None else f"  {n:<46}{v:>12.3f} {u}" for n, v, u in rows]
    out.append(f"\n  {'Closure error':<46}{s.closure_error:>12.1e} of fuel energy")
    return "\n".join(out + [f"  WARNING: {w}" for w in s.warnings])


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Combined cycle power plant simulator")
    ap.add_argument("--plant", action="store_true", help="2-2-1 dual-pressure plant at any load")
    ap.add_argument("--load", type=float, default=100, help="GT load, %% of full load at this ambient")
    ap.add_argument("--ambient", type=float, help="ambient temperature, degC")
    ap.add_argument("--trains", type=int, help="running GT/HRSG trains")
    ap.add_argument("--cooling", choices=("air", "water"), default="air")
    ap.add_argument("--set", action="append", default=[], metavar="NAME=VALUE")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--verify", action="store_true")
    a = ap.parse_args(argv)
    if a.verify:
        from validation import stage1_verification, stage2_verification
        return stage1_verification.main() or stage2_verification.main()
    try:
        cfg = PlantConfig.load(CCGT_PATH if a.plant else DEFAULT_PATH)
        changes = {}
        for item in a.set:
            name, sep, value = item.partition("=")
            if not sep:
                raise ValueError(f"Expected NAME=VALUE, got {item!r}")
            changes[name.strip()] = float(value)
        cfg = cfg.with_values(**changes)
        if a.list:
            for n, p in cfg.parameters.items():
                print(f"{n} = {p.value:g} {p.unit} [{p.kind}] {p.description}\n    {p.basis}")
            return 0
        if a.plant:
            from dataclasses import replace

            from simulation.plant_model import PlantModel
            m = PlantModel(cfg, a.cooling)
            amb = m.design_ambient if a.ambient is None else replace(m.design_ambient, T=a.ambient + 273.15)
            print(format_plant(m.solve(a.load / 100, amb, a.trains)))
        else:
            print(format_report(design_plant(cfg)))
    except KeyError as e:
        print(f"Unknown parameter {e}. Use --list to see all names.", file=sys.stderr)
        return 2
    except ValueError as e:
        print(f"Cannot calculate: {e}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
