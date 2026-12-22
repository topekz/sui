import { DE, TH, VIB } from './packs';
import type { Issue, NoteAnswer, Rich, SubjectId, TopicId } from './types';

/** Results printed in the answer schemes vs. an independent recalculation (see tests/sources.test.ts). */
export interface PastQuestion { paper: string; q: string; topic: TopicId; asks: string; scheme: string; recalculated: string; status: 'match' | 'corrected' | 'note'; note?: Rich }
export const PAST: PastQuestion[] = [
  { paper: '2020/21-1', q: 'Q1', topic: 'rotating', asks: 'Dynamic bearing forces; speed at which a bearing fails', scheme: 'F_X 705.83 N, F_Y 315.81 N; 6387.5 rpm', recalculated: 'F_X 706.2 N, F_Y 315.8 N; 6386 rpm', status: 'match', note: 'Rounding only. The scheme prints 0.00447 once where 0.0447 kg·m is meant.' },
  { paper: '2020/21-1', q: 'Q2', topic: 'reciprocating', asks: 'V-10 out-of-balance forces; prediction for V-8', scheme: '1768.6 N up at A, C, E; 3537.3 N down at B, D', recalculated: '1768.6 N up; 3537.3 N down', status: 'match', note: 'These are forces **at the crank position drawn**. The true peak primary force during a turn is larger; see the V-engine lesson.' },
  { paper: '2020/21-1', q: 'Q3', topic: 'flywheel', asks: 'Unknown time, products per hour, inertia, disc size', scheme: 't 0.2 s, 4500/h, I 5.73 kg·m², r 0.2926 m', recalculated: 't 0.2 s, 4500/h, total I needed 5.73 kg·m²', status: 'note', note: 'The question says the machine already has 10 kg·m². Only 5.73 kg·m² is needed **in total**, so no flywheel would be required. The scheme leaves the 10 kg·m² out, although the 2022/23-1 scheme does subtract the machine inertia. Ask your lecturer which reading is expected.' },
  { paper: '2021/22-1 (A)', q: 'Q1', topic: 'rotating', asks: 'Bearing forces with overhung discs; two balancing masses', scheme: 'F_P 271.4 N, F_Q 147.35 N; m_C 0.1795 kg at 261.8°, m_E 0.074 kg at 33.4°', recalculated: 'F_P 271.3 N, F_Q 147.1 N; 0.1795 kg at 261.8°, 0.0745 kg at 33.4°', status: 'match' },
  { paper: '2021/22-1 (A)', q: 'Q2', topic: 'reciprocating', asks: '8-cylinder radial engine', scheme: 'F_PD 11 106.2 N, all others zero', recalculated: '11 103 N, all others zero', status: 'match', note: 'Rounding of ω only.' },
  { paper: '2021/22-1 (A)', q: 'Q3', topic: 'flywheel', asks: 'Mean torque, power, inertia, radius', scheme: '60 N·m, 3770 W, 19.1 kg·m², r 0.356 m', recalculated: '60 N·m, 3770 W, 19.10 kg·m², r 0.356 m', status: 'match' },
  { paper: '2021/22-1 (B)', q: 'Q1', topic: 'rotating', asks: 'As set A with different numbers', scheme: 'Typed F_Q 1028.1 N and m_E 1.71 kg; red ink 585.9 N, 0.3577 kg at 26.56°', recalculated: 'F_P 867.0 N, F_Q 585.6 N; m_C 0.85 kg at 268.1°, m_E 0.3606 kg at 26.3°', status: 'corrected', note: 'The typed values contain a slip (0.00126 used for 0.0126). The handwritten corrections are right.' },
  { paper: '2021/22-1 (B)', q: 'Q2', topic: 'reciprocating', asks: '8-cylinder radial engine', scheme: 'F_PD 15 349.9 N', recalculated: '15 349 N', status: 'match' },
  { paper: '2021/22-1 (B)', q: 'Q3', topic: 'flywheel', asks: 'Mean torque, power, inertia, radius', scheme: '60 N·m, 3141.6 W, 15.28 kg·m², r 0.345 m', recalculated: '60 N·m, 3142 W, 15.28 kg·m², r 0.345 m', status: 'match' },
  { paper: '2022/23-1', q: 'Q1', topic: 'rotating', asks: 'Dynamic and maximum total bearing forces', scheme: 'F_X 222.5 N, F_Y 1447.5 N; totals 609.6 N and 1830.5 N', recalculated: 'F_X 222.1 N, F_Y 1447.2 N; totals 609.2 N and 1840.0 N', status: 'corrected', note: 'In the vertical-force line the scheme uses 19.5 kg for disc D. Mass was **added**, so it should be 20.5 kg, giving a static reaction of 392.8 N at Y rather than 383.0 N.' },
  { paper: '2022/23-1', q: 'Q2', topic: 'reciprocating', asks: 'V-10 out-of-balance forces', scheme: '5263.8 N up at B, D; 10 527.6 N down at A, C, E', recalculated: '5263.8 N up; 10 527.6 N down', status: 'match' },
  { paper: '2022/23-1', q: 'Q3', topic: 'flywheel', asks: 'Flywheel inertia, size, extra inertia for a tighter speed range', scheme: '3.34 kg·m², r 0.253 m, t 0.0633 m; add 7.3 kg·m²', recalculated: '3.343 kg·m², r 0.2531 m, t 0.0633 m; add 7.29 kg·m²', status: 'match' },
  { paper: '2022/23-2', q: 'Q1', topic: 'rotating', asks: 'Bearing forces, totals, choice of bearing', scheme: 'F_L 939.6 N, F_R 663.2 N; totals 1135.8 N and 859.4 N', recalculated: 'F_L 937.7 N, F_R 668.1 N; totals 1133.9 N and 864.3 N', status: 'match', note: 'Rounding of mr to two figures only. Same bearing choice.' },
  { paper: '2022/23-2', q: 'Q2', topic: 'reciprocating', asks: '6-cylinder radial against V-6', scheme: 'Radial 18.90 kN; V-6 planes ¼ and −¾ mrω²', recalculated: 'Radial 18.09 kN; V-6 planes ¼ and −¾ mrω²', status: 'corrected', note: 'With the stroke of 250 mm in the question, $6 \\times \\tfrac12 mr\\omega^2 = 18\\,094$ N, so 18.90 looks like swapped digits. The scheme’s typed text also says 125 mm stroke, but its working uses $n = 2$, which needs 250 mm.' },
  { paper: '2022/23-2', q: 'Q3', topic: 'flywheel', asks: 'Mean torque, power, inertia, max/min speed, disc size', scheme: '68 N·m, 17 090 W, 13.114 kg·m², r 0.291 m', recalculated: '68 N·m, 17 090 W, 12.96 kg·m², r 0.2903 m, t 0.1452 m', status: 'corrected', note: 'The scheme’s own energy list gives $E_{max} - E_{min} = 3360\\pi + 1849.6\\pi = 5209.6\\pi$ J, but it then uses the sum of the areas, $5273.6\\pi$. It also labels $80.8\\pi$ rad/s as the minimum speed; that is the **maximum** (253.8 rad/s). The minimum is $79.2\\pi$ = 248.8 rad/s.' },
];

