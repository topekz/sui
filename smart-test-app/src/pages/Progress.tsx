import { useState } from 'react';
import { LESSONS, TOPICS, lesson } from '../content/lessons';
import { SEQUENCES } from '../content/sequences';
import { getQuestion } from '../content/questions';
import { Bar, H1, H2, Panel, Tag, pct, toneFor } from '../components/ui';
import { coverage, lessonStats, questionFor, revisionPlan } from '../store/stats';
import { reset, useStore } from '../store/store';
import { when } from './Results';

export function Progress() {
  const s = useStore(), st = lessonStats(s), plan = revisionPlan(st), [ask, setAsk] = useState(false);
  return <div className="space-y-9"><H1 sub="Saved in this browser only. Scores use your six most recent marked parts for each lesson, from practice and tests together.">My progress</H1>
    <section><div className="mb-1 flex justify-between text-lg font-semibold"><span>Syllabus covered</span><span>{pct(coverage(LESSONS.map((l) => l.id), st))}</span></div><Bar v={coverage(LESSONS.map((l) => l.id), st)} label="Syllabus covered" /><p className="mt-2 text-soft">{Object.keys(s.watched).length} of {SEQUENCES.length} animations watched to the end, {s.practice.length} practice {s.practice.length === 1 ? 'attempt' : 'attempts'}, {s.exams.length} {s.exams.length === 1 ? 'test' : 'tests'}.</p></section>
    {TOPICS.map((t) => <section key={t.id}><H2>{t.title}</H2><ul className="divide-y divide-line border-y border-line">{t.lessons.map((id) => { const x = st[id]; return <li key={id} className="grid items-center gap-x-6 gap-y-2 py-3 md:grid-cols-[1.2fr_1fr_auto]"><a className="font-semibold hover:text-act" href={`#lesson-${id}`}>{lesson(id).title}</a><div className="flex items-center gap-3"><Bar v={x.pct ?? 0} label={lesson(id).title} tone={toneFor(x.pct ?? 0)} /><span className="w-24 shrink-0 text-right text-sm">{x.pct === null ? 'no score' : pct(x.pct)}</span></div><span className="flex gap-2 md:w-48 md:justify-end">{x.read && <Tag tone="an">Studied</Tag>}{x.practised && <Tag tone="act">Practised</Tag>}{!x.read && !x.practised && <Tag>Not started</Tag>}</span></li>; })}</ul></section>)}
    {plan.length > 0 && <section><H2>Suggested order from here</H2><ol className="list-decimal space-y-1.5 pl-6">{plan.map((p) => { const q = questionFor(p.id); return <li key={p.id}><a className="prose-link" href={`#lesson-${p.id}`}>{lesson(p.id).title}</a> <span className="text-soft">({p.why})</span>{q && <>, then <a className="prose-link" href={`#practice-${q.id}`}>Question {q.n}</a></>}</li>; })}</ol></section>}
    <section><H2>Recent practice</H2>{s.practice.length ? <ul className="divide-y divide-line border-y border-line">{s.practice.slice(0, 10).map((a) => <li key={a.at} className="flex flex-wrap justify-between gap-x-5 py-2.5"><span>Question {getQuestion(a.q).n}: {getQuestion(a.q).title}{a.v ? `, similar question ${a.v}` : ''}</span><span className="text-soft">{a.got} of {a.total}, {when(a.at)}</span></li>)}</ul> : <p>No attempts yet. <a className="prose-link" href="#practice-q1">Start with Question 1</a>.</p>}</section>
    <Panel>{!ask ? <button className="btn" onClick={() => setAsk(true)}>Erase my progress</button> : <div role="alert"><p className="mb-3 font-semibold">This removes all scores, answers and tests from this browser. It cannot be undone.</p><div className="flex flex-wrap gap-3"><button className="btn !border-bad text-bad" onClick={() => { reset(); setAsk(false); }}>Erase everything</button><button className="btn" onClick={() => setAsk(false)}>Keep it</button></div></div>}</Panel></div>;
}
