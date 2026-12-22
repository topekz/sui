/** One main animated walkthrough per lesson. Extra ones from the lecture notes are in noteExamples.ts. */
import { mag, omega, staticReactions, ang } from '../engine/mechanics';
import { num } from '../engine/format';
import { flyScenes, radialScenes, shaftScenes, solveFly, solveRadial, solveShaft, solveV, vScenes, type FlyProblem, type RadialProblem, type ShaftProblem, type VProblem } from './solvers';
import { INLINE_MAIN, NOTE_SEQUENCES } from './noteExamples';
import { PACKS } from './packs';
import { subjectOf } from './lessons';
import type { Sequence, ShaftPlane, SubjectId } from './types';

export const P2021Q1: ShaftProblem = {
  rows: [{ id: 'B', x: 0.2, m: -0.3, r: 0.2, ang: 90 }, { id: 'C', x: 0.4, m: 0.2, r: 0.2, ang: 180 }, { id: 'D', x: 0.6, m: 0.1, r: 0.2, ang: 90 }],
  ref: { id: 'X', x: 0 }, other: { id: 'Y', x: 0.8 }, N: 1200, bearings: true,
  planes: [{ id: 'A', x: -0.1, kind: 'disc' }, { id: 'X', x: 0, kind: 'bearing' }, { id: 'B', x: 0.2, kind: 'disc', note: '−0.3 kg' }, { id: 'C', x: 0.4, kind: 'disc', note: '+0.2 kg' }, { id: 'D', x: 0.6, kind: 'disc', note: '+0.1 kg' }, { id: 'Y', x: 0.8, kind: 'bearing' }, { id: 'E', x: 0.9, kind: 'disc' }],
};
const planes2122: ShaftPlane[] = [{ id: 'A', x: 0, kind: 'disc' }, { id: 'B', x: 0.1, kind: 'disc', note: '−0.2 kg' }, { id: 'P', x: 0.2, kind: 'bearing' }, { id: 'C', x: 0.3, kind: 'disc', note: 'mC = ?' }, { id: 'D', x: 0.4, kind: 'disc', note: '+0.1 kg' }, { id: 'Q', x: 0.5, kind: 'bearing' }, { id: 'E', x: 0.6, kind: 'disc', note: 'mE = ?' }];
export const P2122Q1b: ShaftProblem = {
  rows: [{ id: 'B', x: 0.1, m: -0.2, r: 0.01, ang: 240 }, { id: 'D', x: 0.4, m: 0.1, r: 0.02, ang: 150 }],
  ref: { id: 'E', x: 0.6 }, other: { id: 'C', x: 0.3 }, N: 3000, bearings: false, planes: planes2122,
};
export const P2021Q2: VProblem = { m: 1.2, stroke: 0.14, rod: 0.21, N: 2400, cranks: [0, 180, 0, 180, 0] };
export const P2122Q2: RadialProblem = { m: 1.5, stroke: 0.15, rod: 0.225, N: 1500, cyl: 8 };
export const P2122Q3: FlyProblem = { segs: [{ T0: -20, T1: -20, dt: 1 }, { T0: 0, T1: 120, dt: 2 }, { T0: 40, T1: 40, dt: 2 }, { T0: 180, T1: 180, dt: 1 }], type: 1, N: 600, alpha: 0.1, Im: 0, rho: 8500, ratio: 4 };
export const P22231Q3: FlyProblem = { segs: [{ T0: 60, T1: 60, dt: 3600 / 5538 - 0.5 }, { T0: 60, T1: 120, dt: 0.2 }, { T0: 25, T1: 25, dt: 0.1 }, { T0: -15, T1: -15, dt: 0.2 }], type: 2, N: 500, alpha: 0.05, Im: 1.52, rho: 8200, ratio: 4, perHour: 5538, tIndex: 0 };
export const P2021Q3segs = [{ T0: -10, T1: -10, dt: 0.2 }, { T0: 50, T1: 50, dt: 0.2 }, { T0: -20, T1: 60, dt: 0.4 }];

