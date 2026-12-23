/** Browser test of the built single file, opened from disk exactly as a student would. Run after `npm run build`. */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = new URL('../dist/index.html', import.meta.url).href, shots = fileURLToPath(new URL('../shots/', import.meta.url)); mkdirSync(shots, { recursive: true });
let fails = 0, passes = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL', m); } };
const part = process.argv[2]; // pages-360 | pages-768 | pages-1280 | tutor-0..3 | controls | answers | learn-0..2 | memory | app; none = all
const on = (x) => !part || part === x;
const b = await chromium.launch();
const open = async (w, h, opt = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...opt }); const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && p.errs.push(m.text())); p.on('request', (r) => /^https?:/.test(r.url()) && p.errs.push('network: ' + r.url())); await p.goto(url); return p; };
const go = async (p, h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(120); };
const store = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('smart-test:semm2223-t2:v1')));
const btn = (p, n) => p.getByRole('button', { name: n, exact: true });
const lessons = ['r1', 'r2', 'r3', 'r4', 'e1', 'e2', 'e3', 'e4', 'f1', 'f2', 'f3'], notes = Array.from({ length: 10 }, (_, i) => 'n' + (i + 1));
const seq = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1)), more = [...seq('v', 4), ...seq('d', 16), ...seq('t', 3), ...seq('g', 2), ...seq('c', 3), ...seq('i', 2), ...seq('h', 2), ...seq('p', 2)], moreSeq = [...seq('w', 4), ...seq('y', 11), ...seq('x', 8)];
const subjects = [['Machines & Vibration', 28 + 12], ['Differential Equations', 28], ['Applied Thermo', 28]];
const pages = ['dashboard', 'syllabus', 'tutor', 'formulas', 'practice', 'exam', 'results', 'progress', 'key', 'trainer', 'quiz', ...[...lessons, ...more].map((l) => 'lesson-' + l), ...[...lessons, ...notes, ...more, ...moreSeq].map((l) => 'tutor-' + l), ...['q', 'vq', 'dq', 'tq'].flatMap((x) => seq('practice-' + x, 6))];
const fids = async (p) => p.locator('a[href^="#formula-"]').evaluateAll((a) => [...new Set(a.map((x) => x.getAttribute('href').slice(1)))]);
const stage = (p, n) => p.getByRole('tab', { name: n }).click();
const sane = (p) => p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, bad: document.querySelectorAll('.katex-error').length, nan: /NaN|undefined|Infinity/.test(document.body.innerText) }));
const clean = (r) => r.over <= 0 && !r.bad && !r.nan;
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
    for (const h of ['dashboard', 'syllabus', 'tutor', 'formulas', 'practice', 'exam', 'progress', 'key', 'trainer', 'quiz']) { await go(p, h); const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, bad: document.querySelectorAll('.katex-error').length, nan: /NaN|undefined/.test(document.body.innerText) })); ok(r.over <= 0 && !r.bad && !r.nan, `${w}px ${name} ${h} ${JSON.stringify(r)}`); if (h === 'formulas') ok((await p.getByTestId('formula').count()) === nf, `${name} formulas ${await p.getByTestId('formula').count()}`); if (['dashboard', 'exam', 'practice', 'trainer'].includes(h)) await p.waitForTimeout(500), await p.screenshot({ path: `${shots}${name.split(' ')[0]}-${h}-${w}.png` }); } }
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
for (const l of [...lessons, ...more]) { await go(p, 'lesson-' + l); await stage(p, 'Understand'); const b0 = btn(p, 'Show answer'), n = await b0.count(); for (let i = 0; i < n; i++) await b0.first().click(); ok(n > 1 && (await p.getByText('Answer:', { exact: false }).count()) >= n, `${l} quick-check answers`); }
for (const [name, n] of [['Machines & Vibration', 12], ['Differential Equations', 6], ['Applied Thermo', 6]]) { await go(p, 'key'); await p.getByRole('button', { name, exact: true }).click(); await btn(p, 'Show all answers').click(); ok((await p.getByTestId('key-answers').count()) === n && !(await p.locator('.katex-error').count()), `${name} key opens all`); await p.waitForTimeout(400); await p.screenshot({ path: `${shots}key-${name.split(' ')[0]}.png`, fullPage: true }); }
const m = await open(360, 740); await go(m, 'practice-dq6'); await btn(m, 'Show all answers').click(); await m.waitForTimeout(500); ok((await m.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, 'phone answers fit'); await m.screenshot({ path: shots + 'answers-phone.png', fullPage: true });
ok(!p.errs.length, 'errors: ' + p.errs.slice(0, 3)); await p.context().close();
}
for (let k = 0; k < 3; k++) if (on(`learn-${k}`)) {
const p = await open(1280, 900), m = await open(360, 740, { colorScheme: 'dark' }), mine = (_, i) => i % 3 === k;
// every lesson: each of the seven steps opens cleanly, the interactive picture reacts, at two widths
const all = [...lessons, ...more];
const tour = async (q, ls) => { for (const l of ls) { await go(q, 'lesson-' + l); for (const t of ['Understand', 'Visualise', 'Remember', 'Follow', 'Practise', 'Recall', 'Master']) { await stage(q, t); await q.waitForTimeout(40); const r = await sane(q); ok(clean(r), `${l} ${t} ${JSON.stringify(r)}`);
  if (t === 'Visualise') { const sl = q.locator('#stage input[type=range]'), n = await sl.count(); ok(n > 0 || l === 'e4', `${l} has a lab`); const before = await q.locator('#stage').innerText(); for (let i = 0; i < n; i++) for (const end of ['min', 'max']) { await sl.nth(i).evaluate((e, k) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, e[k]); e.dispatchEvent(new Event('input', { bubbles: true })); }, end); const x = await sane(q); ok(clean(x), `${l} lab slider ${i} ${end} ${JSON.stringify(x)}`); } if (l === 'e4') await btn(q, '6 cylinders').click(); ok((await q.locator('#stage').innerText()) !== before, `${l} lab reacts`); } } } };
