# Project status

**Version 2 is complete.** It adds the three sets of lecture notes to version 1. Last checked 22 December 2026.

| Check | Result |
|---|---|
| Type check and build | Pass |
| `npm test` | 41 of 41 pass |
| `npm run test:e2e` | 510 checks pass, 0 fail |

The browser checks open every page at 360, 768 and 1280 px wide, step through all animations, and run practice, a timed test, automatic submission, reload and reset. They used Chromium only; Firefox, Safari and real phones have not been tested.

## Known limits

- Marks are for final answers. Written working is not read, so there are no method marks.
- Short text answers are checked by keywords.
- Balancing with two added masses has a lesson and an animation, but only a concept part among the six questions.
- In-line engines have a lesson and two animations, but are not in the six questions or the test simulator, because no supplied past paper tests them.
- Vibration is not covered, because no supplied file covers it.
- New PDFs must be added by hand (see ARCHITECTURE.md).
- Progress stays in one browser.
