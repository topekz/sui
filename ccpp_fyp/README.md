# Dynamic CCPP Simulator (Mechanical Engineering FYP)

Thermodynamic simulator of a generic 1x1 single-pressure combined cycle power plant, in Python.

**Status: Stage 1 of 8 is complete** (thermodynamic calculation engine, steady state).
There is no dynamic simulation or graphical interface yet. See
[documentation/STAGE_LOG.md](documentation/STAGE_LOG.md).

The plant is generic. No value is a measurement from a real power station.

## Install (Windows)

Needs Python 3.11 or newer, 64-bit. In PowerShell, inside the `ccpp_fyp` folder:

```powershell
py -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
```

On Linux or macOS use `python3 -m venv .venv` and `.venv/bin/python`.

## Run

```powershell
.venv\Scripts\python main.py                        # design-point heat balance
.venv\Scripts\python main.py --set cw.T_inlet=30    # change any parameter
.venv\Scripts\python main.py --list                 # parameters, units, basis
.venv\Scripts\python main.py --verify               # verification report
.venv\Scripts\python -m pytest                      # automated tests
```

`pip install cantera` is optional. It enables three extra flame-temperature tests, which are skipped without it.

## Contents

| Path | Purpose |
|---|---|
| `config.py`, `data/reference_plant.json` | Parameters with unit, limits, and basis |
| `thermodynamics/properties.py` | Water/steam (CoolProp) and gas mixtures (NASA polynomials) |
| `thermodynamics/combustion_chemistry.py` | Combustion products, heating value, flame temperature |
| `thermodynamics/brayton_cycle.py` | Compressor, turbine, air-standard and real GT cycle |
| `thermodynamics/rankine_cycle.py` | Pump, steam turbine, cycle with deaerator |
| `thermodynamics/heat_transfer.py` | LMTD, effectiveness-NTU, HRSG pinch analysis |
| `thermodynamics/fluid_flow.py` | Friction factor, pressure drop, pump power |
| `thermodynamics/energy_balance.py` | Whole-plant design heat balance |
| `validation/` | Verification script and generated report |
| `documentation/` | Plan, mathematical model, stage log |

Calculations use Pa, K, kg/s, J/kg and W. Only the configuration file and printed reports use bar, degC and MW.

## Limitations (Stage 1)

- Steady state at the design point only; no part-load behaviour.
- Combustion is complete: no dissociation, CO or NOx.
- Gases are ideal. Compressibility at 20 bar is neglected.
- GT turbine inlet temperature and turbine efficiency are fitted to a rating, not predicted.
- One HRSG pressure level, so efficiency is lower than commercial two- or three-pressure plants.
- Steam turbine efficiency has no wetness correction yet.
- Tested on Linux with Python 3.13. Not yet run on Windows.
