/** Worked examples from the lecture notes, recalculated by the engine. Where a slide has a slip, sources.ts records it. */
import { ang, mag, omega, staticReactions } from '../engine/mechanics';
import { degs, num } from '../engine/format';
import { flyScenes, inlineScenes, radialScenes, shaftScenes, solveFly, solveInline, solveRadial, solveShaft, type FlyProblem, type InlineProblem, type RadialProblem, type ShaftProblem } from './solvers';
import type { Scene, Sequence, ShaftPlane } from './types';

/** Final step of every balancing problem: mr divided by the given radius. */
export function massScene(p: ShaftProblem, rRef: number, rOther: number, planes: ShaftPlane[]): Scene {
  const s = solveShaft(p), one = (id: string, v: typeof s.ref, r: number) => `\\un{m_${id}} = \\frac{(mr)_${id}}{r} = \\frac{${num(mag(v))}}{\\kn{${num(r)}}} = \\an{${num(mag(v) / r)}\\ \\text{kg}}\\ \\text{at } ${degs(ang(v))}^\\circ`;
  return { title: 'Turn mr into a mass', op: 'Rearrange', why: 'The balancing radius is given, so divide $mr$ by it. These vectors **are** the masses we add, so the angles are used directly, with no 180° flip.', tex: [one(p.other.id, s.other, rOther), one(p.ref.id, s.ref, rRef)], visual: { k: 'shaft', planes, highlight: [p.other.id, p.ref.id] } };
}

const R1: ShaftPlane[] = [{ id: 'X', x: 0, kind: 'bearing' }, { id: 'A', x: 0.3, kind: 'disc', note: '2 kg' }, { id: 'B', x: 0.9, kind: 'disc', note: 'mB = ?' }, { id: 'C', x: 1.5, kind: 'disc', note: 'mC = ?' }, { id: 'D', x: 2.1, kind: 'disc', note: '1 kg' }, { id: 'Y', x: 2.4, kind: 'bearing' }];
const rows1 = [{ id: 'A', x: 0.3, m: 2, r: 0.3, ang: 90 }, { id: 'D', x: 2.1, m: 1, r: 0.1, ang: 330 }];
export const N1a: ShaftProblem = { rows: rows1, ref: { id: 'B', x: 0.9 }, other: { id: 'C', x: 1.5 }, N: 300, bearings: false, planes: R1 };
export const N1b: ShaftProblem = { rows: rows1, ref: { id: 'X', x: 0 }, other: { id: 'Y', x: 2.4 }, N: 300, bearings: true, planes: R1.map((p) => ({ ...p, note: p.note?.includes('?') ? undefined : p.note })) };
export const rA = 0.2 + 0.1 * Math.tan(Math.PI / 6);
export const N3: ShaftProblem = {
  rows: [{ id: 'A', x: 0.5, m: -0.1, r: rA, ang: 90 }, { id: 'B', x: 0.9, m: -0.05, r: 0.2, ang: 270 }, { id: 'C', x: 1.3, m: -0.15, r: 0.1, ang: 0 }],
  ref: { id: 'L', x: 0 }, other: { id: 'R', x: 1.8 }, N: 0, bearings: false,
  planes: [{ id: 'L', x: 0, kind: 'disc', note: 'mL = ?' }, { id: 'A', x: 0.5, kind: 'disc', note: '−0.1 kg' }, { id: 'B', x: 0.9, kind: 'disc', note: '−0.05 kg' }, { id: 'C', x: 1.3, kind: 'disc', note: '−0.15 kg' }, { id: 'R', x: 1.8, kind: 'disc', note: 'mR = ?' }],
};
const planesF: ShaftPlane[] = [{ id: 'X', x: 0, kind: 'bearing' }, { id: 'A', x: 0.2, kind: 'disc' }, { id: 'B', x: 0.3, kind: 'disc' }, { id: 'C', x: 0.4, kind: 'disc' }, { id: 'D', x: 0.5, kind: 'disc' }, { id: 'Y', x: 0.7, kind: 'bearing' }, { id: 'E', x: 0.9, kind: 'disc' }, { id: 'F', x: 1.1, kind: 'disc' }];
export const N4a: ShaftProblem = { rows: [{ id: 'B', x: 0.3, m: -0.2, r: 0.1, ang: 90 }, { id: 'F', x: 1.1, m: 0.1, r: 0.2, ang: 180 }], ref: { id: 'C', x: 0.4 }, other: { id: 'E', x: 0.9 }, N: 300, bearings: false, planes: planesF.map((p) => ({ ...p, note: { B: '−0.2 kg', F: '+0.1 kg', C: 'mC = ?', E: 'mE = ?' }[p.id] })) };
export const NI4: InlineProblem = { m: 1.8, r: 0.12, rod: 0.24, N: 2400, d: 0.2, order: [1, 3, 4, 2], strokes: 4 };
export const NI6: InlineProblem = { m: 1, r: 0.01, rod: 0.045, N: 2000, d: 0.1, order: [1, 5, 3, 6, 2, 4], strokes: 2 };
export const NR3: RadialProblem = { m: 2, stroke: 0.12, rod: 0.18, N: 2000, cyl: 3 };
export const NF1: FlyProblem = { segs: [{ T0: -10, T1: -10, dt: 0.2 }, { T0: 55, T1: 55, dt: 0.2 }, { T0: -20, T1: -20, dt: 0.1 }, { T0: 0, T1: 60, dt: 0.3 }], type: 1, N: 500, alpha: 0.02, Im: 0, rho: 8500, ratio: 4 };
export const NF2: FlyProblem = { segs: [{ T0: 20, T1: 20, dt: 0.1 }, { T0: 20, T1: 120, dt: 0.2 }, { T0: 20, T1: 20, dt: 0.1 }, { T0: -15, T1: -15, dt: 0.2 }], type: 2, N: 500, alpha: 0, Im: 0, rho: 0, ratio: 1, I0: 3 };
export const NFP: FlyProblem = { segs: [{ T0: 60, T1: 60, dt: 0.2 }, { T0: 60, T1: 80, dt: 0.1 }, { T0: 80, T1: 60, dt: 0.1 }, { T0: 60, T1: 60, dt: 0.2 }, { T0: 60, T1: 100, dt: 0.2 }, { T0: 100, T1: 60, dt: 0.2 }], type: 2, N: 350, alpha: 0.2, Im: 0.432, rho: 7250, ratio: 1 };
export const NFE = [{ T0: 750, T1: 3000, dt: 1 }, { T0: 3000, T1: 3000, dt: 2 }, { T0: 3000, T1: 750, dt: 1 }, { T0: 750, T1: 750, dt: 2 }];

