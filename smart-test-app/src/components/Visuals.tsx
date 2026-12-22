/** SVG diagrams that show the mechanics. All motion is a tween between two real states of the problem. */
import { useId } from 'react';
import { analyseTorque, crankAngle, crankFactor, crankResultant, rad, type CrankKind, type Seg } from '../engine/mechanics';
import { num } from '../engine/format';
import type { ShaftPlane, Visual, VisVec } from '../content/types';
import { useTween, type Nums } from './useTween';
import { FlowView, LeverView, PlotView, SmdView } from './Visuals2';

const ROLE = { known: 'var(--kn)', unknown: 'var(--un)', answer: 'var(--an)', ghost: 'var(--soft)' };
function Arrow({ x1, y1, x2, y2, c, w = 3, dash }: { x1: number; y1: number; x2: number; y2: number; c: string; w?: number; dash?: boolean }) {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1.5) return <circle cx={x1} cy={y1} r={3} fill={c} />;
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L, h = Math.min(11, L * 0.5), b = h * 0.45;
  return <g><line x1={x1} y1={y1} x2={x2 - ux * h * 0.8} y2={y2 - uy * h * 0.8} stroke={c} strokeWidth={w} strokeDasharray={dash ? '6 5' : undefined} strokeLinecap="round" /><polygon points={`${x2},${y2} ${x2 - ux * h - uy * b},${y2 - uy * h + ux * b} ${x2 - ux * h + uy * b},${y2 - uy * h - ux * b}`} fill={c} /></g>;
}
const Frame = ({ w, h, label, children }: { w: number; h: number; label: string; children: React.ReactNode }) => <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="mx-auto block h-auto w-full" style={{ maxWidth: w * 1.35 }}>{children}</svg>;

/* ---- vector diagram ---- */
function VecView({ vectors, chain }: { vectors: VisVec[]; chain?: boolean }) {
  const W = 420, H = 300, t: Nums = {}, from: Nums = {};
  let cx = 0, cy = 0; const xs = [0], ys = [0];
  vectors.forEach((v) => {
    const vx = v.mag * Math.cos(rad(v.ang)), vy = v.mag * Math.sin(rad(v.ang)), sx = chain ? cx : 0, sy = chain ? cy : 0;
    t[v.id + 'a'] = v.ang; if (v.fromAng !== undefined) from[v.id + 'a'] = v.fromAng; t[v.id + 'x'] = sx; t[v.id + 'y'] = sy; from[v.id + 'x'] = sx; from[v.id + 'y'] = sy; t[v.id + 'g'] = 1; from[v.id + 'g'] = 0;
    xs.push(sx, sx + vx); ys.push(sy, sy + vy); cx += vx; cy += vy;
  });
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = Math.min((W - 170) / Math.max(x1 - x0, 1e-9), (H - 100) / Math.max(y1 - y0, 1e-9), chain ? Infinity : 105 / Math.max(...vectors.map((v) => v.mag)));
  t.ox = W / 2 - ((x0 + x1) / 2) * k; t.oy = H / 2 + ((y0 + y1) / 2) * k;
  const s = useTween(t, from);
  // Labels sit outside the polygon and are painted after all arrows.
  let ex = 0, ey = 0; const tips = vectors.map((v) => [ex += v.mag * Math.cos(rad(v.ang)), ey += v.mag * Math.sin(rad(v.ang))]), gx = tips.reduce((q, p) => q + p[0], 0) / tips.length, gy = tips.reduce((q, p) => q + p[1], 0) / tips.length;
  // Magnitudes are already in problem units; k rescales them to pixels.
  return (
    <Frame w={W} h={H} label={`Vector diagram: ${vectors.map((v) => `${v.label} at ${Math.round(((v.ang % 360) + 360) % 360)} degrees`).join(', ')}`}>
      <g stroke="var(--line)" strokeWidth={1.5}><line x1={14} x2={W - 14} y1={s.oy} y2={s.oy} /><line y1={14} y2={H - 14} x1={s.ox} x2={s.ox} /></g>
      <g fontSize={12} opacity={0.75}><text x={W - 12} y={s.oy - 6} textAnchor="end">0°</text><text x={s.ox + 6} y={22}>90°</text><text x={12} y={s.oy - 6}>180°</text><text x={s.ox + 6} y={H - 12}>270°</text></g>
      {(['arrow', 'label'] as const).map((layer) => vectors.map((v, i) => {
        const a = rad(s[v.id + 'a']), L = v.mag * k * s[v.id + 'g'], X = s.ox + s[v.id + 'x'] * k, Y = s.oy - s[v.id + 'y'] * k, X2 = X + L * Math.cos(a), Y2 = Y - L * Math.sin(a), c = ROLE[v.role];
        const mx = tips[i][0] - (v.mag * Math.cos(rad(v.ang))) / 2 - gx, my = tips[i][1] - (v.mag * Math.sin(rad(v.ang))) / 2 - gy, out = -Math.sin(a) * mx + Math.cos(a) * my < -1e-9 ? -1 : 1, nx = -Math.sin(a) * out, ny = -Math.cos(a) * out;
        const lx = chain ? (X + X2) / 2 + nx * 13 : X2 + Math.cos(a) * 10, ly = chain ? (Y + Y2) / 2 + ny * 13 + 4 : Y2 - Math.sin(a) * 14 + 4;
        const side = chain ? nx : Math.cos(a);
        return layer === 'arrow' ? <Arrow key={v.id} x1={X} y1={Y} x2={X2} y2={Y2} c={c} w={v.role === 'ghost' ? 2.5 : 3.5} dash={v.role === 'ghost'} /> : v.mag > 1e-9 && <text key={v.id} x={lx} y={ly} fontSize={13} fontWeight={650} strokeWidth={5} strokeLinejoin="round" style={{ fill: c, stroke: 'var(--panel)', paintOrder: 'stroke' }} textAnchor={Math.abs(side) < 0.35 ? 'middle' : side > 0 ? 'start' : 'end'}>{v.label}</text>;
      }))}
      <circle cx={s.ox} cy={s.oy} r={4} fill="var(--ink)" />
    </Frame>
  );
}

