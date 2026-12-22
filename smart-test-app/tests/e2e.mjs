/** Browser test of the built single file, opened from disk exactly as a student would. Run after `npm run build`. */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = new URL('../dist/index.html', import.meta.url).href, shots = fileURLToPath(new URL('../shots/', import.meta.url)); mkdirSync(shots, { recursive: true });
let fails = 0, passes = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL', m); } };
const part = process.argv[2]; // pages-360 | pages-768 | pages-1280 | tutor-0..3 | controls | answers | app; none = all
const on = (x) => !part || part === x;
const b = await chromium.launch();
const open = async (w, h, opt = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...opt }); const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && p.errs.push(m.text())); p.on('request', (r) => /^https?:/.test(r.url()) && p.errs.push('network: ' + r.url())); await p.goto(url); return p; };
const go = async (p, h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(120); };
const store = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('smart-test:semm2223-t2:v1')));
const btn = (p, n) => p.getByRole('button', { name: n, exact: true });
const lessons = ['r1', 'r2', 'r3', 'r4', 'e1', 'e2', 'e3', 'e4', 'f1', 'f2', 'f3'], notes = Array.from({ length: 10 }, (_, i) => 'n' + (i + 1));
const seq = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1)), more = [...seq('v', 4), ...seq('d', 16), ...seq('t', 3), ...seq('g', 2), ...seq('c', 3), ...seq('i', 2), ...seq('h', 2), ...seq('p', 2)], moreSeq = [...seq('w', 4), ...seq('y', 11), ...seq('x', 8)];
const subjects = [['Machines & Vibration', 28 + 12], ['Differential Equations', 28], ['Applied Thermo', 28]];
const pages = ['dashboard', 'syllabus', 'tutor', 'formulas', 'practice', 'exam', 'results', 'progress', 'key', ...[...lessons, ...more].map((l) => 'lesson-' + l), ...[...lessons, ...notes, ...more, ...moreSeq].map((l) => 'tutor-' + l), ...['q', 'vq', 'dq', 'tq'].flatMap((x) => seq('practice-' + x, 6))];
const SHOT = ['v4', 'w3', 'w4', 'd1', 'd2', 'd6', 'd10', 'd14', 'd15', 'd16', 'y10', 't1', 't2', 't3', 'g1', 'g2', 'c2', 'i1', 'h2', 'p2', 'x8'];

// 1. every page, three widths, both themes: no errors, no sideways overflow, no broken maths
for (const [w, dark] of [[360, true], [768, false], [1280, false]]) {
  if (!on(`pages-${w}`)) continue;
  const p = await open(w, 800, { colorScheme: dark ? 'dark' : 'light' });
  for (const h of pages) {
    await go(p, h);
    const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, bad: document.querySelectorAll('.katex-error').length, h1: !!document.querySelector('h1'), nan: /NaN|undefined/.test(document.body.innerText) }));
    ok(r.over <= 0, `${w}px ${h} overflows by ${r.over}`); ok(!r.bad && r.h1 && !r.nan, `${w}px ${h} ${JSON.stringify(r)}`);
    if (['dashboard', 'lesson-r2', 'lesson-e2', 'practice-q6', 'formulas', 'syllabus'].includes(h)) await p.waitForTimeout(700), await p.screenshot({ path: `${shots}${h}-${w}.png`, fullPage: w !== 1280 ? false : h !== 'syllabus' && h !== 'formulas' });
  }
  for (const [name, nf] of subjects) { await go(p, 'dashboard'); if (w < 1024) await btn(p, 'Menu').click(); await p.getByRole('button', { name, exact: true }).first().click(); await p.waitForTimeout(150); if (w < 1024 && await btn(p, 'Close').count()) await btn(p, 'Close').first().click();
    for (const h of ['dashboard', 'syllabus', 'tutor', 'formulas', 'practice', 'exam', 'progress', 'key']) { await go(p, h); const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, bad: document.querySelectorAll('.katex-error').length, nan: /NaN|undefined/.test(document.body.innerText) })); ok(r.over <= 0 && !r.bad && !r.nan, `${w}px ${name} ${h} ${JSON.stringify(r)}`); if (h === 'formulas') ok((await p.getByTestId('formula').count()) === nf, `${name} formulas ${await p.getByTestId('formula').count()}`); if (h === 'dashboard' || h === 'exam' || h === 'practice') await p.waitForTimeout(500), await p.screenshot({ path: `${shots}${name.split(' ')[0]}-${h}-${w}.png` }); } }
  ok(!p.errs.length, `${w}px errors: ${p.errs.slice(0, 3)}`); await p.context().close();
}

