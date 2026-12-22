# Project status

**Version 3 is complete.** It adds free vibration to SEMM2223 Test 2, and two subjects: Differential Equations and Applied Thermodynamics. Last checked 22 December 2026.

| Check | Result |
|---|---|
| Type check and build | Pass |
| `npm test` | 81 of 81 pass |
| `npm run test:e2e` | 1681 checks pass, 0 fail |

The unit tests compare the worked examples with the printed values, or check them another way: solutions are substituted back into their differential equations, vibration answers are compared with a time-step simulation, and thermodynamic cycles must balance their energy.

The browser checks open every page at 360, 768 and 1280 px wide, step through all animations, and run practice, a timed test, automatic submission, reload and reset. They used Chromium only; Firefox, Safari and real phones have not been tested.

## Known limits

- Full screen depends on the browser. Where it is blocked, as on iPhones, an animation fills the browser window and the whole-app button is hidden.
- The topics of the current Test 2 are not confirmed. The default test (balancing, flywheel, vibration) is a guess; "Past-paper format" follows the supplied papers.
- Forced vibration, isolation and two degrees of freedom are not covered, because no notes were supplied.
- One past examination question, 2019/20-2 Q4(B), is not solved. It needs an assumption the question does not state.
- No past papers were supplied for Differential Equations or Applied Thermodynamics. Their mark split is this app's own.
- Full steam and refrigerant tables are not included. Questions print the values they need.
- Marks are for final answers. Written working is not read, so there are no method marks.
- Short text answers are checked by keywords.
- In-line engines and balancing with two added masses have lessons and animations, but no full practice question.
- New files must be added by hand (see ARCHITECTURE.md).
- Progress stays in one browser.
