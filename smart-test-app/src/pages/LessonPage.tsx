import { useEffect, useRef, useState } from 'react';
import { CALCS } from '../content/calcs';
import { LESSONS, lesson, lessonsIn, subjectOf, topicOf } from '../content/lessons';
import { formula } from '../content/formulas';
import { MEMO } from '../content/memory';
import { SEQUENCES, sequence } from '../content/sequences';
import { LESSON_METHOD } from '../content/methods';
import { getQuestion, QUESTIONS } from '../content/questions';
import { Icon } from '../components/Icon';
import { MethodCard } from '../components/MethodCard';
import { labFor } from '../components/Labs';
import { FormulaLab } from '../components/FormulaLab';
import { Player } from '../components/Player';
import { Session, Steps, record, type Outcome } from '../components/Exercise';
import { Bullets, H1, H2, Panel, Rich, Segmented, Tag } from '../components/ui';
import { Symbols } from './FormulaPage';
import { QuestionView } from './Practice';
import { gapEx, lessonDrill, lessonMaster, recallEx } from '../engine/exercise';
import { STAGES, award, finishStage, review, stagesDone, type Stage } from '../store/learn';
import { questionFor } from '../store/stats';
import { set, useStore } from '../store/store';
import type { Check, Lesson, LessonId } from '../content/types';

export function QuickCheck({ c, id }: { c: Check; id: string }) {
  const [pick, setPick] = useState<number | null>(null), [show, setShow] = useState(false), s = useStore();
  return <div className="rounded-xl border-[1.5px] border-line p-4"><p className="mb-3 font-semibold"><Rich t={c.q} />{s.checks[id] && pick === null && <span className="ml-2 text-sm text-an">answered correctly before</span>}</p>
    <div className="grid gap-2 sm:grid-cols-2">{c.options.map((o, i) => <button key={i} aria-pressed={pick === i} onClick={() => { if (pick === null && i === c.answer && !show) award(5, `check:${id}`); setPick(i); if (i === c.answer) set((z) => ({ checks: { ...z.checks, [id]: true } })); }} className={`btn !justify-start text-left ${pick === i ? (i === c.answer ? '!border-an text-an' : '!border-bad text-bad') : ''}`}><span><Rich t={o} /></span></button>)}</div>
    <div aria-live="polite">{pick !== null && <p className="line-in mt-3"><strong>{pick === c.answer ? 'Yes. ' : 'Not quite. '}</strong>{pick === c.answer ? <Rich t={c.why} /> : 'Look again at the explanation, then choose another answer.'}</p>}
      {show && <p className="line-in mt-3 rounded-lg bg-page p-3"><strong className="text-an">Answer: <Rich t={c.options[c.answer]} />.</strong> <Rich t={c.why} /></p>}</div>
    <button className="btn mt-3 !min-h-10 text-sm" aria-expanded={show} onClick={() => setShow(!show)}>{show ? 'Hide answer' : 'Show answer'}</button></div>;
}

export function LessonPage({ id }: { id: string }) {
  const s = useStore(), l = LESSONS.find((x) => x.id === id), done = s.stages[id] ?? [], first = STAGES.find(([k]) => !done.includes(k))?.[0] ?? 'understand', [st, setSt] = useState<Stage>(first), tabs = useRef<HTMLDivElement>(null), moved = useRef(false);
  useEffect(() => { if (moved.current) tabs.current?.scrollIntoView({ block: 'start' }); }, [st]);
  if (!l) return <><H1>Lesson not found</H1><a className="btn" href="#syllabus">Back to the syllabus</a></>;
  const at = STAGES.findIndex(([k]) => k === st), open = (k: Stage) => { moved.current = true; setSt(k); }, onward = () => { finishStage(l.id, st); if (at < STAGES.length - 1) open(STAGES[at + 1][0]); };
  const order = lessonsIn(subjectOf(l.id)), nx = order[order.indexOf(l.id) + 1];
  const body = { understand: <Understand l={l} />, visualise: <Visualise l={l} />, remember: <Remember l={l} />, follow: <Follow l={l} />, practise: <Practise l={l} onOn={onward} />, recall: <Recall l={l} onOn={onward} />, master: <Master l={l} /> }[st];
  const button = { understand: 'I understand it. Next: Visualise', visualise: 'Next: Remember', remember: 'Next: Follow', follow: 'Next: Practise', practise: '', recall: '', master: '' }[st];
  return <div className="space-y-7">
    <div><p className="mb-2 text-soft"><a className="prose-link" href="#syllabus">{topicOf(l.id).title}</a></p><H1 sub={<>Used in {l.source}.</>}>{l.title}</H1><div className="flex flex-wrap items-center gap-3"><Tag>{l.difficulty}</Tag><Tag>{stagesDone(s, l.id)} of 7 steps done</Tag>{l.prerequisites.map((p) => <a key={p} className="prose-link text-sm" href={`#lesson-${p}`}>Study first: {lesson(p as LessonId).title}</a>)}</div></div>
    <div ref={tabs} role="tablist" aria-label="Steps of this lesson" className="stage-bar scroll-mt-20" onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; const k = STAGES[(at + d + 7) % 7][0]; setSt(k); (e.currentTarget.querySelector(`#tab-${k}`) as HTMLElement)?.focus(); }}>
      {STAGES.map(([k, t], i) => <button key={k} id={`tab-${k}`} role="tab" aria-selected={st === k} aria-controls="stage" tabIndex={st === k ? 0 : -1} onClick={() => setSt(k)} className={`stage-tab ${st === k ? 'is-on' : ''} ${done.includes(k) ? 'is-done' : ''}`}><span className="stage-dot">{done.includes(k) ? <Icon n="check" size={18} /> : i + 1}</span><span>{t}{done.includes(k) && <span className="sr-only"> (done)</span>}</span></button>)}</div>
    <div id="stage" role="tabpanel" aria-labelledby={`tab-${st}`} key={st} className="page-in space-y-7"><p className="text-lg text-soft">{STAGES[at][2]}.</p>{body}</div>
    <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">{button && <button className="btn btn-main" onClick={onward}>{button}</button>}{at > 0 && <button className="btn" onClick={() => open(STAGES[at - 1][0])}>Back: {STAGES[at - 1][1]}</button>}{nx && <a className="btn" href={`#lesson-${nx}`}>{done.includes('master') ? 'Next lesson' : 'Skip to the next lesson'}: {lesson(nx).title}</a>}</div>
  </div>;
}

