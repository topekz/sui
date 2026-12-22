# Project status

**Version 1 is complete.** All planned modules work. Last checked 22 December 2026.

| Check | Result |
|---|---|
| Type check and build | Pass |
| `npm test` | 29 of 29 pass |
| `npm run test:e2e` | 336 checks pass, 0 fail |

The browser checks open every page at 360, 768 and 1280 px wide, step through all animations, and run practice, a timed test, automatic submission, reload and reset. They used Chromium only; Firefox, Safari and real phones have not been tested.

## Known limits

- Marks are for final answers. Written working is not read, so there are no method marks.
- Short text answers are checked by keywords.
- Balancing with two added masses has a lesson and an animation, but only a concept part among the six questions.
- Vibration is not covered, because no supplied paper tests it.
- New PDFs must be added by hand (see ARCHITECTURE.md).
- Progress stays in one browser.
