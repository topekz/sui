/** The six practice questions. Each is a factory: variant 0 is the published question,
 *  variants 1+ are "similar questions" with new numbers. Every variant is checked in tests/. */
import { ang, G, mag, omega, polar, solveTwoPlanes, staticReactions, sum } from '../engine/mechanics';
import { degs, num } from '../engine/format';
import { flyScenes, radialScenes, shaftScenes, solveFly, solveRadial, solveShaft, solveV, vScenes, type ShaftProblem } from './solvers';
import { PACKS } from './packs';
import type { Part, Question, QuestionDef, Scene } from './types';

const FORCE = ['N', 'kN', 'kg·m', 'J'], INERTIA = ['kg·m²', 'kg·m', 'J', 'N·m'], LEN = ['m', 'mm', 'cm', 'kg·m'];
const TOL = 0.015;

/* Q1 ------------------------------------------------------------------ */
const Q1V = [{ m: 0.3, a: 90, disc: 'B', x: 3 }, { m: 0.25, a: 40, disc: 'A', x: 2 }, { m: 0.5, a: 200, disc: 'C', x: 4 }, { m: 0.15, a: 310, disc: 'D', x: 3 }, { m: 0.4, a: 130, disc: 'B', x: 2 }];
function q1(v: number): Question {
  const { m, a, disc, x } = Q1V[v], opp = (a + 180) % 360, p90 = (a + 90) % 360, m90 = (a + 270) % 360;
  return {
    id: 'q1', n: 1, title: 'Reading an unbalance', lessons: ['r1', 'r3', 'e3'], topic: 'rotating', difficulty: 'Basic concept', style: 'Concepts behind Q1 and Q2 of the past papers',
    statement: [`A balanced shaft carries several discs. ${m} kg is then drilled out of disc ${disc} at an angular position of ${a}°. Answer the short questions below.`],
    figure: { k: 'vec', vectors: [{ id: 'h', mag: 1, ang: a, label: `hole at ${a}°`, role: 'ghost' }], caption: `Disc ${disc}, seen along the shaft` },
    parts: [
      { id: 'a', kind: 'mcq', marks: 1, lesson: 'r1', formula: 'centrifugal', step: 0, prompt: 'The dynamic force caused by the hole **on the shaft** points towards', format: 'Choose one', hint: 'Which side of the disc is heavier now?',
        options: [{ text: `${a}°`, note: 'That is where material was **removed**, so it is now the light side.' }, { text: `${opp}°`, note: 'Correct: the side opposite the hole is heavy.' }, { text: `${p90}°`, note: 'The force acts along the line through the hole and the axis, not at right angles to it.' }, { text: `${m90}°`, note: 'The force acts along the line through the hole and the axis, not at right angles to it.' }], answer: 1,
        method: [`-mr\\,\\angle ${a}^\\circ \\equiv +mr\\,\\angle(${a}^\\circ + 180^\\circ)`, `\\theta = \\an{${opp}^\\circ}`], methodNote: 'A removed mass is negative. A negative vector is a positive one turned by 180°.' },
      { id: 'b', kind: 'mcq', marks: 1, lesson: 'r3', step: 1, prompt: 'After several discs are modified the shaft has both a net rotating force and a net rotating couple. The smallest number of added masses that can balance it completely is', format: 'Choose one', hint: 'Count the equations: force in $x$ and $y$, couple in $x$ and $y$.',
        options: [{ text: 'one, in any plane', note: 'One mass gives two unknowns (size, angle) but there are four equations. It can cancel the force or change the couple, not fix both.' }, { text: 'one, at the middle of the shaft', note: 'The position does not add unknowns. One mass still cannot satisfy four equations.' }, { text: 'two, in the same plane', note: 'Two masses in one plane act like a single mass in that plane, so the couple remains.' }, { text: 'two, in different planes', note: 'Correct.' }], answer: 3,
        method: ['\\sum (mr)_x = \\sum (mr)_y = 0,\\quad \\sum (mrd)_x = \\sum (mrd)_y = 0', '4\\text{ equations} \\Rightarrow \\an{2\\text{ masses}} \\times (\\text{size},\\ \\text{angle})'], methodNote: 'This is why the 2021/22 question adds masses on both disc C and disc E.' },
      { id: 'c', kind: 'text', marks: 2, lesson: 'e3', step: 2, prompt: 'Explain briefly why no inertia couple exists in a radial engine.', format: 'One or two sentences', hint: 'A couple needs forces acting some distance apart along the shaft. Where do the connecting rods act?',
        points: [{ label: 'All rods work on **one common crank**', any: ['one crank', 'single crank', 'common crank', 'same crank', 'one common crank', 'a crank', 'one single crank', 'shared crank', 'one crankpin', 'same crankpin'], marks: 1 }, { label: 'They act in **one plane**, so there is no moment arm', any: ['one plane', 'same plane', 'single plane', 'common plane', 'coplanar', 'no distance', 'no moment arm', 'zero distance', 'distance is zero', 'no arm', 'a plane'], marks: 1 }],
        model: 'All the connecting rods are coupled to one common crank, so all the inertia forces act in a single plane. With no distance between the forces along the shaft there is no moment arm, and so no couple.',
        method: ['\\text{couple} = \\sum F d,\\quad d = 0 \\Rightarrow \\an{\\text{couple} = 0}'], methodNote: 'It is not because the forces cancel: the primary direct force of a radial engine does **not** cancel.' },
    ],
    solution: [
      { title: 'Part (a): the light side and the heavy side', op: 'Interpret', why: 'Watch the hole’s vector turn into its positive equivalent on the opposite side.', tex: [`-${m}\\,r\\,\\angle ${a}^\\circ \\equiv +${m}\\,r\\,\\angle ${opp}^\\circ`, `\\text{force on the shaft at } \\an{${opp}^\\circ}`], visual: { k: 'vec', vectors: [{ id: 'h', mag: 1, ang: opp, label: `force at ${opp}°`, role: 'answer' }] } },
      { title: 'Part (b): count equations and unknowns', op: 'Read', why: 'Complete balance needs no net force and no net couple, each in two directions. Every added mass gives a size and an angle.', tex: ['4\\ \\text{equations} \\div 2\\ \\text{unknowns per mass} = \\an{2\\ \\text{masses}}', '\\text{and they must be in different planes to create a couple}'], visual: { k: 'shaft', planes: [{ id: 'P', x: 0, kind: 'bearing' }, { id: 'C', x: 0.3, kind: 'disc', note: 'add' }, { id: 'D', x: 0.6, kind: 'disc' }, { id: 'E', x: 0.9, kind: 'disc', note: 'add' }, { id: 'Q', x: 1.1, kind: 'bearing' }], highlight: ['C', 'E'] } },
      { title: 'Part (c): no arm, no couple', op: 'Interpret', why: 'Every rod is on one crank in one plane.', tex: ['\\text{couple} = \\sum F d = \\sum F(0) = \\an{0}'], visual: { k: 'crank', phis: [0, 60, 120, 180, 240, 300], theta: 0, n: 3, kind: 'layout' } },
    ],
    mistakes: ['Pointing the force at the hole.', 'Thinking one balancing mass is always enough.', 'Saying “because the forces cancel” for the radial engine.', `Expecting the force to rise in proportion to speed: ${x} times the speed gives ${x * x} times the force.`],
    final: [`(a) ${opp}°`, '(b) two masses in different planes', '(c) one common crank, one plane, no moment arm'],
  };
}

