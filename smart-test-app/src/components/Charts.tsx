import { useState } from 'react';
import type { LessonId } from '../content/types';
import { lesson } from '../content/lessons';
import { STAGES, stagesDone } from '../store/learn';
import type { State } from '../store/store';

export interface Col { t: string; v: number; tip: string }
/** Small column chart in one colour. Only the last and the highest column carry a number; pointing at or focusing one shows its details. */
export function Columns({ data, max, mark, label, fmt = String }: { data: Col[]; max: number; mark?: { v: number; t: string }; label: string; fmt?: (v: number) => string }) {
  const [on, setOn] = useState<number | null>(null), top = Math.max(...data.map((d) => d.v)), hi = data.findIndex((d) => d.v === top);
  return <figure><div className="relative h-32"><div className="absolute inset-0 flex items-end border-b-[1.5px] border-line">{data.map((d, i) => <div key={i} tabIndex={0} role="img" aria-label={d.tip} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)} onFocus={() => setOn(i)} onBlur={() => setOn(null)} className="flex h-full flex-1 flex-col items-center justify-end">{d.v > 0 && (on === null ? i === hi || i === data.length - 1 : on === i) && <span className="text-sm font-semibold tabular-nums">{fmt(d.v)}</span>}<div className="w-[62%] max-w-7 rounded-t bg-act transition-[height] duration-500" style={{ height: `${Math.min(1, d.v / max) * 82}%`, opacity: on === null || on === i ? 1 : 0.45 }} /></div>)}</div>
    {mark && <div className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-soft/60" style={{ bottom: `${Math.min(1, mark.v / max) * 82}%` }}><span className="absolute -top-5 left-0 bg-panel pr-1 text-xs text-soft">{mark.t}</span></div>}</div>
    <div aria-hidden className="flex">{data.map((d, i) => <span key={i} className="flex-1 truncate text-center text-xs text-soft">{d.t}</span>)}</div><figcaption className="mt-1 min-h-6 text-sm text-soft">{on === null ? label : data[on].tip}</figcaption></figure>;
}
/** Seven arcs, one for each step of a lesson. */
export function Disc({ s, id, n, next }: { s: State; id: LessonId; n: number; next: boolean }) {
  const done = stagesDone(s, id), c = 2 * Math.PI * 34, seg = c / 7;
  return <a className="disc" href={`#lesson-${id}`} aria-label={`${lesson(id).title}, ${done} of 7 steps done${next ? ', recommended next' : ''}`}><svg viewBox="0 0 80 80" width={80} height={80} aria-hidden><circle cx={40} cy={40} r={38} fill="var(--panel)" /><g transform="rotate(-90 40 40)" fill="none" strokeWidth={7}>{STAGES.map(([k], i) => <circle key={k} cx={40} cy={40} r={34} stroke={s.stages[id]?.includes(k) ? 'var(--an)' : 'var(--line)'} strokeDasharray={`${seg - 3} ${c}`} strokeDashoffset={-i * seg - 1.5} />)}</g><circle cx={40} cy={40} r={24} fill={next ? 'var(--sig)' : done === 7 ? 'var(--an)' : 'var(--page)'} /></svg>
    <span aria-hidden className="absolute top-[26px] text-xl font-bold" style={{ color: next ? 'var(--sigink)' : done === 7 ? 'var(--panel)' : 'var(--soft)' }}>{n}</span><span>{lesson(id).title}</span>{next && <span className="rounded-full bg-sig px-2.5 py-0.5 text-sm text-[var(--sigink)]">Next</span>}</a>;
}
/** The streak as a flywheel: it turns while you keep feeding it. */
export function Flywheel({ days, today }: { days: number; today: boolean }) {
  return <div className="relative grid size-24 shrink-0 place-items-center" role="img" aria-label={`Streak: ${days} ${days === 1 ? 'day' : 'days'}`}><svg viewBox="0 0 96 96" className="absolute inset-0"><g className={days ? 'spin' : ''} style={{ '--dur': `${Math.max(2.5, 14 - days)}s`, '--cx': '48px', '--cy': '48px' } as React.CSSProperties}><circle cx={48} cy={48} r={41} fill="none" stroke={today ? 'var(--sig)' : 'var(--line)'} strokeWidth={10} />{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={48 + 41 * Math.cos((a * Math.PI) / 180)} cy={48 + 41 * Math.sin((a * Math.PI) / 180)} r={2.4} fill={today ? 'var(--sigink)' : 'var(--soft)'} />)}</g></svg><span className="text-3xl font-bold tabular-nums">{days}</span></div>;
}
