/** Turns problem data into fully worked, animated steps. The same code writes the
 *  past-paper walkthroughs and the practice-question solutions, so numbers can never drift from the engine. */
import { analyseInline, analyseTorque, ang, crankResultant, discRadius, flywheelInertia, mag, omega, polar, solveTwoPlanes, type PlaneMass, type Seg, type Vec } from '../engine/mechanics';
import { degs, num, par, plus } from '../engine/format';
import type { Scene, ShaftPlane, Visual, VisVec } from './types';

/* ---------- rotating masses ---------- */
export interface MassRow { id: string; x: number; m: number; r: number; ang: number }
export interface ShaftProblem { rows: MassRow[]; ref: { id: string; x: number }; other: { id: string; x: number }; N: number; planes: ShaftPlane[]; bearings: boolean }

const quadrant = (v: Vec) => (v.x >= 0 ? (v.y >= 0 ? 1 : 4) : v.y >= 0 ? 2 : 3);
const quadText = (v: Vec) => {
  const q = quadrant(v), t = degs((Math.atan2(Math.abs(v.y), Math.abs(v.x)) * 180) / Math.PI);
  return [`\\theta = ${t}^\\circ`, `\\theta = 180^\\circ - ${t}^\\circ = ${degs(ang(v))}^\\circ`, `\\theta = 180^\\circ + ${t}^\\circ = ${degs(ang(v))}^\\circ`, `\\theta = 360^\\circ - ${t}^\\circ = ${degs(ang(v))}^\\circ`][q - 1];
};

const signs = (v: Vec) => `x ${v.x >= 0 ? '>' : '<'} 0,\\ y ${v.y >= 0 ? '>' : '<'} 0\\ \\Rightarrow\\ \\text{quadrant ${quadrant(v)}}`;

export function solveShaft(p: ShaftProblem) {
  const planes: PlaneMass[] = p.rows.map((r) => ({ id: r.id, x: r.x, mr: r.m * r.r, ang: r.ang }));
  const { ref, other } = solveTwoPlanes(planes, p.ref.x, p.other.x);
  const w = omega(p.N);
  return { ref, other, w, F_ref: mag(ref) * w * w, F_other: mag(other) * w * w, planes };
}

/** Break a long sum after every second term so it fits beside the picture. */
const wrap = (t: string[]) => t.reduce((q, x, i) => q + (i === 0 ? '' : i % 2 === 0 ? '\\\\ &+ ' : ' + ') + x, '');

