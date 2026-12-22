import { useState } from 'react';
import { getQuestion, questionOf } from '../content/questions';
import { TOPICS, lesson } from '../content/lessons';
import { Bar, H1, H2, Panel, Rich, Tag, clock, pct, toneFor } from '../components/ui';
import { PartFeedback } from '../components/PartInput';
import { Player } from '../components/Player';
import { PASS, groupStats, questionFor } from '../store/stats';
import { set, useStore, type ExamReport } from '../store/store';
import { subject, subjectOfQuestion } from '../content/subjects';
import type { LessonId } from '../content/types';

const score = (e: ExamReport) => { const p = e.items.flatMap((i) => i.parts); return { got: p.reduce((a, x) => a + x.got, 0), total: p.reduce((a, x) => a + x.marks, 0), parts: p }; };
export const when = (t: number) => new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

export function Results({ id }: { id: string }) {
  const s = useStore(), e = s.exams.find((x) => x.id === id);
  if (e) return <Report e={e} />;
  const pts = [...s.exams].reverse();
  return <><H1 sub="Every finished test, for all subjects, newest first. Open one for its full report.">Results and analytics</H1>
    {!s.exams.length ? <Panel><p className="mb-4">No tests yet. Take one and your score, strong topics and revision order will appear here.</p><a className="btn btn-main" href="#exam">Go to the test simulator</a></Panel> : <>
      {pts.length > 1 && <Panel className="mb-8"><H2>Score over time</H2><div className="flex h-48 items-end gap-2" role="img" aria-label={`Scores: ${pts.map((x) => pct(score(x).got / score(x).total)).join(', ')}`}>{pts.slice(-12).map((x) => { const c = score(x), p = c.got / c.total; return <div key={x.id} className="flex h-full max-w-20 flex-1 flex-col justify-end text-center"><span className="text-sm font-semibold">{pct(p)}</span><div className={`rounded-t-md ${toneFor(p)}`} style={{ height: `${Math.max(2, p * 82)}%` }} /></div>; })}</div></Panel>}
      <ul className="divide-y divide-line border-y border-line">{s.exams.map((x) => { const c = score(x); return <li key={x.id}><a href={`#results-${x.id}`} className="flex flex-wrap items-center gap-x-5 gap-y-1 py-4 hover:text-act"><span className="w-20 text-2xl font-bold">{pct(c.got / c.total)}</span><span className="flex-1"><span className="block font-semibold">{x.mode}</span><span className="block text-soft">{subject(subjectOfQuestion(x.items[0].q)).name}</span><span className="text-soft">{when(x.startedAt)}, {c.got} of {c.total} marks</span></span></a></li>; })}</ul></>}</>;
}

