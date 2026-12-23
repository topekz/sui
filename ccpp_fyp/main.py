"""CCPP simulator. Stage 1: steady design-point heat balance.

    python main.py                       print the heat balance
    python main.py --set cw.T_inlet=30   change a parameter (its own unit)
    python main.py --list                list parameters with their basis
    python main.py --verify              run and write the verification report
"""
import argparse
import sys

from config import PlantConfig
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
        ("Exhaust temperature (published input)", C(g.T_exhaust), "degC"),
        ("Compressor power", g.P_compressor / 1e6, "MW"), ("Turbine power", g.P_turbine / 1e6, "MW"),
        ("GT electrical output (published input)", g.P_electric / 1e6, "MW"),
        ("GT efficiency (predicted)", g.efficiency * 100, "%"),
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


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="CCPP simulator, Stage 1 design-point heat balance")
    ap.add_argument("--set", action="append", default=[], metavar="NAME=VALUE")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--verify", action="store_true")
    a = ap.parse_args(argv)
    if a.verify:
        from validation.stage1_verification import main as verify
        return verify()
    try:
        cfg = PlantConfig.load()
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
