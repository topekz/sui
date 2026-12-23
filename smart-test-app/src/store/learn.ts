/** Points, streaks, badges and the spaced-repetition schedule. Everything is worked out from saved study records. */
import { useSyncExternalStore } from 'react';
import { formula, formulasIn } from '../content/formulas';
import { LESSONS, lesson, lessonsIn } from '../content/lessons';
import { getQuestion } from '../content/questions';
import { questionIds } from '../content/subjects';
import type { LessonId, Part, SubjectId } from '../content/types';
import type { PartResult } from '../engine/marking';
import { dayKey, get, set, type Card, type State } from './store';

/* ---- the seven steps of a lesson ---- */
export const STAGES = [['understand', 'Understand', 'What is going on, in plain words'], ['visualise', 'Visualise', 'Move it and watch what changes'], ['remember', 'Remember', 'Meet the formulas'], ['follow', 'Follow', 'A full example, line by line'], ['practise', 'Practise', 'Short questions with feedback'], ['recall', 'Recall', 'Formulas without looking'], ['master', 'Master', 'An exam question, no hints']] as const;
export type Stage = (typeof STAGES)[number][0];
export const stagesDone = (s: State, id: LessonId) => STAGES.filter(([k]) => s.stages[id]?.includes(k)).length;

/* ---- messages that pop up briefly ---- */
export interface Toast { id: number; text: string; big?: boolean }
let toasts: Toast[] = [], tid = 0; const subs = new Set<() => void>();
const emit = (t: Toast[]) => { toasts = t; subs.forEach((f) => f()); };
export const toast = (text: string, big = false) => { const t = { id: ++tid, text, big }; emit([...toasts.slice(-2), t]); setTimeout(() => emit(toasts.filter((x) => x.id !== t.id)), big ? 5000 : 2600); };
export const useToasts = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => toasts);

/* ---- points and days ---- */
const back = (k: string, n: number) => { const [y, m, d] = k.split('-').map(Number); return dayKey(new Date(y, m - 1, d - n, 12).getTime()); };
/** Days in a row with any points. Today not studied yet does not break it. */
export function streak(days: Record<string, number>, today = dayKey()) { let n = 0, i = days[today] ? 0 : 1; while (days[back(today, i)]) { n++; i++; } return n; }
export function bestStreak(days: Record<string, number>) { let best = 0; for (const k of Object.keys(days)) if (days[k] && !days[back(k, 1)]) { let n = 0; while (days[back(k, -n)]) n++; best = Math.max(best, n); } return best; }
export const lastDays = (days: Record<string, number>, n: number, today = dayKey()) => Array.from({ length: n }, (_, i) => { const k = back(today, n - 1 - i), [y, m, d] = k.split('-').map(Number); return { k, xp: days[k] ?? 0, name: new Date(y, m - 1, d, 12).toLocaleDateString('en-GB', { weekday: 'short' }) }; });
/** Gives points. With a key the reward is given once only, so repeating the same thing cannot collect points. */
export function award(n: number, key?: string) {
  const s = get(); if (n > 0 && !(key && s.once[key])) {
    const d = dayKey(), was = s.days[d] ?? 0;
    set({ xp: s.xp + n, days: { ...s.days, [d]: was + n }, once: key ? { ...s.once, [key]: true } : s.once });
    if (was < s.goal && was + n >= s.goal) toast('Daily goal reached.', true);
    else toast(`+${n} XP`);
  }
  newBadges();
}
export function finishStage(id: LessonId, k: Stage) {
  const had = get().stages[id] ?? []; if (had.includes(k)) return;
  set((s) => ({ stages: { ...s.stages, [id]: [...had, k] }, ...(k === 'understand' && !s.read[id] ? { read: { ...s.read, [id]: Date.now() } } : {}) }));
  award(10, `stage:${id}:${k}`);
}

