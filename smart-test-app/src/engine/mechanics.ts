/** Pure calculation engine. No UI, no text. Angles in degrees unless noted. */
export const G = 9.81;
export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
export const omega = (rpm: number) => (2 * Math.PI * rpm) / 60;
export const norm360 = (a: number) => (((a % 360) + 360) % 360);

export interface Vec { x: number; y: number }
export const polar = (mag: number, ang: number): Vec => ({ x: mag * Math.cos(rad(ang)), y: mag * Math.sin(rad(ang)) });
export const mag = (v: Vec) => Math.hypot(v.x, v.y);
export const ang = (v: Vec) => norm360(deg(Math.atan2(v.y, v.x)));
export const sum = (vs: Vec[]): Vec => vs.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y }), { x: 0, y: 0 });

/** One unbalanced plane. mr is signed: negative = material removed. x = position along shaft (m). */
export interface PlaneMass { id: string; x: number; mr: number; ang: number }

/** Solve Σmrd = 0 about `ref`, then Σmr = 0, for the two unknown planes. */
export function solveTwoPlanes(rows: PlaneMass[], refX: number, otherX: number) {
  const L = otherX - refX;
  const couple = sum(rows.map((r) => polar(r.mr * (r.x - refX), r.ang)));
  const other: Vec = { x: -couple.x / L, y: -couple.y / L };
  const force = sum(rows.map((r) => polar(r.mr, r.ang)));
  const ref: Vec = { x: -force.x - other.x, y: -force.y - other.y };
  return { ref, other };
}

/** Static reactions of a simply supported shaft. */
export function staticReactions(loads: { x: number; kg: number }[], leftX: number, rightX: number) {
  const W = loads.reduce((s, l) => s + l.kg * G, 0);
  const right = loads.reduce((s, l) => s + l.kg * G * (l.x - leftX), 0) / (rightX - leftX);
  return { left: W - right, right };
}

export type CrankKind = 'PD' | 'PR' | 'SD' | 'SR';
/** Direction (deg clockwise from vertical) of each imaginary crank for a cylinder at phi, real crank at theta. */
export function crankAngle(kind: CrankKind, phi: number, theta: number) {
  switch (kind) {
    case 'PD': return theta;
    case 'PR': return 2 * phi - theta;
    case 'SD': return 2 * theta - phi;
    case 'SR': return 3 * phi - 2 * theta;
  }
}
/** Magnitude as a multiple of mrω². */
export const crankFactor = (kind: CrankKind, n: number) => (kind[0] === 'P' ? 0.5 : 1 / (2 * n));
/** Resultant over cylinders, in multiples of mrω². x = right, y = up. */
export function crankResultant(kind: CrankKind, phis: number[], theta: number, n: number): Vec {
  return sum(phis.map((phi) => {
    const a = rad(crankAngle(kind, phi, theta)), f = crankFactor(kind, n);
    return { x: f * Math.sin(a), y: f * Math.cos(a) };
  }));
}

/** In-line engine: cylinder k fires at position order.indexOf(k); interval 720°/N (4-stroke) or 360°/N (2-stroke).
 *  Sums are per unit mr and spacing d, with distances from the middle plane. */
export function analyseInline(order: number[], strokes: 2 | 4, d = 1) {
  const N = order.length, interval = (strokes * 180) / N, mid = (N + 1) / 2;
  const cyl = [...order].sort((a, b) => a - b).map((id) => ({ id, d: (id - mid) * d, th: order.indexOf(id) * interval }));
  const tot = (k: 1 | 2, arm: boolean) => sum(cyl.map((c) => polar(arm ? c.d : 1, k * c.th)));
  return { interval, cyl, FP: tot(1, false), FS: tot(2, false), MP: tot(1, true), MS: tot(2, true) };
}

/** Torque segment: linear from T0 to T1 over dt seconds. */
export interface Seg { T0: number; T1: number; dt: number }
export interface Lobe { sign: 1 | -1; area: number; t0: number; t1: number; pieces: { a: number; b: number; dt: number }[] }

/** Turning-moment analysis. Areas are per unit ω (i.e. N·m·s; multiply by ω for J). */
export function analyseTorque(segs: Seg[], type: 1 | 2) {
  const T = segs.reduce((s, g) => s + g.dt, 0);
  const work = segs.reduce((s, g) => s + ((g.T0 + g.T1) / 2) * g.dt, 0);
  const mean = work / T;
  const pieces: { a: number; b: number; dt: number; t0: number }[] = [];
  const crossings: { seg: number; t: number; dtBefore: number }[] = [];
  let t = 0;
  segs.forEach((g, i) => {
    const a = g.T0 - mean, b = g.T1 - mean;
    if (a * b < 0) {
      const f = -a / (b - a);
      crossings.push({ seg: i, t: t + f * g.dt, dtBefore: f * g.dt });
      pieces.push({ a, b: 0, dt: f * g.dt, t0: t }, { a: 0, b, dt: (1 - f) * g.dt, t0: t + f * g.dt });
    } else pieces.push({ a, b, dt: g.dt, t0: t });
    t += g.dt;
  });
  const lobes: Lobe[] = [];
  for (const p of pieces) {
    const above = p.a + p.b > 0 ? 1 : -1;
    // Type 1: variable input  -> above the mean, energy is stored (+).
    // Type 2: variable demand -> above the mean, the flywheel gives energy up (-).
    const sign = (type === 1 ? above : -above) as 1 | -1;
    const area = (Math.abs(p.a + p.b) / 2) * p.dt;
    const piece = { a: Math.abs(p.a), b: Math.abs(p.b), dt: p.dt };
    const last = lobes[lobes.length - 1];
    if (last && last.sign === sign) { last.area += area; last.t1 = p.t0 + p.dt; last.pieces.push(piece); }
    else lobes.push({ sign, area, t0: p.t0, t1: p.t0 + p.dt, pieces: [piece] });
  }
  const energy = [{ name: 'A', t: 0, e: 0 }];
  lobes.forEach((l, i) => energy.push({ name: String.fromCharCode(66 + i), t: l.t1, e: energy[i].e + l.sign * l.area }));
  const es = energy.map((p) => p.e);
  const max = Math.max(...es), min = Math.min(...es);
  return { T, work, mean, lobes, crossings, energy, max, min, fluct: max - min };
}
export const flywheelInertia = (bE: number, alpha: number, w: number) => bE / (alpha * w * w);
/** Solid disc of thickness t = r / ratio: I = ½ρπr⁴t. */
export const discRadius = (I: number, rho: number, ratio: number) => Math.pow((2 * I * ratio) / (Math.PI * rho), 1 / 5);