export function shaftScenes(p: ShaftProblem): Scene[] {
  const s = solveShaft(p), R = p.ref.id, O = p.other.id, L = Math.abs(p.other.x - p.ref.x);
  // Distances are positive towards the other unknown plane, negative on the far side of the reference.
  const d = (x: number) => (x - p.ref.x) * Math.sign(p.other.x - p.ref.x), far = p.rows.some((r) => d(r.x) < 0);
  const rows = s.planes;
  const cd = rows.map((r) => ({ id: r.id, c: r.mr * d(r.x), ang: r.ang }));
  const what = p.bearings ? 'bearing' : 'balance mass';
  const table = `\\begin{array}{c|c|c|c|c|c|c}\\text{Plane}&m&r&mr&d&mrd&\\theta\\\\\\hline ${R}\\,(\\text{ref})&-&-&\\un{(mr)_${R}}&0&0&\\un{?}\\\\ ${p.rows
    .map((r) => `${r.id}&\\kn{${num(r.m)}}&\\kn{${num(r.r)}}&${num(r.m * r.r)}&\\kn{${num(d(r.x))}}&${num(r.m * r.r * d(r.x))}&\\kn{${r.ang}^\\circ}`)
    .join('\\\\ ')}\\\\ ${O}&-&-&\\un{(mr)_${O}}&${num(L)}&\\un{${num(L)}(mr)_${O}}&\\un{?}\\end{array}`;
  const v = (scale: 'mrd' | 'mr', flip: boolean): VisVec[] =>
    rows.map((r) => {
      const m = r.mr * (scale === 'mrd' ? d(r.x) : 1);
      return { id: r.id, mag: Math.abs(m), ang: m < 0 && flip ? r.ang + 180 : r.ang, fromAng: r.ang, label: `${r.id} ${num(Math.abs(m))}`, role: m < 0 && !flip ? 'ghost' : 'known' };
    });
  const oC: VisVec = { id: O, mag: mag(s.other) * L, ang: ang(s.other), label: `${O} ${num(mag(s.other) * L)}`, role: 'unknown' };
  const oF: VisVec = { id: O, mag: mag(s.other), ang: ang(s.other), label: `${O} ${num(mag(s.other))}`, role: 'known' };
  const rF: VisVec = { id: R, mag: mag(s.ref), ang: ang(s.ref), label: `${R} ${num(mag(s.ref))}`, role: 'unknown' };
  const comp = (axis: 'x' | 'y', withD: boolean) => {
    const f = axis === 'x' ? '\\cos' : '\\sin';
    return rows.map((r) => `${par(r.mr * (withD ? d(r.x) : 1))}${f}${r.ang}^\\circ`).reduce((t, x, i) => t + (i === 0 ? '' : i % 2 === 0 ? '\\\\ &\\quad + ' : ' + ') + x, '');
  };
  const terms = (axis: 'x' | 'y', withD: boolean) => rows.map((r) => polar(r.mr * (withD ? d(r.x) : 1), r.ang)[axis]);
  const arm = (axis: 'x' | 'y') => rows.reduce((t, r) => t + polar(r.mr * (L - d(r.x)), r.ang)[axis], 0), ax = Math.abs(s.ref.x) > Math.abs(s.ref.y) ? 'x' : 'y';
  const check = `\\text{Check about } ${O}:\\ ${num(L)}(${num(s.ref[ax])}) ${arm(ax) < 0 ? '-' : '+'} ${num(Math.abs(arm(ax)))} \\approx 0\\ \\checkmark`;
  const removed = p.rows.some((r) => r.m < 0);

  const out: Scene[] = [
    {
      title: 'Set up the mr–d table', op: 'Read',
      why: `${p.bearings ? '**Type 2: force on the bearings.** Include every unbalanced plane and both bearings; ignore planes that are already balanced.' : '**Type 1: balance the shaft.** Include every unbalanced plane and the two correction planes; ignore the bearings.'} Plane ${R} is the reference: its distance is zero, so its unknown disappears from the couple equation and only one unknown (${O}) is left. ${removed ? 'Removed mass is written as **negative**.' : ''}${far ? ` Distances on the far side of ${R} are negative too.` : ''}`,
      tex: [table], visual: { k: 'shaft', planes: p.planes, from: R, highlight: [...rows.map((r) => r.id), ...(p.bearings ? [] : [O])] },
    },
    {
      title: cd.some((q) => q.c < 0) ? 'Draw the vectors, flipping the negative ones' : 'Draw the couple vectors', op: 'Interpret',
      why: far && !removed ? 'A plane on the far side of the reference has a negative $d$, so its $mrd$ is negative. A negative vector at $\\theta$ is a positive one at $\\theta + 180^\\circ$: watch it swing round.' : removed ? 'Taking material away at an angle leaves the opposite side heavier. A negative $mr$ at $\\theta$ is therefore the same as a positive $mr$ at $\\theta + 180^\\circ$: watch that vector swing round.' : 'Each vector has length $mrd$ and points at its own angle.',
      tex: cd.filter((q) => q.c < 0).map((q) => `${q.id}:\\quad mrd = ${num(q.c)}\\,\\angle ${q.ang}^\\circ \\;\\equiv\\; +${num(-q.c)}\\,\\angle ${(q.ang + 180) % 360}^\\circ`).concat(cd.some((q) => q.c < 0) ? [] : ['\\sum mrd = 0\\ \\text{must hold in both } x \\text{ and } y']),
      visual: { k: 'vec', vectors: v('mrd', true) },
    },
    {
      title: 'Couple balance, horizontal', op: 'Substitute',
      why: `The shaft must have no net couple about ${R}. Every $mrd$ vector is split into its horizontal part with cosine. $\\omega^2$ multiplies every term, so it cancels and can wait until the end.`,
      tex: [`\\sum (mrd)_x = 0`, `\\begin{aligned}&${comp('x', true)} + \\un{${num(L)}(mr)_{${O}x}} = 0\\end{aligned}`, `${plus(terms('x', true))} + \\un{${num(L)}(mr)_{${O}x}} = 0`, `\\an{(mr)_{${O}x} = ${num(s.other.x)}\\ \\text{kg m}}`],
      visual: { k: 'vec', vectors: v('mrd', true), chain: true, caption: 'Tip to tail: the polygon does not close yet' },
    },
    {
      title: 'Couple balance, vertical', op: 'Substitute',
      why: 'Same idea with sine. Keep the table sign of each $mr$; do not flip the angle **and** keep the minus sign, or you cancel the effect twice.',
      tex: [`\\sum (mrd)_y = 0`, `\\begin{aligned}&${comp('y', true)} + \\un{${num(L)}(mr)_{${O}y}} = 0\\end{aligned}`, `${plus(terms('y', true))} + \\un{${num(L)}(mr)_{${O}y}} = 0`, `\\an{(mr)_{${O}y} = ${num(s.other.y)}\\ \\text{kg m}}`],
      visual: { k: 'vec', vectors: [...v('mrd', true), oC], chain: true, caption: `The ${what} vector closes the couple polygon` },
    },
    {
      title: `Combine into (mr) at ${O}`, op: 'Combine',
      why: 'Perpendicular components combine by Pythagoras. The arctangent only gives the acute angle, so look at the signs of $x$ and $y$ to choose the quadrant.',
      tex: [`(mr)_${O} = \\sqrt{${par(s.other.x)}^2 + ${par(s.other.y)}^2} = \\an{${num(mag(s.other))}\\ \\text{kg m}}`, ...(mag(s.other) > 1e-9 ? [signs(s.other), quadText(s.other)] : [])],
      visual: { k: 'vec', vectors: [...v('mrd', true), oC], chain: true },
    },
    {
      title: 'Force balance at the reference plane', op: 'Substitute',
      why: `With ${O} known, the sum of all $mr$ vectors must also vanish. No distances now: this is a force balance, so ${R} reappears.`,
      tex: [
        `\\begin{aligned}\\sum (mr)_x = 0:\\\\ &${plus([...terms('x', false), s.other.x])} + \\un{(mr)_{${R}x}} = 0\\end{aligned}`, `\\an{(mr)_{${R}x} = ${num(s.ref.x)}\\ \\text{kg m}}`,
        `\\begin{aligned}\\sum (mr)_y = 0:\\\\ &${plus([...terms('y', false), s.other.y])} + \\un{(mr)_{${R}y}} = 0\\end{aligned}`, `\\an{(mr)_{${R}y} = ${num(s.ref.y)}\\ \\text{kg m}}`,
      ],
      visual: { k: 'vec', vectors: [...v('mr', true), oF, rF], chain: true, caption: `The ${R} vector closes the force polygon` },
    },
    {
      title: `Combine into (mr) at ${R}`, op: 'Combine', why: `Pythagoras for the size, signs of the components for the quadrant. Then check: moments about ${O} never used the value you have just found, so they must also come to zero.`,
      tex: [`(mr)_${R} = \\sqrt{${par(s.ref.x)}^2 + ${par(s.ref.y)}^2} = \\an{${num(mag(s.ref))}\\ \\text{kg m}}`, signs(s.ref), quadText(s.ref), check],
      visual: { k: 'vec', vectors: [...v('mr', true), oF, rF], chain: true },
    },
  ];
  if (p.bearings)
    out.push(
      {
        title: 'Convert the speed', op: 'Convert', why: '$F = mr\\omega^2$ only gives newtons when $\\omega$ is in rad/s. One revolution is $2\\pi$ rad and one minute is 60 s.',
        tex: [`\\omega = \\cv{\\frac{2\\pi}{60}} \\times \\kn{${p.N}} = \\an{${num(s.w)}\\ \\text{rad/s}}`],
        visual: { k: 'wheel', mr: `${num(mag(s.other))} kg·m`, f: `${num(s.w)} rad/s` },
      },
      {
        title: 'Dynamic force on each bearing', op: 'Calculate',
        why: 'The balance equation gives the force acting **on the shaft**. By Newton’s third law the force **on the bearing** is equal and opposite, so add 180° to the direction.',
        tex: [
          `F_${O} = \\kn{${num(mag(s.other))}} \\times \\kn{${num(s.w)}}^2 = \\an{${num(s.F_other)}\\ \\text{N}}\\ \\text{at } ${degs((ang(s.other) + 180) % 360)}^\\circ \\text{ on the bearing}`,
          `F_${R} = \\kn{${num(mag(s.ref))}} \\times \\kn{${num(s.w)}}^2 = \\an{${num(s.F_ref)}\\ \\text{N}}\\ \\text{at } ${degs((ang(s.ref) + 180) % 360)}^\\circ \\text{ on the bearing}`,
        ],
        visual: { k: 'vec', vectors: [{ id: O, mag: s.F_other, ang: ang(s.other) + 180, label: `${O} ${num(s.F_other)} N`, role: 'answer' }, { id: R, mag: s.F_ref, ang: ang(s.ref) + 180, label: `${R} ${num(s.F_ref)} N`, role: 'answer' }], caption: 'Forces acting on the bearings' },
      },
    );
  return out;
}