await Promise.all([tour(p, all.filter(mine)), tour(m, all.filter(mine))]);
// every formula page: symbols, sliders to both ends, each rearrangement opened line by line
const ids = []; for (const [name] of subjects) { await go(p, 'formulas'); await p.getByRole('button', { name, exact: true }).first().click(); await p.waitForTimeout(150); ids.push(...await fids(p)); } ok(new Set(ids).size === 96, `formula pages ${new Set(ids).size}`);
const fp = async (q, list) => { for (const f of list) { await go(q, f); const sy = q.getByRole('group', { name: 'Symbols' }).getByRole('button'); for (let i = 0; i < await sy.count(); i++) await sy.nth(i).click(); let r = await sane(q); ok(clean(r), `${f} ${JSON.stringify(r)}`);
  if (!(await q.getByTestId('formula-lab').count())) { await btn(q, 'Show the result (1 left)').click(); continue; } const find = q.getByRole('group', { name: 'Find' }).getByRole('button'); for (let i = 0; i < await find.count(); i++) { await find.nth(i).click(); const nx = q.getByRole('button', { name: /^Show the next line/ }); while (await nx.count()) await nx.first().click(); r = await sane(q); ok(clean(r), `${f} find ${i} ${JSON.stringify(r)}`); }
  const sl = q.locator('input[type=range]'), t0 = await q.getByTestId('lab-result').innerText(); for (let i = 0; i < await sl.count(); i++) { for (const k of ['Home', 'End']) await sl.nth(i).press(k); } r = await sane(q); ok(clean(r) && (await q.getByTestId('lab-result').innerText()) !== t0, `${f} sliders ${JSON.stringify(r)}`); } };
