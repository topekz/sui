import { useMemo, useState } from 'react';
import { CALCS } from '../content/calcs';
import { formula } from '../content/formulas';
import { invertible, treeOf, working } from '../engine/exercise';
import { evaluate, parse, toTex, type Node } from '../engine/expression';
import { num } from '../engine/format';
import { Steps } from './Exercise';
import { Slider, line } from './Labs';
import { Segmented, Rich, Tex } from './ui';
import { PlotView } from './Visuals2';

const u = (x: string) => (x === '–' ? '' : ` ${x}`);
/** Text of what doubling one quantity does to the result. */
function doubling(y0: number, y1: number, s: string, out: string) {
  const k = y1 / y0; if (!Number.isFinite(k) || Math.abs(y0) < 1e-12) return null;
  if (Math.abs(k - 1) < 0.004) return `Doubling $${s}$ hardly changes $${out}$.`;
  if (k < 0) return `Doubling $${s}$ changes the sign of $${out}$.`;
  return k > 1 ? `Doubling $${s}$ makes $${out}$ **${num(k, 3)} times** as large.` : `Doubling $${s}$ leaves $${out}$ at **${num(k, 3)}** of its value.`;
}
/** Move the values, see the effect, then turn the formula round and calculate, one line at a time. */
export function FormulaLab({ id }: { id: string }) {
  const c = CALCS[id], F = formula(id), tree = treeOf(id), [vals, setVals] = useState<Record<string, number>>(() => Object.fromEntries(c.vars.map((v) => [v.id, v.val]))), [on, setOn] = useState(c.vars[c.vars.length > 2 ? c.vars.length - 1 : 0].id), [find, setFind] = useState(c.out.id);
  const y = evaluate(tree, vals), a = c.vars.find((v) => v.id === on)!, pts = line((x) => evaluate(tree, { ...vals, [on]: x }), a.min, a.max, 60).filter((p) => Number.isFinite(p[1])), ys = pts.map((p) => p[1]), sym = Object.fromEntries([c.out, ...c.vars].map((v) => [v.id, v.tex])), lo = Math.min(0, ...ys), hi = Math.max(0, ...ys), can = useMemo(() => [c.out.id, ...invertible(id)], [id]);
  const dbl = doubling(y, evaluate(tree, { ...vals, [on]: 2 * vals[on] }), a.tex, c.out.tex), steps = useMemo(() => working(id, { ...vals, [c.out.id]: y }, find), [id, find, JSON.stringify(vals)]);
  return <div className="space-y-8" data-testid="formula-lab">
    <section><h3 className="mb-1 text-xl">Change a value</h3><p className="mb-4 text-soft">Drag a slider. The graph shows how the result depends on the one you moved last.{c.note && <> <Rich t={c.note} /></>}</p>
      <div className="grid items-center gap-8 lg:grid-cols-2"><div className="space-y-2">{c.vars.map((v) => <div key={v.id} className={`rounded-lg border-l-4 pl-3 ${on === v.id ? 'border-un' : 'border-transparent'}`} onFocus={() => setOn(v.id)} onPointerDown={() => setOn(v.id)}><p className="-mb-1"><Tex t={v.tex} /></p><Slider label={v.m} value={vals[v.id]} min={v.min} max={v.max} step={v.step} onChange={(x) => { setOn(v.id); setVals((o) => ({ ...o, [v.id]: x })); }} show={`${num(vals[v.id])}${u(v.u)}`} /></div>)}</div>
        <div className="min-w-0"><p aria-live="polite" data-testid="lab-result" className="mb-2 text-center text-2xl font-bold"><Tex t={c.out.tex} /> = <span className="text-an">{Math.abs(y) < 1e-4 && y ? y.toExponential(2) : num(y)}</span>{u(c.out.u)}</p><PlotView live xl={`${a.m}${a.u === '–' ? '' : ` (${a.u})`}`} yl={c.out.u === '–' ? c.out.m : c.out.u} y={[lo - (hi - lo) * 0.05, hi + (hi - lo) * 0.12]} curves={[{ role: 'known', pts }]} marks={[{ x: vals[on], y, t: num(y).includes('\\') ? '' : num(y) }]} ticks={{ x: [[a.min, num(a.min)], [a.max, num(a.max)]] }} />{dbl && <p className="text-center"><Rich t={dbl} /></p>}</div></div></section>
    <section><h3 className="mb-1 text-xl">Turn it round and calculate</h3><p className="mb-4 text-soft">Choose what the question asks for. Open one line at a time and try to say the next one first.</p>
      <div className="mb-4"><Segmented label="Find" value={find} onChange={setFind} options={can.map((v) => ({ v, t: '', n: <Tex t={sym[v]} />, l: `Find ${[c.out, ...c.vars].find((q) => q.id === v)!.m}` }))} /></div>
      {steps && <Steps key={`${find}${JSON.stringify(vals)}`} steps={steps} />}</section>
    <section><h3 className="mb-3 text-xl">Mistakes to avoid</h3><ul className="space-y-2">{c.slips.map((s) => <li key={s.expr} className="grid items-center gap-x-6 gap-y-1 rounded-lg bg-page px-4 py-2 md:grid-cols-[1fr_1.3fr]"><span className="slip"><Tex t={`${c.out.tex} = ${toTex(parseCached(s.expr, c.vars.map((v) => v.id)), sym)}`} block /></span><span><Rich t={s.why} /></span></li>)}<li className="rounded-lg bg-page px-4 py-2"><strong>Wrong place to use it: </strong><Rich t={F.notWhen} /></li></ul></section>
  </div>;
}
const cache = new Map<string, Node>();
const parseCached = (e: string, ids: string[]) => { const k = e + ids; if (!cache.has(k)) cache.set(k, parse(e, ids)); return cache.get(k)!; };
