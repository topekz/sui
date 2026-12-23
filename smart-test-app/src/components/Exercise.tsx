import { useMemo, useRef, useState } from 'react';
import { formula } from '../content/formulas';
import { lesson } from '../content/lessons';
import { MEMO } from '../content/memory';
import type { Part, Rich as RichText } from '../content/types';
import { markNumber, markWritten, type Exercise, type Step } from '../engine/exercise';
import { num } from '../engine/format';
import { award, missed } from '../store/learn';
import { set } from '../store/store';
import { PartInput } from './PartInput';
import { Icon } from './Icon';
import { Rich, Tex, pct } from './ui';

/** Working that opens one line at a time. */
export function Steps({ steps, first = 1, label = 'Show the next line' }: { steps: Step[]; first?: number; label?: string }) {
  const [n, setN] = useState(first), left = steps.length - n;
  return <div data-testid="steps"><ol className="space-y-2">{steps.slice(0, n).map((s, i) => <li key={i} className={`line-in grid items-center gap-x-6 gap-y-0.5 rounded-lg px-3 py-2 md:grid-cols-[1fr_1.2fr] ${i === n - 1 ? 'bg-page' : ''}`}><p className="text-[.95rem]"><Rich t={s.why} /></p>{s.tex && <Tex t={s.tex} block />}</li>)}</ol>
    {left > 0 && <button type="button" className="btn mt-3" onClick={() => setN(n + 1)}>{label} <span className="font-normal text-soft">({left} left)</span></button>}</div>;
}
export const toSteps = (note: RichText, method: string[]): Step[] => { const s = method.map((tex, i) => ({ why: i ? '' : note, tex })); return s.length ? s : [{ why: note, tex: '' }]; };

