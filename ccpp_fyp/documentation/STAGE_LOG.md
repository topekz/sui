# Stage log

## Stage 1: thermodynamic calculation engine (complete)

**Done**

- Project structure, documented parameters, water/steam and gas properties.
- Combustion, Brayton cycle, Rankine cycle, HRSG pinch analysis, fluid flow.
- Design-point heat balance of the whole plant.
- Command-line report, 98 automated tests, verification report with 45 checks.

**Design result:** 48.6 MW GT + 18.5 MW ST, 66.6 MW net, 53.2 % net efficiency (LHV).

**Findings**

- The first law alone reproduces the published efficiency of five SGT-800 ratings (45-62 MW) within 0.5 %.
- The poster contradicts itself for the 45 MW rating: 547 degC on one page, 1065 degF (574 degC) on the other. The
  energy balance supports 574 degC.
- Siemens Energy quotes 71.9 MW and 57.7 % gross for a 1x1 plant with this GT and a three-pressure HRSG. This model
  gives 67.1 MW and 53.5 % gross with one pressure level. The lower value is expected: stack gas leaves at 205 degC.
  This is a comparison of different designs, not a validation.
- A 12 % cooling-air bypass made the fitted turbine efficiency unrealistic (95 %), so ISO turbine inlet temperature is used.
- Net output is nearly independent of steam pressure. Higher pressure raises work per kg but cuts steam flow and
  makes the turbine exhaust wetter. Experiment 3 must therefore state what is held constant:

| Main steam, bar | Steam flow, kg/s | Stack, degC | Exhaust quality, % | ST output, MW | Net output, MW |
|---:|---:|---:|---:|---:|---:|
| 40 | 17.23 | 185 | 92.2 | 18.24 | 66.46 |
| 60 | 16.84 | 196 | 89.8 | 18.44 | 66.61 |
| 80 | 16.59 | 205 | 88.1 | 18.52 | 66.65 |
| 100 | 16.42 | 212 | 86.6 | 18.56 | 66.64 |

**Outstanding**

- Confirm the `to confirm` references in `validation/results/stage1_verification.md`.
- Run the installation and tests on Windows.
- Design steam pressure: 80 bar kept for Stage 2.

## Stage 2: equipment models (complete)

**Done**

- 2-2-1 dual-pressure plant with full and part-load models of every main component, air- or water-cooled condenser.
- Plant solver for any GT load, ambient temperature, number of trains, cooling speed and condenser cleanliness.
- Command line `python main.py --plant`, 32 new tests (130 in total), second verification report with 18 checks, table
  of 28 operating points, sensitivity of nine assumed parameters.

**Design result (15 degC, air-cooled):** 97.2 MW GT + 40.6 MW ST, 135.6 MW net, 54.1 % net efficiency (LHV).

**Findings**

- A first version held full-load exhaust temperature while the guide vanes closed. Industrial GTs normally hold turbine
  inlet temperature until the exhaust reaches its limit, then hold the exhaust limit. The control law was changed; it
  raises part-load exhaust temperature and steam output.
- Exhaust at 600 degC would overheat the HP steam, so spray attemperation was added.
- CoolProp's pressure-enthalpy flash repeats only to about 4e-10 (relative). Tighter tolerances made iterations cycle
  for ever; tolerances are set above that level.
- Published 2x1 plants with a two-pressure HRSG reach 54.7 % (47.5 MW rating) and 55.4 % (50.5 MW rating) net. The
  water-cooled version of this model gives 54.9 % with the 50 MW rating. Cooling conditions are not published, so this is
  a comparison, not a validation.
- The first compressor model overestimated output in hot air. The published output curve bends at about 33 degC inlet:
  above it the guide vanes must close to keep surge margin. This limit was added and fitted to that curve (output within
  2 %). Heat rate was not fitted and is predicted within 1.2 %.

**Outstanding**

- Published or measured part-load GT data to calibrate `gt.eta_c_curvature`; the default is an assumption.
- Run the installation and tests on Windows.
- Confirm the references marked `to confirm`.

## Stages 3-8

Not started. See `IMPLEMENTATION_PLAN.md`.
