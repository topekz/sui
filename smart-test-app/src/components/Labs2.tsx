/** Interactive pictures for the lessons that had none. Each one calculates with the lesson's own formulas. */
import { useState } from 'react';
import { num } from '../engine/format';
import { omega, polar, rad } from '../engine/mechanics';
import { Big, Slider, line } from './Labs';
import { Segmented, Rich } from './ui';
import { Frame, LeverView, FlowView, PlotView, useClock } from './Visuals2';

const Grid = ({ left, right, tip }: { left: React.ReactNode; right: React.ReactNode; tip: string }) => <div className="grid items-center gap-8 md:grid-cols-2"><div className="min-w-0 space-y-3">{left}</div><div className="min-w-0">{right}</div><p className="rounded-lg bg-page p-3 md:col-span-2"><strong>Try this. </strong><Rich t={tip} /></p></div>;
const Bigs = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap gap-x-8 gap-y-3 pt-2">{children}</div>;
type P = [number, number];

/* ---- shaft with two unbalanced discs ---- */
export function ShaftLab() {
  const [phi, setPhi] = useState(90), [m2, setM2] = useState(20), [N, setN] = useState(600), w = omega(N), t = useClock(4), spin = 90 * t;
  const a = { x: 0.3, mr: 0.02, ang: 0 }, b = { x: 0.7, mr: m2 / 1000, ang: phi }, F = [a, b].map((d) => polar(d.mr * w * w, d.ang));
  const Y = { x: -(F[0].x * a.x + F[1].x * b.x), y: -(F[0].y * a.x + F[1].y * b.x) }, X = { x: -(F[0].x + F[1].x) - Y.x, y: -(F[0].y + F[1].y) - Y.y };
  const max = 0.04 * w * w, S = (x: number) => 40 + x * 400, y0 = 130, up = (v: { x: number; y: number }) => { const c = Math.cos(rad(spin)), s = Math.sin(rad(spin)); return ((v.x * s + v.y * c) / max) * 80; };
  const Ar = ({ x, v, c }: { x: number; v: number; c: string }) => Math.abs(v) < 2 ? null : <g stroke={c} fill={c}><line x1={S(x)} x2={S(x)} y1={y0} y2={y0 - v} strokeWidth={4} /><path d={`M${S(x)} ${y0 - v - Math.sign(v) * 9}l-7 ${Math.sign(v) * 10}h14z`} stroke="none" /></g>;
  const sum = Math.hypot(F[0].x + F[1].x, F[0].y + F[1].y), cpl = Math.hypot(F[0].x * a.x + F[1].x * b.x, F[0].y * a.x + F[1].y * b.x);
  return <Grid tip="Set the second mass to 20 and the angle to 180°. The forces cancel, but the bearings still feel a load. That leftover is the couple: balance needs both $\sum mr = 0$ and $\sum mrd = 0$."
    left={<><Slider label="Angle between the two masses" value={phi} min={0} max={180} step={5} onChange={setPhi} show={`${phi}°`} /><Slider label="Second unbalance mr" value={m2} min={0} max={40} step={1} onChange={setM2} show={`${m2} × 10⁻³ kg·m`} /><Slider label="Speed" value={N} min={100} max={1500} step={50} onChange={setN} show={`${N} rpm`} />
      <Bigs><Big v={`${num(Math.hypot(X.x, X.y), 3)} N`} t="load at bearing X" /><Big v={`${num(Math.hypot(Y.x, Y.y), 3)} N`} t="load at bearing Y" /><Big v={sum < 0.01 ? 'Balanced' : `${num(sum, 3)} N`} t="sum of the forces" /><Big v={cpl < 0.01 ? 'Balanced' : `${num(cpl, 3)} N·m`} t="couple about X" /></Bigs></>}
    right={<Frame w={480} h={260} label="Shaft on bearings X and Y with two unbalanced discs, seen from the side while it turns">
      <line x1={S(-0.05)} x2={S(1.05)} y1={y0} y2={y0} stroke="var(--ink)" strokeWidth={9} strokeLinecap="round" />
      {[0, 1].map((x) => <g key={x}><path d={`M${S(x)} ${y0 + 8}l-16 26h32z`} fill="var(--raise)" stroke="var(--soft)" strokeWidth={2.5} /><text x={S(x)} y={y0 + 54} textAnchor="middle" fontSize={15} fontWeight={700}>{x ? 'Y' : 'X'}</text></g>)}
      {[a, b].map((d, i) => { const h = 56 * Math.cos(rad(spin - d.ang)); return <g key={i}><rect x={S(d.x) - 9} y={y0 - 62} width={18} height={124} rx={5} fill="var(--panel)" stroke="var(--act)" strokeWidth={2.5} /><circle cx={S(d.x)} cy={y0 - h * 0.85} r={7} fill="var(--un)" opacity={0.35 + 0.65 * Math.abs(Math.cos(rad(spin - d.ang)))} /></g>; })}
      <Ar x={a.x} v={up(F[0])} c="var(--un)" /><Ar x={b.x} v={up(F[1])} c="var(--un)" /><Ar x={0} v={up(X)} c="var(--an)" /><Ar x={1} v={up(Y)} c="var(--an)" />
      <text x={12} y={18} fontSize={13} style={{ fill: 'var(--un)' }}>force of each mass</text><text x={468} y={18} textAnchor="end" fontSize={13} style={{ fill: 'var(--an)' }}>force from each bearing</text></Frame>} />;
}

