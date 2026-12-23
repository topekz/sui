# Implementation plan

## 1. Inspection result

The repository `sui` is a fork of the Sui blockchain (Rust, TypeScript). It contains no power plant code or data,
so nothing could be reused. The project lives entirely in the new folder `ccpp_fyp/`; no existing file was changed.

## 2. Missing components

| Component | Stage |
|---|---|
| Thermodynamic engine, parameters, verification | 1 (done) |
| Equipment models with part-load behaviour | 2 (done) |
| Dynamic states, solver, controls, start-up and trip sequences | 3 |
| Process mimic | 4 |
| Operator controls, scenarios, CSV export | 5 |
| Learning module and six experiments | 6 |
| Full validation, sensitivity analysis, performance dashboard | 7 |
| Thesis chapters and presentation material | 8 |

## 3. Architecture changes from the brief

- `thermodynamics/combustion_chemistry.py` holds the chemistry; Stage 2 `equipment/combustion.py` will use it for the
  combustor as a component.
- `thermodynamics/fluid_flow.py` was added for friction, pressure drop and pump power.
- `config.py` and `data/reference_plant.json` hold all parameters, so assumptions are documented in one place.

- The plant is 2-2-1 with two pressure levels from Stage 2 onwards (the brief leaves the layout open). It allows
  one-train operation and unequal steam supply to be studied. The Stage 1 single-pressure balance is kept as it was.
- The condenser is air-cooled by default, with a water-cooled option. Experiment 5 can therefore study cooling water
  temperature as the brief asks, or ambient temperature with the air-cooled condenser.
- `equipment/generator.py` was added because GT and steam turbine share the same generator loss model.

## 4. Stage scope

**Stage 2, equipment.** Off-design models that reproduce Stage 1 at 100 % load: GT with inlet-guide-vane air-flow
control and turbine swallowing capacity; HRSG sections with effectiveness-NTU and UA scaled with gas flow; steam
turbine with Stodola's ellipse law and Baumann wetness correction; condenser UA; pump curves with affinity laws.

**Stage 3, dynamics.** Proposed states:

| State | Balance |
|---|---|
| GT shaft power, IGV position, fuel valve | First-order actuator lags |
| Superheater, evaporator and economizer metal temperature | Metal energy |
| Drum pressure, drum water volume | Drum mass and energy (Astrom and Bell type model) |
| Condenser pressure, hotwell level | Steam and water mass |
| Deaerator level | Water mass |
| Feedwater valve, pump speed, PID integrals | Actuator lags and control |

RK4 with a fixed step is the real-time solver; SciPy `solve_ivp` (implicit method) is the reference it is checked against.

**Stage 4-5, interface.** Proposal: PySide6 with pyqtgraph, a normal Windows desktop program with no browser or
server. The simulation runs in its own thread and the interface only reads its results.

**Stage 6-8** follow the brief. Experiments run without the interface so results are reproducible.

## 5. Technical risks

| Risk | Effect | Response |
|---|---|---|
| OEM compressor and turbine maps are not public | Part-load GT results depend on assumptions | Use published relations, state them, run sensitivity analysis |
| Condenser and valve time constants are short compared with metal | Stiff equations, unstable RK4 | Compare with implicit solver; treat fast parts as steady |
| Drum shrink and swell | A simple mass balance gives the wrong initial level response | Include steam volume below the water level |
| Property calls are slow | Simulation slower than real time | Measured: one full design solution takes about 13 ms; tabulate saturation data if needed |
| Fitted values quoted as validation | Weak viva defence | Reports label fitted and predicted values separately |
| No measured transient data | Dynamics cannot be fully validated | Verify balances and time scales; compare with published trends; state the limitation |
| References quoted without checking | Academic misconduct risk | Every reference has a status; `to confirm` items must be checked first |
