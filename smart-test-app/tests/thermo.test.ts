/** Applied Thermodynamics: solver results against the values printed on the slides, plus energy balances. */
import { describe, expect, it } from 'vitest';
import { X } from '../src/content/thermo';
import { comp, fridge, gas, moist, rankine, STEAM } from '../src/content/thSolver';
import { getQuestion } from '../src/content/questions';
const near = (a: number, b: number, tol = 0.005) => expect(Math.abs(a - b) / Math.abs(b), `${a} vs ${b}`).toBeLessThan(tol);
const val = (id: string, v: number, part: string) => { const p = getQuestion(id, v).parts.find((x) => x.id === part)!; if (p.kind !== 'numeric') throw 0; return p.value; };

describe('steam', () => {
  it('Example 10-1', () => { const q = rankine(STEAM.ex101); near(q.wp, 3.03); near(q.x, 0.8861); near(q.h4s, 2403); near(q.qin, 2728.6); near(q.qout, 2018.6); near(q.wnet, 710); near(q.eta, 0.26); });
  it('4 MPa series', () => { const a = rankine(STEAM.dry40); near(a.wp, 4.057); near(a.h4s, 2043.46); near(a.wT, 757.34); near(a.eta, 0.3); near(a.ssc, 3600 / 753.29); const b = rankine(STEAM.dry40, 0.8); near(b.h4, 2194.92); near(b.wnet, 601.82); near(b.eta, 0.24); near(b.ssc, 5.98); const c = rankine(STEAM.sh40); near(c.wnet, 1048.5); near(c.eta, 0.333); near(c.ssc, 3.433); });
  it('reheat', () => { near(X.rh.wT, 1606.69); near(X.rh.q, 3776.905); near(X.rh.wn, 1596.7); near(X.rh.wn / X.rh.q, 0.4227); near(191.81 + 0.91142 * 2392.1, 2372.02); });
  it('open heater: balance closes; efficiency about 35%', () => { const f = X.fwh; near(f.y * f.hb + (1 - f.y) * f.h4, f.h5, 1e-12); near(f.ssc, 3.7, 0.01); expect(f.eta).toBeGreaterThan(0.345); expect(f.eta).toBeLessThan(0.355); near(f.q - (1 - f.y) * (f.h2 - f.h3), f.wn, 1e-3); });
  it('energy balance in every steam variant', () => { for (const s of Object.values(STEAM)) for (const e of [1, 0.85]) { const q = rankine(s, e, e); near(q.qin - q.qout, q.wnet, 1e-9); expect(q.x).toBeGreaterThan(0.7); expect(q.x).toBeLessThan(1); } });
});
describe('gas turbine', () => {
  it('Example 9.1', () => { const g = gas({ T1: 288, T3: 973, rp: 10, eC: 0.82, eT: 0.85, m: 15 }); near(g.T2s, 556); near(g.T2, 614.8); near(g.T4s, 547.4); near(g.T4, 611.2); near(g.wC, 328.4); near(g.wT, 401.6); near(g.P, 1098); near(g.eta, 0.184); near(g.wr, 0.182); });
  it('two shafts', () => { const t = X.two; near(t.t2, 584); near(t.twc, 295.5); near(t.t4, 666); near(t.t4s, 620.5); near(t.pi, 1.65); near(t.t5s, 588); near(t.wLP, 74.5, 0.02); near(t.wr, 0.201, 0.02); near(t.eta, 0.191, 0.02); });
  it('intercooler and heat exchanger', () => { const h = X.hx; near(h.tL, 428.05); near(h.tH, 420.1); near(h.T7s, 593.07); near(h.T7, 636.06); near(h.T5, 571.28); near(h.wt, 429.5); near(h.wC, 263.47); near(125 * h.wn, 20753.6); near(h.wn / h.q, 0.331); near(h.wn / h.q0, 0.248); });
  it('exercise slip: net, not turbine, power', () => { const g = gas({ T1: 293, T3: 823, rp: 5, eC: 0.8, eT: 0.83, m: 15, gg: 1.33 }); near(g.T2, 506.81); near(g.T4, 598.1); near(g.wC, 214.87); near(g.wT, 249.63); near(15 * g.wT, 3744.6); near(0.97 * g.P, 506, 0.01); });
});
describe('compressors', () => {
  it('single stage', () => { const c = comp({ m: 1.226 / 60, T1: 288, ratio: 7 / 1.013, n: 1.35 }); near(c.T2, 475.4); near(c.W, 4.238); near(c.iso, 3.265); near(c.eta, 0.77); });
  it('indicated power equals the area of the p–V loop, with clearance', () => { const n = 1.3, p1 = 101.3, p2 = 700, Vs = 1, Vc = 0.05, Va = Vs + Vc, Vb = Va * (p1 / p2) ** (1 / n), Vd = Vc * (p2 / p1) ** (1 / n), N = 20000; let W = p2 * (Vb - Vc) - p1 * (Va - Vd); for (let i = 0; i < N; i++) { const a = Vb + ((Va - Vb) * (i + 0.5)) / N, b = Vc + ((Vd - Vc) * (i + 0.5)) / N; W += (p2 * (Vb / a) ** n * (Va - Vb)) / N - (p2 * (Vc / b) ** n * (Vd - Vc)) / N; } const m = (p1 * (Va - Vd)) / (0.287 * 288); near(W, comp({ m, T1: 288, ratio: p2 / p1, n }).W, 1e-5); });
  it('clearance and two stages', () => { const c = comp({ m: 17.16 / 60, T1: 288, ratio: 6.91, n: 1.3, clear: 0.05 }); near(c.T2, 450); near(c.W, 57.6); near(14 / 600 / c.ev, 0.0281); const d = comp({ m: 0.075, T1: 288, ratio: 9, n: 1.3, z: 2, clear: 0.05 }); near(d.T2, 371); near(d.W, 15.5, 0.01); near(d.ev, 0.934); });
  it('three stages: slide value needs 288 K', () => { const m = 3.47 / 60, o = { m, ratio: 70 / 0.98, n: 1.3, z: 3 }; near(comp({ ...o, T1: 288 }).W, 24.2); near(comp({ ...o, T1: 305 }).W, 25.6); });
});
describe('engines', () => {
  it('Otto and Diesel', () => { const Vs = (Math.PI / 4) * 25 * 7.5, rv = (Vs + 21.3) / 21.3; near(rv, 7.914); near(1 - rv ** -0.4, 0.563); const d = X.diesel; near(d.T2, 778); near(d.beta, 1.765); near(d.T4, 638); near(d.qi, 598); near(d.qo, 251); near(d.eta, 0.58); near(d.eta, 1 - (d.beta ** 1.4 - 1) / (12 ** 0.4 * 1.4 * (d.beta - 1)), 0.003); });
  it('Morse test', () => { const m = X.morse; near(m.bp, 16.2); near(m.bmep, 7.55); near(m.eta, 0.266); near(m.sfc, 0.306); near(m.I, 187.3); near(m.etaM, 0.828); near(m.imep, 9.12); });
});
describe('refrigeration and air', () => {
  it('R-134a examples', () => { const f = fridge({ h1: 236.97, h2s: 273.5, h3: 88.82, m: 0.05 }); near(f.QL, 7.41); near(f.W, 1.83); near(f.QH, 9.23); near(f.cop, 4.06); near(f.hp, f.cop + 1, 1e-9); near(X.r145.m, 0.7873); near(X.r145.Q, 122.4); near(X.r145.W, 22.8); near(X.r145.motor, 25.4); });
  it('flash chamber', () => { near(X.flash.x, 0.2049); near(X.flash.qL, 146.3); near(X.flash.h9, 255.1); near(X.flash.w, 32.71); near(X.flash.cop, 4.47); near((239.16 - 95.47) / (275.39 - 239.16), 3.97); });
  it('moist air', () => {
    const a = moist({ T: 25, P: 100, phi: 0.75, Pg: 3.1698, hg: 2546.5 }); near(a.Pv, 2.38); near(a.Pa, 97.62); near(a.w, 0.0152); near(a.h, 63.8); near(75 / a.v, 85.61); near((75 / a.v) * a.w, 1.3);
    const o = moist({ T: 10, P: 100, phi: 0.3, Pg: 1.2281, hg: 2519.2 }), c = moist({ T: 25, P: 100, phi: 0.6, Pg: 3.1698, hg: 2546.5 }); near(o.v, 0.815); near(o.w, 0.0023, 0.01); near(c.w, 0.01206); near(o.h, 15.8, 0.01); near((45 / o.v) * (c.w - o.w), 0.539); near((45 / o.v) * 1.005 * 12, 673, 0.02);
    near(11.25 * (85.4 - 39.3) - 0.131 * 58.8, 511); near((60.5 * 0.01 + 22.5 * 0.0182) / 83, 0.0122); near((60.5 * 39.4 + 22.5 * 79) / 83, 50.1);
    const w2 = (0.622 * 1.7057) / (101.325 - 1.7057), w1 = (1.005 * -10 + w2 * 2465.4) / (2546.5 - 62.98); near(w2, 0.01065); near(w1, 0.00653, 0.01);
  });
  it('practice answers keep their balances', () => { for (let v = 0; v < 4; v++) { near(val('tq6', v, 'e'), val('tq6', v, 'c') + val('tq6', v, 'd'), 1e-9); expect(val('tq5', v, 'f')).toBeGreaterThan(10); expect(val('tq5', v, 'f')).toBeLessThan(35); expect(val('tq4', v, 'e')).toBeLessThan(45); } });
});
