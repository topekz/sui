import { useState } from 'react';
import { LESSONS, lesson, lessonsIn, subjectOf, topicOf } from '../content/lessons';
import { formula } from '../content/formulas';
import { SEQUENCES, sequence } from '../content/sequences';
import { LESSON_METHOD } from '../content/methods';
import { MethodCard } from '../components/MethodCard';
import { LABS } from '../components/Labs';
import { Player } from '../components/Player';
import { Bullets, H1, H2, Panel, Rich, Segmented, Tag, Tex } from '../components/ui';
import { questionFor } from '../store/stats';
import { set, useStore } from '../store/store';
import type { Check, LessonId } from '../content/types';

export function QuickCheck({ c, id }: { c: Check; id: string }) {
  const [pick, setPick] = useState<number | null>(null), [show, setShow] = useState(false), s = useStore();
  return <div className="rounded-xl border-[1.5px] border-line p-4"><p className="mb-3 font-semibold"><Rich t={c.q} />{s.checks[id] && pick === null && <span className="ml-2 text-sm text-an">answered correctly before</span>}</p>
    <div className="grid gap-2 sm:grid-cols-2">{c.options.map((o, i) => <button key={i} aria-pressed={pick === i} onClick={() => { setPick(i); if (i === c.answer) set((z) => ({ checks: { ...z.checks, [id]: true } })); }} className={`btn !justify-start text-left ${pick === i ? (i === c.answer ? '!border-an text-an' : '!border-bad text-bad') : ''}`}><span><Rich t={o} /></span></button>)}</div>
    <div aria-live="polite">{pick !== null && <p className="line-in mt-3"><strong>{pick === c.answer ? 'Yes. ' : 'Not quite. '}</strong>{pick === c.answer ? <Rich t={c.why} /> : 'Look again at the explanation above, then choose another answer.'}</p>}
      {show && <p className="line-in mt-3 rounded-lg bg-panel p-3"><strong className="text-an">Answer: <Rich t={c.options[c.answer]} />.</strong> <Rich t={c.why} /></p>}</div>
    <button className="btn mt-3 !min-h-10 text-sm" aria-expanded={show} onClick={() => setShow(!show)}>{show ? 'Hide answer' : 'Show answer'}</button></div>;
}

export function LessonPage({ id }: { id: string }) {
  const s = useStore(), l = LESSONS.find((x) => x.id === id);
  if (!l) return <><H1>Lesson not found</H1><a className="btn" href="#syllabus">Back to the syllabus</a></>;
  const t = topicOf(l.id), eng = s.level === 'engineering', seq = sequence(l.sequence), more = SEQUENCES.filter((x) => x.lesson === l.id && x.id !== l.sequence), order = lessonsIn(subjectOf(l.id)), nx = order[order.indexOf(l.id) + 1], next = nx ? lesson(nx) : undefined, q = questionFor(l.id), Lab = LABS[l.lab ?? 'unbalance'];
  return <div className="space-y-9">
    <div><p className="mb-2 text-soft"><a className="prose-link" href="#syllabus">{t.title}</a></p><H1 sub={<>Used in {l.source}.</>}>{l.title}</H1>
      <div className="flex flex-wrap items-center gap-3"><Segmented label="Explanation level" value={s.level} onChange={(level) => set({ level })} options={[{ v: 'beginner', t: 'Beginner mode' }, { v: 'engineering', t: 'Engineering mode' }]} /><Tag>{l.difficulty}</Tag>{l.prerequisites.map((p) => <a key={p} className="prose-link text-sm" href={`#lesson-${p}`}>Study first: {lesson(p as LessonId).title}</a>)}</div></div>
    <section><H2>After this lesson you can</H2><Bullets items={l.objectives} /></section>
    <section key={s.level} className="line-in"><H2>{eng ? 'Technical explanation' : 'The idea in plain words'}</H2>
      <div className="max-w-[70ch] space-y-3 text-[1.05rem]">{(eng ? l.technical : l.simple).map((p) => <p key={p}><Rich t={p} /></p>)}</div>
      {!eng && <p className="mt-4 max-w-[70ch] rounded-xl bg-panel p-4"><strong>Picture this. </strong><Rich t={l.analogy} /></p>}</section>
    {l.lab && <Panel><H2>Try it</H2><Lab /></Panel>}
    <section><H2>Words to know</H2><dl className="grid gap-x-8 gap-y-3 md:grid-cols-2">{l.definitions.map((d) => <div key={d.term}><dt className="font-semibold"><Rich t={d.term} /></dt><dd className="text-soft"><Rich t={d.text} /></dd></div>)}</dl></section>
    <section><H2>Formulas in this lesson</H2><div className="grid gap-4 md:grid-cols-2">{l.formulas.map((f) => { const F = formula(f); return <article key={f} className="min-w-0 rounded-xl bg-panel p-4"><h3 className="mb-1"><a className="hover:text-act" href={`#formula-${f}`}>{F.name}</a></h3><Tex t={F.tex} block /><ul className="mt-2 space-y-0.5 text-[.95rem]">{F.vars.map((v) => <li key={v.s}><Tex t={v.s} />: <Rich t={v.m} /> <span className="text-soft">({v.u})</span></li>)}</ul><p className="mt-2"><strong>Use it when:</strong> <Rich t={F.when} /></p></article>; })}</div></section>
    <section><H2>{l.derivation.title}</H2>{l.derivation.note && <p className="mb-3 text-soft"><Rich t={l.derivation.note} /></p>}
      <ol className="space-y-3">{l.derivation.steps.map((d, i) => <li key={i} className="grid items-center gap-x-6 gap-y-1 border-t border-line pt-3 md:grid-cols-[1.2fr_1fr]"><Tex t={d.tex} block /><p className="text-soft"><Rich t={d.why} /></p></li>)}</ol></section>
    {LESSON_METHOD[l.id] && <section><H2>How to answer this in the exam</H2><MethodCard id={LESSON_METHOD[l.id]!} /></section>}
    <section><H2>Worked example: {seq.title}</H2><p className="mb-1 max-w-[75ch]"><Rich t={seq.problem} /></p><p className="mb-4 text-sm text-soft">From {seq.source}</p><Player scenes={seq.scenes} onDone={() => set((z) => ({ watched: { ...z.watched, [seq.id]: Date.now() } }))} />{more.length > 0 && <div className="mt-4"><p className="font-semibold">More worked examples</p><ul className="mt-1 space-y-1">{more.map((x) => <li key={x.id}><a className="prose-link" href={`#tutor-${x.id.slice(4)}`}>{x.title}</a></li>)}</ul></div>}</section>
    <section><H2>Common mistakes</H2><Bullets items={l.mistakes} /></section>
    <section><H2>Quick check</H2><div className="grid gap-4 lg:grid-cols-2">{l.checks.map((c, i) => <QuickCheck key={i} c={c} id={`${l.id}:${i}`} />)}</div></section>
    <div className="flex flex-wrap gap-3 border-t border-line pt-6"><button className={`btn ${s.read[l.id] ? '' : 'btn-main'}`} aria-pressed={!!s.read[l.id]} onClick={() => set((z) => { const read = { ...z.read }; if (read[l.id]) delete read[l.id]; else read[l.id] = Date.now(); return { read }; })}>{s.read[l.id] ? 'Studied. Undo' : 'Mark as studied'}</button>{q && <a className="btn" href={`#practice-${q.id}`}>Practise this: Question {q.n}</a>}{next && <a className="btn" href={`#lesson-${next.id}`}>Next: {next.title}</a>}</div>
  </div>;
}
