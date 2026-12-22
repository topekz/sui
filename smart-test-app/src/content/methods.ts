/** Exam methods: the lecturer's "Solution Strategy" slides, one per question type, with what to write at each step. */
import { PACKS } from './packs';
import type { LessonId, Method, Plan } from './types';

const MECH_METHODS: Method[] = [
  { id: 'bearing', title: 'Force on two bearings (Type 2)', source: 'Chapter 5 notes, “Type 2: Force acting on bearing”', spot: 'The question asks for forces at bearings, a total load or a safe speed.',
    steps: [
      { do: 'Identify the type', how: 'Unknowns are the two **bearings**: Type 2.' },
      { do: 'Make the table', how: 'Columns: plane, $m$, $r$, $mr$, $d$, $mrd$, $\\theta$. Include every unbalanced plane and both bearings. Ignore planes already balanced. Removed mass is negative.' },
      { do: 'Choose the reference plane', how: 'Put it at one bearing. Its $d$ is 0, so one unknown disappears.' },
      { do: 'Solve $\\sum mrd = 0$', how: 'Horizontal line with cosines, vertical line with sines. This gives the **other** bearing.' },
      { do: 'Then solve $\\sum mr = 0$', how: 'Include the bearing you have just found, **with its sign**. This gives the reference bearing.' },
      { do: 'Finish', how: 'Size by Pythagoras, angle from the quadrant, then $F = mr\\omega^2$ with $\\omega$ in rad/s. For the maximum load add the static reaction.' }],
    check: 'Take moments about the other bearing. They must also give zero.' },
  { id: 'balance', title: 'Balance a shaft with two masses (Type 1)', source: 'Chapter 5 notes, “Type 1: To Balance Shaft”', spot: 'The question asks for masses to add at two named planes.',
    steps: [
      { do: 'Identify the type', how: 'Unknowns are two **correction masses**: Type 1.' },
      { do: 'Make the table', how: 'Include every unbalanced plane and the two correction planes. **Ignore the bearings.**' },
      { do: 'Choose the reference plane', how: 'Put it at one correction plane. Distances on one side are positive, on the other side negative.' },
      { do: 'Solve $\\sum mrd = 0$', how: 'Gives $m$ and $\\theta$ at the other correction plane.' },
      { do: 'Then solve $\\sum mr = 0$', how: 'Gives $m$ and $\\theta$ at the reference plane.' },
      { do: 'Finish', how: 'Divide each $mr$ by its given radius to get the mass. Use the angles as found.' }],
    check: 'A balanced shaft has no dynamic bearing force at any speed; only the static load is left.' },
  { id: 'inline', title: 'In-line engine: degree of balance', source: 'Chapter 6 notes, in-line engine examples 1 to 5', spot: 'Cylinders in one row, a firing order, and “investigate the balance”.',
    steps: [
      { do: 'Find the angle interval', how: '$720^\\circ/N$ for a four-stroke engine, $360^\\circ/N$ for a two-stroke.' },
      { do: 'Place the cranks', how: 'Follow the **firing order**. Write $\\theta$ and $2\\theta$ for every cylinder.' },
      { do: 'Make the table', how: 'Reference at the middle plane: $d$ negative on the left, positive on the right.' },
      { do: 'Forces', how: '$\\sum mr$ at $\\theta$ times $\\omega^2$ gives $F_P$. $\\sum mr$ at $2\\theta$ times $\\omega^2/n$ gives $F_S$.' },
      { do: 'Couples', how: '$\\sum mrd$ at $\\theta$ times $\\omega^2$ gives $M_P$. $\\sum mrd$ at $2\\theta$ times $\\omega^2/n$ gives $M_S$.' }],
    check: 'Report all four: $F_P$, $F_S$, $M_P$, $M_S$. A zero is a result, so write it down.' },
  { id: 'cranks', title: 'Radial and V engines: direct and reverse cranks', source: 'Chapter 6 notes, “Solution Steps”', spot: 'Cylinder lines point in different directions.',
    steps: [
      { do: 'Find $r$, $n$ and $mr\\omega^2$', how: '$r$ is half the stroke, $n = l/r$, $\\omega$ in rad/s.' },
      { do: 'Primary direct, $F_{PD}$', how: 'Always outwards along the real crank. Size $mr\\omega^2/2$.' },
      { do: 'Primary reverse, $F_{PR}$', how: 'Mirror image of $F_{PD}$ in the **cylinder line**.' },
      { do: 'Secondary direct, $F_{SD}$', how: 'If $F_{PD}$ is at $\\theta$ from the cylinder line, draw $F_{SD}$ at $2\\theta$ from it. Size $mr\\omega^2/2n$.' },
      { do: 'Secondary reverse, $F_{SR}$', how: 'Mirror image of $F_{SD}$ in the cylinder line.' },
      { do: 'Add up', how: 'One resultant circle for each of the four sets. For a V engine repeat for cranks at 180° and combine along the shaft.' }],
    check: 'Draw all four rows of circles even when you expect zero. The diagrams carry the reasoning.' },
  { id: 'flywheel', title: 'Flywheel questions in six steps', source: 'Flywheel notes, “Solutions Strategy”', spot: 'A torque diagram that repeats.',
    steps: [
      { do: 'Identify the type', how: 'Type 1: variable input, constant output (engine). Type 2: constant input, variable output (press).' },
      { do: 'Identify one cycle', how: 'Mark where the pattern starts to repeat.' },
      { do: 'Check the x-axis', how: 'It must be $\\theta$. If it is time, use $\\theta = \\omega t$.' },
      { do: 'Conservation of energy', how: 'Area under input = area under output over one cycle. This must leave **one** unknown: $T_{mean}$, or a missing time.' },
      { do: 'Superimpose the two graphs', how: 'Find every area between the curve and $T_{mean}$, then list the energy $U$, $U \\pm a$, … at each crossing.' },
      { do: 'Use the three equations', how: '$I = \\beta E/\\alpha\\omega_{mean}^2$, $\\ \\alpha = (\\omega_{max}-\\omega_{min})/\\omega_{mean}$, $\\ \\omega_{mean} = (\\omega_{max}+\\omega_{min})/2$.' }],
    check: 'Areas above the mean equal areas below, and the last energy returns to $U$.' },
];
export const METHODS: Method[] = [...MECH_METHODS, ...PACKS.flatMap((p) => p.methods)];
export const method = (id: string) => METHODS.find((m) => m.id === id)!;
export const LESSON_METHOD: Record<LessonId, string | null> = { r1: null, r2: 'bearing', r3: 'balance', r4: 'bearing', e1: null, e2: 'cranks', e3: 'cranks', e4: 'inline', f1: 'flywheel', f2: 'flywheel', f3: 'flywheel', ...Object.assign({}, ...PACKS.map((p) => p.lessonMethods)) };