/* Q2 ------------------------------------------------------------------ */
const Q2V = [{ E: 4500, a: 0.04, N: 600 }, { E: 6200, a: 0.05, N: 500 }, { E: 2800, a: 0.02, N: 750 }, { E: 9100, a: 0.1, N: 400 }, { E: 3600, a: 0.03, N: 900 }];
function q2(v: number): Question {
  const { E, a, N } = Q2V[v], w = omega(N), I = E / (a * w * w);
  return {
    id: 'q2', n: 2, title: 'Pick the flywheel formula', lessons: ['f2'], topic: 'flywheel', difficulty: 'Formula choice', style: 'As the inertia step in Q3 of the past papers',
    statement: [`The energy analysis of an engine gives a maximum fluctuation of energy of ${E} J per cycle. The mean speed is ${N} rpm and the speed may fluctuate by ${num(a * 100)}% of the mean.`],
    parts: [
      { id: 'a', kind: 'mcq', marks: 1, lesson: 'f2', formula: 'inertia', step: 0, prompt: 'Which relation gives the moment of inertia directly from this information?', format: 'Choose one', hint: 'List what you know: an energy, a speed fluctuation and a mean speed. Look for the formula with exactly those.',
        options: [{ text: '$I = \\tfrac12 m r^2$', note: 'This needs the mass and radius of the disc, which are not known yet.' }, { text: '$P = T_{mean}\\,\\omega$', note: 'This gives power. There is no torque in the data.' }, { text: '$\\beta E = I\\alpha\\omega_{mean}^2$', note: 'Correct: it links energy swing, speed swing and inertia.' }, { text: '$F = mr\\omega^2$', note: 'This is the force from rotating unbalance, a different topic.' }], answer: 2,
        method: ['\\kn{\\beta E},\\ \\kn{\\alpha},\\ \\kn{\\omega_{mean}}\\ \\Rightarrow\\ \\un{I}', '\\an{\\beta E = I\\alpha\\omega_{mean}^2}'], methodNote: 'Match the formula to the data given, not to the topic title.' },
      { id: 'b', kind: 'expression', marks: 2, lesson: 'f2', formula: 'inertia', step: 1, prompt: 'Make $I$ the subject. Write the expression using E for $\\beta E$, a for $\\alpha$ and w for $\\omega_{mean}$.', format: 'Expression, for example  E*w/a', hint: '$I$ is multiplied by $\\alpha\\omega^2$. Undo that. Put the whole denominator in brackets.',
        vars: [{ id: 'E', tex: '\\beta E', m: 'energy fluctuation' }, { id: 'a', tex: '\\alpha', m: 'speed fluctuation' }, { id: 'w', tex: '\\omega', m: 'mean speed' }], expr: 'E/(a*w^2)',
        traps: [{ expr: 'E/a*w^2', why: 'The denominator needs brackets. As typed, only $\\alpha$ is underneath and $\\omega^2$ multiplies the top.' }, { expr: 'E*a*w^2', why: 'You multiplied both sides. $I$ is already multiplied by $\\alpha\\omega^2$, so **divide** to undo it.' }, { expr: 'E/(a*w)', why: 'The square on $\\omega$ is missing.' }, { expr: 'a*w^2/E', why: 'The fraction is upside down. More energy swing needs **more** inertia, so $\\beta E$ belongs on top.' }, { expr: '2*E/(a*w^2)', why: 'There is no factor of 2: it cancelled when the difference of two squares was factorised.' }],
        method: ['\\beta E = \\un{I}\\,\\alpha\\,\\omega^2', '\\un{I} = \\an{\\frac{\\beta E}{\\alpha\\,\\omega^2}}'], methodNote: 'Divide both sides by $\\alpha\\omega^2$.' },
      { id: 'c', kind: 'numeric', marks: 2, lesson: 'f2', formula: 'inertia', step: 3, prompt: 'Calculate the moment of inertia required.', format: 'Number with unit, 3 significant figures', hint: `Convert ${N} rpm to rad/s first, and write ${num(a * 100)}% as a decimal.`,
        value: I, unit: 'kg·m²', units: INERTIA, tol: TOL, traps: [{ value: E / (a * N * N), why: `You used ${N} rpm directly. $\\omega$ must be in rad/s: ${num(w)} rad/s.` }, { value: E / (a * w), why: 'You did not square $\\omega$.' }, { value: E / (a * 100 * w * w), why: 'The percentage was used as a whole number. Divide it by 100.' }, { value: (2 * E) / (a * w * w), why: 'There is an extra factor of 2.' }],
        method: [`\\omega = \\cv{\\frac{2\\pi}{60}}(${N}) = ${num(w)}\\ \\text{rad/s}`, `I = \\frac{${E}}{${a}\\times${num(w)}^2} = \\an{${num(I)}\\ \\text{kg m}^2}`], methodNote: 'Convert, substitute, then square only the speed.' },
    ],
    solution: [
      { title: 'Match the data to a formula', op: 'Choose', why: 'You have an energy swing, a speed swing and a mean speed. Only one relation contains all three together with $I$.', tex: [`\\kn{\\beta E = ${E}\\ \\text{J}},\\quad \\kn{\\alpha = ${a}},\\quad \\kn{N = ${N}\\ \\text{rpm}}`, '\\beta E = \\un{I}\\,\\alpha\\,\\omega_{mean}^2'] },
      { title: 'Make I the subject', op: 'Rearrange', why: '$I$ is multiplied by $\\alpha\\omega^2$, so divide both sides by it.', tex: ['\\un{I} = \\frac{\\beta E}{\\alpha\\,\\omega_{mean}^2}'] },
      { title: 'Convert the speed', op: 'Convert', why: 'Joules are kg·m²/s², so speed must be in rad/s for the units to work.', tex: [`\\omega = \\kn{${N}}\\times\\cv{\\frac{2\\pi}{60}} = ${num(w)}\\ \\text{rad/s}`] },
      { title: 'Substitute', op: 'Substitute', why: 'Check the size: a tighter speed limit or a lower speed would need more inertia.', tex: [`I = \\frac{\\kn{${E}}}{\\kn{${a}}\\times${num(w)}^2} = \\frac{${E}}{${num(a * w * w)}}`, `I = \\an{${num(I)}\\ \\text{kg m}^2}`] },
    ],
    mistakes: ['Using rpm in the formula.', 'Using the percentage as a whole number.', 'Losing the brackets in the denominator.'],
    final: ['(a) βE = Iαω²', '(b) $I = \\beta E/(\\alpha\\omega^2)$', `(c) ${num(I)} kg·m²`],
  };
}

