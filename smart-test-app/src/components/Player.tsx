import { useEffect, useMemo, useRef, useState } from 'react';
import type { Scene } from '../content/types';
import { Rich, Segmented, Tag, Tex } from './ui';
import { VisualView } from './Visuals';
import { useBigView } from './fullscreen';

/** Step-by-step player. One tick = one line of working. */
export function Player({ scenes, start = 0, autoPlay = false, onDone }: { scenes: Scene[]; start?: number; autoPlay?: boolean; onDone?: () => void }) {
  const ticks = useMemo(() => scenes.flatMap((s, i) => s.tex.map((_, l) => ({ s: i, l }))), [scenes]);
  const first = (s: number) => Math.max(0, ticks.findIndex((t) => t.s === s));
  const [i, setI] = useState(() => first(start));
  const [play, setPlay] = useState(autoPlay);
  const [speed, setSpeed] = useState<'0.5' | '1' | '1.5' | '2'>('1');
  const cur = ticks[Math.min(i, ticks.length - 1)], scene = scenes[cur.s], last = i >= ticks.length - 1;
  // Keep the previous picture when a step has none, so the diagram stays in view.
  const visual = useMemo(() => { for (let k = cur.s; k >= 0; k--) if (scenes[k].visual) return scenes[k].visual; }, [scenes, cur.s]);
  useEffect(() => { setI(first(start)); }, [scenes, start]);
  useEffect(() => {
    if (!play) return;
    if (last) { setPlay(false); return; }
    const words = cur.l === 0 ? scene.why.split(' ').length : 0;
    const id = setTimeout(() => setI((x) => x + 1), (2200 + words * 170) / Number(speed));
    return () => clearTimeout(id);
  }, [play, i, speed, last]);
  useEffect(() => { if (last) onDone?.(); }, [last]);
  const step = (d: number) => { setPlay(false); setI((x) => Math.max(0, Math.min(ticks.length - 1, x + d))); };
  const box = useRef<HTMLDivElement>(null), [big, toggleBig] = useBigView(box);
  useEffect(() => {
    if (!big) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    document.addEventListener('keydown', key); return () => document.removeEventListener('keydown', key);
  }, [big, ticks]);
  return (
    <div ref={box} data-testid="player" role={big ? 'dialog' : undefined} aria-modal={big || undefined} aria-label={big ? 'Animation, full screen' : undefined} className={big ? 'player-big fixed inset-0 z-50 flex flex-col overflow-y-auto bg-panel' : 'overflow-hidden rounded-xl bg-panel'}>
      <div className="player-body grid gap-x-8 gap-y-4 p-4 sm:p-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0 lg:min-h-[390px]" aria-live="polite">
          <div className="mb-2 flex flex-wrap items-center gap-2"><Tag tone="act">{scene.op}</Tag><span className="text-sm text-soft">Step {cur.s + 1} of {scenes.length}</span></div>
          <h3 className="mb-2 text-xl">{scene.title}</h3>
          <p className="mb-4 max-w-[62ch]"><Rich t={scene.why} /></p>
          <div className="space-y-2.5">{scene.tex.slice(0, cur.l + 1).map((t, k) => <div key={`${cur.s}-${k}`} className={`line-in rounded-lg px-3 py-1 ${k === cur.l ? 'bg-raise' : ''}`}><Tex t={t} block /></div>)}</div>
        </div>
        <div className="flex min-w-0 flex-col justify-center">{visual && <VisualView v={visual} />}</div>
      </div>
      <div className="flex flex-wrap gap-1.5 px-4 sm:px-6" role="group" aria-label="Jump to a step">
        {scenes.map((s, k) => <button key={k} title={s.title} aria-label={`Step ${k + 1}: ${s.title}`} aria-current={k === cur.s ? 'step' : undefined} onClick={() => { setPlay(false); setI(first(k)); }} className={`h-9 min-w-9 rounded-md border-[1.5px] text-sm font-semibold ${k === cur.s ? 'border-act bg-act text-acton' : k < cur.s ? 'border-act text-act' : 'border-line text-soft'}`}>{k + 1}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-2 p-4 sm:px-6">
        <button className="btn btn-main min-w-24" onClick={() => { if (last) setI(0); setPlay(!play); }}>{play ? 'Pause' : 'Play'}</button>
        <button className="btn" onClick={() => step(-1)} disabled={i === 0}>Previous step</button>
        <button className="btn" onClick={() => step(1)} disabled={last}>Next step</button>
        <button className="btn" onClick={() => { setI(0); setPlay(true); }}>Replay</button>
        <button className="btn" aria-pressed={big} onClick={toggleBig}>{big ? 'Exit full screen' : 'Full screen'}</button>
        <Segmented label="Animation speed" value={speed} onChange={setSpeed} options={[{ v: '0.5', t: '0.5×' }, { v: '1', t: '1×' }, { v: '1.5', t: '1.5×' }, { v: '2', t: '2×' }]} />
        <p className="ml-auto flex flex-wrap gap-x-4 text-sm font-semibold"><span className="text-kn">known</span><span className="text-un">unknown</span><span className="text-cv">conversion</span><span className="text-an">result</span></p>
      </div>
    </div>
  );
}
