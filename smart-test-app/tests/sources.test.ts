/** Engine vs. the official answer schemes. Values typed here are read from the PDFs. */
import { describe, expect, it } from 'vitest';
import { ang, mag, omega, solveTwoPlanes, staticReactions, analyseTorque, discRadius, flywheelInertia } from '../src/engine/mechanics';
import { solveFly, solveRadial, solveShaft, solveV } from '../src/content/solvers';
import * as S from '../src/content/sequences';
const near = (a: number, b: number, tol = 0.005) => expect(Math.abs(a - b) / Math.abs(b), `${a} vs ${b}`).toBeLessThan(tol);

describe('rotating masses', () => {
  it('2020/21-1 Q1', () => { const s = solveShaft(S.P2021Q1); near(s.F_ref, 705.83); near(s.F_other, 315.81); near(ang(s.ref), 63.4); near((Math.sqrt(20000 / mag(s.ref)) * 30) / Math.PI, 6387.5); near((Math.sqrt(20000 / mag(s.other)) * 30) / Math.PI, 9549.3); });
  it('2021/22-1 A Q1', () => {
    const rows = [{ id: 'B', x: 0.1, mr: -0.002, ang: 240 }, { id: 'D', x: 0.4, mr: 0.002, ang: 150 }], w = omega(3000);
    const s = solveTwoPlanes(rows, 0.5, 0.2); near(mag(s.other) * w * w, 271.4); near(ang(s.other), 254); near(mag(s.ref) * w * w, 147.35);
    const b = solveShaft(S.P2122Q1b); near(mag(b.other) / 0.02, 0.1795); near(ang(b.other), 261.8); near(mag(b.ref) / 0.02, 0.074, 0.01); near(ang(b.ref), 33.4);
  });
  it('2021/22-1 B Q1 (red-ink corrections)', () => {
    const rows = [{ id: 'B', x: 0.1, mr: -0.009, ang: 240 }, { id: 'D', x: 0.4, mr: 0.012, ang: 150 }], w = omega(2500);
    const s = solveTwoPlanes(rows, 0.5, 0.2); near(mag(s.other) * w * w, 863.6); near(mag(s.ref) * w * w, 585.9);
    const b = solveTwoPlanes(rows, 0.6, 0.3); near(mag(b.other) / 0.02, 0.85); near(mag(b.ref) / 0.02, 0.3577, 0.01);
  });
  it('2022/23-1 Q1, with the 20.5 kg correction', () => {
    const rows = [{ id: 'A', x: 0.5, mr: -0.12, ang: 50 }, { id: 'C', x: 1.5, mr: -0.2, ang: 200 }, { id: 'D', x: 2, mr: 0.15, ang: 120 }], w = omega(1000);
    const s = solveTwoPlanes(rows, 0, 2.5); near(mag(s.ref) * w * w, 222.505); near(mag(s.other) * w * w, 1447.54);
    const loads = (d: number) => [{ x: 0.5, kg: 19.4 }, { x: 1, kg: 20 }, { x: 1.5, kg: 19.6 }, { x: 2, kg: d }];
    const st = staticReactions(loads(20.5), 0, 2.5); near(st.left, 387.1026, 1e-6); near(st.right, 392.79, 1e-4);
  });
  it('2022/23-2 Q1', () => { const s = solveShaft(S.P22232Q1); near(s.F_ref, 939.6); near(s.F_other, 663.2, 0.01); const st = staticReactions([{ x: 0.2, kg: 5 }, { x: 0.45, kg: 30 }, { x: 0.7, kg: 5 }], 0, 0.9); near(st.left, 196.2); near(st.right, 196.2); });
});
describe('reciprocating', () => {
  it('2020/21-1 Q2', () => { const s = solveV(S.P2021Q2); near(s.c0.primary * s.F, 2652.9); near(s.c0.secondary * s.F, -884.3); near(s.c0.total * s.F, 1768.6); near(s.c180.total * s.F, -3537.3); expect(Math.abs(s.couple)).toBeLessThan(1e-6); });
  it('2020/21-1 Q2(ii): four planes leave a couple', () => expect(Math.abs(solveV({ ...S.P2021Q2, cranks: [0, 180, 0, 180] }).couple)).toBeGreaterThan(1000));
  it('2022/23-1 Q2', () => { const s = solveV({ m: 2, stroke: 0.16, rod: 0.24, N: 3000, cranks: [180, 0, 180, 0, 180] }); near(s.c0.total * s.F, 5263.79); near(s.c180.total * s.F, -10527.58); });
  it('2022/23-2 Q2', () => { const v = solveV({ m: 1.1, stroke: 0.25, rod: 0.25, N: 2000, cranks: [0, 180, 0] }); near(v.c0.total, 0.25); near(v.c180.total, -0.75); near(solveRadial({ m: 1.1, stroke: 0.25, rod: 0.25, N: 2000, cyl: 6 }).PD, 18094, 1e-4); });
  it('2021/22-1 Q2, both sets', () => {
    const a = solveRadial(S.P2122Q2); near(a.PD, 11106.2); for (const k of ['PR', 'SD', 'SR'] as const) expect(a[k]).toBeLessThan(1e-6);
    near(solveRadial({ m: 1.2, stroke: 0.18, rod: 0.27, N: 1800, cyl: 8 }).PD, 15349.9);
  });
});
describe('flywheels', () => {
  it('2020/21-1 Q3', () => { const a = analyseTorque(S.P2021Q3segs, 2), w = omega(500); near(a.mean, 20); near(a.fluct * w, 100 * Math.PI); const I = flywheelInertia(a.fluct * w, 0.02, w); near(I, 5.73); near(discRadius(I, 8500, 5), 0.2926); });
  it('2021/22-1 Q3, both sets', () => { const s = solveFly(S.P2122Q3); near(s.a.mean, 60); near(s.P, 3770); near(s.bE, 7540); near(s.I, 19.1); near(s.r, 0.356); const b = solveFly({ ...S.P2122Q3, N: 500, alpha: 0.15, rho: 6000, ratio: 3 }); near(b.I, 15.28); near(b.r, 0.345); });
  it('2022/23-1 Q3', () => { const s = solveFly(S.P22231Q3); near(s.a.mean, 40.77); near(s.a.fluct, 12.731); near(s.I, 4.863); near(s.If, 3.34); near(s.r, 0.253); near(s.t, 0.0633); near(solveFly({ ...S.P22231Q3, alpha: 0.02 }).If - s.If, 7.3); });
  it('2022/23-2 Q3: Emax − Emin, not the sum of areas', () => {
    const s = solveFly({ segs: [{ T0: 0, T1: 100, dt: 1 }, { T0: 100, T1: 100, dt: 1.5 }, { T0: 60, T1: 100, dt: 1 }, { T0: 40, T1: 40, dt: 1.5 }], type: 1, N: 2400, alpha: 0.02, Im: 0, rho: 8000, ratio: 2 });
    near(s.a.mean, 68); near(s.P, 17090); near(s.bE, 5209.6 * Math.PI, 1e-6); near(s.I, 12.955, 1e-4);
    near(s.a.lobes.filter((l) => l.sign > 0).reduce((x, l) => x + l.area, 0) * s.w, 5273.6 * Math.PI, 1e-6);
  });
});
