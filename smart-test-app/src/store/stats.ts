import { LESSONS, TOPICS, lesson, lessonsIn } from '../content/lessons';
import { QUESTIONS, getQuestion } from '../content/questions';
import type { LessonId, SubjectId, TopicId } from '../content/types';
import type { PartResult } from '../engine/marking';
import type { State } from './store';
import { STAGES, stagesDone } from './learn';

export interface LessonStat { id: LessonId; read: boolean; practised: boolean; got: number; total: number; pct: number | null }
export const PASS = 0.7;
/** Recent evidence per lesson: the latest 6 marked parts from practice, quizzes and tests together. */
export function lessonStats(s: State): Record<LessonId, LessonStat> {
  const ev: { at: number; p: Pick<PartResult, 'lesson' | 'marks' | 'got'> }[] = [...s.practice.flatMap((a) => a.parts.filter((p) => !a.helped?.includes(p.id)).map((p) => ({ at: a.at, p }))), ...s.exams.flatMap((e) => e.items.flatMap((i) => i.parts.map((p) => ({ at: e.startedAt + e.usedSec * 1000, p })))), ...s.quiz.flatMap((q) => q.parts.map((p) => ({ at: q.at, p })))].sort((a, b) => b.at - a.at);
  return Object.fromEntries(LESSONS.map((l) => {
    const mine = ev.filter((x) => x.p.lesson === l.id).slice(0, 6), got = mine.reduce((a, x) => a + x.p.got, 0), total = mine.reduce((a, x) => a + x.p.marks, 0);
    const checked = l.checks.every((_, i) => s.checks[`${l.id}:${i}`]);
    return [l.id, { id: l.id, read: !!s.read[l.id], practised: total > 0 || checked, got, total, pct: total ? got / total : null }];
  })) as Record<LessonId, LessonStat>;
}
export function groupStats(parts: PartResult[], by: 'lesson' | 'topic') {
  const m = new Map<string, { got: number; total: number }>();
  for (const p of parts) { const k = by === 'lesson' ? p.lesson : TOPICS.find((t) => t.lessons.includes(p.lesson as LessonId))!.id; const c = m.get(k) ?? { got: 0, total: 0 }; c.got += p.got; c.total += p.marks; m.set(k, c); }
  return m;
}
/** Weak lessons first (lowest score first, but never before a weak prerequisite), then unread lessons in teaching order. */
export function revisionPlan(st: Record<LessonId, LessonStat>, subject: SubjectId): { id: LessonId; why: string }[] {
  const mine = lessonsIn(subject).map(lesson), weak = mine.filter((l) => st[l.id].pct !== null && st[l.id].pct! < PASS).sort((a, b) => st[a.id].pct! - st[b.id].pct!);
  const out: { id: LessonId; why: string }[] = [];
  const add = (id: LessonId) => {
    if (out.some((o) => o.id === id)) return;
    const l = LESSONS.find((x) => x.id === id)!;
    l.prerequisites.filter((p) => weak.some((w) => w.id === p)).forEach(add);
    out.push({ id, why: `${Math.round(st[id].pct! * 100)}% on recent questions` });
  };
  weak.forEach((l) => add(l.id));
  mine.filter((l) => !st[l.id].read && !out.some((o) => o.id === l.id)).forEach((l) => out.push({ id: l.id, why: 'Not studied yet' }));
  return out;
}
export const questionFor = (id: LessonId) => QUESTIONS.map((d) => getQuestion(d.id)).filter((q) => q.parts.some((p) => p.lesson === id)).sort((a, b) => b.parts.filter((p) => p.lesson === id).length - a.parts.filter((p) => p.lesson === id).length)[0];
export const topicPct = (id: TopicId, st: Record<LessonId, LessonStat>) => { const ls = TOPICS.find((t) => t.id === id)!.lessons.map((l) => st[l]); const total = ls.reduce((a, l) => a + l.total, 0); return total ? ls.reduce((a, l) => a + l.got, 0) / total : null; };
/** Coverage: half for reading, half for practising, averaged over lessons. */
export const coverage = (ids: LessonId[], st: Record<LessonId, LessonStat>) => ids.reduce((a, i) => a + (st[i].read ? 0.5 : 0) + (st[i].practised ? 0.5 : 0), 0) / ids.length;

/** The one thing to do next: a weak lesson first, then a lesson left half way, then the next new one. */
export function nextLesson(s: State, st: Record<LessonId, LessonStat>, sid: SubjectId): { id: LessonId; why: string } | null {
  const ids = lessonsIn(sid), weak = revisionPlan(st, sid).find((p) => p.why !== 'Not studied yet'); if (weak) return { id: weak.id, why: `You scored ${weak.why}. Go over it once more.` };
  const step = (id: LessonId) => STAGES.find(([k]) => !s.stages[id]?.includes(k))![1], open = ids.find((id) => stagesDone(s, id) > 0 && stagesDone(s, id) < 7); if (open) return { id: open, why: `You are part of the way through. Next step: ${step(open)}.` };
  const fresh = ids.find((id) => stagesDone(s, id) < 7); return fresh ? { id: fresh, why: stagesDone(s, ids[0]) ? 'The next lesson in teaching order.' : 'The first lesson. It takes about 20 minutes.' } : null;
}
