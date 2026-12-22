/** Small builders shared by the content packs. `r` keeps TeX backslashes readable. */
import type { Check, Part, Rich, Scene, Trap, Visual } from './types';

export const r = String.raw;
export const ck = (q: Rich, options: Rich[], answer: number, why: Rich): Check => ({ q, options, answer, why });
export const sc = (title: string, op: Scene['op'], why: Rich, tex: string[], visual?: Visual): Scene => ({ title, op, why, tex, visual });
export const trap = (value: number, why: Rich): Trap => ({ value, why });
interface Base { id: string; marks: number; lesson: string; formula?: string; step: number; prompt: Rich; hint: Rich; method: string[]; note: Rich; format?: string }
export const nq = (o: Base & { value: number; unit: string; units?: string[]; tol?: number; traps?: Trap[] }): Part => ({ kind: 'numeric', id: o.id, marks: o.marks, lesson: o.lesson, formula: o.formula, step: o.step, prompt: o.prompt, hint: o.hint, method: o.method, methodNote: o.note, format: o.format ?? (o.unit === '–' ? 'Number, 3 significant figures' : 'Number with unit, 3 significant figures'), value: o.value, unit: o.unit, units: o.units ?? [o.unit], tol: o.tol ?? 0.015, traps: o.traps ?? [] });
export const mq = (o: Base & { options: [Rich, Rich][]; answer: number }): Part => ({ kind: 'mcq', id: o.id, marks: o.marks, lesson: o.lesson, formula: o.formula, step: o.step, prompt: o.prompt, hint: o.hint, method: o.method, methodNote: o.note, format: 'Choose one', options: o.options.map(([text, note]) => ({ text, note })), answer: o.answer });
export const xq = (o: Base & { lhs: string; vars: { id: string; tex: string; m: string }[]; expr: string; traps?: { expr: string; why: Rich }[] }): Part => ({ kind: 'expression', id: o.id, marks: o.marks, lesson: o.lesson, formula: o.formula, step: o.step, prompt: o.prompt, hint: o.hint, method: o.method, methodNote: o.note, format: o.format ?? 'Expression', lhs: o.lhs, vars: o.vars, expr: o.expr, traps: o.traps ?? [] });
export const curve = (f: (x: number) => number, a: number, b: number, n = 80): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [Number(x.toFixed(4)), Number(f(x).toFixed(4))]; });
