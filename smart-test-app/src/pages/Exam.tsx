import { useEffect, useState } from 'react';
import { QUESTIONS, getQuestion, totalMarks } from '../content/questions';
import { markQuestion } from '../engine/marking';
import { problemWith } from '../engine/marking';
import { H1, H2, Panel, Rich, Tag, clock } from '../components/ui';
import { PartInput, Statement } from '../components/PartInput';
import { go } from '../router';
import { award, missed } from '../store/learn';
import { subject } from '../content/subjects';
import type { SubjectId } from '../content/types';
import { get, set, useStore, type LiveExam } from '../store/store';

export function finishExam() {
  const l = get().live; if (!l) return;
  const items = l.items.map((i) => { const answers = l.answers[i.q] ?? {}; return { ...i, answers, parts: markQuestion(getQuestion(i.q, i.v), answers).parts }; });
  set((z) => ({ live: null, exams: [{ id: l.id, mode: l.mode, startedAt: l.startedAt, usedSec: Math.round((Math.min(Date.now(), l.endsAt) - l.startedAt) / 1000), minutes: l.minutes, items }, ...z.exams].slice(0, 30) }));
  const Q = items.map((i) => ({ i, q: getQuestion(i.q, i.v) }));
  missed(Q.flatMap(({ i, q }) => q.parts.filter((p) => i.parts.some((x) => x.id === p.id && x.got < x.marks)).map((p) => p.formula)));
  award(3 * items.reduce((t, i) => t + i.parts.reduce((u, p) => u + p.got, 0), 0), `exam:${l.id}`);
  go(`results-${l.id}`);
}
export function Exam({ sid }: { sid: SubjectId }) { const s = useStore(); return s.live ? <Running x={s.live} /> : <Setup sid={sid} />; }

function Setup({ sid }: { sid: SubjectId }) {
  const MODES = subject(sid).modes, [mode, setMode] = useState(MODES[0]), [min, setMin] = useState(String(MODES[0].min)), [fresh, setFresh] = useState(true), m = Number(min), ok = Number.isFinite(m) && m >= 1 && m <= 300;
  const begin = () => { const now = Date.now(); set({ live: { id: String(now), mode: mode.name, startedAt: now, endsAt: now + m * 60000, minutes: m, items: mode.qs.map((q) => { const d = QUESTIONS.find((x) => x.id === q)!; return { q, v: fresh ? 1 + Math.floor(Math.random() * (d.variants - 1)) : 0 }; }), answers: {}, flags: [], at: 0 } }); scrollTo(0, 0); };
  return <><H1 sub="No hints and no feedback until you submit. The clock keeps running if you leave this page, and the test is handed in when time is up.">Test simulator</H1>
    <fieldset className="mb-7"><legend className="mb-3 text-xl font-bold">{subject(sid).name}: choose a paper</legend><div className="grid gap-3 md:grid-cols-3">{MODES.map((x) => <label key={x.id} className={`cursor-pointer rounded-xl border-2 p-4 ${mode.id === x.id ? 'border-act bg-panel' : 'border-line'}`}><span className="mb-1 flex items-center gap-3 text-lg font-semibold"><input type="radio" name="mode" className="size-5 accent-[var(--act)]" checked={mode.id === x.id} onChange={() => { setMode(x); setMin(String(x.min)); }} />{x.name}</span><span className="text-soft">{x.text}</span></label>)}</div></fieldset>
    <div className="mb-7 flex flex-wrap items-end gap-6"><label className="font-medium">Duration in minutes<input className="field mt-1 block w-36" type="number" min={1} max={300} value={min} onChange={(e) => setMin(e.target.value)} aria-invalid={!ok} /></label><label className="flex min-h-11 items-center gap-3 font-medium"><input type="checkbox" className="size-5 accent-[var(--act)]" checked={fresh} onChange={(e) => setFresh(e.target.checked)} />Use new numbers, different from the practice set</label></div>
    {!ok && <p className="mb-4 text-bad">Enter between 1 and 300 minutes.</p>}
    <button className="btn btn-main !px-7 text-lg" disabled={!ok} onClick={begin}>Start the test</button>
    <Panel className="mt-9"><H2>How it is marked</H2><ul className="list-disc space-y-1.5 pl-5"><li>Numbers are accepted within 0.5% to 2% of the exact value, so normal rounding is safe. Angles: within 1.5°.</li><li>A right number with a wrong or missing unit earns half marks.</li><li>Written answers are checked for key points. You can adjust that mark afterwards.</li><li>Your lecturer also gives marks for working on paper. This simulator can only see final answers.</li></ul></Panel></>;
}