/* ---- shaft side view ---- */
function ShaftView({ planes, from, highlight = [] }: { planes: ShaftPlane[]; from?: string; highlight?: string[] }) {
  const W = 520, loads = planes.some((p) => p.load), dims = planes.filter((p) => p.id !== from && (highlight.includes(p.id) || (p.kind === 'bearing' && planes.find((q) => q.id === from)?.kind === 'bearing'))), H = Math.max(250, from && !loads ? 200 + dims.length * 17 : 0);
  const lo = Math.min(...planes.map((p) => p.x)), hi = Math.max(...planes.map((p) => p.x)), X = (x: number) => 44 + ((x - lo) / (hi - lo)) * (W - 88), y = 118;
  const ref = planes.find((p) => p.id === from);
  return (
    <Frame w={W} h={H} label={`Shaft with planes ${planes.map((p) => `${p.id} at ${num(p.x - lo)} m`).join(', ')}`}>
      <rect x={16} y={y - 5} width={W - 32} height={10} rx={3} fill="var(--soft)" opacity={0.55} />
      {planes.map((p) => {
        if (p.kind === 'ref') return <g key={p.id}><line x1={X(p.x)} x2={X(p.x)} y1={34} y2={y + 60} stroke="var(--cv)" strokeWidth={2} strokeDasharray="8 4 2 4" /><text x={X(p.x)} y={26} textAnchor="middle" fontSize={12.5} fontWeight={650} style={{ fill: 'var(--cv)' }}>middle plane</text></g>;
        const on = highlight.includes(p.id), c = on ? 'var(--kn)' : 'var(--soft)', x = X(p.x);
        return <g key={p.id} style={{ transition: 'opacity .4s' }} opacity={highlight.length && !on && p.kind !== 'bearing' ? 0.55 : 1}>
          {p.kind === 'bearing' ? <g stroke={on ? 'var(--un)' : 'var(--ink)'} strokeWidth={2} fill="var(--raise)">{[y - 22, y + 8].map((yy) => <g key={yy}><rect x={x - 8} y={yy} width={16} height={14} /><path d={`M${x - 8} ${yy}l16 14m0-14l-16 14`} /></g>)}</g>
            : <rect x={p.kind === 'motor' ? x - 38 : x - 7} y={y - (p.kind === 'motor' ? 34 : 50)} width={p.kind === 'motor' ? 76 : 14} height={p.kind === 'motor' ? 68 : 100} rx={p.kind === 'motor' ? 8 : 3} fill={c} style={{ transition: 'fill .4s' }} />}
          <text x={x} y={p.kind === 'bearing' ? y - 32 : y - 58} textAnchor="middle" fontSize={16} fontWeight={700} style={{ fill: p.kind === 'bearing' ? 'var(--un)' : 'var(--ink)' }}>{p.id}</text>
          {p.note && <text x={x} y={y - 78} textAnchor="middle" fontSize={12.5} fontWeight={600} style={{ fill: 'var(--kn)' }}>{p.note}</text>}
          {p.load && <g><Arrow x1={x} y1={y + 54} x2={x} y2={y + 88} c="var(--kn)" /><text x={x} y={y + 104} textAnchor="middle" fontSize={12.5}>{num(p.load)}g N</text></g>}
        </g>;
      })}
      {ref && !loads && dims.map((p, i) => { const yy = y + 64 + i * 17, a = X(ref.x), b = X(p.x); return <g key={p.id}><line x1={a} x2={b} y1={yy} y2={yy} stroke="var(--cv)" strokeWidth={1.5} /><path d={`M${b} ${yy - 4}v8M${a} ${yy - 4}v8`} stroke="var(--cv)" strokeWidth={1.5} /><text x={(a + b) / 2} y={yy - 3} fontSize={12} textAnchor="middle" style={{ fill: 'var(--cv)' }} paintOrder="stroke" stroke="var(--panel)" strokeWidth={4}>{num(ref.kind === 'ref' ? p.x - ref.x : Math.abs(p.x - ref.x))} m</text></g>; })}
      {!ref && !loads && planes.filter((p) => p.kind !== 'ref').slice(1).map((p, i) => <text key={p.id} x={(X(p.x) + X(planes[i].x)) / 2} y={y + 74} fontSize={12} textAnchor="middle" opacity={0.85}>{num(p.x - planes[i].x)} m</text>)}
    </Frame>
  );
}