/* ---- spaced repetition ---- */
const DAY = 86400000;
/** Days until the next look, by box. A miss goes back to box 0 and comes round again the same day. */
export const GAPS = [0, 1, 3, 7, 16, 35];
export const KNOWN = 3;
export function nextCard(c: Card | undefined, ok: boolean, now: number): Card {
  const o = c ?? { box: 0, due: 0, seen: 0, lapses: 0 };
  if (!ok) return { box: 0, due: now, seen: o.seen + 1, lapses: o.lapses + (o.box > 0 ? 1 : 0) };
  if (c && c.due > now) return { ...o, seen: o.seen + 1 }; // early extra practice does not push the next review away
  const box = Math.min(GAPS.length - 1, o.box + 1), d = new Date(now + GAPS[box] * DAY); d.setHours(4, 0, 0, 0);
  return { box, due: d.getTime(), seen: o.seen + 1, lapses: o.lapses };
}
export function review(id: string, ok: boolean) { const c = get().cards[id], fresh = !c || c.due <= Date.now(); set((s) => ({ cards: { ...s.cards, [id]: nextCard(c, ok, Date.now()) } })); if (ok && fresh) award(4); }
export const isDue = (c: Card | undefined, now = Date.now()) => !!c && c.due <= now;
export const memoryStats = (s: State, sid: SubjectId) => { const fs = formulasIn(sid).map((f) => f.id), c = fs.map((f) => s.cards[f]); return { total: fs.length, started: c.filter(Boolean).length, known: c.filter((x) => x && x.box >= KNOWN).length, due: c.filter((x) => isDue(x)).length }; };
/** Due cards first (weakest first), then new formulas: lessons already opened, then teaching order. */
export function dailyIds(s: State, sid: SubjectId, n = 8): string[] {
  const order = lessonsIn(sid), fs = formulasIn(sid), due = fs.filter((f) => isDue(s.cards[f.id])).sort((a, b) => s.cards[a.id].box - s.cards[b.id].box || s.cards[b.id].lapses - s.cards[a.id].lapses);
  const rank = (l: string) => order.indexOf(l) + (s.stages[l]?.length || s.read[l] ? 0 : 1000), fresh = fs.filter((f) => !s.cards[f.id]).sort((a, b) => rank(a.lesson) - rank(b.lesson));
  return [...due, ...fresh.slice(0, Math.max(due.length ? 2 : 5, 0))].slice(0, n).map((f) => f.id);
}
/** A mark lost on a question brings its formula back for revision today. */
export const missed = (ids: (string | undefined)[]) => set((s) => { const cards = { ...s.cards }; for (const id of new Set(ids)) if (id) cards[id] = { box: 0, due: Date.now(), seen: cards[id]?.seen ?? 0, lapses: (cards[id]?.lapses ?? 0) + 1 }; return { cards }; });

/* ---- mistakes still open ---- */
export interface Mistake { q: string; v: number; at: number; part: Part; r: PartResult }
export function mistakes(s: State, sid: SubjectId): Mistake[] {
  const mine = new Set(questionIds(sid)), seen = new Set<string>(), out: Mistake[] = [];
  const all = [...s.practice.map((a) => ({ q: a.q, v: a.v, at: a.at, parts: a.parts.filter((p) => !a.helped?.includes(p.id)) })), ...s.exams.flatMap((e) => e.items.map((i) => ({ q: i.q, v: i.v, at: e.startedAt + e.usedSec * 1000, parts: i.parts })))].filter((a) => mine.has(a.q)).sort((a, b) => b.at - a.at);
  for (const a of all) for (const r of a.parts) { const k = `${a.q}:${r.id}`; if (seen.has(k)) continue; seen.add(k); if (r.got < r.marks) { const part = getQuestion(a.q, a.v).parts.find((p) => p.id === r.id); if (part) out.push({ q: a.q, v: a.v, at: a.at, part, r }); } }
  return out;
}
const fixedOne = (s: State) => { const lost = new Set<string>(); for (const a of [...s.practice].reverse()) for (const p of a.parts) { if (a.helped?.includes(p.id)) continue; const k = `${a.q}:${p.id}`; if (p.got < p.marks) lost.add(k); else if (lost.has(k)) return true; } return false; };

