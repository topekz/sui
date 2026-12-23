import { useMemo, useState } from 'react';
import { formula, formulasIn } from '../content/formulas';
import { lesson, topicOf, topicsIn } from '../content/lessons';
import { MEMO } from '../content/memory';
import { subject } from '../content/subjects';
import type { SubjectId, TopicId } from '../content/types';
import { Icon } from '../components/Icon';
import { Session } from '../components/Exercise';
import { Bar, H1, H2, Panel, Rich, Segmented, Tex } from '../components/ui';
import { gapEx, hasUnits, recallEx, shuffle, unitEx, useEx, useText, type Exercise } from '../engine/exercise';
import { getQuestion } from '../content/questions';
import { go } from '../router';
import { GAPS, KNOWN, award, dailyIds, isDue, memoryStats, mistakes, review } from '../store/learn';
import { dayKey, get, set, useStore } from '../store/store';

type Mode = 'daily' | 'cards' | 'gap' | 'use' | 'unit' | 'write' | 'match' | 'random';
const MODES: { id: Mode; t: string; d: string; i: string }[] = [
  { id: 'cards', t: 'Flashcards', d: 'Recall it, turn it over, judge yourself', i: 'book' }, { id: 'gap', t: 'Fill the gap', d: 'Choose the missing piece', i: 'sigma' }, { id: 'match', t: 'Match', d: 'Join each formula to its job', i: 'path' },
  { id: 'use', t: 'Which one?', d: 'Pick the formula for a situation', i: 'target' }, { id: 'unit', t: 'Units', d: 'Give each symbol its unit', i: 'wheel' }, { id: 'write', t: 'From memory', d: 'Write it with nothing to look at', i: 'pencil' }, { id: 'random', t: 'Surprise me', d: 'Ten mixed questions, any topic', i: 'bolt' },
];
/** The harder the memory, the harder the question: a gap first, then its use, then writing it. */
const byBox = (id: string): Exercise => { const b = get().cards[id]?.box ?? 0; return b === 0 ? gapEx(id) : b === 1 ? useEx(id) : b === 2 && hasUnits(id) ? unitEx(id) : recallEx(id); };
const any = (id: string) => { const f = shuffle([gapEx, useEx, recallEx, ...(hasUnits(id) ? [unitEx] : [])])[0]; return f(id); };
const make: Record<Exclude<Mode, 'match'>, (id: string) => Exercise> = { daily: byBox, cards: (id) => ({ ...recallEx(id), kind: 'self' }) as Exercise, gap: gapEx, use: (id) => useEx(id), unit: unitEx, write: recallEx, random: any };

