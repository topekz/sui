# Stage log

## Stage 1: thermodynamic calculation engine (complete)

**Done**

- Project structure, documented parameters, water/steam and gas properties.
- Combustion, Brayton cycle, Rankine cycle, HRSG pinch analysis, fluid flow.
- Design-point heat balance of the whole plant.
- Command-line report, 93 automated tests, verification report with 41 checks.

**Design result:** 47.5 MW GT (input) + 17.8 MW ST, 64.9 MW net, 51.6 % net efficiency (LHV).

**Findings**

- Published GT power, exhaust flow and exhaust temperature imply 37.8 % efficiency; 37.7 % is published.
- A 12 % cooling-air bypass made the fitted turbine efficiency unrealistic (94.5 %), so ISO turbine inlet temperature is used.
- Net output is nearly independent of steam pressure. Higher pressure raises work per kg but cuts steam flow and
  makes the turbine exhaust wetter. Experiment 3 must therefore state what is held constant:

| Main steam, bar | Steam flow, kg/s | Stack, degC | Exhaust quality, % | ST output, MW | Net output, MW |
|---:|---:|---:|---:|---:|---:|
| 40 | 17.18 | 190 | 91.3 | 17.79 | 64.94 |
| 60 | 16.69 | 204 | 88.9 | 17.86 | 64.97 |
| 80 | 16.34 | 214 | 87.1 | 17.83 | 64.90 |
| 100 | 16.09 | 222 | 85.6 | 17.76 | 64.79 |

**Outstanding**

- Confirm the `to confirm` references in `validation/results/stage1_verification.md`.
- Run the installation and tests on Windows.
- Exhaust quality of about 87 % at 80 bar is close to the usual erosion limit; choose the final design pressure before Stage 2.

## Stages 2-8

Not started. See `IMPLEMENTATION_PLAN.md`.