const sY = solveShaft(P2021Q1), sB = solveShaft(P2122Q1b), sV = solveV(P2021Q2), sR = solveRadial(P2122Q2), sF = solveFly(P2122Q3), sG = solveFly(P22231Q3);
const w12 = omega(1200);
// 2022/23-2 Q1
export const P22232Q1: ShaftProblem = {
  rows: [{ id: 'A', x: 0.2, m: 5, r: 0.015, ang: 180 }, { id: 'B', x: 0.7, m: 5, r: 0.01, ang: 90 }], ref: { id: 'L', x: 0 }, other: { id: 'R', x: 0.9 }, N: 1200, bearings: true,
  planes: [{ id: 'L', x: 0, kind: 'bearing' }, { id: 'A', x: 0.2, kind: 'disc', load: 5 }, { id: 'C', x: 0.45, kind: 'motor', load: 30 }, { id: 'B', x: 0.7, kind: 'disc', load: 5 }, { id: 'R', x: 0.9, kind: 'bearing' }],
};
const sL = solveShaft(P22232Q1), st = staticReactions([{ x: 0.2, kg: 5 }, { x: 0.45, kg: 30 }, { x: 0.7, kg: 5 }], 0, 0.9);
const seg3 = P2021Q3segs;

const MAIN: Sequence[] = [
  {
    id: 'seq-r1', title: 'One eccentric rotor: F = mrω²', lesson: 'r1', formulas: ['omega', 'centrifugal', 'eccentric'], source: '2022/23 Sem 2, Q1 data (rotor A)',
    problem: 'Rotor A has a mass of 5 kg. Its centre of mass is found 1.5 cm from the shaft axis, at 180°. The shaft turns at 1200 rpm. What rotating force does this rotor alone produce?',
    scenes: [
      { title: 'What do we know?', op: 'Read', why: 'Teal marks known values, orange marks what we want. The force comes from mass travelling in a circle, so we need mass, radius and angular speed.', tex: ['\\kn{m = 5\\ \\text{kg}},\\quad \\kn{r = 1.5\\ \\text{cm}},\\quad \\kn{N = 1200\\ \\text{rpm}}', '\\un{F = \\;?}'], visual: { k: 'wheel', mr: 'm at radius r', f: 'F = ?' } },
      { title: 'Choose the formula', op: 'Choose', why: 'A mass kept on a circle of radius $r$ needs a force $mr\\omega^2$ towards the centre; the shaft feels the equal and opposite pull outwards.', tex: ['\\un{F} = \\kn{m}\\,\\kn{r}\\,\\omega^2'], visual: { k: 'wheel', mr: 'm at radius r', f: 'F = mrω²' } },
      { title: 'Convert the units', op: 'Convert', why: 'Centimetres to metres, rpm to rad/s. Leaving rpm in would make the answer about 91 times too large.', tex: ['r = 1.5\\ \\text{cm}\\times\\cv{\\frac{1\\ \\text{m}}{100\\ \\text{cm}}} = 0.015\\ \\text{m}', `\\omega = 1200\\times\\cv{\\frac{2\\pi}{60}} = ${num(w12)}\\ \\text{rad/s}`], visual: { k: 'wheel', mr: '0.015 m', f: `${num(w12)} rad/s` } },
      { title: 'Mass × radius first', op: 'Calculate', why: 'The product $mr$ describes the unbalance itself; it does not depend on speed. Tests build the whole table on this number.', tex: ['mr = \\kn{5}\\times\\kn{0.015} = 0.075\\ \\text{kg m}'], visual: { k: 'wheel', mr: 'mr = 0.075 kg·m', f: 'F = mrω²' } },
      { title: 'Substitute and finish', op: 'Substitute', why: 'Square the speed only, then multiply. The unit is kg·m/s², which is the newton.', tex: [`F = 0.075\\times ${num(w12)}^2`, `F = 0.075\\times ${num(w12 * w12)} = \\an{${num(0.075 * w12 * w12)}\\ \\text{N}}`], visual: { k: 'wheel', mr: 'mr = 0.075 kg·m', f: `${num(0.075 * w12 * w12)} N` } },
    ], answer: `$F = ${num(0.075 * w12 * w12)}$ N, rotating with the shaft and pointing towards the heavy side (180°).`,
  },
  { id: 'seq-r2', title: 'Two bearings from one table', lesson: 'r2', formulas: ['sum-mrd', 'sum-mr', 'resultant', 'omega', 'centrifugal'], source: '2020/21 Sem 1, Q1(i)', problem: 'Five 15 kg rotors sit on a shaft turning at 1200 rpm. 0.3 kg is removed from B at 90°, 0.2 kg is added to C at 180° and 0.1 kg is added to D at 90°, all at radius 0.2 m. Find the dynamic force on bearings X and Y.', scenes: shaftScenes(P2021Q1), answer: `$F_Y = ${num(sY.F_other)}$ N at 180° and $F_X = ${num(sY.F_ref)}$ N at ${num(ang(sY.ref) + 180, 4)}° on the bearings.` },
  {
    id: 'seq-r3', title: 'Balancing with two added masses', lesson: 'r3', formulas: ['sum-mrd', 'sum-mr', 'resultant'], source: '2021/22 Sem 1, Q1(b)', problem: 'Disc B has lost 0.2 kg at radius 0.01 m, 240°. Disc D has gained 0.1 kg at radius 0.02 m, 150°. Find the masses to add on discs C and E, both at radius 0.02 m, so that the shaft is fully balanced.',
    scenes: [...shaftScenes(P2122Q1b), { title: 'Turn mr into a mass', op: 'Rearrange', why: 'The balancing radius is given, so divide $mr$ by it. Here the vectors **are** the masses we add, so the angles are used directly, with no 180° flip.', tex: [`\\un{m_C} = \\frac{(mr)_C}{r} = \\frac{${num(mag(sB.other))}}{\\kn{0.02}} = \\an{${num(mag(sB.other) / 0.02)}\\ \\text{kg}}\\ \\text{at } ${ang(sB.other).toFixed(1)}^\\circ`, `\\un{m_E} = \\frac{(mr)_E}{r} = \\frac{${num(mag(sB.ref))}}{\\kn{0.02}} = \\an{${num(mag(sB.ref) / 0.02)}\\ \\text{kg}}\\ \\text{at } ${ang(sB.ref).toFixed(1)}^\\circ`], visual: { k: 'shaft', planes: planes2122, highlight: ['C', 'E'] } }],
    answer: `$m_C = ${num(mag(sB.other) / 0.02)}$ kg at ${ang(sB.other).toFixed(1)}°, $m_E = ${num(mag(sB.ref) / 0.02)}$ kg at ${ang(sB.ref).toFixed(1)}°.`,
  },
  {
    id: 'seq-r4', title: 'Total bearing load and safe speed', lesson: 'r4', formulas: ['static', 'max-total', 'max-speed'], source: '2022/23 Sem 2, Q1(b)–(c) and 2020/21 Sem 1, Q1(ii)', problem: `A shaft carries rotors A and B (5 kg each) and a 30 kg motor C between bearings L and R, 0.9 m apart. The dynamic forces at 1200 rpm are $F_L = ${num(sL.F_ref)}$ N and $F_R = ${num(sL.F_other)}$ N. Find the largest total load on each bearing, then the speed limit if each bearing could take a 20 kN dynamic force.`,
    scenes: [
      { title: 'Weights act too', op: 'Read', why: 'The unbalance forces rotate, but weight always acts downwards. Draw the shaft as a simply supported beam with each weight at its plane.', tex: ['W_A = W_B = 5(9.81) = 49.05\\ \\text{N}', 'W_C = 30(9.81) = 294.3\\ \\text{N}'], visual: { k: 'shaft', planes: P22232Q1.planes, highlight: ['A', 'C', 'B'] } },
      { title: 'Moments about L', op: 'Substitute', why: 'Taking moments about L removes $R_L$ and leaves one unknown.', tex: ['\\sum M_L = 0', '49.05(0.2) + 294.3(0.45) + 49.05(0.7) = \\un{R_R}(0.9)', `\\an{R_R = ${num(st.right)}\\ \\text{N}}`], visual: { k: 'shaft', planes: P22232Q1.planes, from: 'L', highlight: ['A', 'C', 'B'] } },
      { title: 'Vertical forces', op: 'Substitute', why: 'The two reactions share the whole weight. The layout is symmetrical, so equal reactions are a good check.', tex: [`\\un{R_L} = 49.05 + 294.3 + 49.05 - ${num(st.right)} = \\an{${num(st.left)}\\ \\text{N}}`], visual: { k: 'shaft', planes: P22232Q1.planes, highlight: ['L', 'R'] } },
      { title: 'Worst case: both point down', op: 'Combine', why: 'Once per revolution the rotating force lines up with the weight. At that instant the magnitudes simply add.', tex: [`F_{L,max} = ${num(sL.F_ref)} + ${num(st.left)} = \\an{${num(sL.F_ref + st.left)}\\ \\text{N}}`, `F_{R,max} = ${num(sL.F_other)} + ${num(st.right)} = \\an{${num(sL.F_other + st.right)}\\ \\text{N}}`], visual: { k: 'vec', vectors: [{ id: 'dyn', mag: sL.F_ref, ang: 270, label: `dynamic ${num(sL.F_ref)}`, role: 'known' }, { id: 'st', mag: st.left, ang: 270, label: `static ${num(st.left)}`, role: 'known' }], chain: true, caption: 'Bearing L at the worst instant' } },
      { title: 'Which bearing goes where?', op: 'Interpret', why: 'Compare each total with the ratings in the question, 2 kN and 1 kN. The load on L is above 1 kN, so L must have the stronger one.', tex: [`F_{L,max} = ${num(sL.F_ref + st.left)} > 1000\\ \\Rightarrow\\ \\text{2 kN bearing at L}`, `F_{R,max} = ${num(sL.F_other + st.right)} < 1000\\ \\Rightarrow\\ \\text{1 kN bearing at R}`] },
      { title: 'Turn a force limit into a speed limit', op: 'Rearrange', why: `Now the 2020/21 question: $F_{max} = 20$ kN per bearing, $(mr)_X = ${num(mag(sY.ref))}$ and $(mr)_Y = ${num(mag(sY.other))}$ kg·m. The force is known, so make $\\omega$ the subject.`, tex: ['F = (mr)\\un{\\omega}^2\\ \\Rightarrow\\ \\un{\\omega} = \\sqrt{\\frac{F_{max}}{mr}}', `\\omega_X = \\sqrt{\\frac{\\kn{20000}}{${num(mag(sY.ref))}}} = ${num(Math.sqrt(20000 / mag(sY.ref)))}\\ \\text{rad/s} = \\an{${num((Math.sqrt(20000 / mag(sY.ref)) * 30) / Math.PI)}\\ \\text{rpm}}`, `\\omega_Y = \\sqrt{\\frac{\\kn{20000}}{${num(mag(sY.other))}}} = ${num(Math.sqrt(20000 / mag(sY.other)))}\\ \\text{rad/s} = \\an{${num((Math.sqrt(20000 / mag(sY.other)) * 30) / Math.PI)}\\ \\text{rpm}}`] },
      { title: 'The lower speed governs', op: 'Interpret', why: 'The bearing with the larger $mr$ reaches its limit first.', tex: [`N_{max} = \\an{${num((Math.sqrt(20000 / mag(sY.ref)) * 30) / Math.PI)}\\ \\text{rpm, bearing X fails first}}`] },
    ],
    answer: `L carries up to ${num(sL.F_ref + st.left)} N and R up to ${num(sL.F_other + st.right)} N. In the 2020/21 case the speed limit is ${num((Math.sqrt(20000 / mag(sY.ref)) * 30) / Math.PI)} rpm, set by bearing X.`,
  },
  {
    id: 'seq-e1', title: 'From stroke to primary and secondary force', lesson: 'e1', formulas: ['crank-geometry', 'omega', 'primary', 'secondary'], source: '2020/21 Sem 1, Q2 data (one cylinder)', problem: 'One cylinder of an engine has a stroke of 140 mm, a connecting rod of 210 mm and a reciprocating mass of 1.2 kg. It runs at 2400 rpm. Find the size of its primary and secondary imaginary cranks.',
    scenes: [
      { title: 'Stroke is not radius', op: 'Read', why: 'From top to bottom of its travel the piston moves two crank radii.', tex: ['r = \\frac{\\text{stroke}}{2} = \\frac{\\kn{0.140}}{2} = \\an{0.07\\ \\text{m}}'], visual: { k: 'crank', phis: [0], theta: 40, n: 3, kind: 'layout' } },
      { title: 'Rod-to-crank ratio', op: 'Calculate', why: 'A longer rod stays closer to straight, so the piston motion is closer to a pure cosine and the secondary force is smaller.', tex: ['n = \\frac{l}{r} = \\frac{\\kn{0.210}}{0.07} = \\an{3}'], visual: { k: 'crank', phis: [0], theta: 40, n: 3, kind: 'layout' } },
      { title: 'Speed in rad/s', op: 'Convert', why: 'Same conversion as for rotating shafts.', tex: [`\\omega = \\kn{2400}\\times\\cv{\\frac{2\\pi}{60}} = \\an{${num(sV.w)}\\ \\text{rad/s}}`] },
      { title: 'Force scale', op: 'Substitute', why: 'This is the whole primary amplitude for one cylinder.', tex: [`mr\\omega^2 = \\kn{1.2}\\times0.07\\times${num(sV.w)}^2 = \\an{${num(sV.F)}\\ \\text{N}}`] },
      { title: 'Split primary in two', op: 'Choose', why: 'A force that shakes back and forth along a line equals two half-size forces spinning in opposite directions: sideways parts cancel, parts along the line add.', tex: [`F_{PD} = F_{PR} = \\frac{mr\\omega^2}{2} = \\an{${num(sV.F / 2)}\\ \\text{N}}`], visual: { k: 'crank', phis: [0], theta: 40, n: 3, kind: 'PR', caption: 'Reverse crank: mirror image of the real crank' } },
      { title: 'Split secondary in two', op: 'Choose', why: 'The secondary amplitude is $n$ times smaller, and its imaginary cranks turn at twice the speed, so the angle is doubled.', tex: [`F_{SD} = F_{SR} = \\frac{mr\\omega^2}{2n} = \\frac{${num(sV.F)}}{2(3)} = \\an{${num(sV.F / 6)}\\ \\text{N}}`], visual: { k: 'crank', phis: [0], theta: 40, n: 3, kind: 'SD' } },
    ], answer: `Primary direct and reverse: ${num(sV.F / 2)} N each. Secondary direct and reverse: ${num(sV.F / 6)} N each.`,
  },
  { id: 'seq-e2', title: 'V-10 engine, plane by plane', lesson: 'e2', formulas: ['crank-geometry', 'crank-rules', 'primary', 'secondary'], source: '2020/21 Sem 1, Q2', problem: 'A 10-cylinder V engine has its banks 60° each side of vertical and cranks at 0°–180°–0°–180°–0°. Stroke 140 mm, rods 210 mm, reciprocating mass 1.2 kg per cylinder, 2400 rpm. Find the out-of-balance forces at the crank position shown.', scenes: vScenes(P2021Q2), answer: `Planes A, C, E: ${num(sV.c0.total * sV.F)} N up. Planes B, D: ${num(-sV.c180.total * sV.F)} N down. Net ${num(-sV.net)} N down, no couple.` },
  { id: 'seq-e3', title: 'Eight-cylinder radial engine', lesson: 'e3', formulas: ['crank-geometry', 'crank-rules', 'radial', 'primary', 'secondary'], source: '2021/22 Sem 1, Q2', problem: 'Eight cylinders are spaced evenly round one crank. Stroke 150 mm, rods 225 mm, reciprocating mass 1.5 kg per cylinder, 1500 rpm. Find the unbalanced primary and secondary forces and the couple.', scenes: radialScenes(P2122Q2), answer: `Primary ${num(sR.PD)} N along the crank; secondary zero; couple zero.` },
  {
    id: 'seq-f1', title: 'Finding the unknown time and the production rate', lesson: 'f1', formulas: ['mean-torque', 'rate', 'omega'], source: '2020/21 Sem 1, Q3(i)', problem: 'A constant 20 N·m drives a machine at a mean 500 rpm. The machine demands −10 N·m for 0.2 s, 50 N·m for an unknown time $t$, then a torque rising in a straight line from −20 to 60 N·m over 0.4 s. Find $t$ and the number of products per hour.',
    scenes: [
      { title: 'Which side varies?', op: 'Read', why: 'The supply is constant and the demand varies: **Type 2**. The constant torque is the mean torque, so it is already known.', tex: ['\\kn{T_{mean} = 20\\ \\text{N m}}', 'T_{cycle} = 0.2 + \\un{t} + 0.4 = \\un{t} + 0.6'], visual: { k: 'torque', segs: seg3, type: 2 } },
      { title: 'Work in = work out', op: 'Choose', why: 'After one full cycle the shaft is back at the same speed, so the supply must have done exactly the work the machine used.', tex: ['T_{mean}\\,\\theta_{cycle} = \\text{area under the demand curve}'], visual: { k: 'torque', segs: seg3, type: 2, mean: true, shade: 'work' } },
      { title: 'Write both areas', op: 'Substitute', why: 'With $\\theta = \\omega t$ every term has the same $\\omega$, so it cancels. The ramp is a trapezium: average height times width.', tex: ['20(\\un{t} + 0.6) = -10(0.2) + 50\\un{t} + \\tfrac12(-20 + 60)(0.4)', '20\\un{t} + 12 = 50\\un{t} + 6'], visual: { k: 'torque', segs: seg3, type: 2, mean: true, shade: 'work' } },
      { title: 'Solve for t', op: 'Rearrange', why: 'Collect the unknown on one side.', tex: ['6 = 30\\un{t}', '\\an{t = 0.2\\ \\text{s}}'] },
      { title: 'Products per hour', op: 'Convert', why: 'One product per cycle, and an hour has 3600 s.', tex: ['T_{cycle} = 0.2 + 0.6 = 0.8\\ \\text{s}', '\\text{rate} = \\frac{\\cv{3600}}{0.8} = \\an{4500\\ \\text{products/hour}}'] },
    ], answer: '$t = 0.2$ s, giving 4500 products per hour.',
  },
  { id: 'seq-f2', title: 'Energy fluctuation to flywheel inertia', lesson: 'f2', formulas: ['mean-torque', 'power', 'energy-fluct', 'inertia', 'omega'], source: '2021/22 Sem 1, Q3', problem: 'A source turning at 600 rpm produces −20 N·m for 1 s, a ramp from 0 to 120 N·m over 2 s, 40 N·m for 2 s and 180 N·m for 1 s, repeating. Speed fluctuation is limited to 10%. Find the mean torque, the flywheel inertia and, for density 8500 kg/m³ and r = 4t, its radius.', scenes: flyScenes(P2122Q3), answer: `$T_{mean} = 60$ N·m (power ${num(sF.P)} W), $\\beta E = ${num(sF.bE)}$ J, $I = ${num(sF.I)}$ kg·m², $r = ${num(sF.r)}$ m.` },
  { id: 'seq-f3', title: 'Punching press: from production rate to disc size', lesson: 'f3', formulas: ['rate', 'mean-torque', 'energy-fluct', 'inertia', 'machine-inertia', 'disc'], source: '2022/23 Sem 1, Q3(i)–(ii)', problem: 'A press at 500 rpm punches 5538 holes per hour. It needs 60 N·m for $t$ s, a ramp from 60 to 120 N·m over 0.2 s, 25 N·m for 0.1 s and −15 N·m for 0.2 s. The moving parts already have 1.52 kg·m². With $\\alpha = 0.05$, density 8200 kg/m³ and $r/t = 4$, find the flywheel inertia and size.', scenes: flyScenes(P22231Q3), answer: `$I_{flywheel} = ${num(sG.If)}$ kg·m², $r = ${num(sG.r)}$ m, $t = ${num(sG.t)}$ m.` },
];
MAIN.splice(MAIN.findIndex((s) => s.id === 'seq-e1') + 1, 0, INLINE_MAIN);
export const SEQUENCES: Sequence[] = [...MAIN, ...NOTE_SEQUENCES, ...PACKS.flatMap((p) => p.sequences)];
export const sequencesIn = (s: SubjectId) => SEQUENCES.filter((x) => subjectOf(x.lesson) === s);
export const sequence = (id: string) => SEQUENCES.find((s) => s.id === id)!;
