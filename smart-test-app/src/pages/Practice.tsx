import { Steps, toSteps } from '../components/Exercise';
import { award, finishStage, missed } from '../store/learn';
import { useMemo, useRef, useState } from 'react';
import { QUESTIONS, getQuestion, totalMarks } from '../content/questions';
import { formula } from '../content/formulas';
import { PLANS } from '../content/methods';
import { MethodCard } from '../components/MethodCard';
import { hideAnswers } from '../components/macros';
import { topicOf } from '../content/lessons';
import { answerOf } from '../engine/answer';
import { markQuestion, type Answers } from '../engine/marking';
import { Bullets, H1, H2, Panel, Rich, Tag, Tex, pct } from '../components/ui';
import { PartFeedback, PartInput, Statement, unready } from '../components/PartInput';
import { Player } from '../components/Player';
import { set, useStore } from '../store/store';
import { questionIds, subject } from '../content/subjects';
import type { Part, Question, SubjectId } from '../content/types';

export function Practice({ id, sid }: { id: string; sid: SubjectId }) {
  const s = useStore(), def = QUESTIONS.find((q) => q.id === id);
  if (def) { const v = (s.variant[def.id] ?? 0) % def.variants; return <QuestionView key={`${def.id}:${v}`} q={getQuestion(def.id, v)} v={v} n={def.variants} />; }
  return <>
    <H1 sub="Each set has six questions, from basic to examination level. Try each part first. If you are stuck, open a hint, the answer or the full solution.">Practice questions</H1>
    {subject(sid).sets.map((set) => <section key={set.id} className="mb-8"><H2>{set.title}</H2><p className="mb-3 text-soft">{set.text}</p>
    <ul className="divide-y divide-line border-y border-line">{set.qs.map((x) => QUESTIONS.find((d) => d.id === x)!).map((d) => { const q = getQuestion(d.id), tries = s.practice.filter((a) => a.q === d.id && !a.helped?.length), best = tries.length ? Math.max(...tries.map((a) => a.got / a.total)) : null; return <li key={d.id}><a href={`#practice-${d.id}`} className="grid items-center gap-x-5 gap-y-1 py-4 hover:text-act sm:grid-cols-[3rem_1fr_auto]"><span className="text-3xl font-bold text-act">{q.n}</span><span><span className="block text-lg font-semibold">{q.title}</span><span className="text-soft">{topicOf(q.lessons[0]).title}. {q.style}.</span></span><span className="flex flex-wrap gap-2"><Tag>{q.difficulty}</Tag><Tag>{totalMarks(q)} marks</Tag>{best !== null && <Tag tone={best >= 0.7 ? 'an' : 'un'}>Best {pct(best)}</Tag>}</span></a></li>; })}</ul></section>)}
    <a className="btn" href="#key">Answer key</a>
  </>;
}

/** Correct answer with its working. */
const PartAnswer = ({ p }: { p: Part }) => <div data-testid="answer" className="line-in mt-3 rounded-xl border-[1.5px] border-an bg-raise p-4"><p className="text-lg"><strong className="text-an">Answer:</strong> <Rich t={answerOf(p)} /></p>{(p.methodNote || p.method.length > 0) && <div className="mt-2"><p className="mb-1 font-semibold">How to get it</p><Steps steps={toSteps(p.methodNote, p.method)} /></div>}</div>;

