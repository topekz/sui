import { topicsIn } from './lessons';
import type { SubjectId } from './types';

export interface QuestionSet { id: string; title: string; text: string; qs: string[] }
export interface ExamMode { id: string; name: string; qs: string[]; text: string; min: number }
export interface Subject { id: SubjectId; name: string; short: string; code: string; heading: string; intro: string; sources: string; sets: QuestionSet[]; modes: ExamMode[] }
const ids = (p: string) => [1, 2, 3, 4, 5, 6].map((n) => p + n);
export const SUBJECTS: Subject[] = [
  { id: 'mech', name: 'Mechanics of Machines & Vibration', short: 'Machines & Vibration', code: 'SEMM2223, Test 2', heading: 'Know which formula to use, and why',
    intro: 'Shaft balancing, engine balancing, flywheels and free vibration. Past Test 2 papers have three 15-mark questions in 90 minutes.', sources: 'the past Test 2 papers, schemes and lecture notes',
    sets: [{ id: 'balance', title: 'Balancing and flywheels', text: 'In the style of the four past Test 2 papers.', qs: ids('q') }, { id: 'vib', title: 'Free vibration', text: 'In the style of the vibration notes and the past examination question in them.', qs: ids('vq') }],
    modes: [
      { id: 'vibmix', name: 'Test 2 with vibration', qs: ['q6', 'q5', 'vq5'], text: 'Shaft, flywheel, vibration. 45 marks, 90 minutes. The mix of topics is a guess: ask your lecturer what is included.', min: 90 },
      { id: 'real', name: 'Past-paper format', qs: ['q6', 'q4', 'q5'], text: 'Three 15-mark questions: shaft, engine, flywheel. 45 marks, 90 minutes, as in the past papers.', min: 90 },
      { id: 'vibfull', name: 'Vibration only', qs: ids('vq'), text: 'All six vibration questions, basic to examination level. 60 marks.', min: 120 },
      { id: 'full', name: 'All six balancing questions', qs: ids('q'), text: 'From basic to examination level. 60 marks.', min: 120 },
      { id: 'quick', name: 'Short test', qs: ['q1', 'q2', 'q3'], text: 'Three shorter questions. 15 marks.', min: 25 },
    ] },
  { id: 'de', name: 'Differential Equations', short: 'Differential Equations', code: 'SSCE1793', heading: 'See which method an equation is asking for',
    intro: 'First-order and second-order equations, Laplace transforms, Fourier series and partial differential equations.', sources: 'the lecture notes, tutorial sheets and past test questions',
    sets: [{ id: 'de', title: 'Differential equations', text: 'From naming the type of an equation to full solutions.', qs: ids('dq') }],
    modes: [
      { id: 'de-ode', name: 'First and second order', qs: ['dq1', 'dq2', 'dq3', 'dq4'], text: 'Chapters 1 and 2. 30 marks.', min: 60 },
      { id: 'de-trans', name: 'Laplace and Fourier', qs: ['dq5', 'dq6'], text: 'Chapters 3 to 5. 30 marks.', min: 60 },
      { id: 'de-full', name: 'All six questions', qs: ids('dq'), text: 'The whole course. 60 marks.', min: 120 },
    ] },
  { id: 'thermo', name: 'Applied Thermodynamics', short: 'Applied Thermo', code: 'Applied Thermodynamics', heading: 'Draw the cycle, then follow it round',
    intro: 'Steam plant, gas turbines, air compressors, engines, refrigeration and air conditioning.', sources: 'the lecture slides and their worked examples',
    sets: [{ id: 'thermo', title: 'Applied thermodynamics', text: 'In the style of the worked examples in the slides. Every property value you need is given.', qs: ids('tq') }],
    modes: [
      { id: 'th-power', name: 'Power cycles', qs: ['tq4', 'tq5'], text: 'Steam plant and gas turbine. 30 marks.', min: 60 },
      { id: 'th-short', name: 'Short test', qs: ['tq1', 'tq2', 'tq3'], text: 'Three shorter questions. 15 marks.', min: 25 },
      { id: 'th-full', name: 'All six questions', qs: ids('tq'), text: 'The whole course. 60 marks.', min: 120 },
    ] },
];
export const subject = (id: SubjectId) => SUBJECTS.find((s) => s.id === id)!;
export const questionIds = (id: SubjectId) => subject(id).sets.flatMap((s) => s.qs);
export const subjectOfQuestion = (q: string) => SUBJECTS.find((s) => s.sets.some((x) => x.qs.includes(q)))!.id;
export const subjectOfTopic = (t: string) => SUBJECTS.find((s) => topicsIn(s.id).some((x) => x.id === t))!.id;