await Promise.all([fp(p, ids.filter(mine)), fp(m, ids.filter(mine))]);
await go(p, 'formula-centrifugal'); await p.waitForTimeout(500); await p.screenshot({ path: shots + 'formula.png', fullPage: true });
ok(!p.errs.length && !m.errs.length, 'errors: ' + [...p.errs, ...m.errs].slice(0, 3));
}
if (on('memory')) {
const p = await open(1280, 900);
/** Answers the question on screen. right=false picks a wrong option where there is one. */
const answer = async (q, right) => { const x = q.getByTestId('exercise'), kind = await x.getAttribute('data-kind'); if (kind === 'self') { await btn(x, 'Show the formula').click(); await btn(x, right ? 'I had it right' : 'I missed something').click(); } else if (kind === 'choice') await x.locator('.opt').first().click(); else { await x.locator('input').first().fill('1'); await btn(x, 'Check').click(); } await x.getByTestId('verdict').waitFor(); const good = (await x.getByTestId('verdict').innerText()).startsWith('Right.'); const r = await sane(q); ok(clean(r), `exercise ${kind} ${JSON.stringify(r)}`); if (!good) ok(await x.getByText('Idea to revisit').isVisible() && await x.getByText('What went wrong').isVisible(), 'wrong answer explained'); return good; };
const cont = (q) => q.getByRole('button', { name: /^(Continue|Finish)$/ }).click();
const session = async (q, cap = 60) => { let good = 0, n = 0; while (!(await q.getByTestId('summary').count()) && n < cap) { if (await answer(q, true)) good++; n++; await cont(q); await q.waitForTimeout(20); } return { good, n }; };
// daily revision, flashcards and the schedule
await go(p, 'trainer'); await btn(p, 'Start today’s revision').click(); ok(await p.getByText('New today').isVisible(), 'new formulas shown first'); await btn(p, 'Cover them and start').click(); await answer(p, true); ok(Object.keys((await store(p)).cards).length === 1, 'card saved'); await btn(p, 'Stop').click();
await go(p, 'dashboard'); await go(p, 'trainer'); await p.getByRole('button', { name: /^Flashcards/ }).click(); const run = await session(p); ok(run.good === 8 && run.n === 8, `flashcards ${JSON.stringify(run)}`); let s = await store(p); ok(Object.values(s.cards).filter((c) => c.due > Date.now()).length >= 7 && s.xp >= 28, 'cards scheduled, points given');
await go(p, 'dashboard'); await go(p, 'trainer'); await p.getByRole('button', { name: /^Flashcards/ }).click(); await answer(p, false); await cont(p); for (let i = 0; i < 7; i++) { await answer(p, true); await cont(p); } ok(await p.getByText('One you missed, again.').isVisible(), 'missed card returns'); await answer(p, true); await cont(p); ok(await p.getByTestId('summary').isVisible(), 'ends when recalled');
// cards come back when the day arrives
await p.evaluate(() => { const k = 'smart-test:semm2223-t2:v1', z = JSON.parse(localStorage.getItem(k)); for (const c of Object.values(z.cards)) c.due = Date.now() - 1000; localStorage.setItem(k, JSON.stringify(z)); }); await p.reload(); await go(p, 'trainer'); ok(await p.getByText(/formulas are due/).isVisible(), 'due cards announced');
for (const g of ['Fill the gap', 'Which one?', 'Units', 'From memory', 'Surprise me']) { await go(p, 'dashboard'); await go(p, 'trainer'); await p.getByRole('button', { name: new RegExp('^' + g.replace('?', '\\?')) }).click(); for (let i = 0; i < 6; i++) { await answer(p, true); await cont(p); } }
await go(p, 'dashboard'); await go(p, 'trainer'); await p.getByRole('button', { name: /^Match/ }).click(); const ls = await p.locator('[data-l]').evaluateAll((a) => a.map((e) => e.dataset.l)); await p.locator(`[data-l="${ls[0]}"]`).click(); await p.locator(`[data-r="${ls[1]}"]`).click(); ok(await p.getByText('Not that one.').isVisible(), 'wrong match explained'); for (const l of ls) { await p.locator(`[data-l="${l}"]`).click(); await p.locator(`[data-r="${l}"]`).click(); } ok(await p.getByText('All matched, 3 at the first try.').isVisible(), 'match board'); await p.screenshot({ path: shots + 'match.png', fullPage: true });
// quick quiz, every subject and level
for (const [name] of subjects) for (const lv of ['Easy', 'Medium', 'Hard']) { await go(p, 'dashboard'); await p.getByRole('button', { name, exact: true }).first().click(); await go(p, 'quiz'); await p.getByRole('radio', { name: new RegExp('^' + lv) }).check(); await btn(p, '5 questions').click(); const q0 = (await store(p)).quiz.length; await btn(p, 'Start the quiz').click(); const r = await session(p, 5); s = await store(p); ok(s.quiz.length === q0 + 1 && s.quiz[0].got === r.good && s.quiz[0].total === 5 && r.n === 5, `${name} ${lv} quiz saved`); if (lv === 'Hard') await p.screenshot({ path: `${shots}quiz-${name.split(' ')[0]}.png`, fullPage: true }); }
// the lesson path: recall and practise finish, a right final question masters the lesson, mistakes are listed
await go(p, 'lesson-e3'); await stage(p, 'Practise'); await session(p); ok((await store(p)).stages.e3.includes('practise'), 'practise step');
await go(p, 'lesson-r1'); await stage(p, 'Master'); await p.getByRole('radio').first().check(); await p.getByRole('button', { name: 'Submit answers' }).click(); if (await btn(p, 'Submit anyway').count()) await btn(p, 'Submit anyway').click(); ok(await p.getByTestId('score').isVisible() && !(await btn(p, 'Hint').count()), 'final question marked, no hints');
await go(p, 'practice-q3'); await p.locator('#b').fill('5'); await p.locator('#b + select').selectOption('N'); await btn(p, 'Submit answers').click(); if (await btn(p, 'Submit anyway').count()) await btn(p, 'Submit anyway').click(); await go(p, 'trainer'); ok((await p.getByTestId('mistake').count()) > 0, 'mistake listed'); await btn(p, 'Try it with new numbers').first().click(); await p.waitForTimeout(200); ok(await btn(p, 'Submit answers').isVisible(), 'mistake opens a fresh question');
// dashboard and progress show it; the goal can change; badges
await go(p, 'dashboard'); ok(await p.getByRole('img', { name: 'Streak: 1 day' }).isVisible(), 'streak'); await p.waitForTimeout(600); await p.screenshot({ path: shots + 'dash-used.png', fullPage: true });
await go(p, 'progress'); ok((await store(p)).badges.includes('start') && await p.getByText('Finish one step of any lesson').isVisible() && await p.getByText('Quick quiz: all topics, easy').isVisible(), 'badge and best'); await btn(p, '80 XP, exam week').click(); ok((await store(p)).goal === 80, 'goal saved'); await p.screenshot({ path: shots + 'progress-used.png', fullPage: true });
// a save from the version before points existed
await p.evaluate(() => localStorage.setItem('smart-test:semm2223-t2:v1', JSON.stringify({ subject: 'mech', dark: false, level: 'beginner', read: { r1: 1 }, checks: {}, watched: { 'seq-r1': Date.now() }, variant: {}, drafts: {}, shown: {}, practice: [], live: null, exams: [] }))); await p.reload(); await go(p, 'dashboard'); ok(await p.getByText('5 of 40 XP').isVisible() && await p.getByRole('link', { name: /Unbalance and the rotating force, 1 of 7/ }).isVisible(), 'old save still opens');
ok(!p.errs.length, 'errors: ' + p.errs.slice(0, 3));
}
if (on('app')) {
const p = await open(1280, 900);
// 3. lesson: modes, checks, studied, labs
await go(p, 'lesson-r1'); await btn(p, 'Engineering mode').click(); ok(await p.getByText('Technical explanation').isVisible(), 'engineering mode');
await btn(p, 'Beginner mode').click(); ok(await p.getByText('Picture this.').isVisible(), 'beginner mode');
await btn(p, '3 times larger').click(); ok(await p.getByText('Not quite.').isVisible(), 'check wrong'); await btn(p, '9 times larger').click(); ok(await p.getByText('Yes.').isVisible(), 'check right');
await stage(p, 'Visualise'); const f0 = await p.locator('.text-2xl.text-an').first().innerText(); await p.locator('input[type=range]').nth(2).fill('2400'); const f1 = await p.locator('.text-2xl.text-an').first().innerText(); ok(Math.abs(parseFloat(f1) / parseFloat(f0) - 4) < 0.01, `lab: ${f0} -> ${f1}`);
await stage(p, 'Understand'); await btn(p, 'I understand it. Next: Visualise').click(); ok(!!(await store(p)).read.r1 && (await store(p)).stages.r1[0] === 'understand', 'studied saved');
await go(p, 'lesson-e4'); await stage(p, 'Follow'); ok(await p.getByText('How to answer this in the exam').isVisible() && await p.getByRole('link', { name: 'Two-stroke six-cylinder engine with a couple' }).isVisible(), 'in-line lesson'); await p.waitForTimeout(400); await p.screenshot({ path: shots + 'lesson-e4.png', fullPage: true });
await go(p, 'syllabus'); await p.getByText('Flywheel, Exercise 2').click(); ok(await p.getByRole('link', { name: 'See it worked step by step' }).last().isVisible(), 'note answers'); await p.screenshot({ path: shots + 'syllabus-full.png', fullPage: true });
await go(p, 'lesson-e2'); await stage(p, 'Visualise'); await p.locator('input[type=range]').first().fill('90'); ok(await p.getByText('1.5 mrω²').isVisible(), 'crank lab peak primary 1.5'); await btn(p, 'Turn the crank').click(); await p.waitForTimeout(300); await btn(p, 'Stop the crank').click();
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
const m = await open(390, 800, { hasTouch: true, isMobile: true }); await btn(m, 'Menu').click(); await m.getByRole('link', { name: 'Formula library' }).click(); await m.waitForTimeout(300); ok(await m.getByRole('heading', { name: 'Formula library' }).isVisible() && !(await m.getByRole('link', { name: 'My progress' }).isVisible()), 'phone menu'); await m.getByRole('link', { name: 'Memory', exact: true }).click(); await m.waitForTimeout(200); ok(await m.getByRole('heading', { name: 'Memory trainer' }).isVisible(), 'phone tab bar');
}
await b.close(); console.log(`${part ?? 'all'}: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
