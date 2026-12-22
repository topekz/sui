import { method } from '../content/methods';
import { Panel, Rich } from './ui';

export function MethodCard({ id }: { id: string }) {
  const m = method(id);
  return <Panel><h3 className="text-xl">{m.title}</h3><p className="mt-1 mb-4"><strong>Spot it: </strong><Rich t={m.spot} /></p>
    <ol className="space-y-3">{m.steps.map((s, i) => <li key={s.do} className="grid grid-cols-[2rem_1fr] gap-x-2"><span className="text-xl font-bold text-act">{i + 1}</span><div className="min-w-0"><p className="font-semibold"><Rich t={s.do} /></p><p><Rich t={s.how} /></p></div></li>)}</ol>
    <p className="mt-4 border-t border-line pt-3"><strong>Check yourself: </strong><Rich t={m.check} /></p><p className="mt-2 text-sm text-soft">Method from: {m.source}</p></Panel>;
}
