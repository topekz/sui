import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { QUESTIONS, getQuestion, totalMarks } from '../src/content/questions';
import { SEQUENCES } from '../src/content/sequences';
import { FORMULAS, GOALS, formula } from '../src/content/formulas';
import { LESSONS, TOPICS } from '../src/content/lessons';
import { METHODS, PLANS } from '../src/content/methods';
import { MISSING, NOTE_ANSWERS, NOTE_ISSUES, PAST, SOURCES } from '../src/content/sources';
import { SUBJECTS, questionIds } from '../src/content/subjects';
import { MACROS } from '../src/components/macros';
import { markPart, markQuestion, problemWith, readNumber, type Answers } from '../src/engine/marking';
import { answerOf } from '../src/engine/answer';
import { evaluate, parse } from '../src/engine/expression';
import type { Part, Question } from '../src/content/types';
import { num } from '../src/engine/format';

const all: Question[] = QUESTIONS.flatMap((d) => Array.from({ length: d.variants }, (_, v) => getQuestion(d.id, v)));
const right = (p: Part) => p.kind === 'mcq' ? { v: String(p.answer) } : p.kind === 'numeric' ? { v: num(p.value).replace(/\\times10\^\{(-?\d+)\}/, 'e$1'), unit: p.unit } : p.kind === 'expression' ? { v: p.expr } : { v: p.model };
const tex = (s: string) => katex.renderToString(s, { macros: { ...MACROS }, trust: true, strict: 'ignore', throwOnError: true });