export function Trainer({ sid }: { sid: SubjectId }) {
  const s = useStore(), ms = memoryStats(s, sid), [mode, setMode] = useState<Mode | null>(null), [topic, setTopic] = useState<'all' | TopicId>('all'), [ids, setIds] = useState<string[]>([]), [fresh, setFresh] = useState<string[]>([]), [run, setRun] = useState(0), daily = dailyIds(s, sid), wrong = mistakes(s, sid);
  const start = (m: Mode) => {
    const pool = formulasIn(sid).filter((f) => (topic === 'all' || m === 'random' || topicOf(f.lesson).id === topic) && (m !== 'unit' || hasUnits(f.id))).map((f) => f.id), rank = (id: string) => (isDue(s.cards[id]) ? 0 : s.cards[id] ? 1 + s.cards[id].box : 2);
    const pick = m === 'daily' ? daily : m === 'random' ? shuffle(pool).slice(0, 10) : shuffle(pool).sort((a, b) => rank(a) - rank(b)).slice(0, 8);
    setIds(pick); setFresh(m === 'daily' ? pick.filter((id) => !s.cards[id]) : []); setMode(m); setRun((r) => r + 1); scrollTo(0, 0);
  };
  const xs = useMemo(() => (mode && mode !== 'match' ? ids.map(make[mode]) : []), [run]);
  if (mode) { const t = mode === 'daily' ? 'Today’s revision' : MODES.find((m) => m.id === mode)!.t; return <><H1>{t}</H1>
    {fresh.length ? <Panel><H2>New today</H2><p className="mb-4 text-soft">Read each one and its memory aid. Then you will be asked without them.</p><ul className="grid gap-4 md:grid-cols-2">{fresh.map((id) => <li key={id} className="min-w-0 rounded-xl bg-page p-4"><h3>{formula(id).name}</h3><Tex t={formula(id).tex} block /><p className="mt-1"><Rich t={MEMO[id].tip} /></p></li>)}</ul><button className="btn btn-main mt-5" onClick={() => { setFresh([]); scrollTo(0, 0); }}>Cover them and start</button></Panel>
      : mode === 'match' ? <Match key={run} sid={sid} topic={topic} onClose={() => setMode(null)} />
        : <Session key={run} xs={xs} again onEach={(x, ok, first) => { if (first && x.f) review(x.f, ok); }} onEnd={() => { if (mode === 'daily') award(10, `daily:${sid}:${dayKey()}`); }} onClose={() => { setMode(null); scrollTo(0, 0); }} closeText="Back to the trainer" />}</>; }
  return <div className="space-y-9"><H1 sub="A few minutes a day. Each formula comes back just before you would forget it: after 1 day, then 3, 7, 16 and 35. Miss one and it returns the same day.">Memory trainer</H1>
    <Panel className="grid items-center gap-6 md:grid-cols-[1.2fr_1fr]"><div><H2>Today’s revision</H2><p className="mb-4">{daily.length ? <>{ms.due ? <><strong>{ms.due}</strong> {ms.due === 1 ? 'formula is' : 'formulas are'} due</> : 'Nothing is due'}{daily.some((d) => !s.cards[d]) && <>, and <strong>{daily.filter((d) => !s.cards[d]).length}</strong> new {daily.filter((d) => !s.cards[d]).length === 1 ? 'one is' : 'ones are'} ready</>}. About {Math.max(2, Math.ceil(daily.length * 0.6))} minutes.</> : 'You have met every formula and nothing is due. Use the games below, or come back tomorrow.'}</p><button className="btn btn-main text-lg" disabled={!daily.length} onClick={() => start('daily')}>Start today’s revision</button></div>
      <div><div className="mb-1 flex justify-between font-semibold"><span>Remembered</span><span>{ms.known} of {ms.total}</span></div><Bar v={ms.known / ms.total} label="Formulas remembered" tone="bg-an" /><p className="mt-2 text-sm text-soft">Remembered means right three times, over about four days or more. You have started {ms.started}.</p></div></Panel>
    <section><H2>Games</H2><div className="mb-4"><Segmented label="Topic" value={topic} onChange={setTopic} options={[{ v: 'all', t: 'All topics' }, ...topicsIn(sid).map((t) => ({ v: t.id, t: t.short }))]} /></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{MODES.map((m) => <button key={m.id} onClick={() => start(m.id)} className="opt !items-start !p-5"><span className="mt-0.5 text-act"><Icon n={m.i} size={26} /></span><span><span className="block text-lg font-bold">{m.t}</span><span className="text-soft">{m.d}</span></span></button>)}</div></section>
    <section><H2>Your mistakes</H2>{wrong.length ? <><p className="mb-3 text-soft">Marks lost in {subject(sid).short}. One leaves this list when you get the same part right with new numbers.</p><ul className="space-y-3">{wrong.slice(0, 12).map((w) => { const q = getQuestion(w.q, w.v); return <li key={w.q + w.r.id} data-testid="mistake" className="rounded-2xl bg-panel p-5 shadow-card"><p className="font-semibold">Question {q.n} ({w.r.id}): <Rich t={w.part.prompt} /></p><p className="mt-1"><strong>What happened: </strong><Rich t={w.r.misconception || 'Some marks were lost here.'} /></p><p className="mt-1 text-soft">Idea: {lesson(w.r.lesson).title}{w.part.formula && <>. Formula: {formula(w.part.formula).name}</>}</p><div className="mt-3 flex flex-wrap gap-2"><button className="btn btn-main" onClick={() => { set((z) => ({ variant: { ...z.variant, [w.q]: (w.v % 7) + 1 }, drafts: { ...z.drafts, [`${w.q}:${(w.v % 7) + 1}`]: {} } })); go(`practice-${w.q}`); }}>Try it with new numbers</button><a className="btn" href={`#lesson-${w.r.lesson}`}>Lesson</a>{w.part.formula && <a className="btn" href={`#formula-${w.part.formula}`}>Formula</a>}</div></li>; })}</ul></> : <p>None open. When you lose a mark in a practice question or a test, it appears here with the reason, and its formula joins today’s revision.</p>}</section>
    <section><H2>How well you know each formula</H2><p className="mb-3 text-soft">Five filled marks means it is safe for about a month.</p><ul className="grid gap-x-8 md:grid-cols-2">{formulasIn(sid).filter((f) => topic === 'all' || topicOf(f.lesson).id === topic).map((f) => { const c = s.cards[f.id]; return <li key={f.id} className="flex items-center justify-between gap-3 border-b border-line py-2"><a className="min-w-0 hover:text-act" href={`#formula-${f.id}`}>{f.name}</a><span className="flex shrink-0 items-center gap-2 text-sm text-soft">{!c ? 'new' : isDue(c) ? 'due' : `in ${Math.max(1, Math.ceil((c.due - Date.now()) / 86400000))} d`}<span role="img" aria-label={`Strength ${c?.box ?? 0} of ${GAPS.length - 1}`} className="flex gap-0.5">{GAPS.slice(1).map((_, i) => <span key={i} className={`h-3.5 w-1.5 rounded-sm ${i < (c?.box ?? 0) ? (c!.box >= KNOWN ? 'bg-an' : 'bg-sig') : 'bg-line'}`} />)}</span></span></li>; })}</ul></section>
  </div>;
}

