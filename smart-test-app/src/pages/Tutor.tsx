import { sequencesIn } from '../content/sequences';
import { topicOf, topicsIn } from '../content/lessons';
import { formula } from '../content/formulas';
import { Player } from '../components/Player';
import { H1, Panel, Rich, Tex } from '../components/ui';
import { go } from '../router';
import { award } from '../store/learn';
import { set, useStore } from '../store/store';
import type { SubjectId } from '../content/types';

export function Tutor({ id, sid }: { id: string; sid: SubjectId }) {
  const SEQUENCES = sequencesIn(sid), TOPICS = topicsIn(sid), s = useStore(), seq = SEQUENCES.find((x) => x.id === `seq-${id}`) ?? SEQUENCES[0];
  return <>
    <H1 sub="Past-paper problems and lecture-note examples, solved one line at a time. Each step says what is done and why.">Animated formula tutor</H1>
    <label className="mb-5 block max-w-xl font-medium">Choose a problem<select className="field mt-1 block w-full" value={seq.id.slice(4)} onChange={(e) => go(`tutor-${e.target.value}`)}>{TOPICS.map((t) => <optgroup key={t.id} label={t.title}>{SEQUENCES.filter((x) => topicOf(x.lesson).id === t.id).map((x) => <option key={x.id} value={x.id.slice(4)}>{x.notes ? 'Notes: ' : ''}{x.title}{s.watched[x.id] ? ' (watched)' : ''}</option>)}</optgroup>)}</select></label>
    <h2 className="mb-2 text-2xl">{seq.title}</h2><p className="mb-1 max-w-[75ch]"><Rich t={seq.problem} /></p><p className="mb-4 text-sm text-soft">Source: {seq.source}</p>
    <Player key={seq.id} scenes={seq.scenes} onDone={() => { set((z) => ({ watched: { ...z.watched, [seq.id]: Date.now() } })); award(5, `watch:${seq.id}`); }} />
    <div className="mt-5 grid gap-5 md:grid-cols-[1fr_1.4fr]"><Panel><h3 className="mb-2">Answer</h3><p><Rich t={seq.answer} /></p><p className="mt-3"><a className="prose-link" href={`#lesson-${seq.lesson}`}>Read the lesson</a></p></Panel>
      <Panel><h3 className="mb-2">Formulas used</h3><ul className="space-y-1">{seq.formulas.map((f) => <li key={f} className="grid items-center gap-x-4 sm:grid-cols-[1fr_1.4fr]"><a className="prose-link" href={`#formula-${f}`}>{formula(f).name}</a><Tex t={formula(f).tex} block /></li>)}</ul></Panel></div>
  </>;
}
