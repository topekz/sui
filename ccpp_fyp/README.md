# Dynamic CCPP Simulator (Mechanical Engineering FYP)

Thermodynamic simulator of a generic 2-2-1 combined cycle power plant (two gas turbines, two dual-pressure HRSGs, one
steam turbine), in Python.

**Status: Stages 1 and 2 of 8 are complete** (thermodynamic engine; equipment models at full and part load, steady state).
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
.venv\Scripts\python main.py --plant                # 2-2-1 plant at full load
.venv\Scripts\python main.py --plant --load 60 --ambient 33 --trains 1
.venv\Scripts\python main.py --plant --cooling water --set cw.T_inlet=30
.venv\Scripts\python main.py --plant --list         # parameters of the 2-2-1 plant
.venv\Scripts\python main.py                        # Stage 1: 1x1 design heat balance
.venv\Scripts\python main.py --set cw.T_inlet=30    # change any parameter
.venv\Scripts\python main.py --list                 # parameters, units, basis
.venv\Scripts\python main.py --verify               # both verification reports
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
| `data/ccgt_2x2x1.json` | Parameters added or changed for the 2-2-1 plant |
| `data/published_gt_*.csv` | Published GT ratings and output against inlet temperature |
| `equipment/` | GT, HRSG, steam turbine, condenser, pumps, fans, generator at part load |
| `simulation/plant_model.py` | Sizes the plant and solves any steady operating point |
| `validation/` | Verification scripts and generated reports |
| `documentation/` | Plan, mathematical model, stage log |

Calculations use Pa, K, kg/s, J/kg and W. Only the configuration file and printed reports use bar, degC and MW.

## Limitations

- Steady state only. No dynamics, start-up or trips yet.
- Part-load behaviour uses published general relations with assumed constants, not manufacturer maps. The sensitivity
  table in `validation/results/stage2_verification.md` shows the effect of each.
- All running GT/HRSG trains carry the same load.
- GT turbine inlet temperature and turbine efficiency are fitted to a rating, not predicted.
- Combustion is complete: no dissociation, CO or NOx. Low-emission load limits are not modelled.
- Gases are ideal. Compressibility at 20 bar is neglected.
- Water and air cooling are separate designs, each sized for its own design temperature.
- `cw.T_inlet` set with `--set` changes the design temperature. To move an existing plant off design, pass
  `T_cooling_water` to `PlantModel.solve`.
- Tested on Linux with Python 3.13. Not yet run on Windows.
