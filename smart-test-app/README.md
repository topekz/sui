# Machines Test 2 Tutor

A revision app for SEMM2223 Mechanics of Machines & Vibration, Test 2. It is based on past papers from 2020/21 to 2022/23 and the lecture notes: shaft balancing, engine balancing and flywheels.

## Open it (nothing to install)

1. Download `Machines-Test-2-Tutor.html` from this folder.
2. Double-click it. It opens in your browser and works offline.

Your progress is saved in that browser. Keep the file in the same place: moving it, using another browser or clearing browsing data can lose your progress.

## Where to start

1. **Syllabus explorer:** pick a lesson. Beginner mode is plain language, Engineering mode is exam language.
2. **Animated tutor:** watch a past-paper question solved one step at a time.
3. **Practice questions:** try before opening the solution. A wrong answer shows the step to look at.
4. **Test simulator:** sit a timed test, then follow the revision order in the report.

## Run it from the source code

Install [Node.js](https://nodejs.org) 22 or later. Open a terminal in this folder and run:

```
npm install
npm run dev
```

The app opens in your browser. Press Ctrl+C in the terminal to stop it.

| Command | Does |
|---|---|
| `npm test` | Checks calculations, answers and marking |
| `npm run build` | Builds `dist/index.html` |
| `npm run standalone` | Builds and updates `Machines-Test-2-Tutor.html` |
| `npm run test:e2e` | Tests the built app in a browser. Build first; needs Playwright with Chromium. |

## More

- [SOURCE_ANALYSIS.md](SOURCE_ANALYSIS.md): topics, formulas, mistakes found in the answer schemes, missing information
- [ARCHITECTURE.md](ARCHITECTURE.md): how it is built and how to add papers or questions
- [PROJECT_STATUS.md](PROJECT_STATUS.md) and [TASKS.md](TASKS.md)