/* ---- badges ---- */
const examPct = (e: State['exams'][number]) => { const p = e.items.flatMap((i) => i.parts), t = p.reduce((a, x) => a + x.marks, 0); return t ? p.reduce((a, x) => a + x.got, 0) / t : 0; };
const known = (s: State) => Object.values(s.cards).filter((c) => c.box >= KNOWN).length;
export interface Badge { id: string; name: string; text: string; icon: string; at: (s: State) => [number, number] }
export const BADGES: Badge[] = [
  { id: 'start', name: 'First turn', text: 'Finish one step of any lesson', icon: 'path', at: (s) => [Object.values(s.stages).filter((x) => x.length).length ? 1 : 0, 1] },
  { id: 'full', name: 'Full circle', text: 'Finish all seven steps of a lesson', icon: 'wheel', at: (s) => [Math.max(0, ...LESSONS.map((l) => stagesDone(s, l.id))), 7] },
  { id: 'days3', name: 'Up to speed', text: 'Study three days in a row', icon: 'flame', at: (s) => [bestStreak(s.days), 3] },
  { id: 'days7', name: 'Steady running', text: 'Study seven days in a row', icon: 'flame', at: (s) => [bestStreak(s.days), 7] },
  { id: 'mem10', name: 'Ten by heart', text: 'Bring 10 formulas to “remembered”', icon: 'brain', at: (s) => [known(s), 10] },
  { id: 'mem30', name: 'Thirty by heart', text: 'Bring 30 formulas to “remembered”', icon: 'brain', at: (s) => [known(s), 30] },
  { id: 'sums', name: 'Hundred right', text: 'Answer 100 quick questions correctly', icon: 'target', at: (s) => [s.sums, 100] },
  { id: 'fix', name: 'Fault repaired', text: 'Get a part right that you once got wrong', icon: 'spanner', at: (s) => [+fixedOne(s), 1] },
  { id: 'hard', name: 'No hints needed', text: 'Full marks on an exam-level question without opening an answer', icon: 'star', at: (s) => [+s.practice.some((a) => !a.helped?.length && a.got === a.total && getQuestion(a.q).difficulty.startsWith('Exam')), 1] },
  { id: 'test', name: 'Test day', text: 'Hand in a timed test', icon: 'clock', at: (s) => [Math.min(1, s.exams.length), 1] },
  { id: 'test70', name: 'Ready', text: 'Score 70% in a timed test', icon: 'medal', at: (s) => [Math.round(100 * Math.max(0, ...s.exams.map(examPct))), 70] },
  { id: 'xp1000', name: 'Thousand up', text: 'Earn 1000 XP', icon: 'bolt', at: (s) => [s.xp, 1000] },
];
export const hasBadge = (s: State, b: Badge) => { const [a, n] = b.at(s); return a >= n; };
export function newBadges() { const s = get(), got = BADGES.filter((b) => !s.badges.includes(b.id) && hasBadge(s, b)); if (!got.length) return; set({ badges: [...s.badges, ...got.map((b) => b.id)] }); got.forEach((b) => toast(`Badge earned: ${b.name}`, true)); }
/** Highest score for each quiz and test, for the personal bests list. */
export function bests(s: State, sid: SubjectId) {
  const ids = new Set(questionIds(sid)), m = new Map<string, { name: string; pct: number; at: number }>(), put = (k: string, name: string, pct: number, at: number) => { const o = m.get(k); if (!o || pct > o.pct) m.set(k, { name, pct, at }); };
  s.exams.filter((e) => ids.has(e.items[0].q)).forEach((e) => put('e' + e.mode, `Test: ${e.mode}`, examPct(e), e.startedAt));
  s.quiz.filter((q) => q.sid === sid && q.level !== 'drill').forEach((q) => put('q' + q.topic + q.level, `Quick quiz: ${q.topic}, ${q.level}`, q.got / q.total, q.at));
  return [...m.values()].sort((a, b) => b.at - a.at);
}
export const lessonOfFormula = (id: string) => lesson(formula(id).lesson);