/* Q3 ------------------------------------------------------------------ */
const Q3V = [{ cyl: 6, m: 0.9, stroke: 0.12, rod: 0.24, N: 1800 }, { cyl: 8, m: 1.1, stroke: 0.14, rod: 0.21, N: 1600 }, { cyl: 6, m: 1.4, stroke: 0.16, rod: 0.28, N: 1500 }, { cyl: 8, m: 0.8, stroke: 0.1, rod: 0.2, N: 2200 }, { cyl: 6, m: 1.2, stroke: 0.18, rod: 0.27, N: 1400 }];
function q3(v: number): Question {
  const p = Q3V[v], s = solveRadial(p), wrongR = p.m * p.stroke * s.w * s.w;
  return {
    id: 'q3', n: 3, title: 'Radial engine: unbalanced force', lessons: ['e1', 'e3'], topic: 'reciprocating', difficulty: 'Basic calculation', style: 'As 2021/22-1 Q2 and 2022/23-2 Q2(A)',
    statement: [`A ${p.cyl}-cylinder radial engine has all its connecting rods coupled to a single crank. The stroke is ${num(p.stroke * 1000)} mm, each connecting rod is ${num(p.rod * 1000)} mm long and the reciprocating mass per cylinder is ${p.m} kg. The engine runs at ${p.N} rpm.`],
    figure: { k: 'crank', phis: s.phis, theta: 0, n: s.n, kind: 'layout' },
    parts: [
      { id: 'a', kind: 'numeric', marks: 1, lesson: 'e1', formula: 'crank-geometry', step: 0, prompt: 'Find the rod-to-crank ratio $n$.', format: 'Number without unit', hint: 'The stroke is two crank radii.', value: s.n, unit: '–', units: ['–', 'm', 'mm'], tol: TOL,
        traps: [{ value: p.rod / p.stroke, why: 'You divided by the stroke. The crank radius is **half** the stroke.' }, { value: 1 / s.n, why: 'The ratio is upside down: $n = l/r$.' }],
        method: [`r = \\frac{${num(p.stroke)}}{2} = ${num(s.r)}\\ \\text{m}`, `n = \\frac{${num(p.rod)}}{${num(s.r)}} = \\an{${num(s.n)}}`], methodNote: 'Halve the stroke before dividing.' },
      { id: 'b', kind: 'numeric', marks: 2, lesson: 'e1', formula: 'centrifugal', step: 1, prompt: 'Find $mr\\omega^2$ for one cylinder.', format: 'Number with unit', hint: 'Use the crank radius in metres and $\\omega$ in rad/s.', value: s.F, unit: 'N', units: FORCE, tol: TOL,
        traps: [{ value: wrongR, why: 'You used the stroke as the radius, which doubles the answer.' }, { value: p.m * s.r * p.N * p.N, why: 'You used rpm instead of rad/s.' }, { value: p.m * s.r * s.w, why: 'You did not square $\\omega$.' }, { value: s.F / 2, why: 'You already halved it. The ½ comes later, when the force is split into direct and reverse cranks.' }],
        method: [`\\omega = \\frac{2\\pi(${p.N})}{60} = ${num(s.w)}\\ \\text{rad/s}`, `mr\\omega^2 = ${p.m}\\times${num(s.r)}\\times${num(s.w)}^2 = \\an{${num(s.F)}\\ \\text{N}}`], methodNote: 'Mass of one cylinder, crank radius in metres, speed in rad/s.' },
      { id: 'c', kind: 'numeric', marks: 2, lesson: 'e3', formula: 'radial', step: 2, prompt: 'Find the total unbalanced primary force on the frame.', format: 'Number with unit', hint: `Each primary direct crank carries half of $mr\\omega^2$. How many of the ${p.cyl} point the same way?`, value: s.PD, unit: 'N', units: FORCE, tol: TOL,
        traps: [{ value: p.cyl * s.F, why: 'The ½ is missing. Each primary force is split into a direct and a reverse crank, **half** each; only the direct halves survive.' }, { value: s.F / 2, why: `That is one cylinder only. All ${p.cyl} direct cranks line up, so multiply by ${p.cyl}.` }, { value: s.PD / s.n, why: 'You divided by $n$. That belongs to the secondary force.' }, { value: s.PD * 2 * 2, why: 'Check the radius: the stroke seems to have been used, and the ½ is missing.' }],
        method: [`F = ${p.cyl}\\left(\\frac{mr\\omega^2}{2}\\right) = ${p.cyl}\\left(\\frac{${num(s.F)}}{2}\\right) = \\an{${num(s.PD)}\\ \\text{N}}`], methodNote: 'Primary direct cranks all lie on the real crank. Primary reverse cranks cancel.' },
      { id: 'd', kind: 'mcq', marks: 1, lesson: 'e3', formula: 'crank-rules', step: 4, prompt: 'The resultant secondary force is', format: 'Choose one', hint: 'Sketch the secondary direct cranks. How are they spread round the circle?', answer: 0,
        options: [{ text: 'zero', note: 'Correct: both sets of secondary cranks cancel.' }, { text: `${num(s.F / s.n)} N`, note: 'That is the secondary amplitude of a single cylinder. The cylinders cancel one another.' }, { text: `${num(s.PD / s.n)} N`, note: 'That assumes the secondary cranks line up like the primary direct ones. They are spread evenly instead.' }, { text: 'equal to the primary force', note: 'Secondary cranks are $n$ times smaller, and here they also cancel.' }],
        method: ['\\sum F_{SD} = 0,\\quad \\sum F_{SR} = 0\\ \\Rightarrow\\ \\an{F_S = 0}'], methodNote: 'Equal vectors spread evenly round a circle close up to zero.' },
    ],
    solution: radialScenes(p),
    mistakes: ['Using the stroke as the crank radius.', 'Forgetting the ½ of the direct crank.', 'Assuming everything balances in a radial engine.'],
    final: [`(a) n = ${num(s.n)}`, `(b) ${num(s.F)} N`, `(c) ${num(s.PD)} N, along the crank`, '(d) zero'],
  };
}