/* ---------- reciprocating engines ---------- */
export interface VProblem { m: number; stroke: number; rod: number; N: number; cranks: number[] }
export const V_PHIS = [-60, 60];
export function solveV(p: VProblem) {
  const r = p.stroke / 2, n = p.rod / r, w = omega(p.N), F = p.m * r * w * w;
  const at = (th: number) => {
    const c = { PD: crankResultant('PD', V_PHIS, th, n).y, PR: crankResultant('PR', V_PHIS, th, n).y, SD: crankResultant('SD', V_PHIS, th, n).y, SR: crankResultant('SR', V_PHIS, th, n).y };
    return { ...c, primary: c.PD + c.PR, secondary: c.SD + c.SR, total: c.PD + c.PR + c.SD + c.SR };
  };
  const c0 = at(0), c180 = at(180);
  const planes = p.cranks.map((c, i) => ({ name: String.fromCharCode(65 + i), crank: c, F: (c === 0 ? c0 : c180).total * F }));
  const mid = (planes.length - 1) / 2;
  return { r, n, w, F, c0, c180, planes, net: planes.reduce((s, q) => s + q.F, 0), couple: planes.reduce((s, q, i) => s + q.F * (i - mid), 0) };
}
const dirn = (x: number) => (Math.abs(x) < 1e-6 ? '' : x > 0 ? '\\ (\\uparrow)' : '\\ (\\downarrow)');

