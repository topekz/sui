/** Builds short exercises from the formula library, the calculation table and the lesson checks. */
import { CALCS, type Calc, type CalcVar } from '../content/calcs';
import { DRILLS } from '../content/drills';
import { formula, formulasIn } from '../content/formulas';
import { LESSONS, lesson, topicOf } from '../content/lessons';
import { MEMO, withGap } from '../content/memory';
import type { Rich, SubjectId, TopicId } from '../content/types';
import { equivalent, evaluate, parse, toTex, type Node } from './expression';
import { num } from './format';
import { readNumber } from './marking';
import { rearrange } from './rearrange';

interface Base { id: string; f?: string; lesson: string; prompt: Rich; tex?: string }
export type Step = { why: Rich; tex: string };
export type Exercise =
  | Base & { kind: 'choice'; type: 'gap' | 'use' | 'unit' | 'check'; options: { t: Rich; tex?: string; why?: Rich }[]; answer: number; why: Rich; filled?: string }
  | Base & { kind: 'number'; value: number; unit: string; symbol: string; given: { tex: string; v: number; u: string; m: string }[]; slips: { value: number; why: Rich }[]; steps: Step[] }
  | Base & { kind: 'write'; calc: Calc; steps?: Step[] }
  | Base & { kind: 'self' };
export type Level = 'easy' | 'medium' | 'hard';

const rnd = (n: number) => Math.floor(Math.random() * n);
export const shuffle = <T,>(xs: T[]): T[] => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
interface Option { t: Rich; tex?: string; why?: Rich; ok?: boolean }
const place = (xs: Option[]) => { const o = shuffle(xs); return { options: o, answer: o.findIndex((x) => x.ok) }; };
export const useText = (id: string): Rich => MEMO[id].use ?? formula(id).when;
const sayUnit = (u: string) => (u === '–' ? '' : `\\ \\text{${u}}`);
const symOf = (c: Calc) => Object.fromEntries([c.out, ...c.vars].map((v) => [v.id, v.tex]));
const treeCache = new Map<string, Node>();
export const treeOf = (id: string) => { const c = CALCS[id]; if (!treeCache.has(id)) treeCache.set(id, parse(c.expr, c.vars.map((v) => v.id))); return treeCache.get(id)!; };