/* Q4 ------------------------------------------------------------------ */
const Q4V = [
  { m: 1.4, stroke: 0.15, rod: 0.225, N: 2400, cranks: [180, 0, 180] }, { m: 1.1, stroke: 0.12, rod: 0.24, N: 2700, cranks: [0, 180, 0] }, { m: 1.8, stroke: 0.16, rod: 0.2, N: 2100, cranks: [180, 0, 180] },
  { m: 1.3, stroke: 0.13, rod: 0.26, N: 2500, cranks: [0, 180, 0] }, { m: 0.9, stroke: 0.1, rod: 0.2, N: 3200, cranks: [180, 0, 180] },
];
function q4(v: number): Question {
  const p = Q4V[v], s = solveV(p), P0 = s.c0.primary * s.F, S0 = s.c0.secondary * s.F, T180 = s.c180.total * s.F, n1 = p.cranks.filter((c) => c === 180).length, n0 = 3 - n1;
  return {
    id: 'q4', n: 4, title: 'V-6 engine: out-of-balance forces', lessons: ['e1', 'e2'], topic: 'reciprocating', difficulty: 'Intermediate, several steps', style: 'As 2020/21-1 Q2 and 2022/23-1 Q2',
    statement: [`A 6-cylinder V engine has three crank planes A, B and C, equally spaced along the shaft, with cranks at ${p.cranks.map((c) => c + '°').join(' – ')}. Two connecting rods work on each crank. The centre planes of the two banks are inclined at 60° on each side of the vertical.`, `The stroke is ${num(p.stroke * 1000)} mm, the connecting rods are ${num(p.rod * 1000)} mm long and the reciprocating mass per cylinder is ${p.m} kg. The engine runs at ${p.N} rpm.`, 'Take **upwards as positive** and give forces at the crank positions stated.'],
    figure: { k: 'crank', phis: [-60, 60], theta: 0, n: s.n, kind: 'layout', caption: 'One crank plane, crank at 0°' },
    parts: [
      { id: 'a', kind: 'numeric', marks: 1, lesson: 'e1', formula: 'crank-geometry', step: 0, prompt: 'Find the ratio $n$.', format: 'Number without unit', hint: 'Halve the stroke first.', value: s.n, unit: '–', units: ['–', 'm', 'mm'], tol: TOL, traps: [{ value: p.rod / p.stroke, why: 'You divided by the stroke, not by the crank radius.' }, { value: 1 / s.n, why: 'Upside down: $n = l/r$.' }],
        method: [`n = \\frac{l}{\\text{stroke}/2} = \\frac{${num(p.rod)}}{${num(s.r)}} = \\an{${num(s.n)}}`], methodNote: 'Crank radius is half the stroke.' },
      { id: 'b', kind: 'numeric', marks: 2, lesson: 'e1', formula: 'primary', step: 1, prompt: 'Find $mr\\omega^2$ for one cylinder.', format: 'Number with unit', hint: 'Metres and rad/s.', value: s.F, unit: 'N', units: FORCE, tol: TOL, traps: [{ value: 2 * s.F, why: 'Twice too big: either the stroke was used as $r$, or both cylinders were counted.' }, { value: p.m * s.r * p.N ** 2, why: 'You used rpm instead of rad/s.' }],
        method: [`mr\\omega^2 = ${p.m}\\times${num(s.r)}\\times${num(s.w)}^2 = \\an{${num(s.F)}\\ \\text{N}}`], methodNote: `$\\omega = 2\\pi(${p.N})/60 = ${num(s.w)}$ rad/s.` },
      { id: 'c', kind: 'numeric', marks: 3, lesson: 'e2', formula: 'crank-rules', step: 6, prompt: 'Find the resultant **primary** force in a plane whose crank is at 0°.', format: 'Signed number with unit (up +)', hint: 'The two direct cranks point up. Mirror them in the cylinder lines for the reverse cranks.', value: P0, unit: 'N', units: FORCE, tol: TOL,
        traps: [{ value: s.F, why: 'Only the direct cranks were counted. The reverse cranks pull down by $\\tfrac12mr\\omega^2$.' }, { value: 1.5 * s.F, why: 'The reverse cranks were added the wrong way. Mirrored in a 60° line, vertical becomes 120°, which points **downwards**.' }, { value: -P0, why: 'Right size, wrong direction: up is positive and the direct cranks win.' }, { value: 2 * s.F, why: 'Each imaginary crank carries only **half** of $mr\\omega^2$.' }],
        method: ['F_{PD} = +mr\\omega^2,\\qquad F_{PR} = -2(\\tfrac12mr\\omega^2)\\cos60^\\circ', `F_P = \\tfrac12mr\\omega^2 = \\an{${num(P0)}\\ \\text{N}}`], methodNote: 'Direct cranks up, reverse cranks at 120° either side.' },
      { id: 'd', kind: 'numeric', marks: 3, lesson: 'e2', formula: 'secondary', step: 6, prompt: 'Find the resultant **secondary** force in the same plane.', format: 'Signed number with unit (up +)', hint: 'Measure the crank angle from the cylinder line, double it, then mirror for the reverse crank. Each carries $mr\\omega^2/2n$.', value: S0, unit: 'N', units: FORCE, tol: TOL,
        traps: [{ value: -S0, why: 'Right size, wrong direction. The secondary reverse cranks both point straight down and outweigh the direct ones.' }, { value: P0 / s.n, why: 'You divided the primary result by $n$. The secondary cranks are at different angles, so they must be added again; the sign comes out negative.' }, { value: 2 * S0, why: 'Each secondary crank carries $mr\\omega^2/2n$, not $mr\\omega^2/n$.' }, { value: S0 * s.n, why: 'You forgot to divide by $n$.' }],
        method: [`F_{SD} = +2\\left(\\tfrac{mr\\omega^2}{2n}\\right)\\cos60^\\circ,\\qquad F_{SR} = -2\\left(\\tfrac{mr\\omega^2}{2n}\\right)`, `F_S = -\\frac{mr\\omega^2}{2n} = -\\frac{${num(s.F)}}{2(${num(s.n)})} = \\an{${num(S0)}\\ \\text{N}}`], methodNote: 'Direct at ±60°, reverse at 180°.' },
      { id: 'e', kind: 'numeric', marks: 3, lesson: 'e2', formula: 'crank-rules', step: 7, prompt: 'Find the **total** force in a plane whose crank is at 180°.', format: 'Signed number with unit (up +)', hint: 'Which of the two forces changes sign when the crank turns by 180°?', value: T180, unit: 'N', units: FORCE, tol: TOL,
        traps: [{ value: -(P0 + S0), why: 'You reversed **both** forces. The secondary cranks turn through 360°, so the secondary force keeps its sign.' }, { value: P0 + S0, why: 'That is the 0° plane. At 180° the primary force reverses.' }, { value: -T180, why: 'Right size, wrong sign: the force acts downwards.' }, { value: -P0, why: 'The secondary force was left out.' }],
        method: [`F_{180^\\circ} = -(${num(P0)}) + (${num(S0)}) = \\an{${num(T180)}\\ \\text{N}}`], methodNote: 'Primary reverses, secondary stays.' },
      { id: 'f', kind: 'numeric', marks: 2, lesson: 'e2', step: 8, prompt: 'Find the net force on the whole engine.', format: 'Signed number with unit (up +)', hint: 'Count how many planes are at 0° and how many at 180°.', value: s.net, unit: 'N', units: FORCE, tol: TOL,
        traps: [{ value: n1 * s.c0.total * s.F + n0 * T180, why: 'The numbers of planes are swapped. Check the crank sequence.' }, { value: s.c0.total * s.F + T180, why: 'Only one plane of each kind was counted; there are three planes.' }, { value: -s.net, why: 'Right size, wrong sign.' }],
        method: [`F_{net} = ${n0}(${num(s.c0.total * s.F)}) + ${n1}(${num(T180)}) = \\an{${num(s.net)}\\ \\text{N}}`], methodNote: 'Add the plane forces with their signs.' },
      { id: 'g', kind: 'mcq', marks: 1, lesson: 'e2', step: 8, prompt: 'Is there an unbalanced couple about the middle plane?', format: 'Choose one', hint: 'Compare the forces at A and C.', answer: 1, options: [{ text: 'Yes, because the net force is not zero', note: 'A net force does not imply a couple. Look at the moments about the middle plane.' }, { text: 'No, because the forces at A and C are equal and act the same way', note: 'Correct: their moments about B cancel.' }, { text: 'Yes, because the crank at B points the other way', note: 'The force at B acts through the middle plane, so it has no moment about it.' }, { text: 'No, because all rods act in one plane', note: 'That is true for a radial engine, not for a V engine with three crank planes.' }],
        method: ['\\sum M_B = F_A d - F_C d = \\an{0}'], methodNote: 'Symmetry about the middle plane.' },
    ],
    solution: vScenes(p),
    mistakes: ['Reversing the secondary force at 180°.', 'Forgetting that there are two cylinders per plane.', 'Doubling angles from the vertical instead of from the cylinder line.', 'Dropping signs when adding planes.'],
    final: [`(a) ${num(s.n)}`, `(b) ${num(s.F)} N`, `(c) ${num(P0)} N up`, `(d) ${num(S0)} N (down)`, `(e) ${num(T180)} N (down)`, `(f) ${num(s.net)} N (${s.net < 0 ? 'down' : 'up'})`, '(g) No couple'],
  };
}