export function vScenes(p: VProblem): Scene[] {
  const s = solveV(p), n0 = p.cranks.filter((c) => c === 0).length, n1 = p.cranks.length - n0, nn = num(s.n);
  const vis = (kind: 'PD' | 'PR' | 'SD' | 'SR' | 'layout', theta: number, caption?: string): Visual => ({ k: 'crank', phis: V_PHIS, theta, n: s.n, kind, caption });
  return [
    { title: 'Geometry from the stroke', op: 'Read', why: 'The piston travels from top to bottom while the crank turns half a revolution, so stroke is **two** crank radii. Halve it first. Then $n$ tells you how large the secondary forces are.', tex: [`r = \\frac{\\text{stroke}}{2} = \\frac{\\kn{${num(p.stroke)}}}{2} = \\an{${num(s.r)}\\ \\text{m}}`, `n = \\frac{l}{r} = \\frac{\\kn{${num(p.rod)}}}{${num(s.r)}} = \\an{${nn}}`], visual: vis('layout', 0, 'One crank, two cylinders at 60° each side') },
    { title: 'Force scale mrω²', op: 'Calculate', why: 'Every imaginary crank carries a fraction of this one number. Work it out once and carry the fractions.', tex: [`\\omega = \\cv{\\frac{2\\pi}{60}}\\times\\kn{${p.N}} = ${num(s.w)}\\ \\text{rad/s}`, `mr\\omega^2 = \\kn{${num(p.m)}}\\times${num(s.r)}\\times${num(s.w)}^2 = \\an{${num(s.F)}\\ \\text{N}}`] },
    { title: 'Primary direct, crank at 0°', op: 'Interpret', why: 'The primary direct crank **is** the real crank position, whichever cylinder you look at. Both cylinders share the crank, so the two halves line up.', tex: [`F_{PD} = 2\\left(\\tfrac12 mr\\omega^2\\right) = \\an{mr\\omega^2}\\ (\\uparrow)`], visual: vis('PD', 0) },
    { title: 'Primary reverse, crank at 0°', op: 'Interpret', why: 'Mirror the real crank in each cylinder’s own centre line. For a line at 60°, the mirror image of vertical sits 120° from vertical. The sideways parts cancel; the downward parts add.', tex: ['2\\varphi - \\theta = 2(\\pm60^\\circ) - 0 = \\pm120^\\circ', `F_{PR} = -2\\left(\\tfrac12 mr\\omega^2\\cos60^\\circ\\right) = \\an{-\\tfrac12 mr\\omega^2}\\ (\\downarrow)`], visual: vis('PR', 0) },
    { title: 'Secondary direct, crank at 0°', op: 'Interpret', why: 'Measure the crank angle **from the cylinder line**, double it, and mark it in the direction of rotation. Each secondary crank carries $mr\\omega^2/2n$.', tex: ['2\\theta - \\varphi = 0 - (\\pm60^\\circ) = \\mp60^\\circ', `F_{SD} = 2\\left(\\tfrac{1}{2(${nn})} mr\\omega^2\\cos60^\\circ\\right) = \\an{${num(s.c0.SD)}\\,mr\\omega^2}\\ (\\uparrow)`], visual: vis('SD', 0) },
    { title: 'Secondary reverse, crank at 0°', op: 'Interpret', why: 'Mirror each secondary direct crank in its cylinder line. Here both land pointing straight down.', tex: ['3\\varphi - 2\\theta = 3(\\pm60^\\circ) - 0 = \\pm180^\\circ', `F_{SR} = -2\\left(\\tfrac{1}{2(${nn})} mr\\omega^2\\right) = \\an{${num(s.c0.SR)}\\,mr\\omega^2}\\ (\\downarrow)`], visual: vis('SR', 0) },
    { title: 'Add up a 0° crank plane', op: 'Combine', why: 'Primary with primary, secondary with secondary, up positive.', tex: [`F_P = \\left(1 - \\tfrac12\\right)mr\\omega^2 = 0.5\\times${num(s.F)} = \\an{${num(s.c0.primary * s.F)}\\ \\text{N}}${dirn(s.c0.primary)}`, `F_S = \\left(${num(s.c0.SD)} ${num(s.c0.SR)}\\right)mr\\omega^2 = \\an{${num(s.c0.secondary * s.F)}\\ \\text{N}}${dirn(s.c0.secondary)}`, `F_{0^\\circ} = \\an{${num(s.c0.total * s.F)}\\ \\text{N}}${dirn(s.c0.total)}`], visual: vis('layout', 0) },
    { title: 'Repeat for a 180° crank plane', op: 'Interpret', why: 'Turning the crank by 180° reverses both primary forces. The secondary cranks turn by $2\\times180^\\circ = 360^\\circ$, back to where they were, so the secondary force **does not change sign**.', tex: [`F_P = \\an{${num(s.c180.primary * s.F)}\\ \\text{N}}${dirn(s.c180.primary)}`, `F_S = \\an{${num(s.c180.secondary * s.F)}\\ \\text{N}}${dirn(s.c180.secondary)}`, `F_{180^\\circ} = \\an{${num(s.c180.total * s.F)}\\ \\text{N}}${dirn(s.c180.total)}`], visual: vis('PD', 180, 'Crank now at 180°') },
    {
      title: 'Whole engine: net force and couple', op: 'Combine',
      why: Math.abs(s.couple) < 1e-6 * s.F ? 'Lay the plane forces along the shaft. They are symmetrical about the middle plane, so their moments cancel in pairs: a net force remains but no couple.' : 'Lay the plane forces along the shaft. They are **not** symmetrical about the middle, so a couple remains as well as a net force.',
      tex: [`F_{net} = ${n0}(${num(s.c0.total * s.F)}) + ${n1}(${num(s.c180.total * s.F)}) = \\an{${num(s.net)}\\ \\text{N}}${dirn(s.net)}`, Math.abs(s.couple) < 1e-6 * s.F ? '\\sum M_{\\text{mid plane}} = \\an{0}' : `\\sum M_{\\text{mid}} = \\an{${num(Math.abs(s.couple))}\\,d\\ \\text{N m}}\\ (d = \\text{crank spacing})`],
      visual: { k: 'engine', planes: s.planes },
    },
  ];
}