function PartHelp({ p, shown, onShow }: { p: Part; shown: boolean; onShow: () => void }) {
  const [work, setWork] = useState(false), [hint, setHint] = useState(false), [f, setF] = useState(false), F = p.formula ? formula(p.formula) : null;
  return <div className="mt-3"><div className="flex flex-wrap gap-2"><button className="btn !min-h-10 text-sm" aria-expanded={hint} onClick={() => setHint(!hint)}>{hint ? 'Hide hint' : 'Hint'}</button>{F && <button className="btn !min-h-10 text-sm" aria-expanded={f} onClick={() => setF(!f)}>{f ? 'Hide formula' : 'Which formula?'}</button>}{p.kind === 'numeric' && <button className="btn !min-h-10 text-sm" aria-expanded={work} onClick={() => setWork(!work)}>{work ? 'Hide working' : 'Show the working, not the answer'}</button>}<button className="btn !min-h-10 text-sm" aria-expanded={shown} aria-label={`${shown ? 'Hide' : 'Show'} answer to part ${p.id}`} onClick={onShow}>{shown ? 'Hide answer' : 'Show answer'}</button></div>
    {hint && <p className="line-in mt-2 rounded-lg bg-page p-3"><Rich t={p.hint} /></p>}{f && F && <div className="line-in mt-2 rounded-lg bg-page p-3"><p className="font-semibold">{F.name}</p><Tex t={F.tex} block /><p><Rich t={F.when} /></p></div>}{work && <div className="line-in mt-2 rounded-lg bg-page p-3"><p className="mb-1"><Rich t={p.methodNote} /></p>{p.method.map((m) => <Tex key={m} t={hideAnswers(m)} block />)}<p className="text-sm text-soft">Work out the last value yourself.</p></div>}{shown && <PartAnswer p={p} />}</div>;
}

function PlanHelp({ id }: { id: string }) {
  const [open, setOpen] = useState(false), P = PLANS[id];
  return <section><button className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide the plan' : 'Not sure how to start? Plan your answer'}</button>
    {open && <div className="line-in mt-4 space-y-5"><div className="grid gap-5 md:grid-cols-3"><div><h3 className="mb-2">What you are given</h3><Bullets items={P.given} /></div><div><h3 className="mb-2">What to find</h3><p><Rich t={P.find} /></p></div><div><h3 className="mb-2">First line to write</h3><p><Rich t={P.first} /></p></div></div>{P.method && <MethodCard id={P.method} />}</div>}</section>;
}