interface Mark { ok: boolean; why: RichText }
/** One question. Calls onMark once, then shows feedback and a Continue button. */
export function ExCard({ x, onMark, onNext, last }: { x: Exercise; onMark: (ok: boolean) => void; onNext: () => void; last: boolean }) {
  const [m, setM] = useState<Mark | null>(null), [pick, setPick] = useState<number | null>(null), [v, setV] = useState(''), [bad, setBad] = useState(''), [open, setOpen] = useState(false), next = useRef<HTMLButtonElement>(null);
  const done = (r: Mark) => { setM(r); onMark(r.ok); setTimeout(() => next.current?.focus({ preventScroll: true }), 30); };
  const F = x.f ? formula(x.f) : null, L = lesson(x.lesson);
  const part = useMemo(() => x.kind === 'write' ? { kind: 'expression', id: 'w', lhs: x.steps ? x.calc.out.tex : `${x.calc.out.tex} =`, vars: x.calc.vars, expr: x.calc.expr, traps: [] } as unknown as Part : null, [x]);
  const submit = () => {
    if (x.kind === 'number') { const r = markNumber(x, v); if (!r) setBad('Enter a plain number, for example 1250 or 0.0325.'); else done(r); }
    if (x.kind === 'write') { const r = markWritten(x.calc, v); if (typeof r === 'string') setBad(r); else done(r); }
  };
  return <div data-testid="exercise" data-kind={x.kind}>
    <h3 className="mb-4 max-w-[60ch] text-xl font-semibold !leading-snug sm:text-2xl"><Rich t={x.prompt} /></h3>
    {x.kind === 'choice' && x.tex && <div className="mb-5 rounded-xl bg-page px-4 py-3 text-xl"><Tex t={m && x.filled ? x.filled : x.tex} block /></div>}
    {x.kind === 'choice' && <div className="grid gap-3 sm:grid-cols-2">{x.options.map((o, i) => { const right = i === x.answer, c = !m ? 'hover:border-act' : right ? 'opt-right' : pick === i ? 'opt-wrong' : 'opacity-60'; return <button key={i} type="button" disabled={!!m} data-ok={m ? String(right) : undefined} onClick={() => { setPick(i); done({ ok: right, why: o.why ?? '' }); }} className={`opt ${c}`}><span className="min-w-0 flex-1">{o.t && <span className={o.tex ? 'block font-semibold' : 'block'}><Rich t={o.t} /></span>}{o.tex && <span className="block"><Tex t={o.tex} block /></span>}</span>{m && (right || pick === i) && <span className="flex items-center gap-1 text-sm font-bold">{right ? <><Icon n="check" size={18} />Right</> : 'Your choice'}</span>}</button>; })}</div>}
    {x.kind === 'number' && <><ul className="mb-4 flex flex-wrap gap-2">{x.given.map((g) => <li key={g.tex} className="rounded-lg bg-page px-3 py-2"><span className="block"><Tex t={`\\kn{${g.tex}}`} /> = <strong>{num(g.v, 5)}</strong> {g.u === '–' ? '' : g.u}</span><span className="block text-sm text-soft">{g.m}</span></li>)}</ul>
      <form className="flex flex-wrap items-center gap-3" onSubmit={(e) => { e.preventDefault(); if (!m) submit(); }}><label className="flex items-center gap-2 text-lg"><Tex t={`\\un{${x.symbol}} =`} /><input aria-label="Your answer" className="field w-40" autoComplete="off" inputMode="text" disabled={!!m} value={v} onChange={(e) => { setBad(''); setV(e.target.value); }} /></label><span>{x.unit === '–' ? '(no unit)' : x.unit}</span>{!m && <button className="btn btn-main" disabled={!v.trim()}>Check</button>}</form></>}
    {x.kind === 'write' && part && <form onSubmit={(e) => { e.preventDefault(); if (!m) submit(); }}>{!x.steps && <p className="mb-3 text-soft">Type with these symbols: {x.calc.vars.map((q, i) => <span key={q.id}>{i ? ', ' : ''}<strong className="text-ink">{q.id}</strong> for {q.m}</span>)}.</p>}<PartInput p={part} id="w" a={{ v }} onChange={(a) => { setBad(''); setV(a.v); }} disabled={!!m} />{!m && <button className="btn btn-main mt-3" disabled={!v.trim()}>Check</button>}</form>}
    {x.kind === 'self' && F && <div>{!open ? <><p className="mb-4 text-soft">Write it on paper, or say it aloud. Then check.</p><button className="btn btn-main" onClick={() => setOpen(true)}>Show the formula</button></> : <><div className="line-in mb-4 rounded-xl bg-page px-4 py-3 text-xl"><Tex t={F.tex} block /></div>{!m && <div className="flex flex-wrap gap-3"><button className="btn btn-main" onClick={() => done({ ok: true, why: '' })}>I had it right</button><button className="btn" onClick={() => done({ ok: false, why: '' })}>I missed something</button></div>}</>}</div>}
    {bad && !m && <p role="alert" className="mt-3 text-un">{bad}</p>}
    {m && <div role="status" data-testid="verdict" className={`line-in mt-5 rounded-xl border-l-[6px] bg-page p-4 sm:p-5 ${m.ok ? 'border-an' : 'border-bad'}`}>
      <p className={`text-xl font-bold ${m.ok ? 'text-an' : 'text-bad'}`}>{m.ok ? 'Right.' : 'Not this time.'}</p>
      {m.ok ? x.kind === 'choice' && x.type !== 'gap' ? <p className="mt-1"><Rich t={x.why} /></p> : F && !(x.kind === 'write' && x.steps) && <p className="mt-1"><strong>To remember it: </strong><Rich t={MEMO[F.id].tip} /></p> : <Wrong x={x} m={m} />}
      {!m.ok && !(x.kind === 'choice' || x.kind === 'self') && <div className="mt-4"><p className="mb-2 font-semibold">How to do it</p><Steps steps={x.kind === 'number' ? x.steps : x.steps ?? [{ why: 'The formula is:', tex: F!.tex }]} /></div>}
      <button ref={next} className="btn btn-main mt-4" onClick={onNext}>{last ? 'Finish' : 'Continue'}</button>
      {!m.ok && <a className="prose-link ml-4" href={`#lesson-${L.id}`}>Go to the lesson: {L.title}</a>}
    </div>}
  </div>;
}
/** Why it is wrong, which idea was missed, which formula to use. */
function Wrong({ x, m }: { x: Exercise; m: Mark }) {
  const F = x.f ? formula(x.f) : null, right = x.kind === 'choice' ? x.options[x.answer] : null;
  return <dl className="mt-2 grid gap-x-5 gap-y-2 sm:grid-cols-[9rem_1fr] [&_dt]:font-semibold">
    {right && <><dt>Right answer</dt><dd>{right.t && <Rich t={right.t} />} {right.tex && x.kind === 'choice' && x.type === 'gap' && <Tex t={right.tex} />}</dd></>}
    <dt>What went wrong</dt><dd><Rich t={m.why || (x.kind === 'choice' ? x.why : 'Something was missing. Compare your version with the formula above.')} /></dd>
    {F && <><dt>Formula to use</dt><dd className="min-w-0"><a className="prose-link" href={`#formula-${F.id}`}>{F.name}</a><Tex t={F.tex} block /></dd>{!(x.kind === 'choice' && !m.why && x.type === 'gap') && <><dt>To remember it</dt><dd><Rich t={MEMO[F.id].tip} /></dd></>}</>}
    <dt>Idea to revisit</dt><dd>{lesson(x.lesson).title}</dd></dl>;
}