/* ---- torque diagram ---- */
function TorqueView({ segs, type, mean, shade, energy, axis = 't' }: { axis?: 't' | 'pi'; segs: Seg[]; type: 1 | 2; mean?: boolean; shade?: 'work' | 'lobes'; energy?: boolean }) {
  const a = analyseTorque(segs, type), W = 540, H = 270, L = 54, R = 72, id = useId();
  const vals = [0, a.mean, ...segs.flatMap((s) => [s.T0, s.T1])], hi = Math.max(...vals), lo = Math.min(...vals);
  const X = (t: number) => L + (t / a.T) * (W - L - R), Y = (T: number) => 22 + ((hi - T) / (hi - lo)) * (H - 74);
  const s = useTween({ m: mean ? 1 : 0, sh: shade ? 1 : 0, e: energy ? 1 : 0 }, { m: 0, sh: 0, e: 0 });
  let t = 0; const pts: [number, number][] = [], starts: number[] = [];
  segs.forEach((g) => { starts.push(t); pts.push([t, g.T0], [t + g.dt, g.T1]); t += g.dt; });
  const at = (i: number, tt: number) => { const g = segs[i]; return g.T0 + ((g.T1 - g.T0) * (tt - starts[i])) / g.dt; };
  const under = (t0: number, t1: number, base: number) => {
    const p: string[] = [`${X(t0)},${Y(base)}`];
    segs.forEach((g, i) => { const u = Math.max(t0, starts[i]), v = Math.min(t1, starts[i] + g.dt); if (v - u > 1e-9) p.push(`${X(u)},${Y(at(i, u))}`, `${X(v)},${Y(at(i, v))}`); });
    return [...p, `${X(t1)},${Y(base)}`].join(' ');
  };
  const ticks = [...new Set([...segs.flatMap((g) => [g.T0, g.T1]), 0])].sort((p, q) => q - p).filter((v, i, r) => i === 0 || Y(v) - Y(r[i - 1]) > 11);
  // energy strip
  const E0 = H + 18, EH = 112, eY = (e: number) => E0 + 32 + ((a.max - e) / (a.max - a.min || 1)) * (EH - 52);
  const curve: string[] = []; if (energy) { let e = 0; const n = 200, dt = a.T / n; for (let i = 0; i <= n; i++) { curve.push(`${X(i * dt)},${eY(e)}`); const mid = (i + 0.5) * dt, k = segs.findIndex((g, j) => mid <= starts[j] + g.dt + 1e-9); if (k >= 0) e += (type === 1 ? 1 : -1) * (at(k, mid) - a.mean) * dt; } }
  return (
    <Frame w={W} h={energy ? H + EH + 34 : H} label={`Torque against time. Cycle ${num(a.T)} ${axis === 'pi' ? 'pi rad' : 's'}${mean ? `, mean torque ${num(a.mean)} N m` : ''}`}>
      <defs><pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="var(--kn)" opacity=".14" /><line y2="7" stroke="var(--kn)" strokeWidth="2.4" opacity=".55" /></pattern></defs>
      {shade === 'work' && <polygon points={under(0, a.T, 0)} fill={`url(#${id})`} opacity={s.sh} />}
      {shade === 'lobes' && a.lobes.map((l, i) => { const m = (l.t0 + l.t1) / 2, k = Math.max(0, segs.findIndex((g, j) => m <= starts[j] + g.dt)); return <g key={i} opacity={s.sh}><polygon points={under(l.t0, l.t1, a.mean)} fill={l.sign > 0 ? 'var(--an)' : 'var(--un)'} opacity={0.32} /><text x={X(m)} y={(Y(at(k, m)) + Y(a.mean)) / 2 + 5} textAnchor="middle" fontSize={14} fontWeight={700} style={{ fill: l.sign > 0 ? 'var(--an)' : 'var(--un)' }}>{l.sign > 0 ? '+' : '−'}{String.fromCharCode(97 + i)}</text></g>; })}
      <line x1={L} x2={L} y1={10} y2={H - 44} stroke="var(--ink)" strokeWidth={1.5} /><line x1={L} x2={W - 22} y1={Y(0)} y2={Y(0)} stroke="var(--ink)" strokeWidth={1.5} />
      <text x={L + 6} y={16} fontSize={12.5}>T (N·m)</text><text x={W - 20} y={Y(0) - 7} fontSize={12.5} textAnchor="end">{axis === 'pi' ? 'θ' : 't (s)'}</text>
      {ticks.map((v) => <text key={v} x={L - 7} y={Y(v) + 4} fontSize={12} textAnchor="end">{num(v)}</text>)}
      <polyline points={pts.map(([p, q]) => `${X(p)},${Y(q)}`).join(' ')} fill="none" stroke="var(--act)" strokeWidth={3} strokeLinejoin="round" />
      {segs.map((g, i) => <g key={i}><line x1={X(starts[i])} x2={X(starts[i])} y1={Y(hi)} y2={H - 26} stroke="var(--line)" strokeDasharray="4 4" /><text x={X(starts[i] + g.dt / 2)} y={H - 26} fontSize={12} textAnchor="middle">{axis === 'pi' ? `${g.dt === 1 ? '' : num(g.dt)}π` : num(g.dt)}</text></g>)}
      {mean && <g opacity={s.m}><line x1={L} x2={L + (W - L - R) * s.m} y1={Y(a.mean)} y2={Y(a.mean)} stroke="var(--un)" strokeWidth={2.5} strokeDasharray="9 5" /><text x={W - R + 4} y={Y(a.mean) + 4} fontSize={12.5} fontWeight={700} style={{ fill: 'var(--un)' }}>mean {num(a.mean)}</text></g>}
      {(shade === 'lobes' || energy) && a.energy.map((p) => <text key={p.name} x={X(p.t) + (p.t === 0 ? 9 : p.t === a.T ? -9 : 0)} y={Y(a.mean) - 6} fontSize={12} fontWeight={700} textAnchor="middle" paintOrder="stroke" stroke="var(--panel)" strokeWidth={3}>{p.name}</text>)}
      {energy && <g opacity={s.e}><text x={L} y={E0 - 2} fontSize={12.5} fontWeight={650}>Energy stored in the flywheel</text><line x1={L} x2={W - R} y1={eY(0)} y2={eY(0)} stroke="var(--line)" /><text x={L - 7} y={eY(0) + 4} textAnchor="end" fontSize={12}>U</text>
        <polyline points={curve.join(' ')} fill="none" stroke="var(--cv)" strokeWidth={2.5} />
        {a.energy.map((p) => { const top = p.e === a.max, bot = p.e === a.min; return <g key={p.name}><circle cx={X(p.t)} cy={eY(p.e)} r={4.5} fill={top ? 'var(--an)' : bot ? 'var(--un)' : 'var(--cv)'} />{(top || bot) && <text x={X(p.t)} y={eY(p.e) + (top ? -8 : 18)} fontSize={12} fontWeight={700} textAnchor={p.t === 0 ? 'start' : 'middle'} style={{ fill: top ? 'var(--an)' : 'var(--un)' }}>{p.name} {top ? 'max' : 'min'}</text>}</g>; })}</g>}
    </Frame>
  );
}