export function gapEx(id: string): Exercise {
  const F = formula(id), m = MEMO[id];
  return { id: `gap:${id}`, kind: 'choice', type: 'gap', f: id, lesson: F.lesson, prompt: `Fill the gap. **${F.name}**`, tex: withGap(F.tex, m.gap), filled: withGap(F.tex, m.gap, `\\an{${m.gap}}`), why: m.tip,
    ...place([{ t: '', tex: m.gap, ok: true }, ...m.wrong.map((w) => ({ t: '', tex: w }))]) };
}
/** Wrong choices come from other lessons, so two answers can never both be right. */
export function useEx(id: string, near = false): Exercise {
  const F = formula(id), sid = topicOf(F.lesson).subject, other = formulasIn(sid).filter((g) => g.lesson !== F.lesson && !lesson(F.lesson).formulas.includes(g.id)), same = other.filter((g) => topicOf(g.lesson).id === topicOf(F.lesson).id);
  const pool = near && same.length >= 3 ? same : other;
  return { id: `use:${id}`, kind: 'choice', type: 'use', f: id, lesson: F.lesson, prompt: `Which formula fits? ${useText(id)}`, why: MEMO[id].tip, filled: F.tex,
    ...place([{ t: F.name, tex: F.tex, ok: true }, ...shuffle(pool).slice(0, 3).map((g) => ({ t: g.name, tex: g.tex, why: `**${g.name}** is for a different job: ${useText(g.id)}` }))]) };
}
const UNIT_SETS: Record<string, string[]> = { N: ['kg', 'N·m', 'rad/s'], kg: ['N', 'kg·m²', 'm'], 'rad/s': ['m/s', 'rad', 's'], m: ['kg', 'm²', 'N/m'], rpm: ['rad/s', 's', 'm/s'], 'kg·m': ['kg·m²', 'N·m', 'kg/m'], 'kg·m²': ['kg·m', 'N·m', 'kg/m²'], J: ['W', 'N', 'kg·m²'], 'N·m': ['N/m', 'N', 'W'], W: ['J', 'N·m', 'N'], s: ['Hz', 'rad/s', 'm/s'], Hz: ['s', 'rad', 'm/s'], 'N/m': ['N·m', 'N·s/m', 'N'], 'N·s/m': ['N/m', 'N·s', 'kg/s²'], 'kg/m³': ['kg/m²', 'm³/kg', 'kg·m³'], '°C': ['kJ', 'kJ/kg', 'min'], 'kJ/kg': ['kJ/kg K', 'kW', 'kPa'], 'kJ/kg K': ['kJ/kg', 'kPa', 'kW'], kPa: ['kJ/kg', 'm³/kg', 'K'], K: ['kJ/kg', 'kPa', 'kJ'], 'm³/kg': ['kg/m³', 'm³', 'kg/s'], kW: ['kJ', 'kJ/kg', 'kg/s'], 'kg/s': ['m³/kg', 'kW', 'kg'], 'kg/kWh': ['kWh/kg', 'kJ/kg', 'kW'], H: ['Ω', 'F', 'V'], 'Ω': ['H', 'V', 'A'], F: ['H', 'Ω', 'C'], V: ['A', 'Ω', 'H'], A: ['V', 'Ω', 'H'] };
const askable = (id: string) => formula(id).vars.filter((v) => UNIT_SETS[v.u]);
export const hasUnits = (id: string) => askable(id).length > 0;
export function unitEx(id: string): Exercise {
  const F = formula(id), v = askable(id)[rnd(askable(id).length)];
  return { id: `unit:${id}:${v.s}`, kind: 'choice', type: 'unit', f: id, lesson: F.lesson, prompt: `Which unit goes with $${v.s}$ (${v.m})?`, tex: F.tex, why: `$${v.s}$ is ${v.m}. In this formula it is measured in **${v.u}**.`,
    ...place([{ t: v.u, ok: true }, ...UNIT_SETS[v.u].map((t) => ({ t }))]) };
}
/** Full working for finding `find` from the other values: rearrange, substitute, calculate, check. */
export function working(id: string, vals: Record<string, number>, find: string): Step[] | null {
  const c = CALCS[id], sym = symOf(c), tree = treeOf(id), all = [c.out, ...c.vars], x = all.find((v) => v.id === find)!;
  const re = find === c.out.id ? { node: tree, steps: [] } : rearrange(c.out.id, tree, find, sym); if (!re) return null;
  const nums = Object.fromEntries(all.map((v) => [v.id, `(${num(vals[v.id], 5)})`])), ans = evaluate(re.node, vals), back = find === c.out.id ? null : evaluate(tree, { ...vals, [find]: ans });
  return [
    { why: find === c.out.id ? 'Write the formula. The unknown already stands alone.' : `Write the formula, then make $${x.tex}$ the subject.`, tex: `${c.out.tex} = ${toTex(tree, sym)}` },
    ...re.steps,
    { why: 'Put the numbers in, each in its own bracket.', tex: `${x.tex} = ${toTex(re.node, nums)}` },
    { why: `Calculate, then write the unit${x.u === '–' ? '. This one has none, because it is a ratio' : ''}.`, tex: `${x.tex} = \\an{${num(ans)}${sayUnit(x.u)}}` },
    ...(back === null ? [] : [{ why: 'Check: put the answer back into the original formula.', tex: `${c.out.tex} = ${toTex(tree, { ...nums, [find]: `(${num(ans, 5)})` })} \\approx ${num(back)}${sayUnit(c.out.u)}` }]),
  ];
}
const pick = (v: CalcVar) => { const n = Math.round((v.max - v.min) / v.step), lo = Math.floor(n * 0.15), hi = Math.ceil(n * 0.85); return Number((v.min + (lo + rnd(Math.max(1, hi - lo + 1))) * v.step).toFixed(6)); };
export const invertible = (id: string) => CALCS[id].vars.filter((v) => rearrange(CALCS[id].out.id, treeOf(id), v.id, symOf(CALCS[id]))).map((v) => v.id);
export function numberEx(id: string, hard = false): Exercise {
  const F = formula(id), c = CALCS[id], can = hard ? invertible(id) : [], find = can.length ? can[rnd(can.length)] : c.out.id;
  let vals: Record<string, number> = {};
  // Skip numbers where rounding the printed values would change the answer, or where everything cancels.
  for (let k = 0; k < 60; k++) {
    vals = Object.fromEntries(c.vars.map((v) => [v.id, pick(v)])); const y = evaluate(treeOf(id), vals); vals[c.out.id] = Number(y.toPrecision(5));
    if (!Number.isFinite(y) || Math.abs(y) < 1e-6) continue; if (find === c.out.id) break;
    const back = evaluate(rearrange(c.out.id, treeOf(id), find, symOf(c))!.node, vals); if (Math.abs(back - vals[find]) <= 0.004 * Math.abs(vals[find])) break;
  }
  const x = [c.out, ...c.vars].find((v) => v.id === find)!, node = find === c.out.id ? treeOf(id) : rearrange(c.out.id, treeOf(id), find, symOf(c))!.node, value = evaluate(node, vals);
  const slips = (find === c.out.id ? c.slips.map((s) => ({ value: evaluate(parse(s.expr, c.vars.map((v) => v.id)), vals), why: s.why })) : c.slips.flatMap((s) => { const w = rearrange(c.out.id, parse(s.expr, c.vars.map((v) => v.id)), find, symOf(c)); return w ? [{ value: evaluate(w.node, vals), why: s.why }] : []; })).filter((s) => Number.isFinite(s.value) && Math.abs(s.value - value) > 0.03 * Math.abs(value));
  return { id: `num:${id}`, kind: 'number', f: id, lesson: F.lesson, prompt: `Find $${x.tex}$, the ${x.m}.${c.note ? ` ${c.note}` : ''}`, value, unit: x.u, symbol: x.tex, slips, steps: working(id, vals, find)!,
    given: [c.out, ...c.vars].filter((v) => v.id !== find && (find !== c.out.id || v.id !== c.out.id)).map((v) => ({ tex: v.tex, v: vals[v.id], u: v.u, m: v.m })) };
}
export const recallEx = (id: string): Exercise => { const F = formula(id), b = { id: `rec:${id}`, f: id, lesson: F.lesson, prompt: `Write it from memory: **${F.name}**. ${useText(id)}` }; return CALCS[id] ? { ...b, kind: 'write', calc: CALCS[id] } : { ...b, kind: 'self' }; };
export function checkEx(lid: string, i: number): Exercise {
  const c = lesson(lid).checks[i];
  return { id: `chk:${lid}:${i}`, kind: 'choice', type: 'check', lesson: lid, prompt: c.q, why: c.why, ...place(c.options.map((t, k) => ({ t, ok: k === c.answer }))) };
}

