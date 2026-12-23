# Smart Test Tutor

A revision app for three subjects. Each one is built from the past papers, notes and slides supplied for it.

| Subject | Lessons | Animated examples | Practice questions |
|---|---|---|---|
| Machines & Vibration (SEMM2223, Test 2) | 15 | 29 | 12: balancing and flywheels, free vibration |
| Differential Equations | 16 | 27 | 6 |
| Applied Thermodynamics | 14 | 22 | 6 |

## Open it (nothing to install)

1. Download `Machines-Test-2-Tutor.html` from this folder.
2. Double-click it. It opens in your browser and works offline.

Your progress is saved in that browser. Keep the file in the same place: moving it, using another browser or clearing browsing data can lose your progress.

## Where to start

Pick your subject at the top of the menu. On a phone, press Menu first.

1. **Dashboard:** press the yellow button. It opens the lesson to do next. Each lesson has seven steps: Understand, Visualise, Remember, Follow, Practise, Recall, Master. You can open any step at any time.
2. **Memory trainer:** a few minutes a day. Formulas come back after 1, 3, 7, 16 and 35 days, and sooner if you miss one.
3. **Formula library:** open a formula to move its values, rearrange it and see the common mistakes.
4. **Quick quiz:** choose a topic, level and length. Wrong answers are explained.
5. **Animated tutor:** watch a question solved one step at a time.
6. **Practice questions:** try first, then press **Show answer** on any part. A wrong answer shows the step to look at. Parts you opened before submitting do not count in your progress.
7. **Test simulator:** sit a timed test, then follow the revision order in the report.

## Full screen

Press **Full screen** under an animation, or **Use full screen** in the menu for the whole app. In a full-screen animation the left and right arrow keys change the step. Esc closes it.

## Final exam practice

[Final-Exam-Practice.pdf](final-exam/Final-Exam-Practice.pdf) has one paper per subject: four 25-mark questions each, then worked answers with marks for every step. To rebuild it after a change, run `node final-exam/build.mjs`.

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

- [SOURCE_ANALYSIS.md](SOURCE_ANALYSIS.md): topics, formulas, mistakes found in the files, missing information
- [ARCHITECTURE.md](ARCHITECTURE.md): how it is built and how to add papers or questions
- [PROJECT_STATUS.md](PROJECT_STATUS.md) and [TASKS.md](TASKS.md)
