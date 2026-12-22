# Architecture

React, TypeScript, Vite and Tailwind. No server, no account, no network request at run time. KaTeX and the font are bundled.

| Folder | Holds |
|---|---|
| `src/engine/` | Mechanics calculations, units, number formatting, expression parser, marking. No React. |
| `src/content/` | Lessons, formulas, animations, questions, source audit. Types in `types.ts`. Exam methods and question plans are in `methods.ts`, lecture-note examples in `noteExamples.ts`. |
| `src/components/` | Animation player, SVG drawings, labs, answer inputs |
| `src/pages/` | One file per screen |
| `src/store/` | Saved progress and the statistics derived from it |
| `tests/` | Unit tests and browser tests |

## Decisions

- **One HTML file.** `vite-plugin-singlefile` puts everything in one page, so a student can double-click it. The cost is a file of about 2.5 MB.
- **Hash routes.** They work when the page is opened from disk.
- **Answers are calculated.** Question data goes through `engine/mechanics.ts`, which also feeds the solution and the animation, so they cannot disagree. Tests re-derive answers separately.
- **Wrong answers are matched to known mistakes.** Each numeric part lists "traps": the value a common mistake produces and the reason. An unmatched answer gets the correct method without a guess at the cause.
- **Numeric marking uses a tolerance and converts units.** A right number with the wrong unit earns half marks.
- **Expressions** are checked by evaluating them at sample values with a small parser, never `eval`.
- **Short text** is checked by keywords. It cannot judge reasoning.
- **Progress** is in `localStorage` under `smart-test:semm2223-t2:v1`. It stays in one browser and is not backed up.
- **Animations** are step data (`Scene`) drawn by one SVG player, so a new example needs no new animation code. Reduced-motion settings are respected.

## Adding material

New PDFs are not read automatically: there is no AI service in the app. A person (or a coding assistant) adds the content.

1. Put the PDF in `reference/` (ignored by Git).
2. Add its questions to `PAST` in `src/content/sources.ts` and a numerical check in `tests/sources.test.ts`.
3. Add formulas to `formulas.ts`, a lesson to `lessons.ts` and an animation to `sequences.ts`. A new lesson or topic id also goes in `types.ts`.
4. For a question, write a factory in `questions.ts`. It takes a version number and returns the statement, parts, traps and solution.
5. Run `npm test`, `npm run build` and `npm run test:e2e`, then `npm run standalone`.