/* Q5 ------------------------------------------------------------------ */
const Q5V = [
  { lo: 50, hi: 130, mid: 20, neg: -10, d: [0.2, 0.1, 0.15], rate: 6000, N: 500, al: 0.04, Im: 1.4, rho: 7800, k: 4 },
  { lo: 60, hi: 140, mid: 20, neg: -15, d: [0.2, 0.1, 0.2], rate: 5760, N: 450, al: 0.05, Im: 1.0, rho: 7200, k: 5 },
  { lo: 45, hi: 105, mid: 15, neg: -5, d: [0.2, 0.1, 0.2], rate: 5625, N: 550, al: 0.03, Im: 1.2, rho: 7850, k: 4 },
  { lo: 80, hi: 160, mid: 30, neg: -20, d: [0.25, 0.1, 0.2], rate: 4800, N: 600, al: 0.04, Im: 2.0, rho: 7800, k: 5 },
  { lo: 55, hi: 125, mid: 25, neg: -10, d: [0.16, 0.08, 0.16], rate: 7200, N: 480, al: 0.05, Im: 0.9, rho: 8200, k: 4 },
];
function q5(v: number): Question {
  const p = Q5V[v], rest = p.d.reduce((a, b) => a + b, 0), t = 3600 / p.rate - rest;
  const fp = { segs: [{ T0: p.lo, T1: p.lo, dt: t }, { T0: p.lo, T1: p.hi, dt: p.d[0] }, { T0: p.mid, T1: p.mid, dt: p.d[1] }, { T0: p.neg, T1: p.neg, dt: p.d[2] }], type: 2 as const, N: p.N, alpha: p.al, Im: p.Im, rho: p.rho, ratio: p.k, perHour: p.rate, tIndex: 0 };
  const s = solveFly(fp), T = s.a.T, rad5 = (I: number, k: number, half = 1) => Math.pow((2 * I * k) / (Math.PI * p.rho * half), 1 / 5);
  const absMean = (s.a.work - 2 * p.neg * p.d[2]) / T;
  return {
    id: 'q5', n: 5, title: 'Stamping press flywheel', lessons: ['f1', 'f2', 'f3'], topic: 'flywheel', difficulty: 'Application', style: 'As 2022/23-1 Q3 and 2020/21-1 Q3',
    statement: [`A workshop press stamps ${p.rate} brackets per hour, one per cycle. A motor with constant torque drives it at a mean speed of ${p.N} rpm. In each cycle the press needs`, `${p.lo} N·m for $t$ seconds, then a torque rising in a straight line from ${p.lo} to ${p.hi} N·m over ${p.d[0]} s, then ${p.mid} N·m for ${p.d[1]} s, then ${p.neg} N·m for ${p.d[2]} s.`.replace('-', '−'), `The rotating parts of the motor and press already have a moment of inertia of ${p.Im} kg·m². The coefficient of fluctuation of speed must be ${p.al}. The flywheel is a solid disc of density ${p.rho} kg/m³ with a radius ${p.k} times its thickness.`],
    figure: { k: 'torque', segs: fp.segs, type: 2 },
    parts: [
      { id: 'a', kind: 'numeric', marks: 2, lesson: 'f1', formula: 'rate', step: 0, prompt: 'Find the time $t$.', format: 'Number with unit', hint: 'First find how long one whole cycle takes.', value: t, unit: 's', units: ['s', 'min', 'rad/s'], tol: TOL, traps: [{ value: T, why: 'That is the whole cycle. Subtract the three known times.' }],
        method: [`T_{cycle} = \\frac{3600}{${p.rate}} = ${num(T)}\\ \\text{s}`, `t = ${num(T)} - ${num(rest)} = \\an{${num(t)}\\ \\text{s}}`], methodNote: 'One product per cycle.' },
      { id: 'b', kind: 'numeric', marks: 3, lesson: 'f1', formula: 'mean-torque', step: 1, prompt: 'Find the mean torque.', format: 'Number with unit', hint: 'Area under the diagram divided by the cycle time. The ramp is a trapezium; the last block is negative.', value: s.a.mean, unit: 'N·m', units: ['N·m', 'N', 'J', 'W'], tol: TOL, traps: [{ value: absMean, why: 'The part below the axis was added. Its area is negative.' }, { value: s.a.work, why: 'That is the area. Divide it by the cycle time.' }, { value: (p.lo + p.hi + p.mid + p.neg) / 4, why: 'A plain average of the torque values ignores how long each one lasts.' }],
        method: [`T_{mean} = \\frac{${p.lo}(${num(t)}) + \\tfrac12(${p.lo}+${p.hi})(${p.d[0]}) + ${p.mid}(${p.d[1]}) ${p.neg}(${p.d[2]})}{${num(T)}}`, `= \\frac{${num(s.a.work)}}{${num(T)}} = \\an{${num(s.a.mean)}\\ \\text{N m}}`], methodNote: 'Equal work over one cycle; $\\omega$ cancels.' },
      { id: 'c', kind: 'numeric', marks: 4, lesson: 'f2', formula: 'energy-fluct', step: 4, prompt: 'Find the maximum fluctuation of energy $\\beta E$.', format: 'Number with unit', hint: 'Measure heights from the mean line, find the areas, multiply by $\\omega$ in rad/s.', value: s.bE, unit: 'J', units: ['J', 'kJ', 'N', 'W'], tol: 0.02, traps: [{ value: s.a.fluct, why: `The area is still in N·m·s. Multiply by $\\omega$ = ${num(s.w)} rad/s to get joules.` }, { value: s.a.fluct * p.N, why: 'You multiplied by the speed in rpm. Use rad/s.' }, { value: 2 * s.bE, why: 'You added the area above and the area below. Use $E_{max} - E_{min}$: only one of them.' }],
        method: [`\\text{area above mean} = ${num(s.a.fluct)}\\,\\omega`, `\\beta E = ${num(s.a.fluct)}\\times${num(s.w)} = \\an{${num(s.bE)}\\ \\text{J}}`], methodNote: 'There is one block above and one below the mean, so $E_{max} - E_{min}$ equals one block.' },
      { id: 'd', kind: 'numeric', marks: 3, lesson: 'f3', formula: 'machine-inertia', step: 5, prompt: 'Find the moment of inertia of the **flywheel**.', format: 'Number with unit', hint: 'The formula gives the inertia of everything that turns.', value: s.If, unit: 'kg·m²', units: INERTIA, tol: 0.02, traps: [{ value: s.I, why: `That is the overall inertia. The motor and press already provide ${p.Im} kg·m², so subtract it.` }, { value: s.I + p.Im, why: 'The machine inertia should be subtracted, not added.' }],
        method: [`I_{overall} = \\frac{${num(s.bE)}}{${p.al}\\times${num(s.w)}^2} = ${num(s.I)}\\ \\text{kg m}^2`, `I_{flywheel} = ${num(s.I)} - ${p.Im} = \\an{${num(s.If)}\\ \\text{kg m}^2}`], methodNote: 'Overall minus what is already there.' },
      { id: 'e', kind: 'numeric', marks: 2, lesson: 'f3', formula: 'disc', step: 6, prompt: 'Find the radius of the flywheel.', format: 'Number with unit', hint: `Write $t = r/${p.k}$ and collect the powers of $r$.`, value: s.r, unit: 'm', units: LEN, tol: 0.01, traps: [{ value: rad5(s.If / 2, p.k), why: 'The ½ in $I = \\tfrac12mr^2$ is missing.' }, { value: rad5(s.I, p.k), why: 'You used the overall inertia. Use the flywheel’s share.' }, { value: rad5(s.If, 1 / p.k), why: 'The ratio is upside down: the radius is the larger one.' }],
        method: [`I = \\frac{\\rho\\pi r^5}{${2 * p.k}}`, `r = \\left(\\frac{${2 * p.k}\\times${num(s.If)}}{${p.rho}\\pi}\\right)^{1/5} = \\an{${num(s.r)}\\ \\text{m}}`], methodNote: 'Substitute the thickness first, then take the fifth root.' },
      { id: 'f', kind: 'numeric', marks: 1, lesson: 'f3', formula: 'disc', step: 6, prompt: 'Find its thickness.', format: 'Number with unit', hint: 'Use the given ratio.', value: s.t, unit: 'm', units: LEN, tol: TOL, traps: [{ value: s.r * p.k, why: 'You multiplied by the ratio. The thickness is the smaller size.' }],
        method: [`t = \\frac{${num(s.r)}}{${p.k}} = \\an{${num(s.t)}\\ \\text{m}}`], methodNote: `$r = ${p.k}t$.` },
    ],
    solution: flyScenes(fp),
    mistakes: ['Counting the negative torque as positive.', 'Leaving the energy in N·m·s.', 'Forgetting to subtract the machine inertia.', 'Taking the wrong root.'],
    final: [`(a) ${num(t)} s`, `(b) ${num(s.a.mean)} N·m`, `(c) ${num(s.bE)} J`, `(d) ${num(s.If)} kg·m²`, `(e) ${num(s.r)} m`, `(f) ${num(s.t)} m`],
  };
}