/** Slips found in the lecture slides when every worked example was recalculated (tests/notes.test.ts). */
export const NOTE_ISSUES: Issue[] = [
  { where: 'Chapter 5, Example 1(b): dynamic force at X', slide: '595 N at 74.4°', correct: '512.1 N at 88.8°', why: 'The slide **adds** $(mr)_Y$ when it finds $(mr)_X$. The two bearings share the load, so Y must be **subtracted**. Quick check: the total of the loads is only 0.557 kg·m, so 0.603 at one bearing is impossible with both loads between the bearings. The lecturer’s own “Final question” (15.95 N at 315°) and all the past-paper schemes agree with subtracting.' },
  { where: 'Chapter 5, Example 1(b): static and maximum force', slide: 'R_X 26.98 N, R_Y 12.26 N; maximum 622 N and 93.3 N', correct: 'R_X 18.39 N, R_Y 11.04 N; maximum 530.5 N and 91.9 N', why: 'The free-body diagram uses 3g at A, but the question says 2 kg.' },
  { where: 'Chapter 6, in-line Example 3: primary couple', slide: '0.002 kg·m², 87.73 N·m', correct: '0.003464 kg·m², 152 N·m', why: 'The vertical sum is $-0.005 + 0.001\\cos60^\\circ + 0.003\\cos60^\\circ = -0.003$. The slide writes $-0.001$. The diagrams and the rest of the method are right.' },
  { where: 'Flywheel notes, second Type 2 example: flywheel inertia', slide: '0.812 kg·m²', correct: '0.182 kg·m²', why: 'Swapped digits: $0.614 - 0.432 = 0.182$. The next line of the slide uses the right value.' },
  { where: 'Flywheel notes, same example: disc size', slide: 'd = 0.191 m, t = 0.0956 m', correct: 'd = 0.220 m, t = 0.110 m for a solid disc', why: 'The slide uses $I = mr^2$ but takes the volume of a solid disc. Every past-paper scheme uses $I = \\tfrac12mr^2$ for a disc. Ask your lecturer which one to use if the question does not say.' },
  { where: 'Flywheel notes, Terms and Definition', slide: 'Work done per cycle = Tθ = P/ω = P/n', correct: 'Work done per cycle = Tθ = P/n', why: '$P/\\omega$ is the mean **torque**, not the work per cycle.' },
  { where: 'Flywheel notes, Question 3(ii)', slide: 'Asks for the coefficient of fluctuation of energy, answers 0.127', correct: 'α = 0.127 is the speed coefficient; β = 0.47', why: 'Energy swing $40\\omega$ over work per cycle $50 \\times 1.7\\omega = 85\\omega$ gives $\\beta = 0.47$.' },
];
/** Answers to exercises that the slides leave unanswered. */
export const NOTE_ANSWERS: NoteAnswer[] = [
  { where: 'Chapter 5, Example 2', answer: '(a) $m_C = 3.20$ kg at 128.7°, $m_D = 2.50$ kg at 323.1°. (b) On the bearings, X 39.8 N at 299.7° and Y 24.7 N at 216.9°. (c) Zero. Angles use the slide’s axes: 0° at the top, clockwise.' },
  { where: 'Chapter 5, Example 3', answer: '$m_L = 0.142$ kg at 73.0°, $m_R = 0.110$ kg at 11.3°.', seq: 'n3' },
  { where: 'Chapter 5, Final question', answer: '(a) $m_C = 0.101$ kg at 108.4°, $m_E = 0.113$ kg at 351.9°. (b) $m_B = 0.20$ kg, removed at 90°.', seq: 'n4' },
  { where: 'Chapter 6, in-line Example 5', answer: 'Two-stroke, so 90° apart. $F_P = 0$, $F_S = 0$, $M_S = 0$, $M_P = 0.712\\,r\\omega^2$ N·m with $r$ in metres.' },
  { where: 'Chapter 6, radial Example 1 (6 cylinders)', answer: '$F_{PD} = 5552$ N along the crank; the other three sets are balanced.' },
  { where: 'Flywheel, Question 1', answer: '$T_{mean} = 133.3$ N·m, power 8378 W, $I = 70.7$ kg·m².' },
  { where: 'Flywheel, Exercise 1', answer: '500 rpm, $\\alpha = 0.02$, $T_{mean} = 20$ N·m, power 1047 W, $r = 0.289$ m.', seq: 'n9' },
  { where: 'Flywheel, Exercise 2', answer: '$\\Delta t = 0.1$ s, 6000 per hour, $\\alpha = 0.0575$, 514.4 and 485.6 rpm, add 5.62 kg·m².', seq: 'n10' },
];