/** Four formulas, four jobs. Tap one from each side. */
function Match({ sid, topic, onClose }: { sid: SubjectId; topic: 'all' | TopicId; onClose: () => void }) {
  const deal = () => { const seen = new Set<string>(), out: string[] = []; for (const f of shuffle(formulasIn(sid))) { if (topic !== 'all' && topicOf(f.lesson).id !== topic) continue; if (seen.has(f.lesson)) continue; seen.add(f.lesson); out.push(f.id); if (out.length === 4) break; } return { a: out, b: shuffle(out) }; };
  const [g, setG] = useState(deal), [l, setL] = useState<string | null>(null), [ok, setOk] = useState<string[]>([]), [miss, setMiss] = useState<{ id: string; to: string } | null>(null), [bad, setBad] = useState<string[]>([]), end = ok.length === g.a.length;
  const tap = (to: string) => { if (!l) return; if (l === to) { setOk([...ok, l]); setMiss(null); if (!bad.includes(l)) review(l, true); setL(null); } else { setMiss({ id: l, to }); if (!bad.includes(l)) { review(l, false); setBad([...bad, l]); } } };
  return <div className="rounded-2xl bg-panel p-5 shadow-card sm:p-7"><p className="mb-4 text-lg">Tap a formula, then tap the job it does.</p><div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
    <div className="space-y-3">{g.a.map((id) => <button key={id} data-l={id} disabled={ok.includes(id)} aria-pressed={l === id} onClick={() => { setL(id); setMiss(null); }} className={`opt w-full ${ok.includes(id) ? 'opt-right' : l === id ? '!border-act !bg-page' : ''}`}><span className="min-w-0 flex-1"><Tex t={formula(id).tex} block /></span></button>)}</div>
    <div className="space-y-3">{g.b.map((id) => <button key={id} data-r={id} disabled={!l || ok.includes(id)} onClick={() => tap(id)} className={`opt w-full !opacity-100 ${ok.includes(id) ? 'opt-right' : miss?.to === id ? 'opt-wrong' : ''}`}><span><Rich t={useText(id)} /></span></button>)}</div></div>
    <div className="mt-4 min-h-14" aria-live="polite">{miss && <p className="line-in"><strong className="text-bad">Not that one. </strong>That job belongs to another formula. A clue for yours: <Rich t={MEMO[miss.id].tip} /></p>}{end && <p className="line-in text-xl font-bold text-an">{bad.length ? `All matched, ${g.a.length - bad.length} at the first try.` : 'All matched at the first try.'}</p>}</div>
    <div className="flex flex-wrap gap-3">{end && <button className="btn btn-main" onClick={() => { setG(deal()); setOk([]); setBad([]); setL(null); setMiss(null); }}>Another four</button>}<button className="btn" onClick={onClose}>Back to the trainer</button></div></div>;
}