export interface RadialProblem { m: number; stroke: number; rod: number; N: number; cyl: number }
export const radialPhis = (k: number) => Array.from({ length: k }, (_, i) => (360 / k) * i);
export function solveRadial(p: RadialProblem) {
  const r = p.stroke / 2, n = p.rod / r, w = omega(p.N), F = p.m * r * w * w, phis = radialPhis(p.cyl);
  const R = (k: 'PD' | 'PR' | 'SD' | 'SR') => mag(crankResultant(k, phis, 0, n)) * F;
  return { r, n, w, F, phis, PD: R('PD'), PR: R('PR'), SD: R('SD'), SR: R('SR') };
}
export function radialScenes(p: RadialProblem): Scene[] {
  const s = solveRadial(p), nn = num(s.n), k = p.cyl, sr = s.SR > 1e-6 * s.F;
  const angs = (f: 2 | -1 | 3) => `${{ 2: '2\\varphi', [-1]: '-\\varphi', 3: '3\\varphi' }[f]} = ${s.phis.map((x) => `${(((f * x) % 360) + 360) % 360}^\\circ`).join(',\\ ')}`;
  const vis = (kind: 'PD' | 'PR' | 'SD' | 'SR' | 'layout'): Visual => ({ k: 'crank', phis: s.phis, theta: 0, n: s.n, kind });
  return [
    { title: 'Geometry and speed', op: 'Convert', why: 'Halve the stroke, find $n$, and convert the speed to rad/s before anything else.', tex: [`r = \\frac{\\kn{${num(p.stroke)}}}{2} = \\an{${num(s.r)}\\ \\text{m}},\\qquad n = \\frac{\\kn{${num(p.rod)}}}{${num(s.r)}} = \\an{${nn}}`, `\\omega = \\cv{\\frac{2\\pi}{60}}\\times\\kn{${p.N}} = \\an{${num(s.w)}\\ \\text{rad/s}}`], visual: vis('layout') },
    { title: 'Force scale for one cylinder', op: 'Calculate', why: 'All cylinders share the same reciprocating mass, crank radius and speed.', tex: [`mr\\omega^2 = \\kn{${num(p.m)}}\\times${num(s.r)}\\times${num(s.w)}^2 = \\an{${num(s.F)}\\ \\text{N}}`] },
    { title: 'Primary direct cranks', op: 'Interpret', why: `There is only one real crank, so all ${k} primary direct cranks lie exactly on it. Nothing cancels.`, tex: [`F_{PD} = ${k}\\left(\\frac{mr\\omega^2}{2}\\right) = ${k}\\left(\\frac{${num(s.F)}}{2}\\right) = \\an{${num(s.PD)}\\ \\text{N}}`], visual: vis('PD') },
    { title: 'Primary reverse cranks', op: 'Interpret', why: `Mirror the crank in each cylinder line. The image for a cylinder at $\\varphi$ sits at $2\\varphi$, so the ${k} arrows spread evenly round the circle and close to zero.`, tex: [angs(2), `F_{PR} = \\sum \\frac{mr\\omega^2}{2} = \\an{0}\\ \\text{(balanced)}`], visual: vis('PR') },
    { title: 'Secondary direct cranks', op: 'Interpret', why: 'Double the crank angle measured from each cylinder line. Again the arrows spread evenly.', tex: [angs(-1), `F_{SD} = \\sum \\frac{mr\\omega^2}{2n} = \\an{0}\\ \\text{(balanced)}`], visual: vis('SD') },
    { title: 'Secondary reverse cranks', op: 'Interpret', why: sr ? `Mirror the secondary direct cranks in the cylinder lines. With ${k} cylinders they all land on the **same** line, so they add instead of cancelling. This is why you must draw all four diagrams.` : 'Mirror the secondary direct cranks in the cylinder lines. Check the picture rather than assuming: they also cancel here.', tex: [angs(3), sr ? `F_{SR} = ${k}\\left(\\frac{mr\\omega^2}{2n}\\right) = ${k}\\left(\\frac{${num(s.F)}}{2(${nn})}\\right) = \\an{${num(s.SR)}\\ \\text{N}}` : `F_{SR} = \\sum \\frac{mr\\omega^2}{2n} = \\an{0}\\ \\text{(balanced)}`], visual: vis('SR') },
    { title: 'Conclusion', op: 'Interpret', why: 'Every connecting rod works on **one crank in one plane**. With no distance between planes there is no moment arm, so no inertia couple can exist.', tex: sr ? [`F = F_{PD} + F_{SR} = ${num(s.PD)} + ${num(s.SR)} = \\an{${num(s.PD + s.SR)}\\ \\text{N}}`, '\\text{couple} = 0'] : [`F_{unbalanced} = F_{PD} = \\an{${num(s.PD)}\\ \\text{N along the crank}}`, `F_S = 0, \\qquad \\text{couple} = 0`], visual: vis('PD') },
  ];
}