export const MISSING: Rich[] = [
  'The 2026/27 outline gives Test 2 as 15% in 1½ hours, but the supplied files do not state which weeks it covers. You told the app that vibration is included, so it is here as a full topic.',
  'No formula sheet was supplied. Formulas come from the worked schemes and lecture notes; the few standard results added to explain them are labelled “supporting theory”.',
  'None of the four supplied Test 2 papers contains a vibration question. Set V is therefore modelled on Questions 4 and 5 in the vibration notes and on the past examination question printed there.',
  'In-line engines are in the lecture notes but in none of the four past papers. They have a lesson and two animations, but are not in the practice questions.',
  'Gear trains, epicyclic gears and gyroscopes were in the same folder. The outline places them in Test 1, so they are not taught in this app.',
  ...VIB.missing,
];

export interface Sources { past: PastQuestion[]; issues: Issue[]; answers: NoteAnswer[]; missing: Rich[] }
/** What the syllabus page shows for each subject. */
export const SOURCES: Record<SubjectId, Sources> = {
  mech: { past: PAST, issues: [...NOTE_ISSUES, ...VIB.issues], answers: [...NOTE_ANSWERS, ...VIB.answers], missing: MISSING },
  de: { past: [], issues: DE.issues, answers: DE.answers, missing: DE.missing },
  thermo: { past: [], issues: TH.issues, answers: TH.answers, missing: TH.missing },
};