/** What to notice in each practice question before calculating. */
export const PLANS: Record<string, Plan> = {
  ...Object.assign({}, ...PACKS.map((p) => p.plans)),
  q1: { given: ['A small mass is **removed**, at a known angle.'], find: 'Directions and reasons. No long calculation.', first: 'Draw the disc, mark the hole, and ask which side is now heavier.', method: null },
  q2: { given: ['Energy fluctuation $\\beta E$ in J', 'Speed fluctuation $\\alpha$ as a percentage', 'Mean speed in rpm'], find: 'The moment of inertia $I$ in kg·m².', first: 'This is step 6 of the flywheel method: the areas are already done for you. Write down which symbols you have.', method: 'flywheel' },
  q3: { given: ['Stroke and rod length in mm', 'Reciprocating mass **per cylinder**', 'Speed in rpm'], find: 'The resultant primary and secondary forces.', first: 'Write $r = \\text{stroke}/2$ in metres.', method: 'cranks' },
  q4: { given: ['Crank positions along the shaft', 'Banks at 60° each side', 'Stroke, rod, mass per cylinder, rpm'], find: 'Forces in a 0° plane and a 180° plane, then the whole engine.', first: 'Find $r$, $n$ and $mr\\omega^2$ once. Every later force is a fraction of it.', method: 'cranks' },
  q5: { given: ['Products per hour, which gives the cycle time', 'Torque needed in each part of the cycle', 'Machine inertia, $\\alpha$, density, $r:t$ ratio'], find: 'A time, then $T_{mean}$, $\\beta E$, $I$, and the disc size.', first: 'Constant motor, varying demand: **Type 2**. Find the cycle time first.', method: 'flywheel' },
  q6: { given: ['Position of every plane', 'Mass changes with radius and angle', 'Disc masses, for the static load', 'Speed and bearing strength'], find: 'Dynamic, static and total bearing loads, then a safe speed.', first: 'Unknowns are bearings: **Type 2**. Draw the empty table and fill in one row per modified disc.', method: 'bearing' },
};
