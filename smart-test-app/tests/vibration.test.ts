/** Vibration: slide values, and a time-step simulation of the full lever as an independent check of the equivalent system. */
import { describe, expect, it } from 'vitest';
import { crank, EX1, EX2, EXQ5, findC, PASTQ5 } from '../src/content/vib';
import { solveVib, type VibProblem } from '../src/content/vibSolver';
import { getQuestion } from '../src/content/questions';
const near = (a: number, b: number, tol = 0.005) => expect(Math.abs(a - b) / Math.abs(b), `${a} vs ${b}`).toBeLessThan(tol);
/** I θ̈ = −Σ c a²θ̇ − Σ k a²θ, stepped with RK4 from rest at θ = 1. Returns the first two peaks after release. */
function simulate(p: VibProblem) {
  const s = (k: string) => p.els.filter((e) => e.kind === k), sq = (k: string) => s(k).reduce((t, e) => t + e.val * e.arm ** 2, 0);
  const I = sq('m') + sq('disc') / 2 + sq('beam') / 3 + s('I').reduce((t, e) => t + e.val, 0), K = sq('k'), C = sq('c'), acc = (x: number, v: number) => (-C * v - K * x) / I;
  let x = 1, v = 0, t = 0; const h = 1e-5, peaks: [number, number][] = [];
  while (peaks.length < 2 && t < 5) { const k1 = acc(x, v), v2 = v + (h / 2) * k1, k2 = acc(x + (h / 2) * v, v2), v3 = v + (h / 2) * k2, k3 = acc(x + (h / 2) * v2, v3), v4 = v + h * k3, k4 = acc(x + h * v3, v4), nx = x + (h / 6) * (v + 2 * v2 + 2 * v3 + v4), nv = v + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4); t += h; if (v > 0 && nv <= 0) peaks.push([t, nx]); x = nx; v = nv; }
  return peaks;
}
describe('vibration', () => {
  it('Example 1', () => { const s = solveVib(EX1); near(s.K, 555.6); near(s.M, 1.139); near(s.wn, 22.09); near(s.f, 3.515); });
  it('Example 2, equivalent-system slides', () => { const s = solveVib(EX2); near(s.K, 9000); near(s.C, 225); near(s.M, 13.75); near(s.wn, 25.58); near(s.z, 0.32); near(s.wd, 24.24); near(s.Td, 0.259); near(s.ratio, 8.35, 0.01); });
  it('Question 4: c = 179.3', () => near(findC({ mb: 30, k1: 2000, k2: 1000, ma: 4, md: 32 }, 1, 50).c, 179.3));
  it('Question 5', () => { const s = solveVib(EXQ5); near(s.wn, 20); near(s.z, 0.5); near(s.Td, 0.363); near(1 / s.ratio, 0.027, 0.02); });
  it('past Q5(b) from moments about O', () => { const s = solveVib(crank(PASTQ5)); near(s.wn, Math.sqrt(800 / 6.4)); near(s.z, 80 / (2 * Math.sqrt(800 * 6.4))); near(s.Td, 0.678); near(s.Cc, 894.4); });
  it('simulation agrees on period and decay', () => { for (const p of [EX2, EXQ5, crank(PASTQ5)]) { const s = solveVib(p), [[t1, x1], [t2, x2]] = simulate(p); near(t1, s.Td, 1e-3); near(t2 - t1, s.Td, 1e-3); near(1 / x1, s.ratio, 5e-3); near(x1 / x2, s.ratio, 5e-3); } });
  it('damper found from the decay really gives that decay', () => { for (const [o, n, R] of [[{ mb: 24, k1: 2400, k2: 900, ma: 6, md: 20 }, 1, 30], [{ mb: 36, k1: 3000, k2: 1200, ma: 5, md: 24 }, 2, 60]] as const) { const f = findC(o, n, R); near(Math.exp((n * 2 * Math.PI * f.z) / Math.sqrt(1 - f.z ** 2)), R, 1e-9); } });
  it('every lever question is underdamped', () => { for (const q of ['vq4', 'vq5', 'vq6']) for (let v = 0; v < 4; v++) { const z = getQuestion(q, v).parts.find((p) => p.id === 'd')!; if (z.kind !== 'numeric') throw 0; expect(z.value).toBeGreaterThan(0.05); expect(z.value).toBeLessThan(0.95); } });
});
