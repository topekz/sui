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
- Choose the design steam pressure before Stage 2. 60 bar loses only 0.04 MW against 80 bar and gives drier exhaust steam.

## Stages 2-8

Not started. See `IMPLEMENTATION_PLAN.md`.
