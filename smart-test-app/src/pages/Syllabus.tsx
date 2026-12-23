import { useState } from 'react';
import { lesson, lessonsIn, topicsIn } from '../content/lessons';
import { formula } from '../content/formulas';
import { SOURCES } from '../content/sources';
import { subject } from '../content/subjects';
import { Bar, Bullets, H1, H2, Panel, Rich, Segmented, Tag, pct } from '../components/ui';
import { coverage, lessonStats } from '../store/stats';
import { stagesDone } from '../store/learn';
import { useStore } from '../store/store';
import type { LessonId, SubjectId, TopicId } from '../content/types';

export function Syllabus({ sid }: { sid: SubjectId }) {
  const TOPICS = topicsIn(sid), { past, issues, answers, missing } = SOURCES[sid], s = useStore(), st = lessonStats(s), [open, setOpen] = useState<LessonId | null>(null), [filter, setFilter] = useState<'all' | TopicId>('all');
  return <>
    <H1 sub={`${subject(sid).name}. Every topic below was taken from ${subject(sid).sources} you supplied. Open a row for its objectives and formulas.`}>Syllabus explorer</H1>
    <Panel className="mb-8"><H2>Coverage</H2><p className="mb-4 text-soft">Studied means you finished the first step of the lesson. Practised means you have answered marked questions on it, or both of its quick checks.</p>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{TOPICS.map((t) => <div key={t.id}><div className="mb-1 flex justify-between gap-2 font-semibold"><span>{t.title}</span><span>{pct(coverage(t.lessons, st))}</span></div><Bar v={coverage(t.lessons, st)} label={t.title} /><p className="mt-2 text-sm text-soft">{t.lessons.filter((i) => st[i].read).length} studied, {t.lessons.filter((i) => st[i].practised).length} practised, of {t.lessons.length}</p></div>)}</div>
      <p className="mt-4">Overall: <strong>{pct(coverage(lessonsIn(sid), st))}</strong></p></Panel>
    <div className="mb-6"><Segmented label="Filter by topic" value={filter} onChange={setFilter} options={[{ v: 'all', t: 'All' }, ...TOPICS.map((t) => ({ v: t.id, t: t.short }))]} /></div>
    {TOPICS.filter((t) => filter === 'all' || t.id === filter).map((t) => <section key={t.id} className="mb-9">
      <H2>{t.title}</H2><p className="mb-1 max-w-[70ch]"><Rich t={t.summary} /></p><p className="mb-1 text-sm text-soft">{t.outcome}</p><p className="mb-3 text-sm text-soft">{t.pattern} Maths you need: {t.skills.join(', ').toLowerCase()}.</p>
      <ul className="divide-y divide-line rounded-2xl bg-panel px-4 shadow-card sm:px-6">{t.lessons.map((id) => { const l = lesson(id), o = open === id; return <li key={id}>
        <button aria-expanded={o} onClick={() => setOpen(o ? null : id)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 py-3 text-left hover:text-act"><span className="min-w-0 flex-1 basis-60 text-lg font-semibold">{l.title}</span><Tag>{l.difficulty}</Tag>{stagesDone(s, id) > 0 && <span className="text-sm text-soft">{stagesDone(s, id)} of 7 steps</span>}{st[id].read && <Tag tone="an">Studied</Tag>}{st[id].practised && <Tag tone="act">{st[id].pct !== null ? `Practised ${pct(st[id].pct!)}` : 'Practised'}</Tag>}<span aria-hidden className="w-5 text-center text-xl">{o ? '−' : '+'}</span></button>
        {o && <div className="line-in grid gap-6 pb-6 md:grid-cols-3">
          <div><h3 className="mb-2">You should be able to</h3><Bullets items={l.objectives} /></div>
          <div><h3 className="mb-2">Subtopics</h3><Bullets items={l.subtopics} /><p className="mt-3 text-sm text-soft">Source: {l.source}</p></div>
          <div><h3 className="mb-2">Formulas</h3><ul className="space-y-1">{l.formulas.map((f) => <li key={f}><a className="prose-link" href={`#formula-${f}`}>{formula(f).name}</a></li>)}</ul></div>
          <div className="flex flex-wrap gap-3 md:col-span-3"><a className="btn btn-main" href={`#lesson-${id}`}>Open lesson</a><a className="btn" href={`#tutor-${id}`}>Watch the worked example</a></div>
        </div>}</li>; })}</ul>
    </section>)}
    {past.length > 0 && <section className="mb-9"><H2>Past papers, checked</H2><p className="mb-4 max-w-[72ch]">Every numerical answer in the schemes was recalculated separately. Four schemes contain a slip that affects an answer, and one question is ambiguous. They are flagged here so you do not learn the wrong value.</p>
      <ul className="divide-y divide-line rounded-2xl bg-panel px-4 shadow-card sm:px-6">{past.map((p) => <li key={p.paper + p.q} className="grid gap-x-6 gap-y-1 py-4 md:grid-cols-[170px_1fr]"><div><div className="font-semibold">{p.paper} {p.q}</div><Tag tone={p.status === 'match' ? 'an' : 'un'}>{p.status === 'match' ? 'Agrees' : p.status === 'corrected' ? 'Correction' : 'Ask lecturer'}</Tag></div><div><p className="font-medium">{p.asks}</p><p className="text-soft">Scheme: {p.scheme}</p><p className="text-soft">Recalculated: {p.recalculated}</p>{p.note && <p className="mt-1"><Rich t={p.note} /></p>}</div></li>)}</ul></section>}
    <section className="mb-9"><H2>Lecture notes, checked</H2><p className="mb-4 max-w-[72ch]">The worked examples used here were recalculated as well. These places contain a slip; the app uses the corrected value.</p>
      <ul className="divide-y divide-line rounded-2xl bg-panel px-4 shadow-card sm:px-6">{issues.map((p) => <li key={p.where} className="py-4"><p className="font-semibold">{p.where}</p><p className="text-soft">Slide: {p.slide}</p><p className="text-soft">Corrected: {p.correct}</p><p className="mt-1 max-w-[80ch]"><Rich t={p.why} /></p></li>)}</ul></section>
    <section className="mb-9"><H2>Answers to exercises in the notes</H2><p className="mb-4 max-w-[72ch]">The notes leave these without a full worked answer. Try each one before you look.</p>
      <ul className="divide-y divide-line rounded-2xl bg-panel px-4 shadow-card sm:px-6">{answers.map((p) => <li key={p.where} className="py-2"><details><summary className="cursor-pointer py-1 font-semibold">{p.where}</summary><p className="line-in mt-1"><Rich t={p.answer} /></p>{p.seq && <p className="mt-1"><a className="prose-link" href={`#tutor-${p.seq}`}>See it worked step by step</a></p>}</details></li>)}</ul></section>
    <Panel><H2>What the files do not say</H2><Bullets items={missing} /></Panel>
  </>;
}