const DRILL_LESSON = DRILLS.map((d) => d().lesson);
export const drillsFor = (lid: string) => DRILLS.filter((_, i) => DRILL_LESSON[i] === lid).map((d) => (): Exercise => { const x = d(); return { id: `drl:${lid}`, kind: 'write', f: x.f, lesson: lid, prompt: x.prompt, calc: x.calc, steps: x.steps }; });
/** Six short questions for one lesson: sums with new numbers first, then choices. */
export function lessonDrill(lid: string): Exercise[] {
  const l = lesson(lid), own = l.formulas, cs = shuffle(own.filter((f) => CALCS[f])), sums = [...drillsFor(lid).flatMap((d) => [d(), d()]), ...cs.map((f) => numberEx(f)), ...cs.map((f) => numberEx(f, true))].slice(0, 4), rest = shuffle([...l.checks.map((_, i) => checkEx(lid, i)), ...own.map((f) => useEx(f)), ...own.filter(hasUnits).map(unitEx)]);
  return [...rest.slice(0, 2), ...sums, ...rest.slice(2)].slice(0, 6);
}
/** Final step for lessons whose topic has no full exam question of its own. */
export const lessonMaster = (lid: string): Exercise[] => { const own = lesson(lid).formulas, cs = own.filter((f) => CALCS[f]); return shuffle([...drillsFor(lid).map((d) => d()), ...cs.map((f) => numberEx(f, true)), ...own.map((f) => gapEx(f)), ...own.map(recallEx).filter((x) => x.kind === 'write'), ...own.map((f) => useEx(f, true))].slice(0, 6)); };
/** Marks a typed number and names the slip if it is a known one. */
export function markNumber(e: Extract<Exercise, { kind: 'number' }>, text: string): { ok: boolean; why: Rich } | null {
  const x = readNumber(text); if (Number.isNaN(x)) return null;
  const hit = (a: number, b: number) => Math.abs(a - b) <= 0.015 * Math.max(Math.abs(b), 1e-9);
  if (hit(x, e.value)) return { ok: true, why: '' };
  const s = e.slips.find((k) => hit(x, k.value)); if (s) return { ok: false, why: s.why };
  if (hit(-x, e.value)) return { ok: false, why: 'The size is right but the sign is wrong.' };
  if (['–', 'kg/kg'].includes(e.unit) && hit(x / 100, e.value)) return { ok: false, why: 'That is the percentage. Write it as a decimal here.' };
  for (const k of [10, 100, 1000, 1e4, 1e6]) if (hit(x * k, e.value) || hit(x / k, e.value)) return { ok: false, why: `The digits are right but the size is out by ${k}. Check powers of ten and unit prefixes.` };
  if (Math.abs(x - e.value) <= 0.08 * Math.abs(e.value)) return { ok: false, why: 'Close, but outside the tolerance. Keep four figures until the last line.' };
  return { ok: false, why: 'This does not match a common slip, so follow the working line by line to find where yours departs.' };
}
export function markWritten(c: Calc, text: string): { ok: boolean; why: Rich } | string {
  const ids = c.vars.map((v) => v.id);
  try {
    const a = parse(text, ids); if (equivalentIn(a, treeOfExpr(c.expr, ids), c)) return { ok: true, why: '' };
    const s = c.slips.find((k) => equivalentIn(a, treeOfExpr(k.expr, ids), c)); return { ok: false, why: s?.why ?? 'This is not the same as the formula. Compare the two pieces by piece.' };
  } catch (e) { return (e as Error).message; }
}
const treeOfExpr = (e: string, ids: string[]) => parse(e, ids);
/** Compared at values inside each slider's range, where every formula is defined. */
function equivalentIn(a: Node, b: Node, c: Calc) {
  if (equivalent(a, b, c.vars.map((v) => v.id))) return true;
  return [0.2, 0.45, 0.7, 0.9].every((q, k) => { const v = Object.fromEntries(c.vars.map((x, j) => [x.id, x.min + (x.max - x.min) * ((q + j * 0.13 + k * 0.05) % 1)])), p = evaluate(a, v), w = evaluate(b, v); return Number.isFinite(p) && Math.abs(p - w) <= 1e-7 * Math.max(1e-6, Math.abs(w)); });
}