for (let k = 0; k < 4; k++) {
if (!on(`tutor-${k}`)) continue;
const p = await open(1280, 900);
// 2. animation controls
for (const l of [...lessons, ...notes, ...more, ...moreSeq].filter((_, i) => i % 4 === k)) {
  await go(p, 'tutor-' + l); const pl = p.getByTestId('player'), n = await pl.locator('[aria-label^="Step "]').count();
  for (let i = 1; i <= n; i++) { await pl.locator(`[aria-label^="Step ${i}:"]`).click(); await p.waitForTimeout(40); ok((await pl.innerText()).includes(`Step ${i} of ${n}`), `tutor ${l} step ${i}`); if (l === 'r2' || l === 'e2' || l === 'f2' || ['r4', 'e4', 'n1', 'n2', 'n4', 'n5', 'n6', 'n7', 'n8', 'n10'].includes(l) || (SHOT.includes(l) && (i === n || i === 2))) { await p.waitForTimeout(900); await pl.screenshot({ path: `${shots}seq-${l}-${String(i).padStart(2, '0')}.png` }); } }
}
ok(!p.errs.length, 'errors: ' + p.errs.slice(0, 3)); await p.context().close();
}
if (on('controls')) {
const p = await open(1280, 900);
await go(p, 'tutor-r1'); const pl = p.getByTestId('player'), lines = () => pl.locator('.line-in').count(), label = async () => (await pl.innerText()).match(/Step \d+ of \d+/)[0];
ok(await btn(p, 'Previous step').isDisabled(), 'previous disabled at start');
await btn(p, 'Next step').click(); ok((await lines()) === 2, 'next reveals a line'); await btn(p, 'Previous step').click(); ok((await lines()) === 1, 'previous hides a line');
await btn(p, '2×').click(); await btn(p, 'Play').click(); await p.waitForTimeout(9000); ok((await label()) !== 'Step 1 of 5', 'play advances'); await btn(p, 'Pause').click();
const at = (await label()) + (await lines()); await p.waitForTimeout(3500); ok((await label()) + (await lines()) === at, 'pause holds');
await btn(p, 'Replay').click(); ok((await label()) === 'Step 1 of 5', 'replay restarts');
await btn(p, 'Pause').click(); await pl.locator('[aria-label^="Step 5:"]').click(); for (let i = 0; i < 4; i++) if (await btn(p, 'Next step').isEnabled()) await btn(p, 'Next step').click();
ok(await btn(p, 'Next step').isDisabled(), 'next disabled at end'); ok(!!(await store(p)).watched['seq-r1'], 'watched recorded');
// full screen: real, blocked by the browser, and the whole app
const isFull = () => p.evaluate(() => !!document.fullscreenElement), covers = () => pl.evaluate((e) => { const r = e.getBoundingClientRect(); return r.left <= 0 && r.top <= 0 && r.right >= innerWidth - 1 && r.bottom >= innerHeight - 1 && e.contains(document.elementFromPoint(20, 200)); });
await go(p, 'tutor-w3'); await p.waitForTimeout(400); await btn(pl, 'Full screen').click(); await p.waitForTimeout(400); ok(await isFull() && await covers(), 'player full screen');
const l0 = (await label()) + (await lines()); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100); ok((await label()) + (await lines()) !== l0, 'arrow keys step'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(100); ok((await label()) + (await lines()) === l0, 'arrow keys step back');
await p.waitForTimeout(500); await p.screenshot({ path: shots + 'fullscreen.png' }); await btn(pl, 'Exit full screen').click(); await p.waitForTimeout(400); ok(!(await isFull()) && !(await covers()), 'player leaves full screen');
await btn(pl, 'Full screen').click(); await p.waitForTimeout(300); await p.evaluate(() => document.exitFullscreen()); await p.waitForTimeout(300); ok(await btn(pl, 'Full screen').isVisible() && (await p.evaluate(() => document.body.style.overflow)) === '', 'browser exit is noticed');
await btn(p, 'Use full screen').click(); await p.waitForTimeout(300); ok(await isFull() && await btn(p, 'Exit full screen').isVisible(), 'app full screen'); await go(p, 'dashboard'); ok(await isFull(), 'app stays full screen between pages'); await btn(p, 'Exit full screen').click(); await p.waitForTimeout(300); ok(!(await isFull()), 'app leaves full screen');
await p.evaluate(() => { Element.prototype.requestFullscreen = () => Promise.reject(new TypeError('blocked')); }); await go(p, 'tutor-w3'); await p.waitForTimeout(400); await btn(pl, 'Full screen').click(); await p.waitForTimeout(300); ok(!(await isFull()) && await covers(), 'fills the window when blocked');
for (let i = 0; i < 25; i++) await p.keyboard.press('Tab'); ok(await pl.evaluate((e) => e.contains(document.activeElement)), 'focus stays inside'); await p.keyboard.press('Escape'); await p.waitForTimeout(100); ok(!(await covers()), 'Escape closes');
const ph = await open(360, 740), pp = ph.getByTestId('player'); await go(ph, 'tutor-w3'); await btn(pp, 'Full screen').click(); await ph.waitForTimeout(700); ok((await pp.evaluate((e) => e.scrollWidth - e.clientWidth)) <= 0, 'phone full screen has no sideways scroll'); await ph.screenshot({ path: shots + 'fullscreen-phone.png' });

ok(!p.errs.length, 'errors: ' + p.errs.slice(0, 3));
}
if (on('answers')) {
const p = await open(1280, 900);
// show answers: every practice part, every quick check, the key; and what it does to the score
for (const q of ['q', 'vq', 'dq', 'tq'].flatMap((x) => seq(x, 6))) { await go(p, 'practice-' + q); const n = await p.getByRole('button', { name: /^Show answer to part/ }).count(), one = p.getByRole('button', { name: 'Show answer to part a', exact: true });
  await one.click(); ok((await p.getByTestId('answer').count()) === 1, `${q} one answer`); await btn(p, 'Show all answers').click(); ok((await p.getByTestId('answer').count()) === n && !(await p.locator('.katex-error').count()), `${q} all answers`); await btn(p, 'Hide all answers').click(); ok(!(await p.getByTestId('answer').count()), `${q} hidden`); }
await go(p, 'practice-dq1'); await btn(p, 'Show all answers').click(); await p.waitForTimeout(500); await p.screenshot({ path: shots + 'answers.png', fullPage: true }); await btn(p, 'Show full solution').click(); ok(await p.getByTestId('player').isVisible(), 'solution before submitting');
await p.getByRole('radio').first().check(); await btn(p, 'Submit answers').click(); await btn(p, 'Submit anyway').click(); ok(await p.getByText('not count in your progress', { exact: false }).isVisible() && (await store(p)).practice[0].helped.length === 3, 'opened answers are not counted');
for (const l of [...lessons, ...more]) { await go(p, 'lesson-' + l); const b0 = btn(p, 'Show answer'), n = await b0.count(); for (let i = 0; i < n; i++) await b0.first().click(); ok(n > 1 && (await p.getByText('Answer:', { exact: false }).count()) >= n, `${l} quick-check answers`); }
for (const [name, n] of [['Machines & Vibration', 12], ['Differential Equations', 6], ['Applied Thermo', 6]]) { await go(p, 'key'); await p.getByRole('button', { name, exact: true }).click(); await btn(p, 'Show all answers').click(); ok((await p.getByTestId('key-answers').count()) === n && !(await p.locator('.katex-error').count()), `${name} key opens all`); await p.waitForTimeout(400); await p.screenshot({ path: `${shots}key-${name.split(' ')[0]}.png`, fullPage: true }); }
const m = await open(360, 740); await go(m, 'practice-dq6'); await btn(m, 'Show all answers').click(); await m.waitForTimeout(500); ok((await m.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, 'phone answers fit'); await m.screenshot({ path: shots + 'answers-phone.png', fullPage: true });
ok(!p.errs.length, 'errors: ' + p.errs.slice(0, 3)); await p.context().close();
}
if (on('app')) {
const p = await open(1280, 900);
// 3. lesson: modes, checks, studied, labs
await go(p, 'lesson-r1'); await btn(p, 'Engineering mode').click(); ok(await p.getByText('Technical explanation').isVisible(), 'engineering mode');
await btn(p, 'Beginner mode').click(); ok(await p.getByText('Picture this.').isVisible(), 'beginner mode');
await btn(p, '3 times larger').click(); ok(await p.getByText('Not quite.').isVisible(), 'check wrong'); await btn(p, '9 times larger').click(); ok(await p.getByText('Yes.').isVisible(), 'check right');
const f0 = await p.locator('.text-2xl.text-an').first().innerText(); await p.locator('input[type=range]').nth(2).fill('2400'); const f1 = await p.locator('.text-2xl.text-an').first().innerText(); ok(Math.abs(parseFloat(f1) / parseFloat(f0) - 4) < 0.01, `lab: ${f0} -> ${f1}`);
await btn(p, 'Mark as studied').click(); ok(!!(await store(p)).read.r1, 'studied saved');
await go(p, 'lesson-e4'); ok(await p.getByText('How to answer this in the exam').isVisible() && await p.getByRole('link', { name: 'Two-stroke six-cylinder engine with a couple' }).isVisible(), 'in-line lesson'); await p.waitForTimeout(400); await p.screenshot({ path: shots + 'lesson-e4.png', fullPage: true });
await go(p, 'syllabus'); await p.getByText('Flywheel, Exercise 2').click(); ok(await p.getByRole('link', { name: 'See it worked step by step' }).last().isVisible(), 'note answers'); await p.screenshot({ path: shots + 'syllabus-full.png', fullPage: true });
await go(p, 'lesson-e2'); await p.locator('input[type=range]').first().fill('90'); ok(await p.getByText('1.5 mrω²').isVisible(), 'crank lab peak primary 1.5'); await btn(p, 'Turn the crank').click(); await p.waitForTimeout(300); await btn(p, 'Stop the crank').click();
// 4. formulas
await go(p, 'formulas'); const nF = await p.getByTestId('formula').count(); await p.getByRole('searchbox').fill('stroke'); const nS = await p.getByTestId('formula').count(); ok(nF === 40 && nS > 0 && nS < nF, `search ${nF} -> ${nS}`);
await p.getByRole('searchbox').fill('zzz'); ok(await p.getByText('0 formulas').isVisible(), 'empty search'); await p.getByLabel('The question asks for').selectOption('size'); ok(await p.locator('ol a', { hasText: 'Solid-disc flywheel' }).isVisible(), 'guide');
// 5. practice
await go(p, 'key'); ok((await p.getByRole('button', { name: /^Show answer to question/ }).count()) === 12 && !(await p.getByTestId('key-answers').count()), 'key closed at first'); await go(p, 'practice-q3');
ok(!(await p.getByText('Worked solution').count()), 'solution hidden'); await btn(p, 'Hint').first().click(); ok(await p.getByText('The stroke is two crank radii.').isVisible(), 'hint'); await btn(p, 'Which formula?').first().click();
await btn(p, 'Not sure how to start? Plan your answer').click(); ok(await p.getByText('First line to write').isVisible() && await p.getByText('Primary reverse,').isVisible(), 'plan'); await btn(p, 'Show the working, not the answer').first().click(); ok(await p.getByText('Work out the last value yourself.').isVisible(), 'working frame'); await p.waitForTimeout(400); await p.screenshot({ path: shots + 'help.png', fullPage: true });
await btn(p, 'Submit answers').click(); ok(await p.getByRole('alert').isVisible() && !(await btn(p, 'Submit anyway').count()), 'blank submit refused');
const fill = async (id, v, u) => { await p.locator(`#${id}`).fill(v); if (u) await p.locator(`#${id} + select`).selectOption(u); };
await fill('a', '4', '–'); await fill('b', '1918.7', 'N'); await fill('c', '11512', 'N'); await p.getByRole('radio', { name: 'zero' }).check(); await btn(p, 'Submit answers').click();
ok((await p.getByTestId('score').innerText()) === '4 of 6 marks', 'score 4/6: ' + (await p.getByTestId('score').innerText())); ok(await p.getByText('The ½ is missing.').isVisible(), 'misconception named'); ok((await p.getByText('Step to look at:').count()) === 1, 'step named');
await p.waitForTimeout(600); await p.screenshot({ path: shots + 'feedback.png', fullPage: true });
await btn(p, 'Show this step in the solution').click(); await p.waitForTimeout(500); ok((await p.getByTestId('player').innerText()).includes('Step 3 of 7'), 'jumps to step');
await p.reload(); ok(await p.getByTestId('score').isVisible(), 'attempt survives reload');
await btn(p, 'Try a similar question').click(); ok(await p.getByText('8-cylinder radial').isVisible() && !(await p.getByTestId('score').count()), 'similar question'); await go(p, 'key'); await p.getByRole('button', { name: 'Show answer to question 3', exact: true }).click(); ok((await p.getByTestId('key-answers').count()) === 2, 'key shows original and similar');
await go(p, 'practice-q2'); await p.getByRole('radio').nth(2).check(); await p.locator('#b').fill('E/(a'); ok(await p.getByText('A bracket is not closed.').isVisible(), 'expression error'); await p.locator('#b').fill('E/(a w^2)'); ok(await p.getByText('Reads as').isVisible(), 'preview'); await fill('c', '28.5', 'kg·m²'); await btn(p, 'Submit answers').click(); ok((await p.getByTestId('score').innerText()) === '5 of 5 marks', 'q2 full marks');
await go(p, 'practice-q1'); await p.getByRole('radio', { name: '270°' }).check(); await p.getByRole('radio', { name: 'two, in different planes' }).check(); await p.locator('#c').fill('the forces are balanced'); await btn(p, 'Submit answers').click(); ok((await p.getByTestId('score').innerText()) === '2 of 4 marks', 'text marking'); await p.getByLabel(/Your mark/).selectOption('1'); ok((await p.getByTestId('score').innerText()) === '3 of 4 marks', 'manual mark'); await btn(p, 'Clear and retry').click(); ok(await btn(p, 'Submit answers').isVisible(), 'retry');
// 6. exam
await go(p, 'exam'); await p.getByLabel(/Past-paper format/).check(); await p.getByLabel('Duration in minutes').fill('0'); ok(await btn(p, 'Start the test').isDisabled(), 'bad duration'); await p.getByLabel('Duration in minutes').fill('45'); await p.getByLabel(/Use new numbers/).uncheck(); await btn(p, 'Start the test').click();
ok(/^4[45]:/.test(await p.getByRole('timer').innerText()), 'timer'); ok(!(await btn(p, 'Hint').count()), 'no hints in test');
const A = { a: ['0.03617', 'kg·m'], b: ['192.5', '°'], c: ['0.892', 'kN'], d: ['1426', 'N'], e: ['243.5', 'N'], f: ['1670', 'N'], g: ['2808', 'rpm'] }; for (const k in A) await fill(k, ...A[k]);
await btn(p, 'Flag for review').click(); await p.waitForTimeout(300); await p.screenshot({ path: shots + 'exam.png' }); await btn(p, 'Next').click();
const B = { a: ['3', '–'], b: ['6632', 'N'], c: ['3316', 'N'], d: ['1105', 'N'], e: ['-2210.8', 'N'], f: ['-6632', 'J'] }; for (const k in B) await fill(k, ...B[k]);
await p.reload(); ok((await p.locator('#b').inputValue()) === '6632', 'test survives reload'); await btn(p, 'Review and submit').click(); ok(await p.getByText('Flagged').isVisible(), 'flag in review'); await btn(p, 'Submit test').click(); await btn(p, 'Keep working').click(); await btn(p, 'Submit test').click(); await btn(p, 'Yes, hand in').click(); await p.waitForTimeout(200);
// Q6 15 + Q4: 1+2+3+0+0+1(half)=7 + Q5 0 = 22/45
ok((await p.getByTestId('exam-pct').innerText()) === '49%', 'exam 22/45: ' + (await p.getByTestId('exam-pct').innerText())); ok(await p.getByText('22 / 45').isVisible(), 'marks shown'); ok(await p.getByText('Revise in this order').isVisible(), 'revision order');
await p.waitForTimeout(600); await p.getByRole('button', { name: /Question 2: V-6/ }).click(); ok(await p.getByText('You reversed both forces.', { exact: false }).isVisible(), 'exam misconception'); ok(await p.getByText('Half marks.', { exact: false }).isVisible(), 'half marks'); await p.screenshot({ path: shots + 'report.png', fullPage: true });
// 7. time runs out
await go(p, 'exam'); await p.getByLabel(/Short test/).check(); await btn(p, 'Start the test').click(); await p.evaluate(() => { const k = 'smart-test:semm2223-t2:v1', s = JSON.parse(localStorage.getItem(k)); s.live.endsAt = Date.now() + 1500; localStorage.setItem(k, JSON.stringify(s)); }); await p.reload(); await p.waitForTimeout(3200); ok(await p.getByText('Performance report').isVisible(), 'auto-submit at zero');
await go(p, 'results'); ok(await p.getByText('Score over time').isVisible(), 'history'); await go(p, 'progress'); await p.waitForTimeout(600); await p.screenshot({ path: shots + 'progress.png', fullPage: true });
await go(p, 'dashboard'); await btn(p, 'Switch to dark mode').click(); ok((await p.evaluate(() => document.documentElement.dataset.mode)) === 'dark', 'dark mode'); await p.waitForTimeout(500); await p.screenshot({ path: shots + 'dash-dark.png', fullPage: true });
await go(p, 'progress'); await btn(p, 'Erase my progress').click(); await btn(p, 'Erase everything').click(); ok((await store(p)).practice.length === 0, 'reset');
ok(!p.errs.length, 'errors: ' + p.errs.slice(0, 3));
// 8. phone menu
const m = await open(390, 800, { hasTouch: true, isMobile: true }); await btn(m, 'Menu').click(); await m.getByRole('link', { name: 'Formula library' }).click(); await m.waitForTimeout(300); ok(await m.getByRole('heading', { name: 'Formula library' }).isVisible() && !(await m.getByRole('link', { name: 'My progress' }).isVisible()), 'phone menu');
}
await b.close(); console.log(`${part ?? 'all'}: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
