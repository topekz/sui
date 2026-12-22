import type { Part, Question, Rich } from '../content/types';
import { convert } from './units';
import { equivalent, parse } from './expression';

export interface Answer { v: string; unit?: string }
export type Answers = Record<string, Answer | undefined>;
export interface PartResult { id: string; lesson: string; marks: number; got: number; status: 'correct' | 'partial' | 'wrong' | 'blank'; misconception: Rich; auto: boolean; points?: boolean[] }
export interface Result { parts: PartResult[]; got: number; total: number }

/** "1,234.5", "−3.2", "1.2e3", "1.2x10^3" → number; NaN when unreadable. */
export function readNumber(s: string): number {
  const t = s.trim().replace(/[−–]/g, '-').replace(/[,\s]/g, '').replace(/[x×*]10\^?\(?(-?\d+)\)?$/i, 'e$1');
  return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t) ? Number(t) : NaN;
}
const close = (x: number, v: number, tol: number) => Math.abs(x - v) <= tol * Math.max(Math.abs(v), 1e-12);
const angDiff = (a: number, b: number) => Math.abs(((((a - b) % 360) + 540) % 360) - 180);

/** Message if the answer cannot be marked yet (missing unit, unreadable number…), else null. */
export function problemWith(p: Part, a?: Answer): string | null {
  const v = a?.v?.trim() ?? '';
  if (!v) return 'Not answered yet.';
  if (p.kind === 'numeric') {
    if (Number.isNaN(readNumber(v))) return 'Enter a plain number, for example 1250 or 0.0325.';
    if (!a?.unit) return 'Choose a unit.';
  }
  if (p.kind === 'expression') try { parse(v, p.vars.map((x) => x.id)); } catch (e) { return (e as Error).message; }
  return null;
}

export function markPart(p: Part, a?: Answer): PartResult {
  const base = { id: p.id, lesson: p.lesson, marks: p.marks, auto: p.kind !== 'text' };
  const v = a?.v?.trim() ?? '';
  const out = (got: number, misconception: Rich, points?: boolean[]): PartResult => ({ ...base, got, status: got === p.marks ? 'correct' : got > 0 ? 'partial' : 'wrong', misconception, points });
  if (!v) return { ...base, got: 0, status: 'blank', misconception: 'No answer was given. Work through the method below, then try a similar question.' };
  switch (p.kind) {
    case 'mcq': { const i = Number(v); return out(i === p.answer ? p.marks : 0, i === p.answer ? '' : p.options[i]?.note ?? ''); }
    case 'expression': {
      const ids = p.vars.map((x) => x.id);
      try {
        const n = parse(v, ids);
        if (equivalent(n, parse(p.expr, ids), ids)) return out(p.marks, '');
        const t = p.traps.find((q) => equivalent(n, parse(q.expr, ids), ids));
        return out(0, t?.why ?? 'This is not equivalent to the correct expression. Undo each operation on both sides, one at a time.');
      } catch (e) { return out(0, `The expression could not be read: ${(e as Error).message}`); }
    }
    case 'text': {
      const t = ` ${v.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;
      const pts = p.points.map((q) => q.any.some((k) => t.includes(` ${k} `) || t.includes(` ${k}s `)));
      const got = p.points.reduce((s, q, i) => s + (pts[i] ? q.marks : 0), 0);
      return out(got, got === p.marks ? '' : 'Compare your wording with the key points. The keyword check can miss a good answer, so adjust the mark if you did make the point.', pts);
    }
    case 'numeric': {
      const x = readNumber(v);
      if (Number.isNaN(x)) return out(0, 'The answer is not a number that can be read.');
      const hit = (y: number, val: number) => (p.angle ? angDiff(y, val) <= p.tol : close(y, val, p.tol));
      const c = a?.unit ? convert(x, a.unit, p.unit) : null;
      if (c !== null && hit(c, p.value)) return out(p.marks, '');
      if (c === null && hit(x, p.value)) return out(p.marks / 2, a?.unit ? `The number is right but the unit is not: this quantity is measured in ${p.unit}. Half marks.` : `The number is right but the unit is missing (${p.unit}). Half marks.`);
      const y = c ?? x;
      const trap = p.traps.find((t) => !hit(t.value, p.value) && hit(y, t.value));
      if (trap) return out(0, trap.why);
      if (c !== null && !p.angle) {
        if (hit(-y, p.value)) return out(0, 'The size is right but the sign (direction) is wrong.');
        for (const k of [10, 100, 1000]) if (hit(y * k, p.value) || hit(y / k, p.value)) return out(0, `Your answer is ${k} times too ${Math.abs(y) > Math.abs(p.value) ? 'large' : 'small'}. Check the unit prefixes (mm, cm, kN).`);
        if (Math.abs(y - p.value) <= 0.06 * Math.abs(p.value)) return out(0, 'Close, but outside the tolerance. Keep at least four figures in intermediate steps and round only at the end.');
      }
      return out(0, 'The value does not match a common slip. Compare your working line by line with the method below to find where it departs.');
    }
  }
}
export function markQuestion(q: Question, a: Answers): Result {
  const parts = q.parts.map((p) => markPart(p, a[p.id]));
  return { parts, got: parts.reduce((s, r) => s + r.got, 0), total: q.parts.reduce((s, p) => s + p.marks, 0) };
}
