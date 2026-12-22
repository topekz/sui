/** Applied Thermodynamics solvers. Property values come from the slides or the property tables supplied with them; nothing is looked up at run time. */
export interface Steam { name: string; pb: number; pc: number; T: string; h3: number; s3: number; hf: number; hfg: number; sf: number; sfg: number; v: number }
/** Turbine inlet states and condenser states. Sources: Steam cycles parts 1 and 2. */
export const STEAM: Record<'ex101' | 'dry40' | 'sh40' | 'p100', Steam> = {
  ex101: { name: '3 MPa, 350 °C', pb: 3000, pc: 75, T: '350', h3: 3116.1, s3: 6.745, hf: 384.44, hfg: 2278, sf: 1.2132, sfg: 6.2426, v: 0.001037 },
  dry40: { name: '4 MPa, dry saturated', pb: 4000, pc: 30, T: '250.35', h3: 2800.8, s3: 6.0696, hf: 289.27, hfg: 2335.3, sf: 0.9441, sfg: 6.8234, v: 0.001022 },
  sh40: { name: '4 MPa, 500 °C', pb: 4000, pc: 30, T: '500', h3: 3446, s3: 7.0922, hf: 289.27, hfg: 2335.3, sf: 0.9441, sfg: 6.8234, v: 0.001022 },
  p100: { name: '10 MPa, 550 °C', pb: 10000, pc: 10, T: '550', h3: 3502, s3: 6.7585, hf: 191.81, hfg: 2392.1, sf: 0.6492, sfg: 7.4996, v: 0.00101 },
};
export function rankine(s: Steam, eT = 1, eP = 1) {
  const x = (s.s3 - s.sf) / s.sfg, h4s = s.hf + x * s.hfg, wT = eT * (s.h3 - h4s), h4 = s.h3 - wT, wps = s.v * (s.pb - s.pc), wp = wps / eP, h2 = s.hf + wp, qin = s.h3 - h2, wnet = wT - wp;
  return { x, h4s, wT, h4, wps, wp, h2, qin, qout: h4 - s.hf, wnet, eta: wnet / qin, ssc: 3600 / wnet, wr: wnet / wT };
}
export interface GasIn { T1: number; T3: number; rp: number; eC: number; eT: number; m: number; ca?: number; cg?: number; ga?: number; gg?: number }
export function gas({ T1, T3, rp, eC, eT, m, ca = 1.005, cg = 1.11, ga = 1.4, gg = 1.333 }: GasIn) {
  const a = (ga - 1) / ga, b = (gg - 1) / gg, T2s = T1 * rp ** a, T2 = T1 + (T2s - T1) / eC, T4s = T3 / rp ** b, T4 = T3 - eT * (T3 - T4s), wC = ca * (T2 - T1), wT = cg * (T3 - T4), q = cg * (T3 - T2), wnet = wT - wC;
  return { a, b, T2s, T2, T4s, T4, wC, wT, q, wnet, P: m * wnet, eta: wnet / q, wr: wnet / wT, ca, cg };
}
/** Single-stage or multistage compressor. m in kg/s, T in K. */
export function comp({ m, T1, ratio, n, z = 1, clear = 0 }: { m: number; T1: number; ratio: number; n: number; z?: number; clear?: number }) {
  const R = 0.287, k = ratio ** (1 / z), T2 = T1 * k ** ((n - 1) / n), W = ((z * n) / (n - 1)) * m * R * (T2 - T1), iso = m * R * T1 * Math.log(ratio);
  return { k, T2, W, iso, eta: iso / W, ev: 1 - clear * (k ** (1 / n) - 1) };
}
export function fridge({ h1, h2s, h3, eC = 1, m = 1 }: { h1: number; h2s: number; h3: number; eC?: number; m?: number }) {
  const w = (h2s - h1) / eC, h2 = h1 + w, qL = h1 - h3, qH = h2 - h3;
  return { w, h2, qL, qH, cop: qL / w, hp: qH / w, W: m * w, QL: m * qL, QH: m * qH };
}
export function moist({ T, P, phi, Pg, hg }: { T: number; P: number; phi: number; Pg: number; hg: number }) {
  const Pv = phi * Pg, Pa = P - Pv, w = (0.622 * Pv) / Pa, v = (0.287 * (T + 273)) / Pa;
  return { Pv, Pa, w, h: 1.005 * T + w * hg, v };
}