export interface Outcome { x: Exercise; ok: boolean }
/** A run of questions. With `again`, a missed one returns at the end until it is right. The score counts first tries only. */
export function Session({ xs, again, onEach, onEnd, onClose, closeText = 'Done', children }: { xs: Exercise[]; again?: boolean; onEach?: (x: Exercise, ok: boolean, first: boolean) => void; onEnd?: (r: Outcome[]) => void; onClose: () => void; closeText?: string; children?: React.ReactNode }) {
  const [queue, setQueue] = useState(xs), [i, setI] = useState(0), [res, setRes] = useState<Outcome[]>([]), [end, setEnd] = useState(false), top = useRef<HTMLDivElement>(null), x = queue[i];
  const mark = (ok: boolean) => { const first = i < xs.length; if (first) { setRes((r) => [...r, { x, ok }]); if (ok) { set((s) => ({ sums: s.sums + 1 })); } else if (x.f && !onEach) missed([x.f]); } onEach?.(x, ok, first); if (!ok && again) setQueue((q) => [...q, x]); };
  const next = () => { if (i + 1 >= queue.length) { onEnd?.(res); setEnd(true); } else setI(i + 1); top.current?.scrollIntoView({ block: 'nearest' }); };
  const got = res.filter((r) => r.ok).length;
  if (end) return <div data-testid="summary" className="line-in rounded-2xl bg-panel p-6 shadow-card sm:p-8"><p className="text-4xl font-bold">{got} of {res.length} <span className="text-2xl font-semibold text-soft">right first time, {pct(got / res.length)}</span></p>
    {got < res.length && <div className="mt-5"><h3 className="mb-2">Look at these again</h3><ul className="space-y-1.5">{res.filter((r) => !r.ok).map((r, k) => <li key={k} className="flex flex-wrap gap-x-3"><a className="prose-link" href={r.x.f ? `#formula-${r.x.f}` : `#lesson-${r.x.lesson}`}>{r.x.f ? formula(r.x.f).name : lesson(r.x.lesson).title}</a><span className="text-soft">{r.x.f ? lesson(r.x.lesson).title : 'quick check'}</span></li>)}</ul></div>}
    <div className="mt-6 flex flex-wrap gap-3">{children}<button className="btn" onClick={onClose}>{closeText}</button></div></div>;
  return <div ref={top} className="scroll-mt-24 rounded-2xl bg-panel p-5 shadow-card sm:p-8"><div className="mb-6 flex items-center gap-4"><div role="progressbar" aria-label="Questions done" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={i} className="h-3 flex-1 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-sig transition-[width] duration-300" style={{ width: `${(100 * i) / queue.length}%` }} /></div><span className="text-sm font-semibold tabular-nums">{i + 1} / {queue.length}</span><button className="prose-link text-sm" onClick={onClose}>Stop</button></div>
    {i >= xs.length && <p className="mb-3 font-semibold text-un">One you missed, again.</p>}<ExCard key={i} x={x} onMark={mark} onNext={next} last={i + 1 >= queue.length} /></div>;
}
/** Saves a drill or quiz as marked work and gives points for right answers. */
export function record(r: Outcome[], sid: import('../content/types').SubjectId, topic: string, level: string) {
  if (!r.length) return; const got = r.filter((o) => o.ok).length;
  set((s) => ({ quiz: [{ at: Date.now(), sid, topic, level, got, total: r.length, parts: r.map((o) => ({ id: o.x.id, lesson: o.x.lesson, marks: 1, got: +o.ok })) }, ...s.quiz].slice(0, 200) }));
  award(3 * got);
}
