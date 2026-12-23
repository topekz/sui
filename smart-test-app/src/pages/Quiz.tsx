import { useState } from 'react';
import { topicsIn } from '../content/lessons';
import { subject } from '../content/subjects';
import type { SubjectId, TopicId } from '../content/types';
import { Session, record } from '../components/Exercise';
import { H1, H2, Segmented, pct } from '../components/ui';
import { buildQuiz, type Exercise, type Level } from '../engine/exercise';
import { bests } from '../store/learn';
import { useStore } from '../store/store';

const LEVELS: { id: Level; t: string; d: string }[] = [{ id: 'easy', t: 'Easy', d: 'Recognise ideas, formulas and units' }, { id: 'medium', t: 'Medium', d: 'Fill gaps and calculate directly' }, { id: 'hard', t: 'Hard', d: 'Turn formulas round, or write them from memory' }];
export function Quiz({ sid }: { sid: SubjectId }) {
  const s = useStore(), T = topicsIn(sid), [topic, setTopic] = useState<'all' | TopicId>('all'), [level, setLevel] = useState<Level>('easy'), [n, setN] = useState<'5' | '10' | '15'>('10'), [xs, setXs] = useState<Exercise[] | null>(null), [run, setRun] = useState(0);
  const start = () => { setXs(buildQuiz(sid, topic, level, Number(n))); setRun(run + 1); scrollTo(0, 0); }, name = topic === 'all' ? 'all topics' : T.find((t) => t.id === topic)!.title, best = bests(s, sid).find((b) => b.name === `Quick quiz: ${name}, ${level}`);
  if (xs) return <><H1 sub={`${subject(sid).name}: ${name}, ${level}.`}>Quick quiz</H1><Session key={run} xs={xs} onEnd={(r) => record(r, sid, name, level)} onClose={() => setXs(null)} closeText="Change the quiz"><button className="btn btn-main" onClick={start}>New questions</button></Session></>;
  return <><H1 sub="Random questions with new numbers each time. Every answer is marked at once, and a wrong one tells you why.">Quick quiz</H1>
    <div className="mb-7"><H2>Topic</H2><Segmented label="Topic" value={topic} onChange={setTopic} options={[{ v: 'all', t: 'All topics' }, ...T.map((t) => ({ v: t.id, t: t.short }))]} /></div>
    <fieldset className="mb-7"><legend className="mb-3 text-xl font-bold sm:text-2xl">Level</legend><div className="grid gap-3 md:grid-cols-3">{LEVELS.map((l, i) => <label key={l.id} className={`opt cursor-pointer !items-start !p-5 ${level === l.id ? '!border-act' : ''}`}><input type="radio" name="level" className="mt-1 size-5 accent-[var(--act)]" checked={level === l.id} onChange={() => setLevel(l.id)} /><span className="flex-1"><span className="flex items-center justify-between text-lg font-bold">{l.t}<span aria-hidden className="flex items-end gap-0.5">{[0, 1, 2].map((k) => <span key={k} className={`w-1.5 rounded-sm ${k <= i ? 'bg-sig' : 'bg-line'}`} style={{ height: 8 + k * 5 }} />)}</span></span><span className="text-soft">{l.d}</span></span></label>)}</div></fieldset>
    <div className="mb-7"><H2>Length</H2><Segmented label="Number of questions" value={n} onChange={setN} options={[{ v: '5', t: '5 questions' }, { v: '10', t: '10 questions' }, { v: '15', t: '15 questions' }]} /></div>
    <button className="btn btn-main !px-8 text-lg" onClick={start}>Start the quiz</button>{best && <p className="mt-4 text-soft">Your best for this quiz: <strong className="text-ink">{pct(best.pct)}</strong></p>}</>;
}