describe('practice questions', () => {
  it('every set has exactly six, 60 marks, with three 15-mark exam questions', () => { const sets = SUBJECTS.flatMap((x) => x.sets); expect(sets).toHaveLength(4); for (const t of sets) expect(t.qs.map((q) => totalMarks(getQuestion(q))), t.id).toEqual([4, 5, 6, 15, 15, 15]); expect(sets.flatMap((t) => t.qs).sort()).toEqual(QUESTIONS.map((d) => d.id).sort()); });
  it('exam modes name real questions of their subject', () => { for (const x of SUBJECTS) for (const m of x.modes) { for (const q of m.qs) expect(questionIds(x.id)).toContain(q); const said = m.text.match(/(\d+) marks/); if (said && !m.text.includes('Three 15-mark')) expect(m.qs.reduce((n, q) => n + totalMarks(getQuestion(q)), 0), m.id).toBe(Number(said[1])); } });
  it('the printed answer of every variant earns full marks', () => { for (const q of all) { const a: Answers = {}; q.parts.forEach((p) => (a[p.id] = right(p))); const r = markQuestion(q, a); expect(r.got, `${q.id} ${JSON.stringify(r.parts.filter((x) => x.status !== 'correct'))}`).toBe(totalMarks(q)); } });
  it('every part has an answer and working to show', () => { for (const q of all) for (const p of q.parts) { expect(answerOf(p).trim(), q.id + p.id).not.toBe(''); expect(answerOf(p)).not.toMatch(/\([a-z]\)\^/); expect((p.methodNote + p.method.join('')).trim(), q.id + p.id).not.toBe(''); } });
  it('no trap is accepted, and each is diagnosed', () => {
    for (const q of all) for (const p of q.parts) {
      if (p.kind === 'numeric') for (const t of p.traps) {
        const r = markPart(p, { v: String(t.value), unit: p.unit });
        if (r.status === 'correct' && p.angle) continue; // an acute angle can coincide with a first-quadrant answer
        if (r.status === 'correct') throw new Error(`${q.id}${p.id}: trap "${t.why}" equals the answer`);
        expect(p.traps.some((x) => x.why === r.misconception), `${q.id}${p.id} ${t.why}`).toBe(true);
      }
      if (p.kind === 'expression') for (const t of p.traps) expect(markPart(p, { v: t.expr }).misconception).toBe(t.why);
      if (p.kind === 'mcq') p.options.forEach((o, i) => { if (i !== p.answer) expect(markPart(p, { v: String(i) }).misconception).toBe(o.note); });
      expect(p.step).toBeLessThan(q.solution.length);
      if (p.formula) expect(formula(p.formula)).toBeTruthy();
    }
  });
  it('values are physical', () => { for (const q of all) for (const p of q.parts) if (p.kind === 'numeric') { expect(Number.isFinite(p.value)).toBe(true); if (q.id === 'q5') expect(p.value).toBeGreaterThan(0); } });
});
/** Independent re-derivation of the published set by a different route (numerical integration, brute-force sums, literals). */
describe('independent check of the published answers', () => {
  const val = (id: string, part: string) => { const p = getQuestion(id).parts.find((x) => x.id === part)!; if (p.kind !== 'numeric') throw 0; return p.value; };
  const near = (a: number, b: number, t = 1e-3) => expect(Math.abs(a - b) / Math.abs(b), `${a} vs ${b}`).toBeLessThan(t);
  it('Q2', () => near(val('q2', 'c'), 4500 / 0.04 / (20 * Math.PI) ** 2));
  it('Q3 and Q4 from the piston force cosθ + cos2θ/n', () => {
    const cyl = (phi: number, th: number, n: number) => Math.cos(th - phi) + Math.cos(2 * (th - phi)) / n, d = Math.PI / 180;
    let x = 0, y = 0; for (let i = 0; i < 6; i++) { const f = cyl(i * 60 * d, 0, 4); x += f * Math.sin(i * 60 * d); y += f * Math.cos(i * 60 * d); }
    const F3 = 0.9 * 0.06 * (60 * Math.PI) ** 2; near(val('q3', 'c'), Math.hypot(x, y) * F3);
    const F4 = 1.4 * 0.075 * (80 * Math.PI) ** 2, plane = (th: number) => [-60, 60].reduce((s, p) => s + cyl(p * d, th * d, 3) * Math.cos(p * d), 0) * F4;
    near(val('q4', 'c') + val('q4', 'd'), plane(0)); near(val('q4', 'e'), plane(180)); near(val('q4', 'f'), plane(0) + 2 * plane(180));
  });
  it('Q5 by numerical integration', () => {
    const T = (t: number) => (t < 0.15 ? 50 : t < 0.35 ? 50 + 400 * (t - 0.15) : t < 0.45 ? 20 : -10), n = 600000, dt = 0.6 / n; let W = 0;
    for (let i = 0; i < n; i++) W += T((i + 0.5) * dt) * dt; const m = W / 0.6; near(val('q5', 'b'), m);
    let e = 0, hi = 0, lo = 0; for (let i = 0; i < n; i++) { e += (m - T((i + 0.5) * dt)) * dt; hi = Math.max(hi, e); lo = Math.min(lo, e); }
    const w = (500 * Math.PI) / 30, bE = (hi - lo) * w; near(val('q5', 'c'), bE); const I = bE / 0.04 / w / w - 1.4; near(val('q5', 'd'), I);
    const r = val('q5', 'e'), t = val('q5', 'f'); near(0.5 * 7800 * Math.PI * r ** 4 * t, I); near(r / t, 4);
  });
  it('Q6: bearings and weights hold the shaft in equilibrium', () => {
    const w = 50 * Math.PI, d = Math.PI / 180, th = val('q6', 'b') * d, FY = val('q6', 'c'); // force on bearing; reverse for shaft
    const ex = [[-0.06, 60, 0.2], [0.06, 150, 0.7], [0.02, 270, 1.0]].map(([k, a, x]) => [k * w * w * Math.cos(a * d), k * w * w * Math.sin(a * d), x]);
    const Yx = -FY * Math.cos(th), Yy = -FY * Math.sin(th);
    expect(Math.abs(ex.reduce((s, [fx, , x]) => s + fx * x, 0) + Yx * 1.2)).toBeLessThan(0.01); expect(Math.abs(ex.reduce((s, [, fy, x]) => s + fy * x, 0) + Yy * 1.2)).toBeLessThan(0.01);
    near(val('q6', 'd'), Math.hypot(ex.reduce((s, q) => s + q[0], Yx), ex.reduce((s, q) => s + q[1], Yy)));
    near(val('q6', 'e'), (9.81 * (11.6 * 1.0 + 12 * 0.8 + 12.3 * 0.5 + 12.2 * 0.2)) / 1.2);
  });
});
describe('marking', () => {
  const num4 = getQuestion('q4').parts[2];
  it('units: converts, half marks for wrong unit, asks for missing unit', () => {
    if (num4.kind !== 'numeric') throw 0;
    expect(markPart(num4, { v: String(num4.value / 1000), unit: 'kN' }).status).toBe('correct');
    expect(markPart(num4, { v: String(num4.value), unit: 'J' }).got).toBe(1.5);
    expect(problemWith(num4, { v: '3' })).toMatch(/unit/); expect(markPart(num4, { v: String(num4.value * 1.05), unit: 'N' }).misconception).toMatch(/tolerance/);
  });
  it('angles wrap', () => { const p = getQuestion('q6').parts[1]; if (p.kind !== 'numeric') throw 0; expect(markPart(p, { v: String(p.value - 360), unit: '°' }).status).toBe('correct'); });
  it('numbers', () => { expect(readNumber('1,250.5')).toBe(1250.5); expect(readNumber('−3.2')).toBe(-3.2); expect(readNumber('1.2×10^3')).toBe(1200); expect(readNumber('abc')).toBeNaN(); });
  it('expressions', () => { const v = ['E', 'a', 'w'], e = (s: string) => evaluate(parse(s, v), { E: 12, a: 2, w: 3 }); expect(e('E/(a w^2)')).toBeCloseTo(2 / 3); expect(e('βE/(α·ω²)')).toBeCloseTo(2 / 3); expect(e('-w^2')).toBe(-9); expect(e('2^3^2')).toBe(512); expect(() => parse('E/(a', v)).toThrow(); expect(() => parse('x+1', v)).toThrow();
    const p = getQuestion('q2').parts[1]; for (const s of ['E/(a*w^2)', 'E/a/w^2', 'E/a/w/w', '(E/a)*w^-2']) expect(markPart(p, { v: s }).status, s).toBe('correct'); });
  it('short text', () => { const p = getQuestion('q1').parts[2]; expect(markPart(p, { v: 'All pistons are connected to one crank at one plane.' }).got).toBe(2); expect(markPart(p, { v: 'forces cancel' }).got).toBe(0); });
});
describe('content integrity', () => {
  it('links resolve and every lesson is complete', () => {
    expect(LESSONS.map((l) => l.id).sort()).toEqual(TOPICS.flatMap((t) => t.lessons).sort());
    for (const l of LESSONS) { for (const f of l.formulas) expect(formula(f), f).toBeTruthy(); expect(SEQUENCES.some((s) => s.id === l.sequence)).toBe(true); expect(l.checks.length).toBeGreaterThan(1); l.checks.forEach((c) => expect(c.options[c.answer]).toBeTruthy()); }
    for (const g of GOALS) for (const c of g.chain) expect(formula(c.f), c.f).toBeTruthy();
    for (const s of SEQUENCES) { for (const f of s.formulas) expect(formula(f), f).toBeTruthy(); expect(LESSONS.some((l) => l.id === s.lesson), s.id).toBe(true); }
    for (const list of [FORMULAS, LESSONS, SEQUENCES, QUESTIONS, GOALS, METHODS, TOPICS] as { id: string }[][]) expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
    for (const l of LESSONS) for (const p of l.prerequisites) expect(LESSONS.some((x) => x.id === p), p).toBe(true);
    for (const f of FORMULAS) { for (const t of [f.name, f.tex, f.conditions, f.when, f.notWhen, f.example.text, f.example.tex, f.source]) expect(t.trim(), f.id).not.toBe(''); f.vars.forEach((v) => expect(v.m.trim()).not.toBe('')); }
    for (const f of FORMULAS) expect(LESSONS.some((l) => l.id === f.lesson), f.id).toBe(true);
  });
  it('every TeX string in the app renders', () => {
    const seen: string[] = []; const bad: string[] = [];
    const walk = (o: unknown, key = ''): void => {
      if (typeof o === 'string') { const list = key === 'tex' || key === 'method' || key === 's' ? [o] : [...o.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]); for (const t of list) { seen.push(t); if (/NaN|undefined|Infinity/.test(t)) bad.push(t); try { tex(t); } catch (e) { bad.push(`${t}: ${e}`); } } if (/NaN|undefined/.test(o)) bad.push(o); if ((o.match(/\$/g) ?? []).length % 2) bad.push('odd $: ' + o); }
      else if (Array.isArray(o)) o.forEach((x) => walk(x, key)); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, k);
    };
    walk([all.flatMap((q) => q.parts.map(answerOf)), all, SEQUENCES, FORMULAS, GOALS, LESSONS, TOPICS, SOURCES, SUBJECTS, PAST, MISSING, METHODS, PLANS, NOTE_ISSUES, NOTE_ANSWERS]);
    expect(bad).toEqual([]); expect(seen.length).toBeGreaterThan(500);
  });
});
