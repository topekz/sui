import { useEffect, useState } from 'react';
import { crankResultant, discRadius, flywheelInertia, omega } from '../engine/mechanics';
import { num } from '../engine/format';
import { Segmented } from './ui';
import { CrankView, DiscView, WheelView } from './Visuals';

const Slider = ({ label, value, min, max, step, onChange, show }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; show: string }) => <label className="block"><span className="flex justify-between font-medium"><span>{label}</span><output>{show}</output></span><input type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(e) => onChange(Number(e.target.value))} /></label>;
const Big = ({ v, t }: { v: string; t: string }) => <div><div className="text-2xl font-bold text-an">{v}</div><div className="text-sm text-soft">{t}</div></div>;

export function UnbalanceLab() {
  const [m, setM] = useState(0.3), [r, setR] = useState(0.2), [N, setN] = useState(1200), w = omega(N), F = m * r * w * w;
  return <div className="grid items-center gap-8 md:grid-cols-2"><div className="space-y-3"><Slider label="Unbalanced mass" value={m} min={0.05} max={1} step={0.05} onChange={setM} show={`${num(m)} kg`} /><Slider label="Radius" value={r} min={0.02} max={0.4} step={0.02} onChange={setR} show={`${num(r)} m`} /><Slider label="Speed" value={N} min={300} max={3000} step={100} onChange={setN} show={`${N} rpm`} /><div className="flex flex-wrap gap-8 pt-2"><Big v={`${num(F, 4)} N`} t="dynamic force" /><Big v={`${num(F / 9.81, 3)} kg`} t="mass with the same weight" /></div><p className="text-soft">Double the mass, then double the speed. Which changes the force more?</p></div><WheelView mr={`mr = ${num(m * r)} kg·m`} f={`${num(F, 4)} N`} spin={2400 / N} size={m} /></div>;
}
export function CrankLab() {
  const [cfg, setCfg] = useState<'v' | '6' | '8'>('v'), [th, setTh] = useState(0), [n, setN] = useState(3), [run, setRun] = useState(false), [kind, setKind] = useState<'layout' | 'PD' | 'PR' | 'SD' | 'SR'>('layout');
  useEffect(() => { if (!run) return; const id = setInterval(() => setTh((t) => (t + 3) % 360), 50); return () => clearInterval(id); }, [run]);
  const phis = cfg === 'v' ? [-60, 60] : Array.from({ length: Number(cfg) }, (_, i) => (360 / Number(cfg)) * i);
  const add = (a: 'PD' | 'PR' | 'SD' | 'SR', b: 'PD' | 'PR' | 'SD' | 'SR') => { const p = crankResultant(a, phis, th, n), q = crankResultant(b, phis, th, n); return { x: p.x + q.x, y: p.y + q.y }; };
  const P = add('PD', 'PR'), S = add('SD', 'SR'), f = (v: { x: number; y: number }) => `${num(Math.hypot(v.x, v.y), 3)} mrω²`;
  return <div className="grid items-center gap-8 md:grid-cols-2"><div className="space-y-4">
    <Segmented label="Engine" value={cfg} onChange={setCfg} options={[{ v: 'v', t: 'V at 60°' }, { v: '6', t: 'Radial 6' }, { v: '8', t: 'Radial 8' }]} />
    <Slider label="Crank angle" value={th} min={0} max={359} step={1} onChange={(v) => { setRun(false); setTh(v); }} show={`${th}°`} /><Slider label="Rod ratio n" value={n} min={2} max={6} step={0.5} onChange={setN} show={num(n)} />
    <Segmented label="Show" value={kind} onChange={setKind} options={[{ v: 'layout', t: 'Engine' }, { v: 'PD', t: 'PD' }, { v: 'PR', t: 'PR' }, { v: 'SD', t: 'SD' }, { v: 'SR', t: 'SR' }]} />
    <div className="flex flex-wrap gap-8"><Big v={f(P)} t={`primary (vertical part ${num(P.y, 3)})`} /><Big v={f(S)} t={`secondary (vertical part ${num(S.y, 3)})`} /></div>
    <button className="btn" onClick={() => setRun(!run)}>{run ? 'Stop the crank' : 'Turn the crank'}</button>
    <p className="text-soft">For the V, compare 0° with 90°. For the radial engines, watch the primary force keep the same size all the way round.</p></div>
    <CrankView phis={phis} theta={th} n={n} kind={kind} live /></div>;
}
export function FlywheelLab() {
  const [al, setAl] = useState(5), [N, setN] = useState(500), [k, setK] = useState(4), w = omega(N), bE = 666.6, I = flywheelInertia(bE, al / 100, w), r = discRadius(I, 8200, k);
  return <div className="grid items-center gap-8 md:grid-cols-2"><div className="space-y-3"><Slider label="Permitted fluctuation α" value={al} min={1} max={15} step={0.5} onChange={setAl} show={`${al}%`} /><Slider label="Mean speed" value={N} min={200} max={1500} step={50} onChange={setN} show={`${N} rpm`} /><Slider label="Radius ÷ thickness" value={k} min={2} max={10} step={1} onChange={setK} show={`${k}`} /><div className="flex flex-wrap gap-8 pt-2"><Big v={`${num(I, 4)} kg·m²`} t="inertia needed" /><Big v={`${num(N * (1 - al / 200), 4)} to ${num(N * (1 + al / 200), 4)}`} t="speed range, rpm" /></div><p className="text-soft">Energy swing fixed at 666.6 J, density 8200 kg/m³. Halve α: the inertia doubles, but the radius grows only about 15%.</p></div><DiscView r={r} t={r / k} /></div>;
}
