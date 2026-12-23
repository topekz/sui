import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { CALCS } from '../src/content/calcs';
import { DRILLS } from '../src/content/drills';
import { FORMULAS, formula } from '../src/content/formulas';
import { LESSONS } from '../src/content/lessons';
import { MEMO, withGap } from '../src/content/memory';
import { SUBJECTS } from '../src/content/subjects';
import { lessonDrill, lessonMaster, buildQuiz, checkEx, gapEx, hasUnits, invertible, markNumber, markWritten, numberEx, treeOf, unitEx, useEx, working } from '../src/engine/exercise';
import { evaluate, parse, toTex } from '../src/engine/expression';
import { rearrange } from '../src/engine/rearrange';
import { MACROS } from '../src/components/macros';
import { bestStreak, nextCard, streak } from '../src/store/learn';

const ok = (t: string) => katex.renderToString(t, { macros: { ...MACROS }, trust: true, strict: 'ignore', throwOnError: true });
const rich = (t: string) => { for (const m of t.matchAll(/\$([^$]+)\$/g)) ok(m[1]); expect((t.match(/\$/g) ?? []).length % 2, t).toBe(0); };

describe('memory content', () => {
  it('every formula has a gap, three different wrong pieces and a memory aid', () => {
    expect(Object.keys(MEMO).sort()).toEqual(FORMULAS.map((f) => f.id).sort());
    for (const f of FORMULAS) { const m = MEMO[f.id]; expect(f.tex.includes(m.gap), f.id).toBe(true); expect(new Set([m.gap, ...m.wrong]).size, f.id).toBe(4); ok(withGap(f.tex, m.gap)); [m.gap, ...m.wrong].forEach((w) => ok(withGap(f.tex, m.gap, `\\an{${w}}`))); rich(m.tip); rich(m.use ?? ''); }
  });
});
describe('calculated formulas', () => {
  it('start values and slider ends give finite results, and slips are really wrong', () => {
    for (const [id, c] of Object.entries(CALCS)) {
      expect(formula(id), id).toBeTruthy(); const base = Object.fromEntries(c.vars.map((v) => [v.id, v.val])), y = evaluate(treeOf(id), base); expect(Number.isFinite(y), id).toBe(true);
      for (const v of c.vars) { expect(v.val >= v.min && v.val <= v.max, `${id} ${v.id}`).toBe(true); for (const x of [v.min, v.max]) expect(Number.isFinite(evaluate(treeOf(id), { ...base, [v.id]: x })), `${id} ${v.id}=${x}`).toBe(true); }
      for (const s of c.slips) { const w = evaluate(parse(s.expr, c.vars.map((v) => v.id)), base); expect(Math.abs(w - y) > 0.02 * Math.abs(y), `${id}: ${s.expr} ${w} ${y}`).toBe(true); rich(s.why); expect(markWritten(c, s.expr), id).toEqual({ ok: false, why: s.why }); }
      expect(markWritten(c, c.expr)).toEqual({ ok: true, why: '' });
    }
  });
  it('agrees with the worked example values printed in the notes', () => {
    const at = (id: string, v: Record<string, number>) => evaluate(treeOf(id), v);
    expect(at('centrifugal', { m: 0.1, r: 0.2, w: 125.66 })).toBeCloseTo(315.8, 0); expect(at('inertia', { E: 7540, a: 0.1, w: 62.83 })).toBeCloseTo(19.1, 1); expect(at('zeta', { C: 400, K: 8000, M: 20 })).toBeCloseTo(0.5, 6);
    expect(at('g-temp', { A: 288, p: 10, g: 1.4 })).toBeCloseTo(556, 0); expect(at('i-otto', { r: 7.914, g: 1.4 })).toBeCloseTo(0.563, 3); expect(at('p-omega', { v: 2.38, P: 100 })).toBeCloseTo(0.0152, 4); expect(at('c-vol', { c: 0.05, p: 6.91, q: 1, n: 1.3 })).toBeCloseTo(0.829, 3);
    expect(at('t-is', { i: 3230, o: 3230 - 605.9, s: 3230 - 757.3 })).toBeCloseTo(0.8, 3); expect(at('t-fwh', { o: 670.4, i: 289.9, b: 2912.3 })).toBeCloseTo(0.145, 3); expect(at('disc', { d: 8500, r: 0.356, t: 0.089 })).toBeCloseTo(19.1, 0); expect(at('rl', { E: 18, R: 8, L: 0.25, t: 0.05 })).toBeCloseTo(2.25 * (1 - Math.exp(-1.6)), 6);
    expect(at('c-ip', { n: 1.35, m: 0.02043, B: 475.4, A: 288 })).toBeCloseTo(4.24, 2); expect(at('i-bp', { N: 2800 / 60, T: 55.18 })).toBeCloseTo(16180, -2); expect(at('p-h', { T: 25, w: 0.0152, g: 2546.5 })).toBeCloseTo(63.8, 1);
  });
  it('rearranging really gives back the starting value', () => {
    let n = 0;
    for (const [id, c] of Object.entries(CALCS)) for (const v of c.vars) for (const q of [0.2, 0.6, 0.9]) {
      const vals: Record<string, number> = Object.fromEntries(c.vars.map((x) => [x.id, x.min + (x.max - x.min) * q])), sym = Object.fromEntries([c.out, ...c.vars].map((x) => [x.id, x.tex])), r = rearrange(c.out.id, treeOf(id), v.id, sym); if (!r) continue;
      n++; vals[c.out.id] = evaluate(treeOf(id), vals); expect(evaluate(r.node, vals) / vals[v.id], `${id} for ${v.id}: ${toTex(r.node, sym)}`).toBeCloseTo(1, 5);
      for (const s of [...r.steps, ...working(id, vals, v.id)!]) { ok(s.tex); rich(s.why); }
    }
    expect(n).toBeGreaterThan(400);
  });
  it('undoes one operation at a time', () => {
    const r = rearrange('F', parse('m*r*w^2', ['m', 'r', 'w']), 'w', { F: 'F', m: 'm', r: 'r', w: '\\omega' })!;
    expect(r.steps.map((s) => s.tex)).toEqual(['\\frac{F}{m\\,r} = {\\omega}^{2}', '\\omega = \\sqrt{\\frac{F}{m\\,r}}']); expect(r.steps[0].why).toContain('Divide both sides by');
  });
});
describe('written questions with new numbers', () => {
  it('answers satisfy the equation they came from, and slips do not', () => {
    for (let k = 0; k < 25; k++) DRILLS.forEach((d, i) => {
      const x = d(), ids = x.calc.vars.map((v) => v.id), f = (e: string) => { const t = parse(e, ids); return (v: Record<string, number>) => evaluate(t, v); };
      expect(x.zero(f(x.calc.expr)), `${i} ${x.prompt} ${x.calc.expr}`).toBeLessThan(5e-3); expect(markWritten(x.calc, x.calc.expr)).toEqual({ ok: true, why: '' });
      for (const s of x.calc.slips) { expect(markWritten(x.calc, s.expr), `${i} ${s.expr}`).toMatchObject({ ok: false }); rich(s.why); } rich(x.prompt); x.steps.forEach((s) => { ok(s.tex); rich(s.why); });
    });
  });
});
describe('exercises', () => {
  it('every lesson has a drill and a final step', () => { for (const l of LESSONS) { expect(lessonDrill(l.id).length, l.id).toBeGreaterThanOrEqual(4); expect(lessonMaster(l.id).length, l.id).toBeGreaterThanOrEqual(3); } });
  it('have one right answer, different options and readable maths', () => {
    for (let k = 0; k < 6; k++) for (const f of FORMULAS) {
      const xs = [gapEx(f.id), useEx(f.id), useEx(f.id, true), ...(hasUnits(f.id) ? [unitEx(f.id)] : [])];
      for (const x of xs) { if (x.kind !== 'choice') throw 0; expect(x.options.length, x.id).toBe(4); expect(new Set(x.options.map((o) => (o.tex ?? '') + o.t)).size, x.id).toBe(4); x.options.forEach((o) => { if (o.tex) ok(o.tex); rich(o.why ?? ''); }); rich(x.prompt); if (x.tex) ok(x.tex); if (x.filled) ok(x.filled); }
      if (CALCS[f.id]) for (const hard of [false, true]) { const x = numberEx(f.id, hard); if (x.kind !== 'number') throw 0; expect(Number.isFinite(x.value) && Math.abs(x.value) < 1e8, `${x.id} ${x.value}`).toBe(true); expect(markNumber(x, String(Number(x.value.toPrecision(4))))?.ok, x.id).toBe(true); for (const s of x.slips) { const m = markNumber(x, s.value.toExponential(6)); expect(m?.ok, `${x.id} ${s.why}`).toBe(false); } x.steps.forEach((s) => { ok(s.tex); rich(s.why); }); rich(x.prompt); }
    }
    for (const l of LESSONS) l.checks.forEach((c, i) => { const x = checkEx(l.id, i); if (x.kind === 'choice') expect(x.options[x.answer].t).toBe(c.options[c.answer]); });
  });
  it('quizzes fill up at every level for every subject and topic', () => { for (const s of SUBJECTS) for (const lv of ['easy', 'medium', 'hard'] as const) expect(buildQuiz(s.id, 'all', lv, 10).length).toBe(10); });
  it('hard sums can be turned round', () => { expect(Object.keys(CALCS).filter((id) => !invertible(id).length)).toEqual(['speed-coeff']); });
});
describe('schedule and streak', () => {
  it('spaces reviews out, and brings a miss back at once', () => {
    const t = new Date(2026, 0, 10, 15).getTime(); let c = nextCard(undefined, true, t); expect(c.box).toBe(1); expect(c.due).toBe(new Date(2026, 0, 11, 4).getTime());
    expect(nextCard(c, true, t).box).toBe(1); c = nextCard(c, true, c.due); expect(c.box).toBe(2); expect(new Date(c.due).getDate()).toBe(14); c = nextCard(c, false, c.due); expect([c.box, c.lapses]).toEqual([0, 1]);
  });
  it('counts days in a row, across months', () => { const d = { '2026-02-27': 5, '2026-02-28': 5, '2026-03-01': 9, '2026-02-20': 1 }; expect(streak(d, '2026-03-01')).toBe(3); expect(streak(d, '2026-03-02')).toBe(3); expect(streak(d, '2026-03-03')).toBe(0); expect(bestStreak(d)).toBe(3); });
});