/* ---- engine cranks ---- */
const KIND: Record<CrankKind, string> = { PD: 'Primary direct', PR: 'Primary reverse', SD: 'Secondary direct', SR: 'Secondary reverse' };
export function CrankView({ phis, theta, n, kind, live }: { phis: number[]; theta: number; n: number; kind: CrankKind | 'layout'; live?: boolean }) {
  const t: Nums = { th: theta }; if (kind !== 'layout') phis.forEach((p, i) => (t['c' + i] = crankAngle(kind, p, theta)));
  const tw = useTween(t, {}, 800), s = live ? t : tw;
  const at = (cx: number, cy: number, a: number, r: number): [number, number] => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))];
  if (kind === 'layout') {
    const W = 340, H = 300, cx = 170, cy = phis.length < 3 ? 190 : 150, r = 30, l = Math.min(n, 3.2) * r, pin = at(cx, cy, s.th, r);
    return <Frame w={W} h={H} label={`Engine with ${phis.length} cylinder lines, crank at ${Math.round(theta)} degrees`}>
      {phis.map((p) => { const d = rad(s.th - p), q = r * Math.cos(d) + Math.sqrt(l * l - (r * Math.sin(d)) ** 2), [px, py] = at(cx, cy, p, q), [ex, ey] = at(cx, cy, p, 143); return <g key={p}><line x1={cx} y1={cy} x2={ex} y2={ey} stroke="var(--line)" strokeDasharray="8 4 2 4" strokeWidth={1.5} /><line x1={pin[0]} y1={pin[1]} x2={px} y2={py} stroke="var(--soft)" strokeWidth={3.5} /><g transform={`translate(${px} ${py}) rotate(${p})`}><path d="M-15 -20V20M15 -20V20" stroke="var(--ink)" strokeWidth={2.5} /><rect x={-12} y={-11} width={24} height={22} rx={3} fill="var(--kn)" /></g></g>; })}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--soft)" strokeDasharray="4 4" /><line x1={cx} y1={cy} x2={pin[0]} y2={pin[1]} stroke="var(--un)" strokeWidth={8} strokeLinecap="round" /><circle cx={cx} cy={cy} r={5} fill="var(--ink)" /><circle cx={pin[0]} cy={pin[1]} r={4} fill="var(--raise)" stroke="var(--un)" strokeWidth={2} />
      {phis.length < 3 && phis.map((p) => p !== 0 && <text key={p} x={cx + (p > 0 ? 34 : -34)} y={cy - 66} fontSize={13} textAnchor="middle">60°</text>)}
      <path d={`M${cx + 48} ${cy + 28}a56 56 0 0 1 -22 24`} stroke="var(--act)" strokeWidth={2.5} fill="none" /><path d={`M${cx + 18} ${cy + 55}l11 -9l1 11z`} fill="var(--act)" /><text x={cx + 54} y={cy + 52} fontSize={14} fontStyle="italic" style={{ fill: 'var(--act)' }}>ω</text>
    </Frame>;
  }
  const W = 500, H = 292, cx = 135, cy = 145, R = 92, f = crankFactor(kind, n), res = crankResultant(kind, phis, theta, n), m = Math.hypot(res.x, res.y), scale = 82 / Math.max(phis.length * f, 1e-9);
  const groups = new Map<number, number[]>(); phis.forEach((p, i) => { const a = ((Math.round(crankAngle(kind, p, theta)) % 360) + 360) % 360; groups.set(a, [...(groups.get(a) ?? []), i + 1]); });
  return <Frame w={W} h={H} label={`${KIND[kind]} cranks with resultant ${num(m)} m r omega squared`}>
    <text x={cx} y={20} textAnchor="middle" fontSize={14} fontWeight={650}>{KIND[kind]} cranks</text><text x={365} y={20} textAnchor="middle" fontSize={14} fontWeight={650}>Resultant</text>
    <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--line)" strokeWidth={1.5} /><circle cx={365} cy={cy} r={R} fill="none" stroke="var(--line)" strokeWidth={1.5} />
    {phis.map((p) => { const [x, y] = at(cx, cy, p, R + 5); return <line key={p} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--line)" strokeDasharray="8 4 2 4" />; })}
    {phis.map((_, i) => { const [x, y] = at(cx, cy, s['c' + i], 70); return <Arrow key={i} x1={cx} y1={cy} x2={x} y2={y} c="var(--kn)" />; })}
    {[...groups].map(([a, ids]) => { const [x, y] = at(cx, cy, a, R + 13); return <text key={a} x={x} y={y + 5} fontSize={12.5} fontWeight={700} textAnchor="middle" style={{ fill: 'var(--kn)' }}>{ids.length > 4 ? `×${ids.length}` : ids.join(',')}</text>; })}
    {m > 1e-9 ? <Arrow x1={365} y1={cy} x2={365 + res.x * scale} y2={cy - res.y * scale} c="var(--an)" w={6} /> : <circle cx={365} cy={cy} r={6} fill="var(--an)" />}
    <text x={365} y={H - 8} textAnchor="middle" fontSize={14} fontWeight={700} style={{ fill: 'var(--an)' }}>{m > 1e-9 ? `${num(m, 3)} × mrω²` : 'zero: balanced'}</text><text x={cx} y={H - 8} textAnchor="middle" fontSize={12.5}>numbers = cylinder</text>
  </Frame>;
}

export function WheelView({ mr, f, spin = 3, size = 1 }: { mr: string; f: string; spin?: number; size?: number }) {
  return <Frame w={380} h={300} label={`Rotating disc with an off-centre mass. ${mr}. ${f}`}>
    <circle cx={190} cy={128} r={86} fill="var(--raise)" stroke="var(--soft)" strokeWidth={3} />
    <g className="spin" style={{ ['--dur' as string]: `${spin}s`, ['--cx' as string]: '190px', ['--cy' as string]: '128px' }}>
      <line x1={190} y1={128} x2={246} y2={128} stroke="var(--kn)" strokeWidth={2} strokeDasharray="4 4" /><circle cx={246} cy={128} r={9 + 8 * size} fill="var(--kn)" /><Arrow x1={262} y1={128} x2={318} y2={128} c="var(--un)" w={5} />
      <path d="M128 128a62 62 0 0 1 30 -53M128 128a62 62 0 0 0 30 53" fill="none" stroke="var(--line)" strokeWidth={5} />
    </g><circle cx={190} cy={128} r={9} fill="var(--ink)" />
    <text x={180} y={290} textAnchor="end" fontSize={15} fontWeight={650} style={{ fill: 'var(--kn)' }}>{mr}</text><text x={200} y={290} fontSize={15} fontWeight={650} style={{ fill: 'var(--un)' }}>{f}</text>
  </Frame>;
}
function EngineView({ planes }: { planes: { name: string; crank: number; F: number }[] }) {
  const W = 480, X = (i: number) => 60 + (i * (W - 120)) / (planes.length - 1), m = Math.max(...planes.map((p) => Math.abs(p.F))), s = useTween({ g: 1 }, { g: 0 }, 900);
  return <Frame w={W} h={250} label={planes.map((p) => `Plane ${p.name} ${num(p.F)} newtons`).join(', ')}>
    <rect x={24} y={121} width={W - 48} height={8} rx={3} fill="var(--soft)" opacity={0.6} /><line x1={W / 2} x2={W / 2} y1={14} y2={236} stroke="var(--cv)" strokeDasharray="8 4 2 4" /><text x={W / 2 + 5} y={246} fontSize={11.5} style={{ fill: 'var(--cv)' }}>middle plane</text>
    {planes.map((p, i) => { const L = (p.F / m) * 74 * s.g, up = p.F > 0; return <g key={p.name}><Arrow x1={X(i)} y1={125} x2={X(i)} y2={125 - L} c={up ? 'var(--kn)' : 'var(--un)'} w={5} /><text x={X(i) + 7} y={up ? 146 : 114} fontSize={14} fontWeight={700}>{p.name}</text><text x={X(i)} y={125 - L + (up ? -9 : 19)} fontSize={12.5} fontWeight={650} textAnchor="middle" paintOrder="stroke" stroke="var(--panel)" strokeWidth={4}>{num(Math.abs(p.F))} N</text><text x={X(i) - 7} y={up ? 146 : 114} fontSize={11.5} textAnchor="end" opacity={0.8}>{p.crank}°</text></g>; })}
  </Frame>;
}
export function DiscView({ r, t }: { r: number; t: number }) {
  const s = useTween({ R: Math.min(98, 98 * Math.min(1, r / 0.4)), k: t / r }), R = s.R, w = R * s.k;
  return <Frame w={460} h={250} label={`Flywheel disc radius ${num(r)} m, thickness ${num(t)} m`}>
    <circle cx={140} cy={120} r={R} fill="var(--kn)" opacity={0.25} stroke="var(--kn)" strokeWidth={3} /><circle cx={140} cy={120} r={6} fill="var(--ink)" /><Arrow x1={140} y1={120} x2={140 + R} y2={120} c="var(--an)" /><text x={140 + R / 2} y={112} textAnchor="middle" fontSize={14} fontWeight={700} style={{ fill: 'var(--an)' }}>r</text>
    <rect x={340 - w / 2} y={120 - R} width={w} height={2 * R} fill="var(--kn)" opacity={0.25} stroke="var(--kn)" strokeWidth={3} /><line x1={280} x2={400} y1={120} y2={120} stroke="var(--ink)" strokeWidth={5} opacity={0.6} /><text x={340 + w / 2 + 8} y={120 - R + 14} fontSize={14} fontWeight={700} style={{ fill: 'var(--an)' }}>t</text>
    <text x={140} y={242} textAnchor="middle" fontSize={14} fontWeight={650}>r = {num(r)} m</text><text x={340} y={242} textAnchor="middle" fontSize={14} fontWeight={650}>t = {num(t)} m</text>
  </Frame>;
}
export function VisualView({ v }: { v: Visual }) {
  return <figure className="m-0">{v.k === 'vec' ? <VecView {...v} /> : v.k === 'shaft' ? <ShaftView {...v} /> : v.k === 'torque' ? <TorqueView {...v} /> : v.k === 'crank' ? <CrankView {...v} /> : v.k === 'wheel' ? <WheelView {...v} /> : v.k === 'engine' ? <EngineView {...v} /> : v.k === 'plot' ? <PlotView {...v} /> : v.k === 'lever' ? <LeverView {...v} /> : v.k === 'smd' ? <SmdView {...v} /> : v.k === 'flow' ? <FlowView {...v} /> : <DiscView {...v} />}{v.caption && <figcaption className="mt-1 text-center text-sm text-soft">{v.caption}</figcaption>}</figure>;
}