function Running({ x }: { x: LiveExam }) {
  const [now, setNow] = useState(Date.now()), [ask, setAsk] = useState(false), left = Math.max(0, Math.ceil((x.endsAt - now) / 1000));
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(id); }, []);
  const upd = (p: Partial<LiveExam>) => set((z) => (z.live ? { live: { ...z.live, ...p } } : {}));
  const review = x.at >= x.items.length, it = x.items[Math.min(x.at, x.items.length - 1)], q = getQuestion(it.q, it.v), a = x.answers[it.q] ?? {};
  const answered = (i: number) => { const I = x.items[i], Q = getQuestion(I.q, I.v); return Q.parts.filter((p) => !problemWith(p, x.answers[I.q]?.[p.id])).length; };
  const jump = (at: number) => { upd({ at }); setAsk(false); scrollTo(0, 0); };
  const flag = x.flags.includes(it.q), blanks = x.items.reduce((s, I, i) => s + getQuestion(I.q, I.v).parts.length - answered(i), 0);
  return <div>
    <div className="sticky top-[68px] z-10 mb-6 flex flex-wrap items-center gap-3 rounded-xl bg-[var(--subj)] p-3 text-white lg:top-3"><div role="timer" aria-label="Time left" className={`min-w-24 text-2xl font-bold tabular-nums ${left < 300 ? 'text-[#ffb27d]' : ''}`}>{clock(left)}</div>
      <div className="flex flex-wrap gap-1.5">{x.items.map((I, i) => { const n = answered(i), all = getQuestion(I.q, I.v).parts.length; return <button key={I.q} aria-current={i === x.at ? 'true' : undefined} aria-label={`Question ${i + 1}, ${n} of ${all} parts answered${x.flags.includes(I.q) ? ', flagged' : ''}`} onClick={() => jump(i)} className={`relative h-11 min-w-11 rounded-lg border-2 font-bold ${i === x.at ? 'border-white bg-white text-[#0b1d3a]' : n === all ? 'border-[#7fe09a] text-[#7fe09a]' : 'border-white/40'}`}>{i + 1}{x.flags.includes(I.q) && <span aria-hidden className="absolute -right-1 -top-1 size-3 rounded-full bg-[#ffb27d]" />}</button>; })}</div>
      <button className="ml-auto min-h-11 rounded-lg border-2 border-white/50 px-4 font-semibold" onClick={() => jump(x.items.length)}>Review and submit</button></div>
    {review ? <><H1>Review your answers</H1><ul className="mb-6 divide-y divide-line border-y border-line">{x.items.map((I, i) => { const Q = getQuestion(I.q, I.v), n = answered(i); return <li key={I.q} className="flex flex-wrap items-center gap-3 py-3"><span className="min-w-0 flex-1 basis-60"><strong>Question {i + 1}</strong> {Q.title}</span><Tag tone={n === Q.parts.length ? 'an' : 'un'}>{n} of {Q.parts.length} parts ready</Tag>{x.flags.includes(I.q) && <Tag tone="un">Flagged</Tag>}<button className="btn" onClick={() => jump(i)}>Go to question</button></li>; })}</ul>
      {!ask ? <button className="btn btn-main" onClick={() => setAsk(true)}>Submit test</button> : <div role="alert" className="rounded-xl border-2 border-un p-5"><p className="mb-3 text-lg font-semibold">{blanks ? `${blanks} ${blanks === 1 ? 'part is' : 'parts are'} blank or missing a unit. Hand in anyway?` : 'Hand in now? You cannot change answers afterwards.'}</p><div className="flex flex-wrap gap-3"><button className="btn btn-main" onClick={finishExam}>Yes, hand in</button><button className="btn" onClick={() => setAsk(false)}>Keep working</button></div></div>}</> :
      <div className="space-y-7" key={it.q}><div className="flex flex-wrap items-start justify-between gap-3"><h1 className="text-3xl">Question {x.at + 1} <span className="text-xl font-semibold text-soft">[{totalMarks(q)} marks]</span></h1><button className="btn" aria-pressed={flag} onClick={() => upd({ flags: flag ? x.flags.filter((f) => f !== it.q) : [...x.flags, it.q] })}>{flag ? 'Remove flag' : 'Flag for review'}</button></div><Panel><Statement q={q} /></Panel>
        {q.parts.map((p) => { const pr = a[p.id]?.v?.trim() ? problemWith(p, a[p.id]) : null; return <section key={p.id} className="border-t border-line pt-5"><div className="mb-3 flex items-start justify-between gap-4"><p id={`${p.id}-q`} className="text-lg"><strong>({p.id})</strong> <Rich t={p.prompt} /></p><span className="shrink-0 font-semibold">[{p.marks}]</span></div><PartInput p={p} id={p.id} a={a[p.id]} onChange={(v) => set((z) => (z.live ? { live: { ...z.live, answers: { ...z.live.answers, [it.q]: { ...z.live.answers[it.q], [p.id]: v } } } } : {}))} />{pr && p.kind !== 'expression' && <p className="mt-2 text-sm text-un">{pr}</p>}</section>; })}
        <div className="flex flex-wrap gap-3 border-t border-line pt-5"><button className="btn" disabled={x.at === 0} onClick={() => jump(x.at - 1)}>Previous</button><button className="btn btn-main" onClick={() => jump(x.at + 1)}>{x.at === x.items.length - 1 ? 'Review' : 'Next'}</button></div></div>}
  </div>;
}
