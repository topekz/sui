import { useState } from 'react';
import { formula, formulasIn, goalsIn } from '../content/formulas';
import { CALCS } from '../content/calcs';
import { MEMO } from '../content/memory';
import { lesson, topicOf, topicsIn } from '../content/lessons';
import { H1, H2, Panel, Rich, Segmented, Tex } from '../components/ui';
import type { SubjectId, TopicId } from '../content/types';

const strip = (s: string) => s.replace(/\\[a-zA-Z]+|[${}*\\]/g, ' ').toLowerCase();
export function Formulas({ sid }: { sid: SubjectId }) {
  const FORMULAS = formulasIn(sid), GOALS = goalsIn(sid), TOPICS = topicsIn(sid), [q, setQ] = useState(''), [topic, setTopic] = useState<'all' | TopicId>('all'), [goal, setGoal] = useState(GOALS[0].id), g = GOALS.find((x) => x.id === goal)!;
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = FORMULAS.filter((f) => (topic === 'all' || topicOf(f.lesson).id === topic) && words.every((w) => strip([f.name, f.tex, f.when, f.notWhen, f.conditions, lesson(f.lesson).title, topicOf(f.lesson).title, ...f.vars.map((v) => `${v.m} ${v.u} ${v.s}`)].join(' ')).includes(w)));
  return <>
    <H1 sub="Search the formulas, or start from what the question asks and let the guide pick them in order.">Formula library</H1>
    <Panel className="mb-9"><H2>When should I use this formula?</H2>
      <label className="mb-4 block max-w-xl font-medium">The question asks for<select className="field mt-1 block w-full" value={goal} onChange={(e) => setGoal(e.target.value)}>{GOALS.map((x) => <option key={x.id} value={x.id}>{x.ask}</option>)}</select></label>
      <p className="mb-4"><strong>Clues in the wording:</strong> <Rich t={g.clues} /></p>
      <ol className="space-y-2" key={goal}>{g.chain.map((c, i) => <li key={c.f} className="line-in grid items-center gap-x-5 gap-y-1 rounded-lg bg-page px-4 py-2 md:grid-cols-[2rem_1fr_1.3fr]" style={{ animationDelay: `${i * 90}ms` }}><span className="text-xl font-bold text-act">{i + 1}</span><span><a className="font-semibold hover:text-act" href={`#formula-${c.f}`}>{formula(c.f).name}</a><span className="block text-soft"><Rich t={c.why} /></span></span><Tex t={formula(c.f).tex} block /></li>)}</ol></Panel>
    <div className="mb-5 flex flex-wrap items-end gap-3"><label className="min-w-0 flex-1 basis-64 font-medium">Search<input type="search" className="field mt-1 block w-full" placeholder={{ mech: 'energy, stroke, damping, kg·m²', de: 'linear, cooling, transform, root', thermo: 'turbine, enthalpy, humidity, power' }[sid]} value={q} onChange={(e) => setQ(e.target.value)} /></label><Segmented label="Topic" value={topic} onChange={setTopic} options={[{ v: 'all', t: 'All' }, ...TOPICS.map((t) => ({ v: t.id, t: t.short }))]} /></div>
    <p className="mb-4 text-soft" aria-live="polite">{list.length === 1 ? '1 formula' : `${list.length} formulas`}{!list.length && '. Try a shorter word, or the guide above.'}</p>
    <div className="space-y-5">{list.map((f) => <article id={`card-${f.id}`} key={f.id} data-testid="formula" className="rounded-2xl bg-panel p-5 shadow-card sm:p-6">
      <div className="grid gap-x-10 gap-y-4 md:grid-cols-2"><div className="min-w-0"><h3 className="mb-1 text-xl">{f.name}</h3><div className="text-lg"><Tex t={f.tex} block /></div><table className="mt-3 w-full text-left"><thead><tr className="text-sm text-soft"><th className="pr-3 font-medium">Symbol</th><th className="pr-3 font-medium">Meaning</th><th className="font-medium">SI unit</th></tr></thead><tbody>{f.vars.map((v) => <tr key={v.s} className="border-t border-line align-top"><td className="py-1.5 pr-3"><Tex t={v.s} /></td><td className="py-1.5 pr-3"><Rich t={v.m} /></td><td className="py-1.5 whitespace-nowrap">{v.u}</td></tr>)}</tbody></table></div>
        <div className="min-w-0 space-y-2.5"><p><strong>Applies when:</strong> <Rich t={f.conditions} /></p><p><strong className="text-an">Use it:</strong> <Rich t={f.when} /></p><p><strong className="text-bad">Do not use it:</strong> <Rich t={f.notWhen} /></p><div className="rounded-lg bg-page px-4 py-2"><p><strong>Example.</strong> <Rich t={f.example.text} /></p><Tex t={f.example.tex} block /></div></div></div>
      <div className="mt-4 rounded-lg border-l-4 border-sig bg-page px-4 py-2"><strong>To remember it: </strong><Rich t={MEMO[f.id].tip} /></div>
      <a className="btn mt-4" href={`#formula-${f.id}`}>{CALCS[f.id] ? 'Change values and rearrange' : 'Open this formula'}</a>
      <p className="mt-4 text-sm text-soft">Lesson: <a className="prose-link" href={`#lesson-${f.lesson}`}>{lesson(f.lesson).title}</a>. <a className="prose-link" href={`#tutor-${f.lesson}`}>See it animated</a>. Source: {f.source}{f.support && ' (supporting theory, not printed as a formula in the files)'}.</p></article>)}</div>
  </>;
}
