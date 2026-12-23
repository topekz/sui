# Architecture

React, TypeScript, Vite and Tailwind. No server, no account, no network request at run time. KaTeX and the font are bundled.

| Folder | Holds |
|---|---|
| `src/engine/` | Mechanics calculations, units, number formatting, expression parser, marking. No React. |
| `src/content/` | Lessons, formulas, animations, questions, source audit. Types in `types.ts`. Exam methods and question plans are in `methods.ts`, lecture-note examples in `noteExamples.ts`. Later material is in packs (below). |
| `src/components/` | Animation player, SVG drawings, labs, answer inputs |
| `src/pages/` | One file per screen |
| `src/store/` | Saved progress and the statistics derived from it |
| `tests/` | Unit tests and browser tests |

## Decisions

- **One HTML file.** `vite-plugin-singlefile` puts everything in one page, so a student can double-click it. The cost is a file of about 3 MB.
- **Hash routes.** They work when the page is opened from disk.
- **Answers are calculated.** Question data goes through `engine/mechanics.ts`, which also feeds the solution and the animation, so they cannot disagree. Tests re-derive answers separately.
- **Wrong answers are matched to known mistakes.** Each numeric part lists "traps": the value a common mistake produces and the reason. An unmatched answer gets the correct method without a guess at the cause.
- **Numeric marking uses a tolerance and converts units.** A right number with the wrong unit earns half marks.
- **Show answer** is on every practice part, quick check and answer-key entry, but not in a running test. Parts opened before submitting are stored on the attempt as `helped` and left out of the statistics.
- **Expressions** are checked by evaluating them at sample values with a small parser, never `eval`.
- **Short text** is checked by keywords. It cannot judge reasoning.
- **Progress** is in `localStorage` under `smart-test:semm2223-t2:v1`. It stays in one browser and is not backed up.
- **Animations** are step data (`Scene`) drawn by one SVG player, so a new example needs no new animation code. Reduced-motion settings are respected.

## Learning features

- **Calculable formulas** are in `content/calcs.ts`: an expression, the range of each value, and common slips. `engine/rearrange.ts` solves the expression for an unknown and records each step, so the working is never typed by hand.
- **Quick questions** are built in `engine/exercise.ts` from the formulas, `content/memory.ts` (gap, wrong options, memory aid) and `content/drills.ts` (Differential Equations). `components/Exercise.tsx` shows them; the trainer, quiz and lessons share it.
- **Points, streak, badges and review dates** are in `store/learn.ts`. One-off rewards have a key, so the same work cannot earn them twice. Older saves are given points for work already done.
- **Working opens one line at a time** (`Steps`). Show answer still opens the final answer at once.

A new formula needs an entry in `memory.ts`, and one in `calcs.ts` if it can be calculated.

## Subjects and packs

`src/content/subjects.ts` lists the subjects: their topics, sets of six questions and test papers. A **pack** (`Pack` in `types.ts`) holds everything for one block of material: topics, lessons, formulas, animations, questions, plans and source notes. `packs.ts` lists the packs, and the registries (`lessons.ts`, `formulas.ts` and so on) merge them with the original balancing content.

| Pack | Files | Calculations |
|---|---|---|
| Free vibration | `vib.ts` | `vibSolver.ts` |
| Differential Equations | `de.ts`, `deLessons.ts` | in `de.ts` |
| Applied Thermodynamics | `thermo.ts`, `thLessons.ts` | `thSolver.ts` |

`kit.ts` has short builders shared by the packs. Graphs, levers, spring-mass drawings and plant diagrams are drawn from data by `components/Visuals2.tsx`.

## Adding material

New files are not read automatically: there is no AI service in the app. A person (or a coding assistant) adds the content.

1. Put the file in `reference/` (ignored by Git).
2. Copy the structure of `vib.ts`, the smallest pack. Add your pack to `PACKS` in `packs.ts`.
3. Add its topics and questions to a subject in `subjects.ts`. For a new subject, also add its id to `SubjectId` in `types.ts` and an entry to `SOURCES` in `sources.ts`.
4. A question is a factory: it takes a version number and returns the statement, parts, traps and solution. Take every answer from the solver, not from typing.
5. Add a test file that checks your solver against the printed answers. The shared tests check marking, links and formula display for every pack.
6. Run `npm test`, `npm run build` and `npm run test:e2e`, then `npm run standalone`.