/** `master`: the lesson this is the final step of. Then there is no help, and `again` gives fresh numbers. */
export function QuestionView({ q, v, n, master, again }: { q: Question; v: number; n: number; master?: string; again?: () => void }) {
  const s = useStore(), key = `${q.id}:${v}`, a: Answers = s.drafts[key] ?? {}, done = s.practice.find((x) => x.q === q.id && x.v === v && JSON.stringify(x.answers) === JSON.stringify(a));
  const [open, setOpen] = useState(false), [warn, setWarn] = useState(false), [start, setStart] = useState(0), sol = useRef<HTMLDivElement>(null), topRef = useRef<HTMLDivElement>(null);
  const setAns = (p: string, x: Answers[string]) => { setWarn(false); set((z) => ({ drafts: { ...z.drafts, [key]: { ...z.drafts[key], [p]: x } } })); };
  const [ans, setAnsOpen] = useState<string[]>([]), all = q.parts.map((p) => p.id), allOpen = ans.length === all.length, helped = s.shown[key] ?? [];
  const saw = (ids: string[]) => { if (!done) set((z) => ({ shown: { ...z.shown, [key]: [...new Set([...(z.shown[key] ?? []), ...ids])] } })); };
  const toggle = (id: string) => { if (ans.includes(id)) setAnsOpen(ans.filter((x) => x !== id)); else { saw([id]); setAnsOpen([...ans, id]); } };
  const missing = unready(q, a), started = q.parts.some((p) => a[p.id]?.v?.trim());
  const submit = (force: boolean) => {
    if (missing.length && !force) { setWarn(true); return; }
    const r = markQuestion(q, a); setWarn(false);
    set((z) => ({ practice: [{ q: q.id, v, at: Date.now(), got: r.got, total: r.total, answers: a, parts: r.parts, ...(helped.length ? { helped } : {}) }, ...z.practice].slice(0, 200) }));
    const fair = r.parts.filter((p) => !helped.includes(p.id)), got = fair.reduce((t, p) => t + p.got, 0);
    missed(q.parts.filter((p) => fair.some((x) => x.id === p.id && x.got < x.marks)).map((p) => p.formula));
    award(3 * got, `q:${q.id}:${v}`); if (master && !helped.length && r.got / r.total >= 0.7) finishStage(master, 'master');
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const similar = () => { setAnsOpen([]); const nv = (v + 1) % n; set((z) => ({ variant: { ...z.variant, [q.id]: nv }, drafts: { ...z.drafts, [`${q.id}:${nv}`]: {} } })); scrollTo(0, 0); };
  const remark = (pid: string, got: number) => set((z) => ({ practice: z.practice.map((x) => (x !== done ? x : { ...x, got: x.got - x.parts.find((p) => p.id === pid)!.got + got, parts: x.parts.map((p) => (p.id === pid ? { ...p, got, status: got === p.marks ? 'correct' as const : got ? 'partial' as const : 'wrong' as const, misconception: '' } : p)) })) }));
  const show = (step: number) => { setStart(step); setOpen(true); setTimeout(() => sol.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); };
  return <div className="space-y-7" ref={topRef}>
    <div>{!master && <p className="mb-2"><a className="prose-link" href="#practice">All questions</a></p>}{master ? <h2 className="mb-3 text-3xl">Question {q.n}: {q.title}</h2> : <h1 className="mb-3 text-3xl">Question {q.n}: {q.title}</h1>}<div className="flex flex-wrap gap-2"><Tag>{topicOf(q.lessons[0]).title}</Tag><Tag>{q.difficulty}</Tag><Tag>{totalMarks(q)} marks</Tag>{v > 0 && <Tag tone="act">Similar question {v}</Tag>}</div></div>
    {done && <Panel><div className="flex flex-wrap items-center justify-between gap-4"><p className="text-xl"><strong data-testid="score">{done.got} of {done.total} marks</strong> <span className="text-soft">({pct(done.got / done.total)})</span></p><div className="flex flex-wrap gap-2"><button className="btn btn-main" onClick={again ?? similar}>Try a similar question</button><button className="btn" onClick={() => show(0)}>Full animated solution</button><button className="btn" onClick={() => { setAnsOpen([]); setOpen(false); set((z) => ({ drafts: { ...z.drafts, [key]: {} } })); }}>Clear and retry</button></div></div>{!!done.helped?.length && <p className="mt-3 text-soft">You opened the answer to {done.helped.length === 1 ? `part (${done.helped[0]})` : `${done.helped.length} parts`} first, so {done.helped.length === 1 ? 'it does' : 'they do'} not count in your progress. A similar question gives you fresh numbers.</p>}</Panel>}
    <Panel><Statement q={q} /></Panel>
    {!done && !master && <><PlanHelp id={q.id} /><div className="!mt-3 flex flex-wrap gap-2"><button className="btn" aria-expanded={allOpen} onClick={() => { if (allOpen) setAnsOpen([]); else { saw(all); setAnsOpen(all); } }}>{allOpen ? 'Hide all answers' : 'Show all answers'}</button><button className="btn" onClick={() => { saw(all); show(0); }}>Show full solution</button></div></>}
    {q.parts.map((p) => { const r = done?.parts.find((x) => x.id === p.id); return <section key={p.id} className="border-t border-line pt-5"><div className="mb-3 flex items-start justify-between gap-4"><p id={`${p.id}-q`} className="text-lg"><strong>({p.id})</strong> <Rich t={p.prompt} /></p><span className="shrink-0 font-semibold">[{p.marks}]</span></div><p className="mb-2 text-sm text-soft">{p.format}</p>
      <PartInput p={p} id={p.id} a={a[p.id]} onChange={(x) => setAns(p.id, x)} disabled={!!done} />{!done && !master && <PartHelp p={p} shown={ans.includes(p.id)} onShow={() => toggle(p.id)} />}{r && <div className="mt-3"><PartFeedback q={q} p={p} a={a[p.id]} r={r} onStep={show} onMark={(g) => remark(p.id, g)} /></div>}</section>; })}
    {!done && <div className="border-t border-line pt-5">{warn && <div role="alert" className="mb-4 rounded-xl border-[1.5px] border-un p-4"><p className="font-semibold">Some parts cannot be marked yet:</p><ul className="my-2 list-disc pl-5">{missing.map(({ p, m }) => <li key={p.id}>({p.id}) {m}</li>)}</ul>{started ? <button className="btn" onClick={() => submit(true)}>Submit anyway</button> : <p>{master ? 'Answer at least one part.' : 'Answer at least one part, or press Show answer.'}</p>}</div>}<button className="btn btn-main" onClick={() => submit(false)}>Submit answers</button></div>}
    {(done || open) && <div ref={sol} className="scroll-mt-20 space-y-6 border-t border-line pt-6"><div className="flex flex-wrap items-center justify-between gap-3"><H2>Worked solution</H2><button className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'}</button></div>{open && <Player scenes={q.solution} start={start} />}<div className="grid gap-5 md:grid-cols-2"><Panel><h3 className="mb-2">Final answers</h3><ul className="space-y-1">{q.final.map((x) => <li key={x}><Rich t={x} /></li>)}</ul></Panel><Panel><h3 className="mb-2">Common mistakes</h3><Bullets items={q.mistakes} /></Panel></div></div>}
  </div>;
}

export function AnswerKey({ sid }: { sid: SubjectId }) {
  const s = useStore(), defs = useMemo(() => QUESTIONS.filter((d) => questionIds(sid).includes(d.id)), [sid]), [open, setOpen] = useState<string[]>([]), all = open.length === defs.length;
  const show = (ids: string[]) => { set((z) => ({ shown: { ...z.shown, ...Object.fromEntries(ids.flatMap((id) => versions(id).filter((v) => !tried(id, v)).map((v) => [`${id}:${v}`, getQuestion(id, v).parts.map((p) => p.id)]))) } })); setOpen([...new Set([...open, ...ids])]); };
  const tried = (id: string, v: number) => s.practice.some((a) => a.q === id && a.v === v);
  /** The original, the version now open in practice, and any version met in a test. */
  const versions = (id: string) => [...new Set([0, s.variant[id] ?? 0, ...s.practice.filter((a) => a.q === id).map((a) => a.v), ...s.exams.flatMap((e) => e.items.filter((i) => i.q === id).map((i) => i.v))])].sort((x, y) => x - y);
  return <><H1 sub="Every question with its answers. Press Show answer when you are ready to check.">Answer key</H1><button className="btn mb-5" aria-expanded={all} onClick={() => (all ? setOpen([]) : show(defs.map((d) => d.id)))}>{all ? 'Hide all answers' : 'Show all answers'}</button><div className="space-y-4">{defs.map((d) => { const on = open.includes(d.id), t = getQuestion(d.id).title; return <Panel key={d.id}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl">Question {d.n}: {t}</h2><div className="flex flex-wrap gap-2"><a className="btn" href={`#practice-${d.id}`}>Open question</a><button className="btn" aria-expanded={on} aria-label={`${on ? 'Hide' : 'Show'} answer to question ${d.n}`} onClick={() => (on ? setOpen(open.filter((x) => x !== d.id)) : show([d.id]))}>{on ? 'Hide answer' : 'Show answer'}</button></div></div>
    {on && versions(d.id).map((v) => { const q = getQuestion(d.id, v); return <div key={v} data-testid="key-answers" className="line-in mt-4 border-t border-line pt-3"><p className="mb-2 font-semibold">{v ? `Similar question ${v}` : 'Original question'}</p><ul className="space-y-2">{q.parts.map((p) => <li key={p.id}><strong>({p.id})</strong> <span className="text-soft"><Rich t={p.prompt} /></span> <span className="font-semibold"><Rich t={answerOf(p)} /></span></li>)}</ul></div>; })}</Panel>; })}</div></>;
}
