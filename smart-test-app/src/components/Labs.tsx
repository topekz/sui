import { useEffect, useState } from 'react';
import { crankResultant, discRadius, flywheelInertia, omega } from '../engine/mechanics';
import { num } from '../engine/format';
import { Segmented } from './ui';
import { CrankView, DiscView, WheelView } from './Visuals';
import { PlotView, SmdView } from './Visuals2';
import type { Lesson } from '../content/types';
import { AirLab, CompressorLab, EngineLab, FridgeLab, InlineLab, LeverLab, PistonLab, RodLab, RootsLab, ShaftLab, SlopeLab, SteamLab, StepLab, TorqueLab } from './Labs2';

export const Slider = ({ label, value, min, max, step, onChange, show }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; show: string }) => <label className="block"><span className="flex justify-between font-medium"><span>{label}</span><output>{show}</output></span><input type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(e) => onChange(Number(e.target.value))} /></label>;
export const Big = ({ v, t }: { v: string; t: string }) => <div><div className="text-2xl font-bold text-an">{v}</div><div className="text-sm text-soft">{t}</div></div>;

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
export const line = (f: (x: number) => number, a: number, b: number, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, f(x)] as [number, number]; });
export function VibrationLab() {
  const [m, setM] = useState(10), [k, setK] = useState(4000), [c, setC] = useState(60), wn = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m)), wd = z < 1 ? wn * Math.sqrt(1 - z * z) : 0;
  return <div className="grid items-center gap-8 md:grid-cols-2"><div className="space-y-3"><Slider label="Equivalent mass" value={m} min={2} max={40} step={1} onChange={setM} show={`${m} kg`} /><Slider label="Equivalent stiffness" value={k} min={500} max={10000} step={250} onChange={setK} show={`${k} N/m`} /><Slider label="Equivalent damping" value={c} min={0} max={800} step={10} onChange={setC} show={`${c} N·s/m`} />
    <div className="flex flex-wrap gap-8 pt-2"><Big v={`${num(wn)} rad/s`} t="natural frequency ωn" /><Big v={num(z, 3)} t={z >= 1 ? 'damping ratio ζ: no oscillation' : 'damping ratio ζ: it oscillates'} />{z < 1 && <Big v={`${num((2 * Math.PI) / wd, 3)} s`} t="damped period Td" />}</div></div>
    <SmdView m={`${m} kg`} kk="K" c={c ? 'C' : undefined} zeta={z} wn={wn} /><p className="text-soft md:col-span-2">Four times the stiffness doubles ωn. Four times the mass halves it. Raise the damping until ζ reaches 1 and the oscillation disappears.</p></div>;
}
export function CoolingLab() {
  const [Ts, setTs] = useState(10), [T0, setT0] = useState(90), [k, setK] = useState(0.046), f = (t: number) => Ts + (T0 - Ts) * Math.exp(-k * t);
  return <div className="grid items-center gap-8 md:grid-cols-2"><div className="space-y-3"><Slider label="Surroundings" value={Ts} min={0} max={40} step={1} onChange={setTs} show={`${Ts} °C`} /><Slider label="Starting temperature" value={T0} min={0} max={100} step={5} onChange={setT0} show={`${T0} °C`} /><Slider label="Constant k" value={k} min={0.01} max={0.15} step={0.002} onChange={setK} show={`${num(k)} per minute`} /><Big v={`${num(f(20), 3)} °C`} t="after 20 minutes" /><p className="text-soft">The gap to the surroundings shrinks by the same fraction every minute. Start below the surroundings and the object warms up instead: same equation.</p></div>
    <PlotView live xl="t (min)" yl="T (°C)" y={[0, 105]} curves={[{ role: 'ghost', dash: true, label: 'surroundings', pts: [[0, Ts], [60, Ts]] }, { role: 'answer', pts: line(f, 0, 60) }]} marks={[{ x: 20, y: f(20), t: `${num(f(20), 3)} °C` }]} ticks={{ x: [[20, '20'], [40, '40'], [60, '60']], y: [[50, '50'], [100, '100']] }} /></div>;
}
export function FourierLab() {
  const [n, setN] = useState(1), S = (x: number) => { let s = Math.PI / 2; for (let i = 1; i <= n; i += 2) s -= (4 / (Math.PI * i * i)) * Math.cos(i * x); return s; };
  return <div className="grid items-center gap-8 md:grid-cols-2"><div className="space-y-3"><Slider label="Use terms up to n" value={n} min={0} max={15} step={1} onChange={setN} show={String(n)} /><Big v={num(S(0), 3)} t="value of the sum at x = 0 (exact: 0)" /><p className="text-soft">f(x) = |x| on (−π, π). Even values of n add nothing, because their coefficients are zero. Each odd term sharpens the corner.</p></div>
    <PlotView live xl="x" yl="f(x)" y={[-0.4, 3.6]} curves={[{ role: 'ghost', dash: true, label: '|x|', pts: [[-Math.PI, Math.PI], [0, 0], [Math.PI, Math.PI]] }, { role: 'answer', pts: line(S, -Math.PI, Math.PI, 160) }]} ticks={{ x: [[-Math.PI, '−π'], [0, '0'], [Math.PI, 'π']] }} /></div>;
}
export function TurbineLab() {
  const [r, setR] = useState(10), [t3, setT3] = useState(700), [ec, setEc] = useState(82), T1 = 288, eta = (rp: number) => { const T2 = T1 + (T1 * (rp ** (0.4 / 1.4) - 1)) / (ec / 100), T3 = t3 + 273, wt = 1.11 * 0.85 * T3 * (1 - rp ** (-0.333 / 1.333)), wc = 1.005 * (T2 - T1); return { e: (100 * (wt - wc)) / (1.11 * (T3 - T2)), w: wt - wc, wr: 1 - wc / wt }; }, x = eta(r);
  return <div className="grid items-center gap-8 md:grid-cols-2"><div className="space-y-3"><Slider label="Pressure ratio" value={r} min={2} max={16} step={0.5} onChange={setR} show={String(r)} /><Slider label="Turbine inlet temperature" value={t3} min={600} max={1200} step={25} onChange={setT3} show={`${t3} °C`} /><Slider label="Compressor efficiency" value={ec} min={70} max={95} step={1} onChange={setEc} show={`${ec}%`} /><div className="flex flex-wrap gap-8"><Big v={x.w > 0 ? `${num(x.e, 3)}%` : 'No output'} t="cycle efficiency" /><Big v={`${num(x.w, 4)} kJ/kg`} t="net work" /><Big v={num(x.wr, 3)} t="work ratio" /></div><p className="text-soft">Air enters at 15 °C and the turbine efficiency is 85%, as in the slide example. A hotter turbine inlet raises everything.</p></div>
    <PlotView live xl="pressure ratio" yl="efficiency (%)" y={[0, 40]} curves={[{ role: 'known', pts: line((v) => eta(v).e, 2, 16) }]} marks={[{ x: r, y: Math.max(0, x.e), t: `${num(x.e, 3)}%` }]} ticks={{ x: [[2, '2'], [6, '6'], [10, '10'], [14, '14']], y: [[10, '10'], [20, '20'], [30, '30']] }} /></div>;
}
const LABS: Record<NonNullable<Lesson['lab']>, () => React.ReactNode> = { unbalance: UnbalanceLab, crank: CrankLab, flywheel: FlywheelLab, vibration: VibrationLab, cooling: CoolingLab, fourier: FourierLab, turbine: TurbineLab };
/** The interactive picture for each lesson. */
const MORE: Record<string, () => React.ReactNode> = {
  r2: ShaftLab, r3: ShaftLab, r4: ShaftLab, e1: PistonLab, e4: InlineLab, f1: TorqueLab, f3: FlywheelLab, v2: LeverLab, v3: LeverLab,
  d1: () => <SlopeLab first="sep" />, d2: () => <SlopeLab first="hom" />, d3: () => <SlopeLab first="exact" />, d4: () => <SlopeLab first="lin" />, d5: () => <SlopeLab first="bern" />, d7: RootsLab, d8: RootsLab, d9: RootsLab, d10: RootsLab, d11: StepLab, d12: StepLab, d13: StepLab, d15: FourierLab, d16: RodLab,
  t1: SteamLab, t2: SteamLab, t3: SteamLab, g2: TurbineLab, c1: CompressorLab, c2: CompressorLab, c3: CompressorLab, i1: EngineLab, i2: EngineLab, h1: FridgeLab, h2: FridgeLab, p1: AirLab, p2: AirLab,
};
export const labFor = (l: Lesson) => (l.lab ? LABS[l.lab] : MORE[l.id]);