/* ---- slider-crank ---- */
export function PistonLab() {
  const [n, setN] = useState(3), t = useClock(5), th = (t / 5) * 360, R = 44, L = R * n * 0.72 + 30, cx = 90, cy = 200, px = cx + R * Math.sin(rad(th)), py = cy - R * Math.cos(rad(th)), sy = py - Math.sqrt(L * L - (px - cx) ** 2), f1 = (d: number) => Math.cos(rad(d)), f2 = (d: number) => Math.cos(rad(2 * d)) / n;
  return <Grid tip="Make the rod shorter (small n). The secondary curve grows and the total is no longer a clean cosine. It also completes two waves in one turn: secondary means twice the speed."
    left={<><Slider label="Rod ratio n = l / r" value={n} min={2} max={6} step={0.5} onChange={setN} show={num(n)} /><Bigs><Big v={`${num(f1(th), 2)}`} t="primary, × mrω²" /><Big v={`${num(f2(th), 2)}`} t="secondary, × mrω²" /><Big v={`${num(1 + 1 / n, 3)}`} t="largest total, at top centre" /></Bigs>
      <PlotView live xl="crank angle" yl="force ÷ mrω²" y={[-1.6, 1.7]} curves={[{ role: 'known', label: undefined, pts: line(f1, 0, 360) }, { role: 'unknown', pts: line(f2, 0, 360) }, { role: 'answer', pts: line((d) => f1(d) + f2(d), 0, 360) }]} marks={[{ x: th, y: f1(th) + f2(th), t: '', role: 'answer' }]} ticks={{ x: [[90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']], y: [[1, '1'], [-1, '−1']] }} />
      <p className="flex flex-wrap gap-x-5 text-sm font-semibold"><span className="text-kn">primary</span><span className="text-un">secondary</span><span className="text-an">total</span></p></>}
    right={<Frame w={180} h={270} label="Piston, connecting rod and crank turning"><path d={`M${cx - 30} 0V120M${cx + 30} 0V120`} stroke="var(--soft)" strokeWidth={4} /><circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--line)" strokeWidth={2} strokeDasharray="5 5" /><line x1={cx} y1={cy} x2={px} y2={py} stroke="var(--act)" strokeWidth={11} strokeLinecap="round" /><line x1={px} y1={py} x2={cx} y2={sy * 0.5 + 25} stroke="var(--soft)" strokeWidth={8} strokeLinecap="round" /><rect x={cx - 27} y={sy * 0.5 + 6} width={54} height={36} rx={5} fill="var(--un)" /><circle cx={px} cy={py} r={6} fill="var(--page)" stroke="var(--ink)" strokeWidth={2} /><circle cx={cx} cy={cy} r={7} fill="var(--ink)" /></Frame>} />;
}

/* ---- in-line engine ---- */
const INLINE = { '3': { t: '3 cylinders', a: [0, 120, 240] }, '4': { t: '4 cylinders', a: [0, 180, 180, 0] }, '6': { t: '6 cylinders', a: [0, 120, 240, 240, 120, 0] } };
export function InlineLab() {
  const [k, setK] = useState<'3' | '4' | '6'>('4'), t = useClock(4), th = t * 90, A = INLINE[k].a, n = 3, mid = (A.length - 1) / 2;
  const size = (mul: number, arm: boolean) => { const v = A.map((x, i) => polar(arm ? i - mid : 1, mul * x)); return Math.hypot(v.reduce((s, p) => s + p.x, 0), v.reduce((s, p) => s + p.y, 0)) / (mul === 2 ? n : 1); };
  const say = (v: number, u: string) => (v < 1e-9 ? 'Balanced' : `${num(v, 3)} ${u}`), w = 420 / A.length;
  return <Grid tip="Compare 4 with 6 cylinders. The four-cylinder engine keeps a secondary force, because at double the angle all four cranks point the same way. The six balances everything. The three has balanced forces but still rocks."
    left={<><Segmented label="Engine" value={k} onChange={setK} options={(['3', '4', '6'] as const).map((v) => ({ v, t: INLINE[v].t }))} /><Bigs><Big v={say(size(1, false), 'mrω²')} t="primary force" /><Big v={say(size(2, false), 'mrω²')} t="secondary force" /><Big v={say(size(1, true), 'mrω²a')} t="primary couple" /><Big v={say(size(2, true), 'mrω²a')} t="secondary couple" /></Bigs><p className="text-soft">Crank angles {A.map((x) => `${x}°`).join(', ')}. Rod ratio 3, cylinder spacing a.</p></>}
    right={<Frame w={460} h={240} label={`${INLINE[k].t} in line, pistons moving`}>{A.map((x, i) => { const cx = 20 + w * (i + 0.5), y = 100 - 38 * Math.cos(rad(th + x)); return <g key={i}><path d={`M${cx - 23} 20V165M${cx + 23} 20V165`} stroke="var(--line)" strokeWidth={3} /><line x1={cx} y1={y + 15} x2={cx} y2={205 - 14 * Math.cos(rad(th + x))} stroke="var(--soft)" strokeWidth={6} /><rect x={cx - 20} y={y - 16} width={40} height={32} rx={5} fill="var(--un)" /><text x={cx} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={700} style={{ fill: 'var(--page)' }}>{i + 1}</text></g>; })}<line x1={12} x2={448} y1={212} y2={212} stroke="var(--act)" strokeWidth={10} strokeLinecap="round" /></Frame>} />;
}

/* ---- press with a flywheel ---- */
export function TorqueLab() {
  const [H, setH] = useState(1200), [d, setD] = useState(25), [I, setI] = useState(30), w = omega(300), Tm = (H * d) / 100, bE = (H - Tm) * w * (d / 100), al = bE / (I * w * w), pts: P[] = [], sp: P[] = [];
  let E = 0; const step = 0.01; for (let i = 0; i <= 200; i++) { const s = i * step, on = s % 1 >= 0.4 && s % 1 < 0.4 + d / 100 - 1e-9, T = on ? H : 0; pts.push([s, T]); sp.push([s, E]); E += (Tm - T) * w * step; }
  const lo = Math.min(...sp.map((p) => p[1])), hi = Math.max(...sp.map((p) => p[1])), rpm = sp.map(([s, e]) => [s, 300 * (1 + (e - (lo + hi) / 2) / (I * w * w))] as P);
  return <Grid tip="Double the flywheel inertia: the speed line flattens and α halves. The mean torque does not change, because the flywheel stores energy and supplies none of its own."
    left={<><Slider label="Punching torque" value={H} min={400} max={2000} step={50} onChange={setH} show={`${H} N·m`} /><Slider label="Punch takes this share of each second" value={d} min={5} max={50} step={5} onChange={setD} show={`${d}%`} /><Slider label="Flywheel inertia" value={I} min={10} max={120} step={5} onChange={setI} show={`${I} kg·m²`} /><Bigs><Big v={`${num(Tm)} N·m`} t="mean torque from the motor" /><Big v={`${num(bE)} J`} t="energy swing βE" /><Big v={`${num(al * 100, 3)}%`} t="speed fluctuation α" /></Bigs></>}
    right={<><PlotView live xl="time (s)" yl="torque (N·m)" y={[0, 2100]} curves={[{ role: 'unknown', pts }, { role: 'known', dash: true, label: 'mean', pts: [[0, Tm], [2, Tm]] }]} ticks={{ x: [[1, '1'], [2, '2']], y: [[1000, '1000'], [2000, '2000']] }} /><PlotView live xl="time (s)" yl="speed (rpm)" y={[240, 360]} curves={[{ role: 'answer', pts: rpm }]} ticks={{ x: [[1, '1'], [2, '2']], y: [[270, '270'], [300, '300'], [330, '330']] }} /></>} />;
}

/* ---- lever with a spring and a mass ---- */
export function LeverLab() {
  const [a, setA] = useState(0.2), [b, setB] = useState(0.4), k = 4000, m = 10, K = (k * a * a) / (b * b);
  return <Grid tip="Move the spring to half the distance of the mass. The equivalent stiffness drops to a quarter, not a half. The spring stretches half as far **and** its force has half the leverage."
    left={<><Slider label="Spring distance a" value={a} min={0.1} max={0.6} step={0.05} onChange={setA} show={`${num(a)} m`} /><Slider label="Mass distance b" value={b} min={0.2} max={0.6} step={0.05} onChange={setB} show={`${num(b)} m`} /><Bigs><Big v={`${num(K)} N/m`} t="K moved to the mass" /><Big v={`× ${num((a * a) / (b * b), 3)}`} t="factor (a/b)²" /><Big v={`${num(Math.sqrt(K / m))} rad/s`} t="natural frequency" /></Bigs><p className="text-soft">Spring 4000 N/m, mass 10 kg.</p></>}
    right={<LeverView items={[{ x: a, kind: 'spring', label: '4000 N/m' }, { x: b, kind: 'mass', label: '10 kg' }, { x: 0.65, kind: 'point', label: '' }]} refAt={b} />} />;
}

/* ---- direction field ---- */
const ODE = {
  sep: { t: 'Separable', eq: "$y' = xy$", x: [-2, 2] as P, y: [-3, 3] as P, f: (x: number, y: number) => x * y, s: [-1.5, 0.6] as P, tip: "Where y = 0 the slope is 0, so a curve that starts there stays there. That is the solution you lose when you divide by y." },
  hom: { t: 'Homogeneous', eq: "$y' = \\frac{x+y}{x}$", x: [0.4, 4] as P, y: [-3, 6] as P, f: (x: number, y: number) => (x + y) / x, s: [1, 0] as P, tip: 'Look along any straight line through the origin: every mark has the same slope. Only the ratio y/x matters, which is why $y = vx$ works.' },
  exact: { t: 'Exact', eq: '$(2xy+3)\\,dx + (x^2-1)\\,dy = 0$', x: [1.3, 4] as P, y: [-4, 5] as P, f: (x: number, y: number) => -(2 * x * y + 3) / (x * x - 1), s: [1.6, 3] as P, tip: 'Each curve is a contour line of $u = x^2y + 3x - y$. Choose another start and you move to another value of the constant A.' },
  lin: { t: 'Linear', eq: "$y' + 2y = 4$", x: [0, 3] as P, y: [-1, 5] as P, f: (_x: number, y: number) => 4 - 2 * y, s: [0, 0] as P, tip: 'Every start ends up at y = 2. The part with $e^{-2x}$ dies away and leaves the steady part of the answer.' },
  bern: { t: 'Bernoulli', eq: "$y' + y = xy^2$", x: [0, 3] as P, y: [-1, 3] as P, f: (x: number, y: number) => x * y * y - y, s: [0, 0.8] as P, tip: 'Start at y = 0.8, then at y = 1.3. The small start dies away and the large one runs off to infinity. The $y^2$ term makes that possible; a linear equation could not.' },
};
export function SlopeLab({ first }: { first: keyof typeof ODE }) {
  const [k, setK] = useState(first), o = ODE[k], [s, setS] = useState<P>(ODE[first].s), W = 460, H = 320, X = (x: number) => 30 + ((x - o.x[0]) / (o.x[1] - o.x[0])) * (W - 45), Y = (y: number) => 10 + ((o.y[1] - y) / (o.y[1] - o.y[0])) * (H - 40);
  const go = (d: number) => { let [x, y] = s; const out: P[] = [s]; for (let i = 0; i < 2000; i++) { const h = d * (o.x[1] - o.x[0]) / 600, a = o.f(x, y), b = o.f(x + h / 2, y + (h * a) / 2), c = o.f(x + h / 2, y + (h * b) / 2), e = o.f(x + h, y + h * c); y += (h * (a + 2 * b + 2 * c + e)) / 6; x += h; if (x < o.x[0] - 1e-9 || x > o.x[1] + 1e-9 || y < o.y[0] || y > o.y[1] || !Number.isFinite(y)) break; out.push([x, y]); } return out; };
  const path = [...go(-1).reverse(), ...go(1)].map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(''), nx = 15, ny = 11;
  return <Grid tip={o.tip}
    left={<><Segmented label="Equation" value={k} onChange={(v) => { setK(v); setS(ODE[v].s); }} options={(Object.keys(ODE) as (keyof typeof ODE)[]).map((v) => ({ v, t: ODE[v].t }))} /><p className="text-xl"><Rich t={o.eq} /></p><Slider label="Starting x" value={s[0]} min={o.x[0]} max={o.x[1]} step={0.1} onChange={(v) => setS([v, s[1]])} show={num(s[0], 3)} /><Slider label="Starting y" value={s[1]} min={o.y[0]} max={o.y[1]} step={0.1} onChange={(v) => setS([s[0], v])} show={num(s[1], 3)} /><p className="text-soft">Each short mark shows the slope the equation demands at that point. The solution is the curve that follows them. Tap the picture to start somewhere else.</p></>}
    right={<div className="cursor-crosshair" onClick={(e) => { const r = e.currentTarget.querySelector('svg')!.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * W, py = ((e.clientY - r.top) / r.height) * H, c = (v: number, a: P) => Math.min(a[1], Math.max(a[0], Math.round(v * 10) / 10)); setS([c(o.x[0] + ((px - 30) / (W - 45)) * (o.x[1] - o.x[0]), o.x), c(o.y[1] - ((py - 10) / (H - 40)) * (o.y[1] - o.y[0]), o.y)]); }}><Frame w={W} h={H} label={`Direction field of a ${o.t.toLowerCase()} equation with the solution through x ${num(s[0], 3)}, y ${num(s[1], 3)}`}>
      {Array.from({ length: nx * ny }, (_, i) => { const x = o.x[0] + ((i % nx) + 0.5) * (o.x[1] - o.x[0]) / nx, y = o.y[0] + (Math.floor(i / nx) + 0.5) * (o.y[1] - o.y[0]) / ny, g = o.f(x, y), dx = X(x + 0.01) - X(x), dy = (Y(y + 0.01) - Y(y)) * g, l = Math.hypot(dx, dy); return <line key={i} x1={X(x) - (dx / l) * 9} y1={Y(y) - (dy / l) * 9} x2={X(x) + (dx / l) * 9} y2={Y(y) + (dy / l) * 9} stroke="var(--kn)" strokeWidth={2} opacity={0.55} />; })}
      {o.y[0] < 0 && <line x1={30} x2={W - 15} y1={Y(0)} y2={Y(0)} stroke="var(--soft)" />}<path d={path} fill="none" stroke="var(--an)" strokeWidth={4} strokeLinejoin="round" /><circle cx={X(s[0])} cy={Y(s[1])} r={8} fill="var(--un)" stroke="var(--panel)" strokeWidth={3} />
      {[o.x[0], (o.x[0] + o.x[1]) / 2, o.x[1]].map((x) => <text key={x} x={X(x)} y={H - 8} textAnchor="middle" fontSize={13}>{num(x, 2)}</text>)}{[o.y[0], o.y[1]].map((y) => <text key={y} x={24} y={Y(y) + (y === o.y[1] ? 10 : 0)} textAnchor="end" fontSize={13}>{num(y, 2)}</text>)}</Frame></div>} />;
}

/* ---- roots of the characteristic equation ---- */
export function RootsLab() {
  const [b, setB] = useState(1), [c, setC] = useState(9), D = b * b - 4 * c, q = Math.sqrt(Math.abs(D)) / 2, al = -b / 2, kind = Math.abs(D) < 1e-9 ? 'equal' : D > 0 ? 'real' : 'complex';
  const f = (t: number) => kind === 'complex' ? Math.exp(al * t) * (Math.cos(q * t) - (al / q) * Math.sin(q * t)) : kind === 'equal' ? Math.exp(al * t) * (1 - al * t) : ((al - q) * Math.exp((al + q) * t) - (al + q) * Math.exp((al - q) * t)) / (-2 * q);
  const root = kind === 'complex' ? `m = ${al ? `${num(al, 3)} ` : ''}\\pm ${num(q, 3)}i` : kind === 'equal' ? `m = ${num(al, 3)}\\ \\text{(twice)}` : `m = ${num(al + q, 3)},\\ ${num(al - q, 3)}`;
  const form = kind === 'complex' ? `y = ${al ? `e^{${num(al, 3)}x}` : ''}(A\\cos ${num(q, 3)}x + B\\sin ${num(q, 3)}x)` : kind === 'equal' ? `y = (A+Bx)e^{${num(al, 3)}x}` : `y = Ae^{${num(al + q, 3)}x} + Be^{${num(al - q, 3)}x}`;
  return <Grid tip="Keep c = 9 and raise b from 0 to 8. The curve goes from endless waves, to fading waves, to no waves at all. The change happens at b = 6, where $b^2 = 4c$ and the two roots meet."
    left={<><p className="text-xl"><Rich t={`$y'' + ${b ? `${num(b)}y' + ` : ''}${num(c)}y = 0$`} /></p><Slider label="b (damping)" value={b} min={0} max={8} step={0.5} onChange={setB} show={num(b)} /><Slider label="c (stiffness)" value={c} min={1} max={16} step={1} onChange={setC} show={num(c)} /><Bigs><Big v={{ complex: 'Complex roots', equal: 'Equal roots', real: 'Two real roots' }[kind]} t={{ complex: b ? 'waves that fade' : 'waves that never fade', equal: 'just stops oscillating', real: 'creeps back, no waves' }[kind]} /></Bigs><p className="text-lg"><Rich t={`$${root}$`} /></p><p className="text-lg"><Rich t={`$${form}$`} /></p></>}
    right={<PlotView live xl="x" yl="y" y={[-1.1, 1.2]} curves={[{ role: 'answer', pts: line(f, 0, 8, 200) }]} marks={[{ x: 0, y: 1, t: 'start' }]} ticks={{ x: [[2, '2'], [4, '4'], [6, '6'], [8, '8']], y: [[1, '1'], [-1, '−1']] }} />} />;
}

/* ---- delayed input ---- */
export function StepLab() {
  const [a, setA] = useState(2), [k, setK] = useState(1), y = (t: number) => (t < a ? 0 : (1 - Math.exp(-k * (t - a))) / k);
  return <Grid tip="Move the switching time. The answer keeps its shape and only slides along. In the s-world that slide is the single factor $e^{-as}$: this is the second shift."
    left={<><Slider label="Input switches on at a" value={a} min={0} max={5} step={0.5} onChange={setA} show={`t = ${num(a)}`} /><Slider label="k in the equation" value={k} min={0.5} max={3} step={0.25} onChange={setK} show={num(k)} /><div className="space-y-2 text-lg"><p><Rich t={`$y' + ${k === 1 ? '' : num(k)}y = H(t-${num(a)}),\\quad y(0)=0$`} /></p><p><Rich t={`$Y(s) = \\frac{e^{-${num(a)}s}}{s(s+${num(k)})}$`} /></p><p><Rich t={`$y = ${k === 1 ? '' : num(1 / k, 3)}\\left(1-e^{-${k === 1 ? '' : num(k)}(t-${num(a)})}\\right)H(t-${num(a)})$`} /></p></div></>}
    right={<><PlotView live xl="t" yl="input H(t − a)" y={[0, 1.4]} curves={[{ role: 'unknown', pts: [[0, 0], [a, 0], [a, 1], [10, 1]] }]} ticks={{ x: [[a, `a = ${num(a)}`], [10, '10']], y: [[1, '1']] }} /><PlotView live xl="t" yl="answer y(t)" y={[0, 2.2]} curves={[{ role: 'answer', pts: line(y, 0, 10, 200) }]} ticks={{ x: [[a, `a = ${num(a)}`], [10, '10']], y: [[1, '1'], [2, '2']] }} /></>} />;
}

/* ---- rod and string ---- */
export function RodLab() {
  const [k, setK] = useState<'heat' | 'wave'>('heat'), [n, setN] = useState(3), t = useClock(8), A = 0.5, tt = k === 'heat' ? t * 0.05 : t, mode = (m: number, x: number) => Math.sin(m * Math.PI * x) * (k === 'heat' ? Math.exp(-((m * Math.PI) ** 2) * tt * 0.6) : Math.cos(m * Math.PI * tt * 0.5)), u = (x: number) => mode(1, x) + (n > 1 ? A * mode(n, x) : 0);
  return <Grid tip="On the rod, watch the ripples go first. Term n fades like $e^{-n^2\dots}$, so n = 3 dies nine times faster than n = 1 and the shape soon becomes one smooth arch. On the string nothing fades: every term keeps swinging."
    left={<><Segmented label="Equation" value={k} onChange={setK} options={[{ v: 'heat', t: 'Hot rod' }, { v: 'wave', t: 'String' }]} /><p className="text-xl"><Rich t={k === 'heat' ? '$u_t = \\alpha^2u_{xx}$' : '$u_{tt} = c^2u_{xx}$'} /></p><Slider label="Second term n" value={n} min={1} max={7} step={1} onChange={setN} show={n === 1 ? 'only n = 1' : `n = 1 and n = ${n}`} /><Bigs><Big v={num(k === 'heat' ? Math.exp(-(Math.PI ** 2) * tt * 0.6) : Math.cos(Math.PI * tt * 0.5), 2)} t="size of term 1" />{n > 1 && <Big v={num(k === 'heat' ? Math.exp(-((n * Math.PI) ** 2) * tt * 0.6) : Math.cos(n * Math.PI * tt * 0.5), 2)} t={`size of term ${n}, compared with its start`} />}</Bigs></>}
    right={<><PlotView live xl="x" yl="u(x, t)" y={[k === 'heat' ? -0.3 : -1.6, 1.6]} curves={[{ role: k === 'heat' ? 'unknown' : 'known', pts: line(u, 0, 1, 120) }]} ticks={{ x: [[0, '0'], [1, 'L']] }} />{k === 'heat' && <div className="mx-auto flex h-7 max-w-md overflow-hidden rounded-full" role="img" aria-label="Rod coloured by temperature">{Array.from({ length: 40 }, (_, i) => <span key={i} className="flex-1" style={{ background: `color-mix(in oklab, var(--un) ${Math.max(0, Math.min(100, u((i + 0.5) / 40) * 75))}%, var(--line))` }} />)}</div>}</>} />;
}

/* ---- steam plant, Example 10-1 of the notes ---- */
export function SteamLab() {
  const [et, setEt] = useState(100), [m, setM] = useState(10), h3 = 3116.1, qin = 2728.6, wp = 3, wT = 713.1 * (et / 100), h4 = h3 - wT, x = (h4 - 384.44) / 2278, net = wT - wp, qo = qin - net;
  return <Grid tip="Lower the turbine efficiency to 80%. The lost work does not vanish: it leaves in the condenser, and the steam comes out drier. Even the ideal plant throws away about three quarters of the heat."
    left={<><Slider label="Turbine isentropic efficiency" value={et} min={60} max={100} step={1} onChange={setEt} show={`${et}%`} /><Slider label="Steam flow" value={m} min={1} max={100} step={1} onChange={setM} show={`${m} kg/s`} /><Bigs><Big v={`${num((100 * net) / qin, 3)}%`} t="cycle efficiency" /><Big v={x >= 1 ? 'superheated' : num(x, 3)} t="dryness at the turbine outlet" /><Big v={`${num((m * net) / 1000, 3)} MW`} t="net power" /></Bigs>
      <div aria-label={`Of ${num(qin)} kJ/kg added, ${num(net)} becomes work and ${num(qo)} is rejected`} role="img"><p className="mb-1 font-medium">Where each {num(qin)} kJ/kg goes</p><div className="flex h-9 gap-0.5 overflow-hidden rounded-md text-sm font-semibold text-[var(--page)]"><span className="flex items-center justify-center bg-an" style={{ width: `${(100 * net) / qin}%` }}>work</span><span className="flex flex-1 items-center justify-center bg-un">condenser, {num(qo)} kJ/kg</span></div></div></>}
    right={<><FlowView nodes={[{ t: 'Boiler' }, { t: 'Turbine', on: true }, { t: 'Condenser' }, { t: 'Pump' }]} states={['3', '4', '1', '2']} /><p className="text-center text-sm text-soft">3 MPa, 350 °C into the turbine; 75 kPa in the condenser, as in Example 10-1.</p></>} />;
}

/* ---- pressure–volume loops with a moving piston ---- */
function Loop({ pts, names, vmax, label }: { pts: P[]; names: [number, number, string][]; vmax: number; label: string }) {
  const t = useClock(6), i = Math.max(0, Math.min(pts.length - 1, Math.floor((t / 6) * pts.length))), [v, p] = pts[i], pm = Math.max(...pts.map((q) => q[1])), W = 460, X = (a: number) => 40 + (a / vmax) * 390, Y = (b: number) => 215 - (b / pm) * 190;
  return <Frame w={W} h={320} label={label}><path d="M40 12V215H445" fill="none" stroke="var(--soft)" strokeWidth={1.5} /><text transform="translate(30 115) rotate(-90)" textAnchor="middle" fontSize={14} fontWeight={600}>pressure</text><text x={445} y={234} textAnchor="end" fontSize={14} fontWeight={600}>volume</text>
    <path d={pts.map((q, k) => `${k ? 'L' : 'M'}${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`).join('') + 'Z'} fill="color-mix(in srgb, var(--act) 14%, transparent)" stroke="var(--act)" strokeWidth={3} strokeLinejoin="round" />
    {names.map(([a, b, n]) => <g key={n}><circle cx={X(a)} cy={Y(b)} r={4} fill="var(--ink)" /><text x={X(a) + (a > vmax * 0.8 ? 8 : -7)} y={Y(b) + (b > pm * 0.6 ? -8 : 16)} textAnchor={a > vmax * 0.8 ? 'start' : 'end'} fontSize={15} fontWeight={700}>{n}</text></g>)}<circle cx={X(v)} cy={Y(p)} r={8} fill="var(--un)" stroke="var(--panel)" strokeWidth={2} />
    <path d="M34 248H445M34 312H445M34 246V314" stroke="var(--soft)" strokeWidth={4} fill="none" /><rect x={40} y={251} width={X(v) - 40} height={58} style={{ fill: `color-mix(in oklab, var(--un) ${Math.round(12 + 70 * (p / pm))}%, var(--panel))` }} /><rect x={X(v)} y={251} width={20} height={58} rx={3} fill="var(--act)" /><line x1={X(v) + 20} x2={456} y1={280} y2={280} stroke="var(--soft)" strokeWidth={8} /></Frame>;
}
const seg = (f: (s: number) => P, n = 40): P[] => Array.from({ length: n }, (_, i) => f(i / n));
export function CompressorLab() {
  const [r, setR] = useState(6), [n, setN] = useState(1.3), [c, setC] = useState(5), k = c / 100, V1 = 1 + k, V2 = V1 * r ** (-1 / n), V4 = k * r ** (1 / n), ev = V1 - V4, T2 = 288 * r ** ((n - 1) / n);
  const pts = [...seg((s) => { const v = V1 + (V2 - V1) * s; return [v, (V1 / v) ** n]; }), ...seg((s) => [V2 + (k - V2) * s, r]), ...seg((s) => { const v = k + (V4 - k) * s; return [v, r * (k / v) ** n]; }), ...seg((s) => [V4 + (V1 - V4) * s, 1])];
  return <Grid tip="Raise the pressure ratio and watch point 4 slide right. Air left in the clearance space must expand before fresh air can enter, so less is drawn in. That is why high pressures use several stages."
    left={<><Slider label="Pressure ratio" value={r} min={2} max={15} step={0.5} onChange={setR} show={num(r)} /><Slider label="Polytropic index n" value={n} min={1.05} max={1.4} step={0.05} onChange={setN} show={num(n)} /><Slider label="Clearance, % of swept volume" value={c} min={1} max={12} step={1} onChange={setC} show={`${c}%`} /><Bigs><Big v={`${num(ev * 100, 3)}%`} t="volumetric efficiency" /><Big v={`${num(T2, 3)} K`} t="delivery temperature from 288 K" /></Bigs></>}
    right={<Loop pts={pts} vmax={V1 * 1.06} label="Pressure–volume diagram of the compressor with the piston moving below it" names={[[V1, 1, '1'], [V2, r, '2'], [k, r, '3'], [V4, 1, '4']]} />} />;
}
export function EngineLab() {
  const [k, setK] = useState<'otto' | 'diesel'>('otto'), [ro, setRo] = useState(8), [rd, setRd] = useState(18), [be, setBe] = useState(2), g = 1.4, o = k === 'otto', r = o ? ro : rd, v2 = 1 / r, p2 = r ** g, p3 = o ? p2 * 2.2 : p2, v3 = o ? v2 : be * v2, p4 = p3 * v3 ** g, eta = o ? 1 - r ** (1 - g) : 1 - (r ** (1 - g) * (be ** g - 1)) / (g * (be - 1));
  const pts = [...seg((s) => { const v = 1 + (v2 - 1) * s; return [v, v ** -g]; }), ...seg((s) => (o ? [v2, p2 + (p3 - p2) * s] : [v2 + (v3 - v2) * s, p2]), 20), ...seg((s) => { const v = v3 + (1 - v3) * s; return [v, p3 * (v3 / v) ** g]; }), ...seg((s) => [1, p4 + (1 - p4) * s], 12)];
  return <Grid tip="Raise the compression ratio in both engines: efficiency climbs, but more slowly each time. Then raise the diesel cut-off ratio. Burning for longer gives more work and a lower efficiency."
    left={<><Segmented label="Cycle" value={k} onChange={setK} options={[{ v: 'otto', t: 'Otto (petrol)' }, { v: 'diesel', t: 'Diesel' }]} /><Slider label="Compression ratio" value={r} min={o ? 5 : 12} max={o ? 12 : 22} step={0.5} onChange={o ? setRo : setRd} show={num(r)} />{!o && <Slider label="Cut-off ratio β" value={be} min={1.2} max={4} step={0.1} onChange={setBe} show={num(be)} />}<Bigs><Big v={`${num(eta * 100, 3)}%`} t="air-standard efficiency" /><Big v={o ? 'constant volume' : 'constant pressure'} t="heat goes in at" /></Bigs><p className="text-soft">1–2 compress, 2–3 burn, 3–4 power stroke, 4–1 exhaust heat leaves. The shaded area is the work.</p></>}
    right={<Loop pts={pts} vmax={1.06} label={`${o ? 'Otto' : 'Diesel'} cycle on a pressure–volume diagram with the piston moving below it`} names={[[1, 1, '1'], [v2, p2, '2'], [v3, p3, '3'], [1, p4, '4']]} />} />;
}

/* ---- refrigerator ---- */
const PARTS = [['Evaporator', 'Cold liquid boils here and takes heat **from the cold room**. This is the useful cooling, $q_L = h_1 - h_4$.'], ['Compressor', 'The only part you pay for. It raises the pressure so the vapour becomes hotter than the kitchen. Work $w = h_2 - h_1$.'], ['Condenser', 'Hot vapour turns back to liquid and gives heat **to the room**: the cooling and the work together, $q_H = h_2 - h_3$.'], ['Throttle', 'A narrow valve. The pressure drops, part of the liquid flashes to vapour and it all turns cold. No heat, no work: $h_4 = h_3$.']];
export function FridgeLab() {
  const [w, setW] = useState(36.5), [i, setI] = useState(0), q = 148.2;
  return <Grid tip="Follow the four parts in order. Then reduce the compressor work and see the COP rise. The heat pump always scores exactly 1 more than the refrigerator, because the work ends up as heat too."
    left={<><Segmented label="Part" value={String(i)} onChange={(v) => setI(Number(v))} options={PARTS.map(([t], k) => ({ v: String(k), t }))} /><p className="min-h-24" aria-live="polite"><Rich t={PARTS[i][1]} /></p><Slider label="Compressor work" value={w} min={20} max={80} step={0.5} onChange={setW} show={`${num(w)} kJ/kg`} /><Bigs><Big v={num(q / w, 3)} t="COP as a refrigerator" /><Big v={num(q / w + 1, 3)} t="COP as a heat pump" /><Big v={`${num(q + w)} kJ/kg`} t="heat given out" /></Bigs></>}
    right={<><FlowView nodes={PARTS.map(([t], k) => ({ t, on: k === i }))} states={['1', '2', '3', '4']} /><p className="text-center text-sm text-soft">Cooling fixed at 148.2 kJ/kg, from the R-134a example.</p></>} />;
}

/* ---- moist air ---- */
const Psat = (T: number) => 0.61121 * Math.exp((18.678 - T / 234.5) * (T / (257.14 + T)));
export function AirLab() {
  const [T, setT] = useState(25), [phi, setPhi] = useState(75), [cool, setCool] = useState(12), P = 100, om = (p: number) => (0.622 * p) / (P - p), Pv = (phi / 100) * Psat(T), w = om(Pv), sat = (x: number) => 1000 * om(Psat(x)), Tc = Math.min(cool, T), w2 = Math.min(w, om(Psat(Tc))), wet = w - w2;
  let dp = T; while (dp > -5 && Psat(dp) > Pv) dp -= 0.05;
  return <Grid tip="Lower the cooling temperature slowly. Until the dew point, nothing condenses and ω stays the same. Below it, the point slides down the saturation curve and water drips out. That is how an air conditioner dries air."
    left={<><Slider label="Air temperature" value={T} min={10} max={40} step={1} onChange={setT} show={`${T} °C`} /><Slider label="Relative humidity" value={phi} min={10} max={100} step={5} onChange={setPhi} show={`${phi}%`} /><Slider label="Cool it to" value={Tc} min={2} max={T} step={1} onChange={setCool} show={`${Tc} °C`} /><Bigs><Big v={`${num(w * 1000, 3)} g/kg`} t="water vapour per kg of dry air, ω" /><Big v={`${num(dp, 3)} °C`} t="dew point" /><Big v={`${num(1.005 * T + w * (2500.9 + 1.82 * T), 3)} kJ/kg`} t="enthalpy h" /><Big v={wet > 1e-6 ? `${num(wet * 1000, 3)} g/kg` : 'none'} t="water that drips out" /></Bigs></>}
    right={<><PlotView live xl="temperature (°C)" yl="ω (g/kg)" y={[0, 32]} curves={[{ role: 'known', label: undefined, pts: line(sat, 0, 40).filter((p) => p[1] <= 32) }, { role: 'answer', pts: Tc >= dp ? [[T, w * 1000], [Tc, w * 1000]] : [[T, w * 1000], [dp, w * 1000], ...line(sat, dp, Tc, 20)] }, { role: 'ghost', dash: true, pts: [[0, 0], [40, 0]] }]} marks={[{ x: T, y: w * 1000, t: 'start' }, { x: Tc, y: w2 * 1000, t: 'cooled', role: 'answer', below: true }]} ticks={{ x: [[10, '10'], [20, '20'], [30, '30'], [40, '40']], y: [[10, '10'], [20, '20'], [30, '30']] }} /><p className="text-center text-sm text-soft">The curve is 100% relative humidity, from an approximate formula at 100 kPa. In a question, use the table values you are given.</p></>} />;
}