function Report({ e }: { e: ExamReport }) {
  const c = score(e), topics = groupStats(c.parts, 'topic'), ls = [...groupStats(c.parts, 'lesson')].map(([k, v]) => ({ id: k as LessonId, ...v, p: v.got / v.total })).sort((a, b) => a.p - b.p), strong = ls.filter((l) => l.p >= PASS), weak = ls.filter((l) => l.p < PASS), [open, setOpen] = useState<string | null>(null), [step, setStep] = useState<{ q: string; s: number } | null>(null);
  const n = (st: string) => c.parts.filter((p) => p.status === st).length;
  const remark = (q: string, pid: string, got: number) => set((z) => ({ exams: z.exams.map((x) => (x.id !== e.id ? x : { ...x, items: x.items.map((i) => (i.q !== q ? i : { ...i, parts: i.parts.map((p) => (p.id !== pid ? p : { ...p, got, status: got === p.marks ? 'correct' as const : got ? 'partial' as const : 'wrong' as const, misconception: '' })) })) })) }));
  return <div className="space-y-9"><div><p className="mb-2"><a className="prose-link" href="#results">All results</a></p><H1 sub={`${e.mode}, ${when(e.startedAt)}. Time used ${clock(e.usedSec)} of ${e.minutes} minutes.`}>Performance report</H1>
    <div className="grid grid-cols-2 gap-6 md:grid-cols-5"><div className="col-span-2 md:col-span-1"><div data-testid="exam-pct" className="text-5xl font-bold text-act">{pct(c.got / c.total)}</div></div>{[[`${c.got} / ${c.total}`, 'marks'], [n('correct'), 'parts correct'], [n('partial'), 'partly correct'], [n('wrong') + n('blank'), 'incorrect or blank']].map(([a, b]) => <div key={b}><div className="text-3xl font-bold">{a}</div><div className="text-soft">{b}</div></div>)}</div></div>
    <section><H2>By topic</H2><div className="space-y-4">{TOPICS.filter((t) => topics.has(t.id)).map((t) => { const v = topics.get(t.id)!, p = v.got / v.total; return <div key={t.id}><div className="mb-1 flex justify-between gap-3"><span className="font-semibold">{t.title}</span><span>{v.got} of {v.total}, {pct(p)}</span></div><Bar v={p} label={t.title} tone={toneFor(p)} /></div>; })}</div></section>
    <div className="grid gap-5 md:grid-cols-2"><Panel><H2>Strong</H2>{strong.length ? <ul className="space-y-1.5">{strong.map((l) => <li key={l.id} className="flex justify-between gap-3"><span>{lesson(l.id).title}</span><span className="font-semibold text-an">{pct(l.p)}</span></li>)}</ul> : <p className="text-soft">Nothing at 70% or above yet.</p>}</Panel><Panel><H2>Needs work</H2>{weak.length ? <ul className="space-y-1.5">{weak.map((l) => <li key={l.id} className="flex justify-between gap-3"><span>{lesson(l.id).title}</span><span className="font-semibold text-bad">{pct(l.p)}</span></li>)}</ul> : <p className="text-soft">Every lesson tested is at 70% or above.</p>}</Panel></div>
    {weak.length > 0 && <section><H2>Revise in this order</H2><ol className="divide-y divide-line border-y border-line">{order(weak.map((w) => w.id)).map((id, i) => { const q = questionFor(id); return <li key={id} className="flex flex-wrap items-center gap-3 py-3"><span className="text-xl font-bold text-act">{i + 1}</span><span className="min-w-0 flex-1 basis-52 font-semibold">{lesson(id).title}</span><a className="btn" href={`#lesson-${id}`}>Study</a>{q && <a className="btn" href={`#practice-${q.id}`}>Practise {questionOf(q.n)}</a>}</li>; })}</ol></section>}
    <section><H2>Question by question</H2><div className="space-y-3">{e.items.map((i, k) => { const q = getQuestion(i.q, i.v), g = i.parts.reduce((a, p) => a + p.got, 0), t = i.parts.reduce((a, p) => a + p.marks, 0), o = open === i.q; return <div key={i.q} className="rounded-xl border-[1.5px] border-line"><button aria-expanded={o} className="flex w-full flex-wrap items-center gap-3 p-4 text-left hover:text-act" onClick={() => setOpen(o ? null : i.q)}><span className="min-w-0 flex-1 basis-52 font-semibold">Question {k + 1}: {q.title}</span><Tag tone={g / t >= PASS ? 'an' : 'un'}>{g} of {t} marks</Tag><span>{o ? 'Hide' : 'Show answers'}</span></button>
      {o && <div className="space-y-4 p-4 pt-0">{q.statement.map((x) => <p key={x} className="max-w-[72ch]"><Rich t={x} /></p>)}{q.parts.map((p) => <div key={p.id}><p className="mb-2"><strong>({p.id})</strong> <Rich t={p.prompt} /></p><PartFeedback q={q} p={p} a={i.answers[p.id]} r={i.parts.find((x) => x.id === p.id)!} onStep={(st) => setStep({ q: i.q, s: st })} onMark={(m) => remark(i.q, p.id, m)} />{step?.q === i.q && step.s === p.step && <div className="mt-3"><Player scenes={q.solution} start={p.step} /></div>}</div>)}<details><summary className="cursor-pointer font-semibold">Full solution from the start</summary><div className="mt-3"><Player scenes={q.solution} /></div></details></div>}</div>; })}</div></section></div>;
}
/** Weakest first, but a weak prerequisite always comes before the lesson that needs it. */
function order(ids: LessonId[]) { const out: LessonId[] = []; const add = (i: LessonId) => { if (out.includes(i)) return; lesson(i).prerequisites.filter((p) => ids.includes(p)).forEach(add); out.push(i); }; ids.forEach(add); return out; }