/* Q6 ------------------------------------------------------------------ */
interface Mod { id: string; x: number; m: number; r: number; ang: number }
const DX: Record<string, number> = { A: 0.2, B: 0.4, C: 0.7, D: 1.0 };
const mod = (id: string, m: number, r: number, ang: number): Mod => ({ id, x: DX[id], m, r, ang });
const Q6V: { M: number; N: number; cap: number; mods: Mod[] }[] = [
  { M: 12, N: 1500, cap: 5, mods: [mod('A', -0.4, 0.15, 60), mod('C', 0.3, 0.2, 150), mod('D', 0.2, 0.1, 270)] },
  { M: 15, N: 1200, cap: 4, mods: [mod('B', -0.5, 0.2, 30), mod('C', 0.4, 0.15, 120), mod('D', -0.35, 0.25, 200)] },
  { M: 10, N: 1800, cap: 6, mods: [mod('A', 0.6, 0.1, 45), mod('B', -0.4, 0.1, 160), mod('D', 0.25, 0.2, 300)] },
  { M: 18, N: 1000, cap: 3, mods: [mod('A', -0.6, 0.2, 110), mod('B', 0.5, 0.15, 20), mod('D', -0.4, 0.2, 240)] },
  { M: 8, N: 2000, cap: 7, mods: [mod('B', 0.5, 0.08, 70), mod('C', -0.3, 0.15, 210), mod('D', 0.2, 0.15, 340)] },
];
function q6(v: number): Question {
  const c = Q6V[v], L = 1.2;
  const masses = Object.keys(DX).map((id) => ({ id, x: DX[id], kg: c.M + (c.mods.find((q) => q.id === id)?.m ?? 0) }));
  const p: ShaftProblem = {
    rows: c.mods, ref: { id: 'X', x: 0 }, other: { id: 'Y', x: L }, N: c.N, bearings: true,
    planes: [{ id: 'X', x: 0, kind: 'bearing' }, ...masses.map((q) => { const m = c.mods.find((z) => z.id === q.id)?.m; return { id: q.id, x: q.x, kind: 'disc' as const, note: m ? `${m > 0 ? '+' : '−'}${Math.abs(m)} kg` : undefined }; }), { id: 'Y', x: L, kind: 'bearing' }],
  };
  const s = solveShaft(p), st = staticReactions(masses, 0, L), mX = mag(s.ref), mY = mag(s.other), mBig = Math.max(mX, mY), w = Math.sqrt((c.cap * 1000) / mBig), wS = Math.sqrt((c.cap * 1000) / Math.min(mX, mY));
  const Nmax = (w * 30) / Math.PI, big = mX > mY ? 'X' : 'Y', dirY = (ang(s.other) + 180) % 360;
  const acute = (Math.atan2(Math.abs(s.other.y), Math.abs(s.other.x)) * 180) / Math.PI;
  const noSign = solveTwoPlanes(c.mods.map((q) => ({ id: q.id, x: q.x, mr: Math.abs(q.m) * q.r, ang: q.ang })), 0, L);
  const W = masses.map((q) => q.kg * G), unmod = (c.M * G * (0.2 + 0.4 + 0.7 + 1.0)) / L, unX = 4 * c.M * G - unmod;
  const loads = p.planes.map((q) => ({ ...q, note: undefined, load: masses.find((z) => z.id === q.id)?.kg }));
  const extra: Scene[] = [
    { title: 'Static reaction at X', op: 'Substitute', why: 'Every disc has weight, including the one that was not modified. Use the modified masses and take moments about Y so that $R_Y$ drops out.', tex: [`\\sum M_Y = 0`, `\\un{R_X}(1.2) = ${masses.map((q) => `${num(q.kg)}g(${num(L - q.x)})`).join(' + ')}`, `R_X = \\frac{${num(masses.reduce((a, q) => a + q.kg * (L - q.x), 0))}\\times9.81}{1.2} = \\an{${num(st.left)}\\ \\text{N}}`], visual: { k: 'shaft', planes: loads, from: 'Y', highlight: ['A', 'B', 'C', 'D'] } },
    { title: 'Worst total load at X', op: 'Combine', why: 'Once per revolution the rotating force points straight down with the weight.', tex: [`F_{X,max} = ${num(s.F_ref)} + ${num(st.left)} = \\an{${num(s.F_ref + st.left)}\\ \\text{N}}`], visual: { k: 'vec', vectors: [{ id: 'd', mag: s.F_ref, ang: 270, label: `dynamic ${num(s.F_ref)}`, role: 'known' }, { id: 's', mag: st.left, ang: 270, label: `static ${num(st.left)}`, role: 'known' }], chain: true } },
    { title: 'Speed limit', op: 'Rearrange', why: `The bearing with the larger $mr$ (here ${big}) reaches its limit first, so it sets the speed.`, tex: [`\\un{\\omega} = \\sqrt{\\frac{F_{max}}{(mr)_${big}}} = \\sqrt{\\frac{\\kn{${c.cap * 1000}}}{${num(mBig)}}} = ${num(w)}\\ \\text{rad/s}`, `N = ${num(w)}\\times\\cv{\\frac{60}{2\\pi}} = \\an{${num(Nmax)}\\ \\text{rpm}}`] },
  ];
  const dist = c.mods.map((q) => `**Disc ${q.id}:** ${Math.abs(q.m)} kg ${q.m < 0 ? 'removed' : 'added'} at radius ${q.r} m, ${q.ang}°`);
  return {
    id: 'q6', n: 6, title: 'Four-disc shaft: forces, loads and speed limit', lessons: ['r2', 'r4'], topic: 'rotating', difficulty: 'Examination level', style: 'Combines 2022/23-1 Q1, 2022/23-2 Q1 and 2020/21-1 Q1(ii)',
    statement: [`A shaft carries four uniform discs A, B, C and D, each of mass ${c.M} kg, at 0.2, 0.4, 0.7 and 1.0 m from bearing X. Bearing Y is 1.2 m from X. The shaft turns at ${c.N} rpm and is balanced at first. The discs are then modified:`, ...dist, 'Angles are measured anticlockwise from 0° on the right.'],
    figure: { k: 'shaft', planes: p.planes },
    parts: [
      { id: 'a', kind: 'numeric', marks: 3, lesson: 'r2', formula: 'sum-mrd', step: 4, prompt: 'Taking X as reference, find the size of the net $mr$ needed at bearing Y.', format: 'Number with unit', hint: 'Make the table, use $\\sum mrd = 0$ in $x$ and $y$, then divide by 1.2 m.', value: mY, unit: 'kg·m', units: ['kg·m', 'kg', 'N', 'kg·m²'], tol: 0.02,
        traps: [{ value: mY * L, why: 'That is $mrd$. Divide by the distance from X to Y, 1.2 m.' }, { value: mag(noSign.other), why: 'The removed mass was treated as added. Give it a negative $mr$, or turn its angle by 180°.' }],
        method: [`(mr)_{Yx} = ${num(s.other.x)},\\quad (mr)_{Yy} = ${num(s.other.y)}`, `(mr)_Y = \\sqrt{(${num(s.other.x)})^2 + (${num(s.other.y)})^2} = \\an{${num(mY)}\\ \\text{kg m}}`], methodNote: 'Resolve every $mrd$, keep the minus sign for removed mass, and divide the closing vector by 1.2 m.' },
      { id: 'b', kind: 'numeric', marks: 2, lesson: 'r2', formula: 'resultant', step: 8, prompt: 'Find the direction of the dynamic force **on bearing Y** (0° to 360°).', format: 'Angle in degrees', hint: 'Get the quadrant from the signs. Then remember that the shaft pushes on the bearing in the opposite direction.', value: dirY, unit: '°', units: ['°', 'rad/s', '–'], tol: 1.5, angle: true,
        traps: [{ value: ang(s.other), why: 'That is the force on the **shaft**. The force on the bearing is opposite: add 180°.' }, { value: acute, why: 'That is only the acute angle from the calculator. Use the signs of the components to place it in the right quadrant.' }, { value: (ang(noSign.other) + 180) % 360, why: 'The sign of the removed mass was missed.' }],
        method: [`\\theta_{shaft} = ${degs(ang(s.other))}^\\circ`, `\\theta_{bearing} = \\an{${degs(dirY)}^\\circ}`], methodNote: 'Newton’s third law: equal and opposite.' },
      { id: 'c', kind: 'numeric', marks: 2, lesson: 'r2', formula: 'centrifugal', step: 8, prompt: 'Find the dynamic force on bearing Y.', format: 'Number with unit', hint: '$F = mr\\omega^2$ with $\\omega$ in rad/s.', value: s.F_other, unit: 'N', units: FORCE, tol: 0.02, traps: [{ value: mY * c.N ** 2, why: 'You used rpm. Convert to rad/s.' }, { value: mY * s.w, why: 'You did not square $\\omega$.' }, { value: mag(noSign.other) * s.w ** 2, why: 'The removed mass was treated as added.' }],
        method: [`F_Y = ${num(mY)}\\times${num(s.w)}^2 = \\an{${num(s.F_other)}\\ \\text{N}}`], methodNote: `$\\omega = ${num(s.w)}$ rad/s.` },
      { id: 'd', kind: 'numeric', marks: 3, lesson: 'r2', formula: 'sum-mr', step: 8, prompt: 'Find the dynamic force on bearing X.', format: 'Number with unit', hint: 'Now use $\\sum mr = 0$, including the vector at Y.', value: s.F_ref, unit: 'N', units: FORCE, tol: 0.02,
        traps: [{ value: mag(sum(s.planes.map((q) => polar(q.mr, q.ang)))) * s.w ** 2, why: 'The vector at Y was left out of $\\sum mr = 0$.' }, { value: mag(noSign.ref) * s.w ** 2, why: 'The removed mass was treated as added.' }, { value: mX * c.N ** 2, why: 'You used rpm. Convert to rad/s.' }],
        method: [`(mr)_X = \\sqrt{(${num(s.ref.x)})^2 + (${num(s.ref.y)})^2} = ${num(mX)}\\ \\text{kg m}`, `F_X = ${num(mX)}\\times${num(s.w)}^2 = \\an{${num(s.F_ref)}\\ \\text{N}}`], methodNote: 'All five vectors (three discs, Y and X) must close.' },
      { id: 'e', kind: 'numeric', marks: 2, lesson: 'r4', formula: 'static', step: 9, prompt: 'Find the static reaction at X, using the modified disc masses.', format: 'Number with unit', hint: 'Moments about Y. All four discs have weight.', value: st.left, unit: 'N', units: FORCE, tol: 0.005, traps: [{ value: unX, why: `You used the original ${c.M} kg for every disc. The question asks for the modified masses.` }, { value: st.right, why: 'That is the reaction at Y.' }, { value: st.left / G, why: 'Multiply by $g$: this is a mass, not a force.' }],
        method: [`R_X = \\frac{\\sum W(1.2 - x)}{1.2} = \\an{${num(st.left)}\\ \\text{N}}`, `\\text{check: } R_X + R_Y = ${num(st.left)} + ${num(st.right)} = ${num(W.reduce((a, b) => a + b, 0))}\\ \\text{N}`], methodNote: 'Weight acts at each disc, balanced or not.' },
      { id: 'f', kind: 'numeric', marks: 1, lesson: 'r4', formula: 'max-total', step: 10, prompt: 'Find the maximum total force on bearing X.', format: 'Number with unit', hint: 'When do the two loads act in the same direction?', value: s.F_ref + st.left, unit: 'N', units: FORCE, tol: 0.02, traps: [{ value: Math.abs(s.F_ref - st.left), why: 'That is the minimum, when they oppose each other.' }, { value: Math.hypot(s.F_ref, st.left), why: 'Pythagoras is for forces at right angles. At the worst instant they are in line, so add them.' }],
        method: [`${num(s.F_ref)} + ${num(st.left)} = \\an{${num(s.F_ref + st.left)}\\ \\text{N}}`], methodNote: 'In line at the worst instant.' },
      { id: 'g', kind: 'numeric', marks: 2, lesson: 'r4', formula: 'max-speed', step: 11, prompt: `Each bearing can take a dynamic force of ${c.cap} kN. Neglecting weight, find the highest safe shaft speed.`, format: 'Number with unit (rpm or rad/s)', hint: 'Which bearing has the larger $mr$?', value: Nmax, unit: 'rpm', units: ['rpm', 'rad/s', 'N'], tol: 0.02, traps: [{ value: (wS * 30) / Math.PI, why: `That is the limit of the other bearing. Bearing ${big} has the larger $mr$ and fails first.` }, { value: Nmax / Math.sqrt(1000), why: 'Convert kN to N first.' }],
        method: [`\\omega = \\sqrt{\\frac{${c.cap * 1000}}{${num(mBig)}}} = ${num(w)}\\ \\text{rad/s}`, `N = \\an{${num(Nmax)}\\ \\text{rpm}}`], methodNote: `Bearing ${big} governs.` },
    ],
    solution: [...shaftScenes(p), ...extra],
    mistakes: ['Sign of the removed mass.', 'Giving the force on the shaft instead of on the bearing.', 'Leaving the unmodified disc out of the static load.', 'Choosing the higher speed limit.'],
    final: [`(a) ${num(mY)} kg·m`, `(b) ${degs(dirY)}°`, `(c) ${num(s.F_other)} N`, `(d) ${num(s.F_ref)} N`, `(e) ${num(st.left)} N`, `(f) ${num(s.F_ref + st.left)} N`, `(g) ${num(Nmax)} rpm, bearing ${big} fails first`],
  };
}

export const QUESTIONS: QuestionDef[] = [
  { id: 'q1', n: 1, variants: Q1V.length, make: q1 }, { id: 'q2', n: 2, variants: Q2V.length, make: q2 }, { id: 'q3', n: 3, variants: Q3V.length, make: q3 },
  { id: 'q4', n: 4, variants: Q4V.length, make: q4 }, { id: 'q5', n: 5, variants: Q5V.length, make: q5 }, { id: 'q6', n: 6, variants: Q6V.length, make: q6 },
  ...PACKS.flatMap((p) => p.questions),
];
const cache = new Map<string, Question>();
export function getQuestion(id: string, variant = 0): Question {
  const key = `${id}:${variant}`;
  if (!cache.has(key)) cache.set(key, QUESTIONS.find((q) => q.id === id)!.make(variant));
  return cache.get(key)!;
}
/** "Q3" for the first set, "V3", "D3" or "T3" for the others. */
export const questionOf = (n: number | string) => (typeof n === 'number' ? `Q${n}` : n);
export const totalMarks = (q: Question) => q.parts.reduce((s: number, p: Part) => s + p.marks, 0);