export interface InlineProblem { m: number; r: number; rod: number; N: number; d: number; order: number[]; strokes: 2 | 4 }
export function solveInline(p: InlineProblem) {
  const a = analyseInline(p.order, p.strokes, p.d), n = p.rod / p.r, w = omega(p.N), mr = p.m * p.r, k = mr * w * w;
  return { a, n, w, mr, FP: mag(a.FP) * k, FS: (mag(a.FS) * k) / n, MP: mag(a.MP) * k, MS: (mag(a.MS) * k) / n };
}
export function inlineScenes(p: InlineProblem): Scene[] {
  const s = solveInline(p), { a, mr } = s, N = p.order.length;
  const planes: ShaftPlane[] = [...a.cyl.map((c) => ({ id: String(c.id), x: c.d, kind: 'disc' as const })), { id: 'ref', x: 0, kind: 'ref' as const }];
  /** One arrow per direction, labelled with the cylinders that share it. */
  const arrows = (k: 1 | 2, couple: boolean): VisVec[] => {
    const g = new Map<number, { ids: number[]; v: number }>();
    for (const c of a.cyl) { const v = mr * (couple ? c.d : 1), t = Math.round(((k * c.th + (v < 0 ? 180 : 0)) % 360) * 1000) / 1000, q = g.get(t) ?? { ids: [], v: 0 }; q.ids.push(c.id); q.v += Math.abs(v); g.set(t, q); }
    return [...g].map(([t, q]) => ({ id: `${k}${couple}${t}`, mag: q.v, ang: t, label: `${q.ids.join(',')}: ${num(q.v)}`, role: 'known' as const }));
  };
  const sums = (k: 1 | 2, couple: boolean, v: Vec) => (['x', 'y'] as const).map((ax) => {
    const f = ax === 'x' ? '\\cos' : '\\sin', per = couple ? 2 : 3, t = a.cyl.map((c) => `${couple ? par(mr * c.d) : ''}${f}${degs((k * c.th) % 360)}^\\circ`).reduce((q, x, i) => q + (i === 0 ? '' : i % per === 0 ? '\\\\ &\\quad + ' : ' + ') + x, '');
    return `\\begin{aligned}\\sum(${couple ? 'mrd' : 'mr'})_${ax} &= ${couple ? t : `${num(mr)}(${t})`}\\\\ &= ${num(v[ax] * mr)}\\end{aligned}`;
  });
  const end = (sym: string, tot: number, v: Vec, sec: boolean, u: string) => tot < 1e-6 ? `${sym} = \\an{0}\\ \\text{(balanced)}` : `${sym} = ${num(mag(v) * mr)}\\times${sec ? `\\frac{${num(s.w)}^2}{${num(s.n)}}` : `${num(s.w)}^2`} = \\an{${num(tot)}\\ \\text{${u}}}`;
  return [
    { title: 'Angle between firings', op: 'Read', why: p.strokes === 4 ? 'A **four-stroke** cycle takes two revolutions, 720°. The cylinders fire at equal intervals within it.' : 'A **two-stroke** cycle takes one revolution, 360°. The cylinders fire at equal intervals within it.', tex: [`\\theta = \\frac{${p.strokes * 180}^\\circ}{\\kn{${N}}} = \\an{${degs(a.interval)}^\\circ}`, `n = \\frac{l}{r} = \\frac{\\kn{${num(p.rod)}}}{\\kn{${num(p.r)}}} = \\an{${num(s.n)}}`], visual: { k: 'shaft', planes } },
    { title: 'Crank angle of each cylinder', op: 'Interpret', why: `Walk through the firing order ${p.order.join('–')}, not 1, 2, 3. Each cylinder in turn is one interval further on. For the secondary cranks double every angle.`, tex: [`\\begin{array}{c|${p.order.map(() => 'c').join('|')}}\\text{Fires}&${p.order.map((c) => `\\kn{${c}}`).join('&')}\\\\\\hline \\theta&${p.order.map((_, i) => `${degs((i * a.interval) % 360)}^\\circ`).join('&')}\\\\ 2\\theta&${p.order.map((_, i) => `${degs((2 * i * a.interval) % 360)}^\\circ`).join('&')}\\end{array}`], visual: { k: 'vec', vectors: arrows(1, false), caption: 'Primary cranks; the numbers are cylinders' } },
    { title: 'Table about the middle plane', op: 'Read', why: 'In-line engines are treated like a shaft with several unbalanced planes. Nothing is unknown at a bearing here, so use the **plane of symmetry** as reference: left is negative, right is positive.', tex: [`\\begin{array}{c|c|c|c|c|c}\\text{Cyl.}&mr&d&mrd&\\theta&2\\theta\\\\\\hline ${a.cyl.map((c) => `${c.id}&${num(mr)}&${num(c.d)}&${num(mr * c.d)}&${degs(c.th % 360)}^\\circ&${degs((2 * c.th) % 360)}^\\circ`).join('\\\\ ')}\\end{array}`], visual: { k: 'shaft', planes, from: 'ref', highlight: a.cyl.map((c) => String(c.id)) } },
    { title: 'Primary force', op: 'Substitute', why: 'Add the $mr$ vectors at angle $\\theta$. If they are spread evenly they cancel.', tex: [...sums(1, false, a.FP), end('F_P', s.FP, a.FP, false, 'N')], visual: { k: 'vec', vectors: arrows(1, false), caption: 'mr at θ' } },
    { title: 'Secondary force', op: 'Substitute', why: `Same vectors at $2\\theta$, and the result is divided by $n$. ${s.FS > 1e-6 ? 'Here doubling brings the cranks onto the same line, so nothing cancels.' : 'They still cancel here.'}`, tex: [...sums(2, false, a.FS), end('F_S', s.FS, a.FS, true, 'N')], visual: { k: 'vec', vectors: arrows(2, false), caption: 'mr at 2θ' } },
    { title: 'Primary couple', op: 'Substitute', why: 'Now use $mrd$ at $\\theta$. A cylinder left of the middle has negative $d$, so its arrow points the opposite way to its crank.', tex: [...sums(1, true, a.MP), end('M_P', s.MP, a.MP, false, 'N m')], visual: { k: 'vec', vectors: arrows(1, true), caption: 'mrd at θ, negative values turned round' } },
    { title: 'Secondary couple', op: 'Substitute', why: 'Finally $mrd$ at $2\\theta$, divided by $n$.', tex: [...sums(2, true, a.MS), end('M_S', s.MS, a.MS, true, 'N m')], visual: { k: 'vec', vectors: arrows(2, true), caption: 'mrd at 2θ, negative values turned round' } },
    { title: 'State the degree of balance', op: 'Interpret', why: '“Investigate the balance” means you must report all **four** results, including the zeros.', tex: [`F_P = \\an{${num(s.FP)}\\ \\text{N}},\\qquad F_S = \\an{${num(s.FS)}\\ \\text{N}}`, `M_P = \\an{${num(s.MP)}\\ \\text{N m}},\\qquad M_S = \\an{${num(s.MS)}\\ \\text{N m}}`], visual: { k: 'shaft', planes } },
  ];
}