const a1 = solveShaft(N1a), b1 = solveShaft(N1b), s1 = staticReactions([{ x: 0.3, kg: 2 }, { x: 2.1, kg: 1 }], 0, 2.4), c3 = solveShaft(N3), i4 = solveInline(NI4), i6 = solveInline(NI6), r3 = solveRadial(NR3), f1 = solveFly(NF1), f2 = solveFly(NF2), fp = solveFly(NFP);
const loads: ShaftPlane[] = [{ id: 'X', x: 0, kind: 'bearing' }, { id: 'A', x: 0.3, kind: 'disc', load: 2 }, { id: 'D', x: 2.1, kind: 'disc', load: 1 }, { id: 'Y', x: 2.4, kind: 'bearing' }];
const w3 = omega(300), wE = omega(300), bE = 2812.5 * Math.PI, alE = bE / (180 * wE * wE);
const eng = (o: { mean?: boolean; shade?: 'work' | 'lobes'; energy?: boolean }) => ({ k: 'torque' as const, segs: NFE, type: 1 as const, axis: 'pi' as const, ...o });
const mX = 15.95 / w3 ** 2, cx = 0.4 * 0.02 - 0.7 * mX * Math.SQRT1_2, cy = 0.7 * mX * Math.SQRT1_2;

export const NOTE_SEQUENCES: Sequence[] = [
  {
    id: 'seq-n1', notes: true, title: 'Balance a shaft that needs masses between the loads', lesson: 'r3', formulas: ['sum-mrd', 'sum-mr', 'resultant'], source: 'Chapter 5 notes, Example 1(a)',
    problem: 'A shaft carries 2 kg at A (radius 0.3 m, 90°) and 1 kg at D (radius 0.1 m, 330°). Planes A, B, C and D are 0.6 m apart. Find the balancing masses at B (radius 0.25 m) and C (radius 0.2 m).',
    scenes: [...shaftScenes(N1a), massScene(N1a, 0.25, 0.2, R1)], answer: `$m_C = ${num(mag(a1.other) / 0.2)}$ kg at ${degs(ang(a1.other))}°, $m_B = ${num(mag(a1.ref) / 0.25)}$ kg at ${degs(ang(a1.ref))}°.`,
  },
  {
    id: 'seq-n2', notes: true, title: 'Maximum force on each bearing', lesson: 'r4', formulas: ['sum-mrd', 'sum-mr', 'centrifugal', 'static', 'max-total'], source: 'Chapter 5 notes, Example 1(b) and (c)',
    problem: 'The same shaft, before balancing, runs at 300 rpm in bearings X and Y, 2.4 m apart. A is 0.3 m from X and D is 0.3 m from Y. Find the maximum force on each bearing.',
    scenes: [...shaftScenes(N1b),
      { title: 'Static reactions', op: 'Substitute', why: 'Weight acts all the time, whether the shaft turns or not. Take moments about X, then add vertical forces.', tex: ['\\sum M_X = 0:\\quad \\un{R_Y}(2.4) = 2g(0.3) + 1g(2.1)', `R_Y = \\an{${num(s1.right)}\\ \\text{N}}`, `R_X = 3g - ${num(s1.right)} = \\an{${num(s1.left)}\\ \\text{N}}`], visual: { k: 'shaft', planes: loads, highlight: ['A', 'D'] } },
      { title: 'Maximum = static + dynamic', op: 'Combine', why: 'The static force always points down. The dynamic force keeps its size and rotates, so once per turn it also points down. Bearing X is more critical.', tex: [`F_{X,max} = ${num(b1.F_ref)} + ${num(s1.left)} = \\an{${num(b1.F_ref + s1.left)}\\ \\text{N}}`, `F_{Y,max} = ${num(b1.F_other)} + ${num(s1.right)} = \\an{${num(b1.F_other + s1.right)}\\ \\text{N}}`], visual: { k: 'vec', chain: true, vectors: [{ id: 'd', mag: b1.F_ref, ang: 270, label: `dynamic ${num(b1.F_ref)}`, role: 'known' }, { id: 's', mag: s1.left, ang: 270, label: `static ${num(s1.left)}`, role: 'known' }], caption: 'Bearing X at the worst instant' } },
      { title: 'After balancing', op: 'Interpret', why: 'With $m_B$ and $m_C$ fitted there is no dynamic force at any speed. The bearings then carry weight only, including the weight of the two added masses.', tex: ['\\sum mrd = 0,\\ \\sum mr = 0\\ \\Rightarrow\\ \\an{F_{dynamic} = 0}'] }],
    answer: `Bearing X: ${num(b1.F_ref + s1.left)} N. Bearing Y: ${num(b1.F_other + s1.right)} N. The slide prints 622 N and 93.3 N; the syllabus page explains the two slips behind that.`,
  },
  {
    id: 'seq-n3', notes: true, title: 'Mass removed from a bent disc and an offset rim', lesson: 'r3', formulas: ['sum-mrd', 'sum-mr', 'resultant'], source: 'Chapter 5 notes, Example 3 (no answer on the slide)',
    problem: 'Discs L and R are 1.8 m apart. 0.1 kg is removed from the sloping part of disc A at 90°, 0.05 kg from B at 270° (radius 0.2 m) and 0.15 kg from the left rim of C at 0° (radius 0.1 m). Find the balancing masses at L and R, both at radius 0.1 m.',
    scenes: [
      { title: 'Where was the mass really removed?', op: 'Read', why: 'Use the plane and radius of the **hole**, not of the hub. The rim of A slopes at 30° to the shaft and the hole lies 0.1 m further along, so its radius is larger than 0.2 m. The hole in C is in the left rim.', tex: ['r_A = 0.2 + 0.1\\tan30^\\circ = \\an{0.2577\\ \\text{m}}', 'd_A = 0.4 + 0.1 = \\an{0.5\\ \\text{m}}', 'd_B = 0.9\\ \\text{m},\\qquad d_C = 0.9 + 0.4 = \\an{1.3\\ \\text{m}}'], visual: { k: 'shaft', planes: N3.planes, highlight: ['A', 'B', 'C'] } },
      ...shaftScenes(N3), massScene(N3, 0.1, 0.1, N3.planes)],
    answer: `$m_R = ${num(mag(c3.other) / 0.1)}$ kg at ${degs(ang(c3.other))}°, $m_L = ${num(mag(c3.ref) / 0.1)}$ kg at ${degs(ang(c3.ref))}°.`,
  },
  {
    id: 'seq-n4', notes: true, title: 'Working backwards from a known bearing force', lesson: 'r2', formulas: ['centrifugal', 'sum-mrd', 'omega'], source: 'Chapter 5 notes, Final question example (b) (no answer on the slide)',
    problem: 'Six blades sit on a shaft turning at 300 rpm. Bearing X is at 0 and Y at 0.7 m. An unknown mass is removed from blade B (0.3 m from X, radius 0.1 m) and 0.1 kg is added to F (1.1 m from X, radius 0.2 m, 180°). The dynamic force on bearing X is 15.95 N at 315°. Find the mass removed.',
    scenes: [
      { title: 'What is unknown now?', op: 'Read', why: 'The force at X is **given**. The unknowns are Y and the mass at B. Put the reference at Y so that its force disappears.', tex: ['\\kn{F_X = 15.95\\ \\text{N at }315^\\circ},\\qquad \\un{m_B = ?}', '\\text{reference plane: Y}'], visual: { k: 'shaft', planes: planesF.map((p) => ({ ...p, note: { B: 'removed', F: '+0.1 kg' }[p.id] })), highlight: ['B', 'F'] } },
      { title: 'Force back to mr', op: 'Rearrange', why: 'Undo $F = mr\\omega^2$ to get the vector for the table.', tex: [`\\omega = \\cv{\\frac{2\\pi}{60}}\\times\\kn{300} = ${num(w3)}\\ \\text{rad/s}`, `(mr)_X = \\frac{15.95}{${num(w3)}^2} = \\an{${num(mX)}\\ \\text{kg m}}`], visual: { k: 'vec', vectors: [{ id: 'X', mag: 15.95, ang: 315, label: 'on bearing X', role: 'known' }] } },
      { title: 'Direction on the shaft', op: 'Interpret', why: 'The balance equation needs the force on the **shaft**, opposite to the force on the bearing.', tex: ['315^\\circ - 180^\\circ = \\an{135^\\circ}'], visual: { k: 'vec', vectors: [{ id: 'X', mag: 15.95, ang: 135, fromAng: 315, label: 'on the shaft', role: 'answer' }] } },
      { title: 'Couples about Y', op: 'Substitute', why: 'Distances from Y: X is 0.7 m to the left, B is 0.4 m to the left, F is 0.4 m to the right. Take left as positive.', tex: [`\\begin{aligned}x:\\ &0.7(${num(mX)})\\cos135^\\circ + 0.4\\un{(mr)_{Bx}}\\\\ &- 0.4(0.02)\\cos180^\\circ = 0\\end{aligned}`, `\\an{(mr)_{Bx} \\approx ${num(-(cx) / 0.4, 1)}\\approx 0}`, `\\begin{aligned}y:\\ &0.7(${num(mX)})\\sin135^\\circ + 0.4\\un{(mr)_{By}}\\\\ &- 0.4(0.02)\\sin180^\\circ = 0\\end{aligned}`, `\\an{(mr)_{By} = ${num(-cy / 0.4)}\\ \\text{kg m}}`] },
      { title: 'Read the answer', op: 'Interpret', why: 'The unbalance at B points down (270°). Mass was **removed**, so the hole is on the opposite side, at 90°.', tex: [`\\un{m_B} = \\frac{${num(cy / 0.4)}}{\\kn{0.1}} = \\an{${num(cy / 0.04, 2)}\\ \\text{kg, removed at }90^\\circ}`], visual: { k: 'vec', vectors: [{ id: 'B', mag: 1, ang: 270, label: 'heavy side', role: 'known' }, { id: 'h', mag: 1, ang: 90, label: 'hole', role: 'ghost' }] } }],
    answer: '$m_B = 0.20$ kg, removed at 90°. This matches the data used in part (a) of the same question.',
  },
  { id: 'seq-n5', notes: true, title: 'Two-stroke six-cylinder engine with a couple', lesson: 'e4', formulas: ['firing-interval', 'inline-force', 'inline-couple'], source: 'Chapter 6 notes, in-line Example 3', problem: 'Investigate the balance of a two-stroke, six-cylinder in-line engine with firing order 1–5–3–6–2–4. Piston mass 1 kg, crank radius 0.01 m, connecting rod 0.045 m, cylinder spacing 0.1 m, 2000 rpm.', scenes: inlineScenes(NI6), answer: `Forces are balanced. Primary couple ${num(i6.MP)} N·m; secondary couple zero. The slide prints 87.73 N·m because of an adding slip, explained on the syllabus page.` },
  { id: 'seq-n6', notes: true, title: 'Three cylinders: when the secondary does not cancel', lesson: 'e3', formulas: ['crank-geometry', 'crank-rules', 'primary', 'secondary'], source: 'Chapter 6 notes, three-cylinder radial example', problem: 'A three-cylinder radial engine has a stroke of 120 mm, rods of 180 mm and a reciprocating mass of 2 kg per cylinder. It runs at 2000 rpm. Find the unbalanced primary and secondary forces with the crank in line with cylinder 1.', scenes: radialScenes(NR3), answer: `Primary ${num(r3.PD)} N and secondary ${num(r3.SR)} N, both along cylinder 1: ${num(r3.PD + r3.SR)} N in total at this crank position.` },
  {
    id: 'seq-n7', notes: true, title: 'Engine diagram against crank angle: find the speed fluctuation', lesson: 'f2', formulas: ['mean-torque', 'power', 'energy-fluct', 'inertia'], source: 'Flywheel notes, first Type 1 example',
    problem: 'An engine at 300 rpm has a torque that rises from 750 to 3000 N·m over $\\pi$, stays at 3000 for $2\\pi$, falls to 750 over $\\pi$ and stays there for $2\\pi$. The flywheel has 180 kg·m². Find the power and the percentage speed fluctuation.',
    scenes: [
      { title: 'Type, cycle and axis', op: 'Read', why: 'Variable input, constant output: **Type 1**. One cycle is $6\\pi$. The axis is already an angle, so there is no $\\omega$ to add.', tex: ['\\theta_{cycle} = \\pi + 2\\pi + \\pi + 2\\pi = \\an{6\\pi\\ \\text{rad}}'], visual: eng({}) },
      { title: 'Conservation of energy', op: 'Substitute', why: 'Input energy equals output energy over one cycle.', tex: ['\\begin{aligned}T_{mean}(6\\pi) = {}&\\tfrac12(750+3000)\\pi + 3000(2\\pi)\\\\ &+ \\tfrac12(3000+750)\\pi + 750(2\\pi)\\end{aligned}', 'T_{mean} = \\frac{11250\\pi}{6\\pi} = \\an{1875\\ \\text{N m}}'], visual: eng({ mean: true, shade: 'work' }) },
      { title: 'Power', op: 'Calculate', why: 'Mean torque times mean speed.', tex: [`P = 1875\\times\\cv{\\frac{2\\pi}{60}}(\\kn{300}) = \\an{${num(1875 * wE)}\\ \\text{W}}`], visual: eng({ mean: true, shade: 'work' }) },
      { title: 'Where the ramp crosses the mean', op: 'Calculate', why: 'Similar triangles: 1125 of the 2250 rise is below the mean.', tex: ['\\frac{x}{1875-750} = \\frac{\\pi}{3000-750}\\ \\Rightarrow\\ x = \\an{0.5\\pi}'], visual: eng({ mean: true }) },
      { title: 'Areas from the mean line', op: 'Calculate', why: 'Heights are measured from 1875, not from zero. Check that both sides match.', tex: ['a = \\tfrac12(0.5\\pi)(1125) = 281.25\\pi\\ (-)', 'b = \\tfrac12(2\\pi+3\\pi)(1125) = 2812.5\\pi\\ (+)', 'c = \\tfrac12(2\\pi+2.5\\pi)(1125) = 2531.25\\pi\\ (-)', '\\text{Check: } a + c = b\\ \\checkmark'], visual: eng({ mean: true, shade: 'lobes' }) },
      { title: 'Energy at each point', op: 'Combine', why: 'Running total, then highest minus lowest.', tex: ['E_A = U,\\quad E_B = U - 281.25\\pi\\ (\\text{min})', 'E_C = U + 2531.25\\pi\\ (\\text{max}),\\quad E_D = U', `\\beta E = 2531.25\\pi - (-281.25\\pi) = \\an{2812.5\\pi = ${num(bE)}\\ \\text{J}}`], visual: eng({ mean: true, shade: 'lobes', energy: true }) },
      { title: 'Speed fluctuation', op: 'Rearrange', why: '$I$ is known, so make $\\alpha$ the subject.', tex: [`\\un{\\alpha} = \\frac{\\beta E}{I\\omega_{mean}^2} = \\frac{${num(bE)}}{\\kn{180}\\times${num(wE)}^2} = \\an{${num(alE, 3)}} = ${num(alE * 100, 3)}\\%`], visual: eng({ mean: true, shade: 'lobes', energy: true }) }],
    answer: `Power ${num((1875 * wE) / 1000)} kW and a speed fluctuation of ${num(alE * 100, 3)}% of the mean.`,
  },
  {
    id: 'seq-n8', notes: true, title: 'Punching machine with a speed range and motor inertia', lesson: 'f3', formulas: ['speed-coeff', 'mean-torque', 'power', 'energy-fluct', 'inertia', 'machine-inertia', 'disc'], source: 'Flywheel notes, second Type 2 example',
    problem: 'A punching machine runs between 385 and 315 rpm on a constant-torque motor. In each 1 s cycle the demand is 60 N·m with two triangular peaks: 80 N·m between 0.2 and 0.4 s, and 100 N·m between 0.6 and 1.0 s. The motor inertia is 0.432 kg·m². Find the mean torque, energy fluctuation and the flywheel dimensions for density 7250 kg/m³ and $d = 2t$.',
    scenes: [
      { title: 'Mean speed and α from the speed range', op: 'Read', why: 'Two speeds are given instead of $\\alpha$. rpm is fine here because the units cancel. With $d = 2t$, the radius equals the thickness.', tex: ['N_{mean} = \\frac{385 + 315}{2} = \\an{350\\ \\text{rpm}}', '\\alpha = \\frac{385 - 315}{350} = \\an{0.2}'], visual: { k: 'torque', segs: NFP.segs, type: 2 } },
      ...flyScenes(NFP)],
    answer: `$T_{mean} = 70$ N·m, power ${num(fp.P)} W, $\\beta E = ${num(fp.bE)}$ J, $I_{flywheel} = ${num(fp.If)}$ kg·m². As a solid disc: $d = ${num(2 * fp.r)}$ m, $t = ${num(fp.t)}$ m. The slide uses $I = mr^2$ and gets $d = 0.191$ m; the past-paper schemes use $\\tfrac12mr^2$ for a disc.`,
  },
  { id: 'seq-n9', notes: true, title: 'Engine flywheel from a speed range', lesson: 'f3', formulas: ['speed-coeff', 'mean-torque', 'power', 'energy-fluct', 'inertia', 'disc'], source: 'Flywheel notes, Exercise 1 (no answer on the slide)', problem: 'An engine runs between 495 and 505 rpm, so $\\alpha = 10/500 = 0.02$. Its torque repeats: −10 N·m for 0.2 s, 55 N·m for 0.2 s, −20 N·m for 0.1 s, then a ramp from 0 to 60 N·m over 0.3 s. It drives a constant-torque machine. Find the mean torque, the power, and the flywheel radius for density 8500 kg/m³ and $r = 4t$.', scenes: flyScenes(NF1), answer: `$T_{mean} = 20$ N·m, power ${num(f1.P)} W, $I = ${num(f1.I)}$ kg·m², $r = ${num(f1.r)}$ m.` },
  {
    id: 'seq-n10', notes: true, title: 'Rolling machine: missing time, then added inertia', lesson: 'f2', formulas: ['mean-torque', 'rate', 'energy-fluct', 'inertia', 'speed-coeff'], source: 'Flywheel notes, Exercise 2 (no answer on the slide)',
    problem: 'A 25 N·m constant-torque motor drives a rolling machine at a mean 500 rpm. Each cycle needs 20 N·m for $\\Delta t$, a ramp from 20 to 120 N·m over 0.2 s, 20 N·m for 0.1 s and −15 N·m for 0.2 s. The system has 3 kg·m². Find $\\Delta t$, the products per hour, the speed range, and the inertia to add for 495 to 505 rpm.',
    scenes: [
      { title: 'Find the missing time', op: 'Substitute', why: 'The motor torque is constant, so it **is** the mean torque. Conservation of energy leaves one unknown, $\\Delta t$.', tex: ['\\begin{aligned}25(\\un{\\Delta t} + 0.5) = {}&20\\un{\\Delta t} + \\tfrac12(20+120)(0.2)\\\\ &+ 20(0.1) - 15(0.2)\\end{aligned}', '25\\un{\\Delta t} + 12.5 = 20\\un{\\Delta t} + 13', '\\an{\\Delta t = 0.1\\ \\text{s}}'], visual: { k: 'torque', segs: NF2.segs, type: 2, mean: true, shade: 'work' } },
      { title: 'Products per hour', op: 'Convert', why: 'One product per cycle.', tex: ['T_{cycle} = 0.1 + 0.5 = 0.6\\ \\text{s}', `\\frac{\\cv{3600}}{0.6} = \\an{6000\\ \\text{products/hour}}`] },
      ...flyScenes(NF2).slice(2),
      { title: 'Inertia for the tighter range', op: 'Rearrange', why: '$\\beta E$ depends only on the torque diagram, so it stays the same. Only $\\alpha$ changes.', tex: ['\\alpha_{new} = \\frac{505-495}{500} = 0.02', `I_{new} = \\frac{${num(f2.bE)}}{0.02\\times${num(f2.w)}^2} = ${num(f2.bE / 0.02 / f2.w ** 2)}\\ \\text{kg m}^2`, `\\text{add } ${num(f2.bE / 0.02 / f2.w ** 2)} - \\kn{3} = \\an{${num(f2.bE / 0.02 / f2.w ** 2 - 3)}\\ \\text{kg m}^2}`] }],
    answer: `$\\Delta t = 0.1$ s, 6000 products per hour, $\\alpha = ${num(f2.al)}$ (${num(500 * (1 - f2.al / 2))} to ${num(500 * (1 + f2.al / 2))} rpm). Add ${num(f2.bE / 0.02 / f2.w ** 2 - 3)} kg·m².`,
  },
];
export const INLINE_MAIN: Sequence = { id: 'seq-e4', notes: true, title: 'Four-cylinder in-line engine', lesson: 'e4', formulas: ['firing-interval', 'inline-force', 'inline-couple', 'crank-geometry'], source: 'Chapter 6 notes, Exercise Question 2(B)(i), 15-mark question', problem: 'A four-stroke, four-cylinder in-line engine fires in the order 1–3–4–2 at 2400 rpm. Crank radius 120 mm, connecting rod 240 mm, reciprocating mass 1.8 kg per cylinder, cylinders 200 mm apart. Investigate the degree of balance.', scenes: inlineScenes(NI4), answer: `$F_P = 0$, $M_P = 0$, $M_S = 0$, but the secondary force $F_S = ${num(i4.FS)}$ N is unbalanced.` };