function Understand({ l }: { l: Lesson }) {
  const s = useStore(), eng = s.level === 'engineering';
  return <><Panel><div className="mb-5"><Segmented label="Explanation level" value={s.level} onChange={(level) => set({ level })} options={[{ v: 'beginner', t: 'Beginner mode' }, { v: 'engineering', t: 'Engineering mode' }]} /></div>
    <div key={s.level} className="line-in"><H2>{eng ? 'Technical explanation' : 'The idea in plain words'}</H2><div className="max-w-[66ch] space-y-3 text-[1.09rem] leading-[1.7]">{(eng ? l.technical : l.simple).map((p) => <p key={p}><Rich t={p} /></p>)}</div>{!eng && <p className="mt-5 max-w-[66ch] rounded-xl border-l-[6px] border-sig bg-page p-4 text-[1.05rem]"><strong>Picture this. </strong><Rich t={l.analogy} /></p>}</div></Panel>
    <div className="grid gap-7 lg:grid-cols-2"><section><H2>After this lesson you can</H2><Bullets items={l.objectives} /></section><section><H2>Words to know</H2><dl className="space-y-3">{l.definitions.map((d) => <div key={d.term}><dt className="font-semibold"><Rich t={d.term} /></dt><dd className="text-soft"><Rich t={d.text} /></dd></div>)}</dl></section></div>
    <section><H2>Quick check</H2><div className="grid gap-4 lg:grid-cols-2">{l.checks.map((c, i) => <div key={i} className="rounded-xl bg-panel shadow-card"><QuickCheck c={c} id={`${l.id}:${i}`} /></div>)}</div></section></>;
}
function Visualise({ l }: { l: Lesson }) { const Lab = labFor(l); return <Panel><H2>Move it and watch</H2><Lab /></Panel>; }
function Remember({ l }: { l: Lesson }) {
  const [lab, setLab] = useState<string | null>(null);
  return <>{l.formulas.map((f) => { const F = formula(f), on = lab === f; return <Panel key={f}><h2 className="mb-3 text-xl sm:text-2xl"><a className="hover:text-act" href={`#formula-${f}`}>{F.name}</a></h2><div className="grid gap-x-8 gap-y-4 lg:grid-cols-[1.3fr_1fr]"><Symbols id={f} /><div className="space-y-3"><p><strong>Use it when:</strong> <Rich t={F.when} /></p><p className="rounded-xl border-l-[6px] border-sig bg-page p-3"><strong>To remember it: </strong><Rich t={MEMO[f].tip} /></p></div></div>
    {CALCS[f] && <button className="btn mt-4" aria-expanded={on} onClick={() => setLab(on ? null : f)}>{on ? 'Close the values' : 'Change values and rearrange'}</button>}{on && <div className="line-in mt-6 border-t border-line pt-6"><FormulaLab id={f} /></div>}</Panel>; })}
    <Panel><H2>{l.derivation.title}</H2><p className="mb-3 text-soft">Why it is true. Try to say the next line before you open it.{l.derivation.note && <> <Rich t={l.derivation.note} /></>}</p><Steps steps={l.derivation.steps} /></Panel></>;
}
function Follow({ l }: { l: Lesson }) {
  const seq = sequence(l.sequence), more = SEQUENCES.filter((x) => x.lesson === l.id && x.id !== l.sequence);
  return <>{LESSON_METHOD[l.id] && <Panel><H2>How to answer this in the exam</H2><MethodCard id={LESSON_METHOD[l.id]!} /></Panel>}
    <section><H2>Worked example: {seq.title}</H2><p className="mb-1 max-w-[75ch]"><Rich t={seq.problem} /></p><p className="mb-4 text-sm text-soft">From {seq.source}</p><Player scenes={seq.scenes} onDone={() => { set((z) => ({ watched: { ...z.watched, [seq.id]: Date.now() } })); award(5, `watch:${seq.id}`); }} />{more.length > 0 && <div className="mt-4"><p className="font-semibold">More worked examples</p><ul className="mt-1 space-y-1">{more.map((x) => <li key={x.id}><a className="prose-link" href={`#tutor-${x.id.slice(4)}`}>{x.title}</a></li>)}</ul></div>}</section>
    <section><H2>Common mistakes</H2><Bullets items={l.mistakes} /></section></>;
}
/** Holds one set of questions until the student asks for another. */
function Rounds({ make, again, onEach, onEnd, need, done, children }: { make: () => ReturnType<typeof lessonDrill>; again?: boolean; onEach?: Parameters<typeof Session>[0]['onEach']; onEnd: (r: Outcome[]) => void; need: string; done: boolean; children?: React.ReactNode }) {
  const [xs, setXs] = useState(make), [run, setRun] = useState(0);
  return <><p className="max-w-[70ch]">{need}</p><Session key={run} xs={xs} again={again} onEach={onEach} onEnd={onEnd} onClose={() => { setXs(make()); setRun(run + 1); }} closeText="New questions">{done && children}</Session></>;
}
const share = (r: Outcome[]) => r.filter((o) => o.ok).length / r.length;
function Practise({ l, onOn }: { l: Lesson; onOn: () => void }) {
  const s = useStore(), q = questionFor(l.id), done = !!s.stages[l.id]?.includes('practise');
  return <><Rounds need="Six short questions with fresh numbers. Finish the set to complete this step; a mistake costs nothing here." make={() => lessonDrill(l.id)} done={done} onEnd={(r) => { record(r, subjectOf(l.id), l.title, 'drill'); finishStage(l.id, 'practise'); }}><button className="btn btn-main" onClick={onOn}>Next: Recall</button></Rounds>
    {q && <p>Want a full question with hints? <a className="prose-link" href={`#practice-${q.id}`}>Question {q.n}: {q.title}</a></p>}</>;
}
function Recall({ l, onOn }: { l: Lesson; onOn: () => void }) {
  const s = useStore();
  return <Rounds need="The formulas of this lesson, with nothing to look at. A missed one comes back until you have it. They also join your daily revision." again make={() => [...l.formulas.map(gapEx), ...l.formulas.map(recallEx)]} done={!!s.stages[l.id]?.includes('recall')} onEach={(x, ok, first) => { if (first && x.f) review(x.f, ok); }} onEnd={() => finishStage(l.id, 'recall')}><button className="btn btn-main" onClick={onOn}>Next: Master</button></Rounds>;
}
function Master({ l }: { l: Lesson }) {
  const s = useStore(), q = questionFor(l.id), done = !!s.stages[l.id]?.includes('master'), n = q ? QUESTIONS.find((d) => d.id === q.id)!.variants : 1, [v, setV] = useState(() => { if (!q) return 0; for (let k = 1; k < n; k++) if (!s.practice.some((a) => a.q === q.id && a.v === k) && !s.shown[`${q.id}:${k}`]) return k; return 1 + Math.floor(Math.random() * (n - 1)); });
  const badge = done && <Panel className="border-l-[6px] border-an"><p className="text-xl font-bold text-an">Mastered. All that is left is to keep it fresh with daily revision.</p></Panel>;
  if (!q) return <>{badge}<Rounds need="Harder questions on this lesson, without help. Get 80% right first time to master it." make={() => lessonMaster(l.id)} done={done} onEnd={(r) => { record(r, subjectOf(l.id), l.title, 'drill'); if (share(r) >= 0.8) finishStage(l.id, 'master'); }} /></>;
  const again = () => { const nv = (v % (n - 1)) + 1; set((z) => ({ drafts: { ...z.drafts, [`${q.id}:${nv}`]: {} } })); setV(nv); scrollTo(0, 0); };
  return <>{badge}<p className="max-w-[70ch]">A full question with new numbers and no hints, as in the exam. It may use ideas from nearby lessons too. Score 70% to master this lesson.</p><QuestionView key={v} q={getQuestion(q.id, v)} v={v} n={n} master={l.id} again={again} /></>;
}