/* ---------- flywheels ---------- */
export interface FlyProblem { segs: Seg[]; type: 1 | 2; N: number; alpha: number; Im: number; rho: number; ratio: number; /** inertia already fitted: find α instead of I */ I0?: number; perHour?: number; tIndex?: number }
export function solveFly(p: FlyProblem) {
  const a = analyseTorque(p.segs, p.type), w = omega(p.N), bE = a.fluct * w, al = p.I0 ? bE / (p.I0 * w * w) : p.alpha, I = p.I0 ?? flywheelInertia(bE, p.alpha, w), If = I - p.Im;
  const r = discRadius(If, p.rho, p.ratio);
  return { a, w, bE, al, I, If, r, t: r / p.ratio, P: a.mean * w };
}
const segTex = (g: Seg) => (g.T0 === g.T1 ? `${par(g.T0)}(${num(g.dt)})` : `\\tfrac12(${num(g.T0)} + ${par(g.T1)})(${num(g.dt)})`);

export function flyScenes(p: FlyProblem): Scene[] {
  const s = solveFly(p), a = s.a;
  const rt = p.ratio === 1 ? 'r' : `\\tfrac{r}{${num(p.ratio)}}`;
  const T = (o: { mean?: boolean; shade?: 'work' | 'lobes'; energy?: boolean }): Visual => ({ k: 'torque', segs: p.segs, type: p.type, ...o });
  const side = (g: 1 | -1) => a.lobes.filter((l) => l.sign === g).reduce((t, l) => t + l.area, 0), top = a.energy.find((e) => e.e === a.max)!, low = a.energy.find((e) => e.e === a.min)!;
  const out: Scene[] = [];
  out.push({
    title: 'Type of system and cycle time', op: 'Read',
    why: p.type === 1 ? '**Type 1: variable input, constant output.** The diagram is the torque being supplied, so where it is above the mean the flywheel **stores** energy.' : '**Type 2: constant input, variable output.** The diagram is the torque the machine demands, so where it is above the mean the flywheel **gives up** energy.',
    tex: p.perHour ? [`T_{cycle} = \\frac{\\cv{3600}}{\\kn{${p.perHour}}} = \\an{${num(a.T)}\\ \\text{s}}`, `t = ${num(a.T)} - (${p.segs.filter((_, i) => i !== p.tIndex).map((g) => num(g.dt)).join(' + ')}) = \\an{${num(p.segs[p.tIndex!].dt)}\\ \\text{s}}`] : [`T_{cycle} = ${p.segs.map((g) => num(g.dt)).join(' + ')} = \\an{${num(a.T)}\\ \\text{s}}`],
    visual: T({}),
  });
  out.push({
    title: 'Mean torque from equal areas', op: 'Substitute',
    why: 'Over one cycle the constant torque must do the same work as the varying one. With $\\theta = \\omega t$, the area under each graph is work and $\\omega$ cancels from every term.',
    tex: [`T_{mean}(\\omega T) = \\int T\\,d\\theta`, `\\begin{aligned}T_{mean}(${num(a.T)}\\omega) = \\big[&${wrap(p.segs.map(segTex))}\\big]\\omega\\end{aligned}`, `T_{mean} = \\frac{${num(a.work)}}{${num(a.T)}} = \\an{${num(a.mean)}\\ \\text{N m}}`],
    visual: T({ mean: true, shade: 'work' }),
  });
  if (a.crossings.length)
    out.push({
      title: 'Where the ramp crosses the mean', op: 'Calculate',
      why: 'Areas must be split exactly where the torque line cuts $T_{mean}$. The ramp is a straight line, so similar triangles give the crossing time.',
      tex: a.crossings.map((c) => { const g = p.segs[c.seg]; return `\\frac{t_x}{${num(g.dt)}} = \\frac{${num(a.mean)} - ${par(g.T0)}}{${num(g.T1)} - ${par(g.T0)}}\\ \\Rightarrow\\ t_x = \\an{${num(c.dtBefore)}\\ \\text{s}}`; }),
      visual: T({ mean: true }),
    });
  out.push({
    title: 'Areas above and below the mean', op: 'Calculate',
    why: 'Each shaded block is energy the flywheel must absorb (+) or return (−). Heights are measured **from the mean line**, not from zero. The two totals must match before you go on.',
    tex: [...a.lobes.map((l, i) => `\\begin{aligned}${String.fromCharCode(97 + i)} &= ${wrap(l.pieces.map((q) => (q.a === q.b ? `${num(q.a)}(${num(q.dt)})` : `\\tfrac12(${num(q.a)} + ${num(q.b)})(${num(q.dt)})`)))}\\\\ &= ${num(l.area)}\\,\\omega\\ \\text{(${l.sign > 0 ? 'stored, }+\\text{' : 'released, }-\\text{'})}\\end{aligned}`), `\\text{Check: stored } ${num(side(1))}\\omega = \\text{released } ${num(side(-1))}\\omega\\ \\checkmark`],
    visual: T({ mean: true, shade: 'lobes' }),
  });
  out.push({
    title: 'Energy at each crossing', op: 'Calculate',
    why: 'Start with energy $U$ at A and add the signed areas one after another. The last point must return to $U$; if it does not, an area is wrong.',
    tex: [`E_A = U`, ...a.energy.slice(1).map((e, i) => `E_${e.name} = E_${a.energy[i].name} ${a.lobes[i].sign > 0 ? '+' : '-'} ${num(a.lobes[i].area)}\\omega = U ${Math.abs(e.e) < 1e-9 ? '' : (e.e > 0 ? '+ ' : '- ') + num(Math.abs(e.e)) + '\\omega'}`)],
    visual: T({ mean: true, shade: 'lobes', energy: true }),
  });
  out.push({
    title: 'Maximum fluctuation of energy', op: 'Combine',
    why: 'Take the highest energy minus the lowest energy. Do **not** add up all the positive areas: that only works when there is a single block each side.',
    tex: [`\\beta E = E_{max} - E_{min} = \\left[${num(a.max)} - ${par(a.min)}\\right]\\omega = ${num(a.fluct)}\\,\\omega`, `\\omega = \\cv{\\frac{2\\pi}{60}}\\times\\kn{${p.N}} = ${num(s.w)}\\ \\text{rad/s}`, `\\beta E = ${num(a.fluct)}\\times${num(s.w)} = \\an{${num(s.bE)}\\ \\text{J}}`],
    visual: T({ mean: true, shade: 'lobes', energy: true }),
  });
  if (p.I0) out.push({
    title: 'Speed fluctuation from the known inertia', op: 'Rearrange',
    why: 'The flywheel is already fitted, so $I$ is known and $\\alpha$ is the unknown in $\\beta E = I\\alpha\\omega^2$.',
    tex: [`\\un{\\alpha} = \\frac{\\beta E}{I\\,\\omega_{mean}^2} = \\frac{${num(s.bE)}}{\\kn{${num(p.I0)}}\\times${num(s.w)}^2} = \\an{${num(s.al)}}`],
  });
  else out.push({
    title: 'Moment of inertia needed', op: 'Rearrange',
    why: 'The bigger the inertia, the smaller the speed change for the same energy swing. $I$ is the unknown in $\\beta E = I\\alpha\\omega^2$, so divide.',
    tex: [`\\un{I} = \\frac{\\beta E}{\\alpha\\,\\omega_{mean}^2} = \\frac{${num(s.bE)}}{\\kn{${num(p.alpha)}}\\times${num(s.w)}^2} = \\an{${num(s.I)}\\ \\text{kg m}^2}`, ...(p.Im ? [`I_{flywheel} = I_{overall} - I_{machine}`, `I_{flywheel} = ${num(s.I)} - \\kn{${num(p.Im)}} = \\an{${num(s.If)}\\ \\text{kg m}^2}`] : [])],
  });
  if (p.rho) out.push({
    title: 'Size the disc', op: 'Rearrange',
    why: `A solid disc has $I = \\tfrac12 mr^2$ with $m = \\rho\\pi r^2 t$. Replacing $t$ by $${rt}$ leaves $r$ as the only unknown, raised to the **fifth** power.`,
    tex: [`I = \\tfrac12\\,\\rho\\left(\\pi r^2\\cdot ${rt}\\right)r^2 = \\frac{\\rho\\pi r^5}{${num(2 * p.ratio)}}`, `\\un{r} = \\left(\\frac{${num(2 * p.ratio)}\\times${num(s.If)}}{\\kn{${num(p.rho)}}\\,\\pi}\\right)^{1/5} = \\an{${num(s.r)}\\ \\text{m}}`, `\\un{t} = ${rt} = \\an{${num(s.t)}\\ \\text{m}}`],
    visual: { k: 'disc', r: s.r, t: s.t },
  });
  out.push({
    title: 'Highest and lowest speed', op: 'Combine',
    why: `If the question also asks for the speeds, write two equations: the difference from $\\alpha$ and the sum from the mean. Add them for the maximum, subtract for the minimum. The shaft is fastest at ${top.name} (most energy) and slowest at ${low.name} (least energy).`,
    tex: [`\\omega_{max} - \\omega_{min} = \\alpha\\,\\omega_{mean} = ${num(s.al * s.w)}\\quad(1)`, `\\omega_{max} + \\omega_{min} = 2\\,\\omega_{mean} = ${num(2 * s.w)}\\quad(2)`, `\\frac{(1)+(2)}{2}:\\ \\omega_{max} = \\an{${num(s.w * (1 + s.al / 2))}\\ \\text{rad/s}} = ${num(p.N * (1 + s.al / 2))}\\ \\text{rpm}`, `\\frac{(2)-(1)}{2}:\\ \\omega_{min} = \\an{${num(s.w * (1 - s.al / 2))}\\ \\text{rad/s}} = ${num(p.N * (1 - s.al / 2))}\\ \\text{rpm}`],
    visual: T({ mean: true, shade: 'lobes', energy: true }),
  });
  return out;
}
