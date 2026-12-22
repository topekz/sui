/** Lecture-note examples: values typed here are read from the slides, or checked by a separate route where the slide is wrong or silent. */
import { describe, expect, it } from 'vitest';
import { analyseInline, analyseTorque, ang, mag, omega, solveTwoPlanes, staticReactions } from '../src/engine/mechanics';
import { solveFly, solveInline, solveRadial, solveShaft } from '../src/content/solvers';
import { hideAnswers } from '../src/components/macros';
import { QUESTIONS, getQuestion } from '../src/content/questions';
import { LESSON_METHOD, PLANS, method } from '../src/content/methods';
import { SOURCES } from '../src/content/sources';
import { SEQUENCES } from '../src/content/sequences';
import * as N from '../src/content/noteExamples';
const near = (a: number, b: number, tol = 0.005) => expect(Math.abs(a - b) / Math.abs(b), `${a} vs ${b}`).toBeLessThan(tol);

describe('rotors, chapter 5', () => {
  it('Example 1(a) as on the slide', () => { const s = solveShaft(N.N1a); near(mag(s.other) / 0.2, 3.606); near(ang(s.other), 103.9); near(mag(s.ref) / 0.25, 5.01); near(ang(s.ref), 274); });
  it('Example 1(b): Y as on the slide, X by moments about Y', () => {
    const s = solveShaft(N.N1b), w2 = omega(300) ** 2; near(s.F_other, 81); near((ang(s.other) + 180) % 360, 22.4);
    const x = (0.1 * 0.3 * Math.cos(-Math.PI / 6)) / 2.4, y = (0.6 * 2.1 + 0.1 * 0.3 * Math.sin(-Math.PI / 6)) / 2.4; near(s.F_ref, Math.hypot(x, y) * w2, 1e-9); near(s.F_ref, 512.1, 1e-3); near((ang(s.ref) + 180) % 360, 88.8);
    const st = staticReactions([{ x: 0.3, kg: 2 }, { x: 2.1, kg: 1 }], 0, 2.4); near(s.F_ref + st.left, 530.5, 1e-3); near(s.F_other + st.right, 91.9, 1e-3);
  });
  it('added masses really remove the bearing forces (Examples 1, 3 and the final question)', () => {
    for (const p of [N.N1a, N.N3, N.N4a]) { const s = solveShaft(p); const rows = [...s.planes, { id: 'r', x: p.ref.x, mr: mag(s.ref), ang: ang(s.ref) }, { id: 'o', x: p.other.x, mr: mag(s.other), ang: ang(s.other) }]; const b = solveTwoPlanes(rows, -0.37, 3.1); expect(mag(b.ref) + mag(b.other)).toBeLessThan(1e-12); }
    const a = solveShaft(N.N3); near(mag(a.ref) / 0.1, 0.142); near(ang(a.ref), 73); near(mag(a.other) / 0.1, 0.11); near(ang(a.other), 11.3);
    const f = solveShaft(N.N4a); near(mag(f.ref) / 0.25, 0.101); near(ang(f.ref), 108.4); near(mag(f.other) / 0.25, 0.113); near(ang(f.other), 351.9);
  });
  it('final question (b): 0.2 kg at B reproduces the 15.95 N at 315° in the question', () => { const s = solveTwoPlanes(N.N4a.rows.map((r) => ({ id: r.id, x: r.x, mr: r.m * r.r, ang: r.ang })), 0, 0.7); near(mag(s.ref) * omega(300) ** 2, 15.95, 1e-3); near((ang(s.ref) + 180) % 360, 315, 1e-3); });
  it('Example 2', () => {
    const rows = [{ id: 'A', x: 0.2, mr: 0.1, ang: 0 }, { id: 'A', x: 0.2, mr: -0.025, ang: 90 }, { id: 'B', x: 0.4, mr: 0.1, ang: 180 }, { id: 'B', x: 0.4, mr: -0.025, ang: 90 }], w2 = omega(300) ** 2;
    const c = solveTwoPlanes(rows, 0.6, 0.8); near(mag(c.ref) / 0.05, 3.2); near(ang(c.ref), 128.7); near(mag(c.other) / 0.05, 2.5); near(ang(c.other), 323.1);
    const b = solveTwoPlanes(rows, 0, 1); near(mag(b.ref) * w2, 39.8); near((ang(b.ref) + 180) % 360, 299.7); near(mag(b.other) * w2, 24.7); near((ang(b.other) + 180) % 360, 216.9);
  });
});
describe('engines, chapter 6', () => {
  it('in-line examples', () => {
    const five = analyseInline([1, 5, 2, 4, 3], 4); expect(five.interval).toBe(144); near(mag(five.MP), 4.75); near(mag(five.MS), 1.562); expect(mag(five.FP) + mag(five.FS)).toBeLessThan(1e-9);
    const s6 = solveInline(N.NI6); /* slide polygon: 0.005 down, 0.003 at 60°, 0.001 at 300° from the top; slide prints 87.73 */ near(s6.MP, Math.hypot(0.002 * Math.sin(Math.PI / 3), -0.005 + 0.004 * 0.5) * omega(2000) ** 2, 1e-9); near(s6.MP, 152); expect(s6.FP + s6.FS + s6.MS).toBeLessThan(1e-6);
    const e4 = solveInline({ ...N.NI6, order: [1, 4, 5, 2, 3, 6], strokes: 4 }); near(e4.MP, 304); near(e4.MS, 67.6); expect(e4.FP + e4.FS).toBeLessThan(1e-6);
    const s4 = solveInline(N.NI4); near(s4.FS, 27287.5, 1e-4); expect(s4.FP + s4.MP + s4.MS).toBeLessThan(1e-6);
    const ok = analyseInline([1, 2, 3, 6, 5, 4], 4); expect(mag(ok.FP) + mag(ok.FS) + mag(ok.MP) + mag(ok.MS)).toBeLessThan(1e-9);
    const x5 = analyseInline([1, 3, 4, 2], 2); near(mag(x5.MP) * 1.5 * 0.15, 0.712, 0.002); expect(mag(x5.FP) + mag(x5.FS) + mag(x5.MS)).toBeLessThan(1e-9);
  });
  it('in-line forces equal the peak of the summed piston forces', () => {
    const p = N.NI4, s = solveInline(p); let peak = 0;
    for (let t = 0; t < 360; t++) { let f = 0; for (const c of s.a.cyl) { const th = ((t + c.th) * Math.PI) / 180; f += Math.cos(th) + Math.cos(2 * th) / s.n; } peak = Math.max(peak, Math.abs(f)); }
    near(s.FS, peak * s.mr * s.w ** 2, 1e-6);
  });
  it('radial: 3 cylinders keep a secondary force, 6 do not', () => { const r = solveRadial(N.NR3); near(r.PD + r.SR, 10524, 1e-3); expect(r.PR + r.SD).toBeLessThan(1e-6); near(solveRadial({ m: 1.5, stroke: 0.1, rod: 0.15, N: 1500, cyl: 6 }).PD, 5552, 1e-3); });
});
describe('flywheel notes', () => {
  it('worked examples', () => {
    const e = analyseTorque(N.NFE, 1); near(e.mean, 1875); near(e.fluct, 2812.5); near((e.fluct * Math.PI) / (180 * omega(300) ** 2), 0.0497);
    const p = solveFly(N.NFP); near(p.a.mean, 70); near(p.P, 2566); near(p.bE, 164.9); near(p.I, 0.614); near(p.If, 0.182); near(2 * p.r, 0.2196); near(0.5 * 7250 * Math.PI * p.r ** 4 * p.t, p.If, 1e-9);
    const q2 = solveFly({ segs: [{ T0: -20, T1: -20, dt: 2 }, { T0: 0, T1: 400, dt: 2 }, { T0: -30, T1: -30, dt: 2 }, { T0: 250, T1: 250, dt: 2 }], type: 1, N: 300, alpha: 0, Im: 0, rho: 0, ratio: 1, I0: 90 }); near(q2.P, 3141.59); near(q2.al, 0.106); near(q2.w * (1 + q2.al / 2), 33.08); near(q2.w * (1 - q2.al / 2), 29.75);
    const q3 = analyseTorque([{ T0: 0, T1: 0, dt: 0.7 }, { T0: 0, T1: 150, dt: 0.3 }, { T0: 150, T1: 50, dt: 0.2 }, { T0: 50, T1: 150, dt: 0.2 }, { T0: 150, T1: 0, dt: 0.3 }], 2); near(q3.mean, 50); near(q3.fluct, 40); near(q3.fluct / q3.work, 0.47, 0.01);
  });
  it('exercises without a slide answer', () => {
    const q1 = solveFly({ segs: [{ T0: 100, T1: 200, dt: 2 }, { T0: 200, T1: 100, dt: 2 }, { T0: 100, T1: 100, dt: 2 }], type: 2, N: 600, alpha: 0.02, Im: 0, rho: 0, ratio: 1 }); near(q1.P, 8378); near(q1.I, 70.7);
    const a = solveFly(N.NF1); near(a.a.mean, 20); near(a.P, 1047); near(a.r, 0.289); const b = solveFly(N.NF2); near(b.a.mean, 25); near(b.al, 0.0575); near(b.bE / 0.02 / b.w ** 2 - 3, 5.62);
  });
});
describe('answering help', () => {
  it('every question has a plan and every method exists', () => { for (const d of QUESTIONS) { expect(PLANS[d.id]).toBeTruthy(); const m = PLANS[d.id].method; if (m) expect(method(m)).toBeTruthy(); } for (const m of Object.values(LESSON_METHOD)) if (m) expect(method(m)).toBeTruthy(); for (const a of Object.values(SOURCES).flatMap((x) => x.answers)) if (a.seq) expect(SEQUENCES.some((s) => s.id === `seq-${a.seq}`)).toBe(true); });
  it('“working, not the answer” hides the final value of every numeric part', () => {
    expect(hideAnswers('x = \\an{\\frac{1}{2}} + 1')).toBe('x = \\un{\\;?\\;} + 1');
    for (const d of QUESTIONS) for (let v = 0; v < d.variants; v++) for (const p of getQuestion(d.id, v).parts) if (p.kind === 'numeric') { const last = p.method.join(' '); expect(last, `${d.id}${p.id}`).toContain('\\an{'); expect(hideAnswers(last)).not.toContain('\\an{'); }
  });
});
