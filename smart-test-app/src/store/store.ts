import { useSyncExternalStore } from 'react';
import type { Answers, PartResult } from '../engine/marking';
import type { LessonId, SubjectId } from '../content/types';

export interface Attempt { q: string; v: number; at: number; got: number; total: number; answers: Answers; parts: PartResult[]; /** parts whose answer was opened before submitting; they do not count as practice */ helped?: string[] }
export interface ExamItem { q: string; v: number }
export interface LiveExam { id: string; mode: string; startedAt: number; endsAt: number; minutes: number; items: ExamItem[]; answers: Record<string, Answers>; flags: string[]; at: number }
export interface ExamReport { id: string; mode: string; startedAt: number; usedSec: number; minutes: number; items: (ExamItem & { answers: Answers; parts: PartResult[] })[] }
export interface Card { box: number; due: number; seen: number; lapses: number }
/** One finished quick quiz or lesson drill. Each question counts as one mark for its lesson. */
export interface QuizRun { at: number; sid: SubjectId; topic: string; level: string; got: number; total: number; parts: { id: string; lesson: string; marks: number; got: number }[] }
export interface State {
  subject: SubjectId; dark: boolean; level: 'beginner' | 'engineering'; read: Partial<Record<LessonId, number>>; checks: Record<string, boolean>; watched: Record<string, number>;
  variant: Record<string, number>; drafts: Record<string, Answers>; /** question:variant → parts whose answer was opened */ shown: Record<string, string[]>; practice: Attempt[]; live: LiveExam | null; exams: ExamReport[];
  /** spaced-repetition card for each formula */ cards: Record<string, Card>; quiz: QuizRun[]; /** lesson → finished steps of the seven-step path */ stages: Record<LessonId, string[]>;
  xp: number; /** local date → points earned that day */ days: Record<string, number>; goal: number; /** rewards already given */ once: Record<string, true>; badges: string[]; sums: number;
}
const KEY = 'smart-test:semm2223-t2:v1';
const blank: State = { subject: 'mech', dark: false, level: 'beginner', read: {}, checks: {}, watched: {}, variant: {}, drafts: {}, shown: {}, practice: [], live: null, exams: [], cards: {}, quiz: [], stages: {}, xp: 0, days: {}, goal: 40, once: {}, badges: [], sums: 0 };
export const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** Work saved before points existed still counts, on the day it was done. */
function backfill(s: State): State {
  const days: Record<string, number> = {}, once: Record<string, true> = {}; let xp = 0;
  const add = (n: number, at: number, key: string) => { if (once[key] || n <= 0) return; once[key] = true; xp += n; days[dayKey(at)] = (days[dayKey(at)] ?? 0) + n; };
  [...s.practice].reverse().forEach((a) => add(3 * a.parts.filter((p) => !a.helped?.includes(p.id)).reduce((t, p) => t + p.got, 0), a.at, `q:${a.q}:${a.v}`));
  s.exams.forEach((e) => add(3 * e.items.reduce((t, i) => t + i.parts.reduce((u, p) => u + p.got, 0), 0), e.startedAt, `exam:${e.id}`));
  Object.entries(s.watched).forEach(([k, at]) => add(5, at, `watch:${k}`));
  return { ...s, xp, days, once, stages: Object.fromEntries(Object.keys(s.read).map((l) => [l, ['understand']])) };
}
function load(): State {
  const dark = typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return s && typeof s === 'object' ? (s.xp === undefined ? backfill({ ...blank, dark, ...s }) : { ...blank, dark, ...s }) : { ...blank, dark }; } catch { return { ...blank, dark }; }
}
let state = load();
const subs = new Set<() => void>();
export let storageOk = true;
export function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  try { localStorage.setItem(KEY, JSON.stringify(state)); storageOk = true; } catch { storageOk = false; }
  subs.forEach((f) => f());
}
export const get = () => state;
export const reset = () => set({ ...blank, subject: state.subject, dark: state.dark, level: state.level });
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, get);
