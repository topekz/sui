import type { CrankKind, Seg } from '../engine/mechanics';

/** Rich text: plain text with $inline maths$ and **bold**. */
export type Rich = string;
export type LessonId = 'r1' | 'r2' | 'r3' | 'r4' | 'e1' | 'e2' | 'e3' | 'e4' | 'f1' | 'f2' | 'f3';
export type TopicId = 'rotating' | 'reciprocating' | 'flywheel';

export type Visual =
  | { k: 'vec'; vectors: VisVec[]; chain?: boolean; caption?: string }
  | { k: 'shaft'; planes: ShaftPlane[]; from?: string; highlight?: string[]; caption?: string }
  | { k: 'torque'; segs: Seg[]; type: 1 | 2; mean?: boolean; shade?: 'work' | 'lobes'; energy?: boolean; /** 'pi': the axis is crank angle in multiples of π */ axis?: 't' | 'pi'; caption?: string }
  | { k: 'crank'; phis: number[]; theta: number; n: number; kind: CrankKind | 'layout'; caption?: string }
  | { k: 'wheel'; mr: string; f: string; removed?: boolean; caption?: string }
  | { k: 'engine'; planes: { name: string; crank: number; F: number }[]; caption?: string }
  | { k: 'disc'; r: number; t: number; caption?: string };
export interface VisVec { id: string; mag: number; ang: number; /** angle it swings from when first drawn */ fromAng?: number; label: string; role: 'known' | 'unknown' | 'answer' | 'ghost' }
export interface ShaftPlane { id: string; x: number; kind: 'bearing' | 'disc' | 'motor' | 'ref'; note?: string; load?: number }

/** One step of an animated solution. `tex` lines are revealed one at a time.
 *  TeX macros: \kn{known} \un{unknown} \an{answer} \cv{unit conversion} */
export interface Scene { title: string; op: 'Read' | 'Convert' | 'Choose' | 'Substitute' | 'Calculate' | 'Rearrange' | 'Combine' | 'Interpret'; why: Rich; tex: string[]; visual?: Visual }

export interface Sequence { id: string; title: string; lesson: LessonId; formulas: string[]; source: string; /** worked from the lecture notes rather than a past paper */ notes?: boolean; problem: Rich; scenes: Scene[]; answer: Rich }

export interface Formula {
  id: string; name: string; tex: string; vars: { s: string; m: Rich; u: string }[];
  conditions: Rich; when: Rich; notWhen: Rich; example: { text: Rich; tex: string }; lesson: LessonId; source: string;
  /** true when the reference files use it without stating it in this form */ support?: boolean;
}

export interface Check { q: Rich; options: Rich[]; answer: number; why: Rich }
export interface Lesson {
  id: LessonId; topic: TopicId; title: string; difficulty: 'Foundation' | 'Intermediate' | 'Exam level'; subtopics: string[]; source: string;
  objectives: Rich[]; simple: Rich[]; analogy: Rich; technical: Rich[];
  definitions: { term: string; text: Rich }[]; formulas: string[];
  derivation: { title: string; note?: Rich; steps: { tex: string; why: Rich }[] };
  sequence: string; mistakes: Rich[]; checks: Check[]; prerequisites: LessonId[]; lab?: 'unbalance' | 'crank' | 'flywheel';
}
export interface Topic { id: TopicId; title: string; outcome: Rich; summary: Rich; skills: string[]; pattern: Rich; lessons: LessonId[] }

export interface Trap { value: number; why: Rich }
interface PartBase { id: string; prompt: Rich; marks: number; lesson: LessonId; formula?: string; hint: Rich; format: string; method: string[]; methodNote: Rich; step: number }
export type Part = PartBase & (
  | { kind: 'mcq'; options: { text: Rich; note: Rich }[]; answer: number }
  | { kind: 'numeric'; value: number; unit: string; units: string[]; tol: number; angle?: boolean; traps: Trap[] }
  | { kind: 'expression'; vars: { id: string; tex: string; m: string }[]; expr: string; traps: { expr: string; why: Rich }[] }
  | { kind: 'text'; points: { label: Rich; any: string[]; marks: number }[]; model: Rich });
export interface Question {
  id: string; n: number; title: string; lessons: LessonId[]; topic: TopicId; difficulty: string; style: string;
  statement: Rich[]; figure?: Visual; parts: Part[]; solution: Scene[]; mistakes: Rich[]; final: Rich[];
}
export interface QuestionDef { id: string; n: number; variants: number; make: (variant: number) => Question }
