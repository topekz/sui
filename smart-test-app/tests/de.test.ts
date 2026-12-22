/** Differential equations: every worked solution is put back into its equation numerically. */
import { describe, expect, it } from 'vitest';
import { heatSum, solveD4, solveD5, solveD6, waveSum } from '../src/content/de';
import { getQuestion } from '../src/content/questions';
import { evaluate, parse } from '../src/engine/expression';
const { exp: e, sin, cos, tan, log, sqrt, PI, cosh, sinh } = Math;
type F = (x: number) => number;
const d1 = (f: F, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h), d2 = (f: F, x: number, h = 1e-4) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
const zero = (a: number, tol = 1e-4) => expect(Math.abs(a)).toBeLessThan(tol);
const integral = (f: F, a: number, b: number, n = 20000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };
const L = (f: F, s: number) => integral((t) => e(-s * t) * f(t), 0, 40, 200000);

describe('first order', () => {
  const ode = (y: F, f: (x: number, y: number) => number, xs: number[]) => xs.forEach((x) => zero(d1(y, x) - f(x, y(x))));
  it('explicit solutions', () => {
    ode((x) => e(x) / (2 * x) + 3 / (x * e(x)), (x, y) => e(x) / x - ((1 + x) / x) * y, [0.5, 1, 2]);
    ode((x) => ((4 - 3 * x) * e(x)) ** (-1 / 3), (x, y) => e(x) * y ** 4 - y / 3, [-1, 0, 0.8]);
    ode((x) => e(x - 2) * (x - 1) ** 2 + 2, (x, y) => ((x + 1) * (y - 2)) / (x - 1), [1.5, 2, 3]);
    ode((x) => (x * x + 5) * cos(x), (x, y) => 2 * x * cos(x) - y * tan(x), [0, 0.5, 1]);
    ode((x) => -x / (log(x) - 0.8), (x, y) => (y * y + x * y) / (x * x), [0.5, 1, 1.2]);
    ode((x) => (3 - 3 * x) / (x * x - 1), (x, y) => -(2 * x * y + 3) / (x * x - 1), [2, 3]);
    ode((t) => 2.25 * (1 - e(-32 * t)), (_, i) => 72 - 32 * i, [0.01, 0.05]);
    ode((t) => 10 + 80 * 4 ** (-t / 30), (_, T) => (-log(4) / 30) * (T - 10), [5, 20]);
  });
  it('implicit solutions: slope along a level curve', () => {
    const slope = (u: (x: number, y: number) => number, x: number, y: number) => -(u(x + 1e-6, y) - u(x - 1e-6, y)) / (u(x, y + 1e-6) - u(x, y - 1e-6));
    for (const [x, y] of [[0.4, 1.3], [1.7, 0.6]]) {
      zero(slope((a, b) => log(b) + b * b - sin(a), x, y) - (y * cos(x)) / (1 + 2 * y * y)); zero(slope((a, b) => e(a) * (a * b + b * b), x, y) + (x * y + y * y + y) / (x + 2 * y));
      zero(slope((a, b) => log(Math.abs(b - 2)) - (a - 3) / (b - 2), x, y) - (y - 2) / (x + y - 5));
    }
  });
  it('printed numbers', () => { expect(10 + 80 * 4 ** (-20 / 30)).toBeCloseTo(41.7, 1); expect((20 * log(5)) / log(5 / 3)).toBeCloseTo(63.0, 1); expect(25000 * 1.2 ** 4).toBe(51840); expect(log(5) / 0.37).toBeCloseTo(4.35, 2); expect((60 * log(2.86)) / log(2)).toBeCloseTo(91, 0); expect(25 + 55 * (15 / 55) ** 4).toBeCloseTo(25.3, 1); expect((30 * log(156 / 14)) / log(156 / 36)).toBeCloseTo(49.3, 1); });
});
describe('second order', () => {
  const ode = (y: F, a: number, b: number, c: number, f: F, xs = [0.1, 0.5, 1]) => xs.forEach((x) => zero(a * d2(y, x) + b * d1(y, x) + c * y(x) - f(x), 2e-4 * (1 + Math.abs(c))));
  const s7 = sqrt(7);
  it('worked examples', () => {
    const y7: F = (x) => e(-3 * x) * (cos(s7 * x) + (3 / s7) * sin(s7 * x)); ode(y7, 1, 6, 16, () => 0); expect(y7(0)).toBe(1); zero(d1(y7, 0));
    ode((x) => e(2 * x) + 2 * e(-x) - (x * e(-x)) / 3 - x / 2 + 1 / 4, 1, -1, -2, (x) => e(-x) + x);
    ode((x) => cos(x) * log(cos(x)) + x * sin(x), 1, 0, 1, (x) => 1 / cos(x)); ode((x) => e(2 * x) * (1 + x + x * x / 2 + x ** 3 / 6), 1, -4, 4, (x) => (x + 1) * e(2 * x));
    const y: F = (t) => cos(5 * t) / 5 - sin(5 * t) / 50 + (t / 3) * sin(5 * t); ode(y, 3, 0, 75, (t) => 10 * cos(5 * t)); expect(y(0)).toBeCloseTo(0.2); expect(d1(y, 0)).toBeCloseTo(-0.1);
    const q: F = (t) => e(-t) * ((-10 / 626) * cos(25 * t) - sin(25 * t) / 1565) + 10 / 626; ode(q, 10, 20, 6260, () => 100); zero(q(0)); zero(d1(q, 0)); for (const t of [0.05, 0.3]) expect(d1(q, t)).toBeCloseTo(0.4 * e(-t) * sin(25 * t), 5);
  });
  it('practice D4, all variants', () => { for (let i = 0; i < 4; i++) { const s = solveD4(i); ode(s.y, s.m, s.b, s.k, () => s.F); expect(s.y(0)).toBeCloseTo(s.y0, 9); expect(d1(s.y, 0)).toBeCloseTo(s.v0, 6); } });
});
describe('Laplace', () => {
  it('transform pairs by numerical integration', () => {
    const pairs: [F, F][] = [[(t) => t * e(2 * t), (s) => 1 / (s - 2) ** 2], [(t) => e(t) * cos(t), (s) => (s - 1) / ((s - 1) ** 2 + 1)], [(t) => t * sin(6 * t), (s) => (12 * s) / (s * s + 36) ** 2], [(t) => 3 * e(-t) + cos(2 * t) - 3 * sin(2 * t), (s) => (4 * s * s - 5 * s + 6) / ((s + 1) * (s * s + 4))], [(t) => e(-t) * (2 * cos(4 * t) - 1.25 * sin(4 * t)), (s) => (2 * s - 3) / (s * s + 2 * s + 17)], [(t) => (1 - cos(2 * t)) / 4, (s) => 1 / (s * (s * s + 4))], [(t) => e(-2 * t) + 2 * e(3 * t), (s) => (3 * s + 1) / (s * s - s - 6)]];
    for (const [f, F] of pairs) expect(L(f, 5)).toBeCloseTo(F(5), 5);
    const s = 1.5, sw = integral((t) => 4 * e(-s * t), 0, 2) + integral((t) => (2 * t - 3) * e(-s * t), 2, 40, 200000); expect(sw).toBeCloseTo(4 / s + (2 * e(-2 * s)) / s ** 2 - (3 * e(-2 * s)) / s, 6);
  });
  it('initial-value problems', () => {
    const y: F = (t) => 4 * e(t) + e(3 * t); for (const t of [0.1, 0.6]) zero(d2(y, t) - 3 * d1(y, t) + 2 * y(t) - 2 * e(3 * t), 1e-3); expect([y(0), Math.round(d1(y, 0))]).toEqual([5, 7]);
    const x: F = (t) => -1.5 * sinh(2 * t), z: F = (t) => cosh(2 * t) + 0.5 * sinh(2 * t); for (const t of [0.2, 0.9]) { zero(d1(x, t) + x(t) + 3 * z(t)); zero(d1(z, t) + x(t) - z(t)); }
  });
  it('practice D3 and D5, all variants', () => {
    for (let i = 0; i < 4; i++) {
      const q = getQuestion('dq3', i), p = q.parts[3], y0 = q.parts[2]; if (p.kind !== 'expression' || y0.kind !== 'numeric') throw 0; const n = parse(p.expr, ['x']), y: F = (x) => evaluate(n, { x }), [, a, b, m, v] = q.statement[0].match(/y'\+(\d*)y = (\d+)e\^\{(\d+)x\}\$ with \$y\(0\) = (\d+)/)!;
      for (const x of [0.1, 0.4]) zero((d1(y, x) + Number(a || 1) * y(x)) / (Number(b) * e(Number(m) * x)) - 1, 1e-6); expect(y(0)).toBeCloseTo(Number(v), 9);
      const s = solveD5(i), w: F = (t) => s.P * e(s.p * t) + s.Q * e(s.q * t) + s.R * e(s.k * t); for (const t of [0.2, 0.7]) zero(d2(w, t) + s.b * d1(w, t) + s.c * w(t) - s.f * e(s.k * t), 2e-3); expect(w(0)).toBeCloseTo(s.y0, 9); expect(d1(w, 0)).toBeCloseTo(s.v0, 6); expect(s.f).not.toBe(0);
    }
  });
});
describe('Fourier and partial differential equations', () => {
  it('coefficients by numerical integration', () => {
    for (const n of [1, 2, 3, 4]) { const s = (-1) ** n; expect((2 / PI) * integral((x) => x * cos(n * x), 0, PI)).toBeCloseTo((2 / (n * n * PI)) * (s - 1), 8); expect(2 * integral((x) => (1 - x) * cos(n * PI * x), 0, 1)).toBeCloseTo((2 * (1 - s)) / (n * PI) ** 2, 8); expect(2 * integral((x) => (1 - x) * sin(n * PI * x), 0, 1)).toBeCloseTo(2 / (n * PI), 8); expect(2 * integral((x) => (x / 4) * sin(n * PI * x), 0, 1)).toBeCloseTo(-s / (2 * n * PI), 8); expect(integral((x) => (2 - x) * sin((n * PI * x) / 2), 0, 2)).toBeCloseTo(4 / (n * PI), 8); }
  });
  it('heat and wave solutions satisfy equation and conditions', () => {
    const t0 = 0.02, x0 = 0.35; zero(d1((t) => heatSum(x0, t), t0) - 4 * d2((x) => heatSum(x, t0), x0), 1e-3); zero(heatSum(0, t0), 1e-9); zero(heatSum(1, t0), 1e-9); expect(heatSum(0.4, 1e-5)).toBeCloseTo(0.1, 2);
    expect(waveSum(0.7, 0, 4000)).toBeCloseTo(1.3, 2); zero(waveSum(2, 0.4), 1e-9); zero(d2((t) => waveSum(0.7, t, 6), 0.3) - 4 * d2((x) => waveSum(x, 0.3, 6), 0.7), 1e-2); expect(d1((t) => waveSum(0.7, t, 400), 0, 1e-3)).toBeCloseTo(1, 1);
  });
  it('practice D6', () => { for (let i = 0; i < 4; i++) { const s = solveD6(i); for (const n of [1, 2]) expect((2 / s.L) * integral((x) => s.H * x * sin((n * PI * x) / s.L), 0, s.L)).toBeCloseTo(s.b(n), 6); const t = 1 / s.rate(1), x = 0.4 * s.L; zero((d1((a) => s.u(x, a), t) - s.a2 * d2((a) => s.u(a, t), x, 1e-3)) / (s.H * s.L * s.rate(1)), 1e-3); } });
});