/** A random quiz. Easy: choose and recognise. Medium: gaps and direct sums. Hard: turn the formula round, or write it. */
export function buildQuiz(sid: SubjectId, topic: 'all' | TopicId, level: Level, n: number): Exercise[] {
  const ls = LESSONS.filter((l) => topicOf(l.id).subject === sid && (topic === 'all' || l.topic === topic)), fs = formulasIn(sid).filter((f) => ls.some((l) => l.id === f.lesson)).map((f) => f.id), cs = fs.filter((f) => CALCS[f]);
  const checks = ls.flatMap((l) => l.checks.map((_, i) => () => checkEx(l.id, i)));
  const pools: (() => Exercise)[][] = level === 'easy' ? [checks, fs.map((f) => () => useEx(f)), fs.filter(hasUnits).map((f) => () => unitEx(f))] : level === 'medium' ? [fs.map((f) => () => gapEx(f)), [...cs.map((f) => () => numberEx(f)), ...ls.flatMap((l) => drillsFor(l.id))], checks] : [[...cs.map((f) => () => numberEx(f, true)), ...ls.flatMap((l) => drillsFor(l.id))], cs.map((f) => () => recallEx(f)), fs.map((f) => () => useEx(f, true)), fs.map((f) => () => gapEx(f))];
  const q = pools.map(shuffle).filter((p) => p.length), out: Exercise[] = [];
  for (let i = 0; out.length < n && q.some((p) => p.length); i++) { const p = q[i % q.length], m = p.pop(); if (m) out.push(m()); }
  return out;
}
