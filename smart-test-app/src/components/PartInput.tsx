import type { Part, Question } from '../content/types';
import type { Answer, Answers, PartResult } from '../engine/marking';
import { problemWith } from '../engine/marking';
import { parse, toTex } from '../engine/expression';
import { Rich, Tex } from './ui';
import { VisualView } from './Visuals';
import { Steps, toSteps } from './Exercise';
import { formula } from '../content/formulas';
import { lesson } from '../content/lessons';

export const Statement = ({ q }: { q: Question }) => <div className={q.figure ? 'grid items-center gap-6 lg:grid-cols-[1.1fr_1fr]' : ''}><div className="max-w-[70ch] space-y-3">{q.statement.map((p) => <p key={p}><Rich t={p} /></p>)}</div>{q.figure && <VisualView v={q.figure} />}</div>;

export function PartInput({ p, a, onChange, id, disabled }: { p: Part; a?: Answer; onChange: (a: Answer) => void; id: string; disabled?: boolean }) {
  const v = a?.v ?? '';
  if (p.kind === 'mcq') return <div role="radiogroup" aria-labelledby={`${id}-q`} className="grid gap-2 sm:grid-cols-2">{p.options.map((o, i) => <label key={i} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] bg-raise px-3 py-2 ${v === String(i) ? 'border-act' : 'border-line hover:border-act'}`}><input type="radio" className="size-5 shrink-0 accent-[var(--act)]" name={id} disabled={disabled} checked={v === String(i)} onChange={() => onChange({ v: String(i) })} /><span><span className="min-w-0"><Rich t={o.text} /></span></span></label>)}</div>;
  if (p.kind === 'numeric') return <div className="flex flex-wrap gap-2"><input id={id} aria-labelledby={`${id}-q`} inputMode="text" autoComplete="off" className="field w-44" placeholder="Number" disabled={disabled} value={v} onChange={(e) => onChange({ ...a, v: e.target.value })} /><select aria-label="Unit" className="field" disabled={disabled} value={a?.unit ?? ''} onChange={(e) => onChange({ v, unit: e.target.value || undefined })}><option value="">Unit</option>{p.units.map((u) => <option key={u} value={u}>{u === '–' ? 'no unit' : u}</option>)}</select></div>;
  if (p.kind === 'expression') {
    let tex = '', err = ''; if (v.trim()) try { tex = toTex(parse(v, p.vars.map((x) => x.id)), Object.fromEntries(p.vars.map((x) => [x.id, x.tex]))); } catch (e) { err = (e as Error).message; }
    const put = (s: string) => onChange({ v: v + s });
    return <div className="space-y-2"><div className="flex flex-wrap items-center gap-2"><Tex t={p.lhs ?? 'I ='} /><input id={id} aria-labelledby={`${id}-q`} autoComplete="off" autoCapitalize="off" spellCheck={false} className="field w-64 max-w-full" disabled={disabled} value={v} onChange={(e) => onChange({ v: e.target.value })} /></div>
      {!disabled && <div className="flex flex-wrap gap-1.5">{[...p.vars.map((x) => [x.id, x.tex, x.m]), ['/', '/', 'divide'], ['*', '\\times', 'multiply'], ['^2', 'x^2', 'squared'], ['(', '(', 'open bracket'], [')', ')', 'close bracket']].map(([ins, t, m]) => <button key={ins} type="button" aria-label={`Insert ${m}`} title={m} className="btn !min-h-10 !px-3" onClick={() => put(ins)}><Tex t={t} /></button>)}<button type="button" className="btn !min-h-10 !px-3" onClick={() => onChange({ v: '' })}>Clear</button></div>}
      <div className="min-h-12" aria-live="polite">{tex && <span className="flex items-center gap-2"><span className="text-sm text-soft">Reads as</span><Tex t={`${p.lhs ?? 'I ='} ${tex}`} block /></span>}{err && <span className="text-sm text-un">{err}</span>}</div></div>;
  }
  return <textarea id={id} aria-labelledby={`${id}-q`} rows={3} className="field w-full max-w-2xl" disabled={disabled} value={v} onChange={(e) => onChange({ v: e.target.value })} />;
}
export const unready = (q: Question, a: Answers) => q.parts.map((p) => ({ p, m: problemWith(p, a[p.id]) })).filter((x) => x.m);
export const showAnswer = (p: Part, a?: Answer) => !a?.v?.trim() ? 'no answer' : p.kind === 'mcq' ? p.options[Number(a.v)]?.text ?? '' : `${a.v.replace(/\$/g, '')}${a.unit && a.unit !== '–' ? ` ${a.unit}` : ''}`;

/** Marked feedback for one part: which step, what went wrong, the correct method. */
export function PartFeedback({ q, p, a, r, onStep, onMark }: { q: Question; p: Part; a?: Answer; r: PartResult; onStep?: (s: number) => void; onMark?: (got: number) => void }) {
  const ok = r.status === 'correct', c = ok ? 'text-an' : r.status === 'partial' ? 'text-un' : 'text-bad';
  return <div data-testid="feedback" className={`line-in rounded-xl border-[1.5px] bg-raise p-4 ${ok ? 'border-an' : r.status === 'partial' ? 'border-un' : 'border-bad'}`}>
    <p className={`font-bold ${c}`}>{ok ? 'Correct' : r.status === 'partial' ? 'Partly right' : r.status === 'blank' ? 'Not answered' : 'Let’s find the step that went wrong'} <span className="font-semibold">({r.got} of {r.marks} {r.marks === 1 ? 'mark' : 'marks'})</span></p>
    {!ok && <><p className="mt-1 text-soft">Your answer: <Rich t={showAnswer(p, a)} /></p><p className="mt-2"><strong>Step to look at:</strong> <Rich t={q.solution[p.step].title} /></p><p className="mt-1"><strong>What happened:</strong> <Rich t={r.misconception} /></p></>}
    {p.kind === 'text' && <div className="mt-2"><ul className="space-y-1">{p.points.map((k, i) => <li key={k.label}><span className={r.points?.[i] ? 'text-an' : 'text-un'}>{r.points?.[i] ? 'Found: ' : 'Not found: '}</span><Rich t={k.label} /></li>)}</ul><p className="mt-2"><strong>Model answer:</strong> <Rich t={p.model} /></p>
      {onMark && <label className="mt-2 flex flex-wrap items-center gap-2">The keyword check is only a guide. Your mark:<select className="field" value={r.got} onChange={(e) => onMark(Number(e.target.value))}>{Array.from({ length: p.marks + 1 }, (_, i) => <option key={i}>{i}</option>)}</select></label>}</div>}
    {!ok && <div className="mt-3"><p><strong>Idea to revisit:</strong> <a className="prose-link" href={`#lesson-${p.lesson}`}>{lesson(p.lesson).title}</a></p>{p.formula && <div className="mt-1"><strong>Formula to use:</strong> <a className="prose-link" href={`#formula-${p.formula}`}>{formula(p.formula).name}</a><Tex t={formula(p.formula).tex} block /></div>}<p className="mt-3 mb-1 font-bold">Correct method</p><Steps steps={toSteps(p.methodNote, p.method)} /></div>}
    {!ok && onStep && <button className="btn mt-3" onClick={() => onStep(p.step)}>Show this step in the solution</button>}
  </div>;
}
