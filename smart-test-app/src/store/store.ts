import { useSyncExternalStore } from 'react';
import type { Answers, PartResult } from '../engine/marking';
import type { LessonId, SubjectId } from '../content/types';

export interface Attempt { q: string; v: number; at: number; got: number; total: number; answers: Answers; parts: PartResult[]; /** parts whose answer was opened before submitting; they do not count as practice */ helped?: string[] }
export interface ExamItem { q: string; v: number }
export interface LiveExam { id: string; mode: string; startedAt: number; endsAt: number; minutes: number; items: ExamItem[]; answers: Record<string, Answers>; flags: string[]; at: number }
export interface ExamReport { id: string; mode: string; startedAt: number; usedSec: number; minutes: number; items: (ExamItem & { answers: Answers; parts: PartResult[] })[] }
export interface State {
  subject: SubjectId; dark: boolean; level: 'beginner' | 'engineering'; read: Partial<Record<LessonId, number>>; checks: Record<string, boolean>; watched: Record<string, number>;
  variant: Record<string, number>; drafts: Record<string, Answers>; /** question:variant → parts whose answer was opened */ shown: Record<string, string[]>; practice: Attempt[]; live: LiveExam | null; exams: ExamReport[];
}
const KEY = 'smart-test:semm2223-t2:v1';
const blank: State = { subject: 'mech', dark: false, level: 'beginner', read: {}, checks: {}, watched: {}, variant: {}, drafts: {}, shown: {}, practice: [], live: null, exams: [] };
function load(): State {
  const dark = typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return s && typeof s === 'object' ? { ...blank, dark, ...s } : { ...blank, dark }; } catch { return { ...blank, dark }; }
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
