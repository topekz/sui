import katex from 'katex';
import { useState } from 'react';
import { CALCS } from '../content/calcs';
import { FORMULAS, formula } from '../content/formulas';
import { lesson } from '../content/lessons';
import { MEMO } from '../content/memory';
import { gapEx } from '../engine/exercise';
import { FormulaLab } from '../components/FormulaLab';
import { Session, Steps } from '../components/Exercise';
import { MACROS } from '../components/macros';
import { H1, H2, Panel, Rich, Tex } from '../components/ui';
import { review } from '../store/learn';

const tokens = (t: string) => t.match(/\\text\{[^}]*\}|\\[a-zA-Z]+|\\.|[^\s]/g) ?? [];
/** Colours one symbol wherever it stands in the formula. Returns the plain formula if that cannot be done safely. */
export function highlight(tex: string, s: string): string {
  const T = tokens(tex), S = tokens(s), out: string[] = []; let hit = false;
  for (let i = 0; i < T.length; i++) { if (S.every((x, k) => T[i + k] === x) && !(T[i + S.length] === '_' ) && T[i - 1] !== '_' && !/^\\(begin|end)$/.test(T[i - 2] ?? '')) { out.push(`\\un{${S.join(' ')}}`); i += S.length - 1; hit = true; } else out.push(T[i]); }
  if (!hit) return tex; const r = out.join(' ').replace(/\\(begin|end) \{ ([^}]*?) \}/g, (_m, a: string, b: string) => `\\${a}{${b.replace(/ /g, '')}}`);
  try { katex.renderToString(r, { macros: { ...MACROS }, trust: true, strict: 'ignore', throwOnError: true }); return r; } catch { return tex; }
}
/** A formula whose symbols can be tapped one at a time. */
export function Symbols({ id }: { id: string }) {
  const F = formula(id), [i, setI] = useState<number | null>(null), v = i === null ? null : F.vars[i];
  return <div className="min-w-0"><div className="rounded-xl bg-page px-4 py-4 text-xl sm:text-2xl"><Tex t={v ? highlight(F.tex, v.s) : F.tex} block /></div>
    <div role="group" aria-label="Symbols" className="relative z-10 mt-3 flex flex-wrap gap-2">{F.vars.map((x, k) => <button key={x.s} aria-pressed={i === k} aria-label={`What does ${x.s.replace(/\\[a-zA-Z]+|[{}]/g, ' ').trim() || x.m.replace(/\$[^$]*\$/g, '')} mean?`} className={`btn ${i === k ? '!border-un' : ''}`} onClick={() => setI(i === k ? null : k)}><Tex t={x.s} /></button>)}</div>
    <p className="mt-3 min-h-7" aria-live="polite">{v ? <><Tex t={v.s} /> is <Rich t={v.m} />. {v.u === '–' ? 'It has no unit.' : <>Unit: <strong>{v.u}</strong>.</>}</> : <span className="text-soft">Tap a symbol to see what it means.</span>}</p></div>;
}
export function FormulaPage({ id }: { id: string }) {
  const F = FORMULAS.find((f) => f.id === id), [test, setTest] = useState(false);
  if (!F) return <><H1>Formula not found</H1><a className="btn" href="#formulas">Back to the formula library</a></>;
  return <div className="space-y-6"><div><p className="mb-2"><a className="prose-link" href="#formulas">Formula library</a></p><H1 sub={<Rich t={F.when} />}>{F.name}</H1></div>
    <Panel><H2>What it says</H2><Symbols id={id} /><p className="mt-3"><strong>Valid when: </strong><Rich t={F.conditions} /></p></Panel>
    <Panel className="border-l-[6px] border-sig"><H2>To remember it</H2><p className="max-w-[65ch] text-lg"><Rich t={MEMO[id].tip} /></p>{!test && <button className="btn mt-4" onClick={() => setTest(true)}>Cover it and test me</button>}</Panel>
    {test && <Session key={id} xs={[gapEx(id)]} again onEach={(_x, ok, first) => first && review(id, ok)} onClose={() => setTest(false)} />}
    {CALCS[id] ? <Panel><FormulaLab key={id} id={id} /></Panel> : <Panel><H2>Example</H2><p className="mb-2"><Rich t={F.example.text} /></p><Steps first={0} label="Show the result" steps={[{ why: 'Put the pieces of the question in their places.', tex: F.example.tex }]} /><p className="mt-5"><strong className="text-bad">Do not use it when: </strong><Rich t={F.notWhen} /></p><p className="mt-3 text-soft">This one is a method, not a single sum, so there are no values to drag. The worked example shows it in action.</p></Panel>}
    <div className="flex flex-wrap gap-3"><a className="btn" href={`#lesson-${F.lesson}`}>Lesson: {lesson(F.lesson).title}</a><a className="btn" href={`#tutor-${F.lesson}`}>Watch a worked example</a></div></div>;
}
