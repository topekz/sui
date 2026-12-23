/** Diagrams for vibration, differential equations and thermodynamics: graphs, levers, spring systems and plant layouts. */
import { useEffect, useRef, useState } from 'react';
import type { LeverItem, Visual } from '../content/types';

const ROLE = { known: 'var(--kn)', unknown: 'var(--un)', answer: 'var(--an)', ghost: 'var(--soft)' };
export const Frame = ({ w, h, label, children }: { w: number; h: number; label: string; children: React.ReactNode }) => <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="mx-auto block h-auto w-full" style={{ maxWidth: w * 1.35 }}>{children}</svg>;
type V<K extends Visual['k']> = Omit<Extract<Visual, { k: K }>, 'k' | 'caption'>;

/** Seconds since mount, restarting every `loop` seconds. Stays at 0 when the viewer asked for reduced motion. */
export function useClock(loop: number) {
  const [t, setT] = useState(0), t0 = useRef(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let id = 0; t0.current = performance.now();
    const f = (n: number) => { setT(((n - t0.current) / 1000) % loop); id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f); return () => cancelAnimationFrame(id);
  }, [loop]);
  return t;
}
/** Free response after release from rest at x = 1. */
const decay = (t: number, z: number, w: number) => { const e = Math.exp(-z * w * t), q = Math.sqrt(Math.abs(1 - z * z)) * w; return Math.abs(1 - z) < 1e-6 ? e * (1 + w * t) : z < 1 ? e * (Math.cos(q * t) + ((z * w) / q) * Math.sin(q * t)) : e * (Math.cosh(q * t) + ((z * w) / q) * Math.sinh(q * t)); };

/** `live`: drawn at once, for graphs that follow a slider. */
export function PlotView({ curves, marks = [], xl, yl, y, ticks, live }: V<'plot'> & { live?: boolean }) {
  const W = 480, H = 300, L = 46, R = 20, T = 22, B = 40, all = curves.flatMap((c) => c.pts).concat(marks.map((m) => [m.x, m.y]));
  const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), a = y?.[0] ?? Math.min(...all.map((p) => p[1])), b = y?.[1] ?? Math.max(...all.map((p) => p[1])), pad = y ? 0 : (b - a) * 0.08 || 1, y0 = a - pad, y1 = b + pad;
  const X = (v: number) => L + ((v - x0) / (x1 - x0 || 1)) * (W - L - R), Y = (v: number) => H - B - ((Math.min(y1, Math.max(y0, v)) - y0) / (y1 - y0)) * (H - T - B), zero = y0 < 0 && y1 > 0 ? Y(0) : H - B;
  return <Frame w={W} h={H} label={`Graph of ${yl} against ${xl}${curves.some((c) => c.label) ? `: ${curves.map((c) => c.label).filter(Boolean).join(', ')}` : ''}`}>
    <line x1={L} y1={T - 8} x2={L} y2={H - B} stroke="var(--soft)" strokeWidth={1.5} /><line x1={L} y1={zero} x2={W - 8} y2={zero} stroke="var(--soft)" strokeWidth={1.5} />
    <text x={W - 8} y={H - 6} textAnchor="end" fontSize={14} fontWeight={600}>{xl}</text><text x={L + 7} y={T} fontSize={14} fontWeight={600}>{yl}</text>
    {ticks?.x?.map(([v, t]) => <g key={t}><line x1={X(v)} x2={X(v)} y1={zero - 4} y2={zero + 4} stroke="var(--soft)" /><text x={X(v)} y={H - B + 18} textAnchor="middle" fontSize={12.5}>{t}</text></g>)}
    {ticks?.y?.map(([v, t]) => <g key={t}><line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} stroke="var(--line)" strokeDasharray="4 4" /><text x={L - 5} y={Y(v) + 4} textAnchor="end" fontSize={12.5}>{t}</text></g>)}
    {curves.map((c, i) => { const d = c.pts.map((p, k) => `${k ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(''), e = c.pts[c.pts.length - 1]; return <g key={live ? i : i + d}><path d={d} fill="none" stroke={ROLE[c.role]} strokeWidth={c.dash ? 2 : 3.2} strokeLinejoin="round" pathLength={c.dash || live ? undefined : 1} strokeDasharray={c.dash ? '7 5' : undefined} className={c.dash || live ? '' : 'draw'} style={{ animationDelay: `${i * 0.25}s` }} />{c.label && <text x={Math.min(X(e[0]), W - 6)} y={Math.max(14, Y(e[1]) - 8)} textAnchor="end" fontSize={13} fontWeight={650} style={{ fill: ROLE[c.role] }}>{c.label}</text>}</g>; })}
    {marks.map((m) => <g key={m.t + m.x}><circle cx={X(m.x)} cy={Y(m.y)} r={5} fill={ROLE[m.role ?? 'unknown']} /><text x={X(m.x) + (X(m.x) > W - 60 ? -8 : 8)} y={Y(m.y) + (m.below ? 18 : -8)} textAnchor={X(m.x) > W - 60 ? 'end' : 'start'} fontSize={14} fontWeight={700}>{m.t}</text></g>)}
  </Frame>;
}

const zig = (x: number, a: number, b: number) => { const n = 7, s = (b - a) / (n + 2); let d = `M${x} ${a}L${x} ${a + s}`; for (let i = 0; i < n; i++) d += `L${x + (i % 2 ? -8 : 8)} ${a + s * (i + 1.5)}`; return `${d}L${x} ${b - s}L${x} ${b}`; };
export const Spring = ({ x, a, b, c }: { x: number; a: number; b: number; c: string }) => <path d={zig(x, a, b)} fill="none" stroke={c} strokeWidth={2.6} strokeLinejoin="round" />;
const Damper = ({ x, a, b, c }: { x: number; a: number; b: number; c: string }) => { const m = (a + b) / 2; return <g stroke={c} strokeWidth={2.6} fill="none"><path d={`M${x} ${a}V${m}M${x - 9} ${m}H${x + 9}M${x - 13} ${m - 10}V${m + 14}H${x + 13}V${m - 10}M${x} ${m + 14}V${b}`} /></g>; };
const Wall = ({ x, y, up, w = 34 }: { x: number; y: number; up: boolean; w?: number }) => <g stroke="var(--soft)"><line x1={x - w / 2} x2={x + w / 2} y1={y} y2={y} strokeWidth={3} />{Array.from({ length: 5 }, (_, i) => <line key={i} x1={x - w / 2 + (i * w) / 4} y1={y} x2={x - w / 2 + (i * w) / 4 + (up ? 6 : -6)} y2={y + (up ? -7 : 7)} />)}</g>;

/** A pivoted lever drawn straight. It rocks by a small angle so the size of each movement can be compared. */
export function LeverView({ items, pivot = 'O', refAt, highlight }: V<'lever'>) {
  const W = 500, H = 290, y = 140, t = useClock(7), th = 0.085 * decay(t, 0.05, 4.2), xs = [0, ...items.map((i) => i.x)], x0 = Math.min(...xs), x1 = Math.max(...xs), k = (W - 130) / (x1 - x0), X = (v: number) => 62 + (v - x0) * k;
  const seen = new Map<string, number>();
  const place = (i: LeverItem) => { const id = `${i.x}${i.kind === 'mass' ? 'm' : i.kind === 'point' ? 'p' : i.up ? 'u' : 'd'}`, n = seen.get(id) ?? 0; seen.set(id, n + 1); return n; };
  const dy = (px: number) => (px - X(0)) * Math.sin(th);
  return <Frame w={W} h={H} label={`Lever pivoted at ${pivot} with ${items.map((i) => `${i.label} at ${Math.abs(i.x)} metres`).join(', ')}`}>
    <path d={`M${X(0)} ${y + 3}l-15 25h30z`} fill="var(--raise)" stroke="var(--soft)" strokeWidth={2.5} /><Wall x={X(0)} y={y + 28} up={false} w={44} /><text x={X(0)} y={y + 54} textAnchor="middle" fontSize={14} fontWeight={700}>{pivot}</text>
    {items.map((i, n) => { const s = place(i), on = highlight ? i.kind === highlight || i.label.startsWith(highlight) : true, side = X(i.x) > W - 70 ? -1 : 1, px = X(i.x) + side * s * 30, yy = y + dy(px), c = i.kind === 'spring' ? 'var(--kn)' : i.kind === 'damper' ? 'var(--cv)' : 'var(--un)', op = on ? 1 : 0.3;
      if (i.kind === 'point') return <text key={n} x={px} y={y + 24} textAnchor="middle" fontSize={15} fontWeight={700}>{i.label}</text>;
      if (i.kind === 'mass') return <g key={n} opacity={op}><rect x={px - 13} y={yy - 30 - s * 4} width={26} height={27} rx={4} fill={c} /><text x={px} y={yy - 37 - s * 18} textAnchor="middle" fontSize={13} fontWeight={650}>{i.label}</text></g>;
      const wy = i.up ? 34 : 250; return <g key={n} opacity={op}>{i.up ? (i.kind === 'spring' ? <Spring x={px} a={wy} b={yy} c={c} /> : <Damper x={px} a={wy} b={yy} c={c} />) : i.kind === 'spring' ? <Spring x={px} a={yy} b={wy} c={c} /> : <Damper x={px} a={yy} b={wy} c={c} />}<Wall x={px} y={wy} up={!!i.up} w={26} /><text x={px} y={i.up ? 18 - (s % 2) * 0 : 276 + (s % 2) * 0} textAnchor="middle" fontSize={13} fontWeight={650}>{i.label}</text></g>; })}
    <line x1={X(x0) - 6} y1={y + dy(X(x0) - 6)} x2={X(x1) + 6} y2={y + dy(X(x1) + 6)} stroke="var(--ink)" strokeWidth={7} strokeLinecap="round" />
    {refAt !== undefined && <circle cx={X(refAt)} cy={y + dy(X(refAt))} r={10} fill="none" stroke="var(--an)" strokeWidth={3.5} />}
    <circle cx={X(0)} cy={y} r={5} fill="var(--page)" stroke="var(--ink)" strokeWidth={2} />
  </Frame>;
}

/** The single equivalent mass on its spring and damper, with the motion traced beside it. */
export function SmdView({ m, kk, c, zeta, wn }: V<'smd'>) {
  const W = 500, H = 270, n = 5, wd = zeta < 1 ? wn * Math.sqrt(1 - zeta * zeta) : wn, T = (n * 2 * Math.PI) / wd, loop = 9, t = useClock(loop), s = Math.min(1, t / (loop - 1.5)) * T, A = 42, mid = 118, yy = mid - A * decay(s, zeta, wn);
  const x0 = 225, x1 = W - 12, line = Array.from({ length: 201 }, (_, i) => { const q = (i / 200) * T; return `${i ? 'L' : 'M'}${(x0 + (i / 200) * (x1 - x0)).toFixed(1)} ${(mid - A * decay(q, zeta, wn)).toFixed(1)}`; }).join('');
  return <Frame w={W} h={H} label={`Mass ${m} on spring ${kk}${c ? ` and damper ${c}` : ''}, and its displacement against time`}>
    {c ? <><Spring x={78} a={yy + 24} b={236} c="var(--kn)" /><Damper x={142} a={yy + 24} b={236} c="var(--cv)" /></> : <Spring x={110} a={yy + 24} b={236} c="var(--kn)" />}
    <rect x={56} y={yy - 24} width={108} height={48} rx={6} fill="var(--un)" /><text x={110} y={yy + 5} textAnchor="middle" fontSize={15} fontWeight={700} style={{ fill: 'var(--page)' }}>{m}</text><Wall x={110} y={236} up={false} w={150} />
    <text x={c ? 60 : 92} y={206} textAnchor="end" fontSize={13} fontWeight={650} style={{ fill: 'var(--kn)' }}>{kk}</text>{c && <text x={162} y={206} fontSize={13} fontWeight={650} style={{ fill: 'var(--cv)' }}>{c}</text>}
    <line x1={x0} x2={x1} y1={mid} y2={mid} stroke="var(--line)" strokeWidth={1.5} /><line x1={x0} x2={x0} y1={mid - 60} y2={mid + 60} stroke="var(--line)" strokeWidth={1.5} /><path d={line} fill="none" stroke="var(--act)" strokeWidth={2.4} /><circle cx={x0 + (s / T) * (x1 - x0)} cy={yy} r={6} fill="var(--un)" />
    <text x={x0 + 6} y={mid - 58} fontSize={13}>x</text><text x={x1} y={mid + 60} textAnchor="end" fontSize={13}>time</text>
  </Frame>;
}

/** Plant layout as a loop of components, with the state number between each pair. */
export function FlowView({ nodes, states }: V<'flow'>) {
  const n = nodes.length, top = Math.ceil(n / 2), W = top > 3 ? 620 : 480, H = 270, bot = n - top, w = Math.min(118, (W - 60) / top - 26), h = 52;
  const pos = nodes.map((_, i) => i < top ? [W * ((i + 0.5) / top), 62] : [W * (1 - (i - top + 0.5) / bot), 208]);
  return <Frame w={W} h={H} label={`Cycle: ${nodes.map((x) => x.t).join(', then ')}`}>
    {pos.map(([x, y], i) => { const [X, Y] = pos[(i + 1) % n], same = Math.abs(Y - y) < 1, d = Math.sign(X - x), down = Y > y, corner = !same && Math.abs(X - x) > 4, p = same ? `M${x + (d * w) / 2} ${y}H${X - (d * w) / 2}` : corner ? `M${x} ${y + (down ? h / 2 : -h / 2)}V135H${X}V${Y + (down ? -h / 2 : h / 2)}` : `M${x} ${y + (down ? h / 2 : -h / 2)}V${Y + (down ? -h / 2 : h / 2)}`, tx = same ? (x + X) / 2 : X + (down ? 14 : -14), ty = same ? y - 14 : 140;
      return <g key={i}><path d={p} fill="none" stroke="var(--act)" strokeWidth={3} /><path d={p} fill="none" stroke="var(--page)" strokeWidth={2} strokeDasharray="4 12" className="flow" /><text x={tx} y={ty} textAnchor="middle" fontSize={15} fontWeight={750} style={{ fill: 'var(--un)' }}>{states[i]}</text></g>; })}
    {nodes.map((b, i) => { const ws = b.t.split(' '), two = b.t.length > 11 && ws.length > 1, a = two ? ws.slice(0, Math.ceil(ws.length / 2)).join(' ') : b.t; return <g key={i}><rect x={pos[i][0] - w / 2} y={pos[i][1] - h / 2} width={w} height={h} rx={9} fill={b.on ? 'var(--act)' : 'var(--raise)'} stroke="var(--act)" strokeWidth={2.5} /><text x={pos[i][0]} y={pos[i][1] + (two ? -3 : 5)} textAnchor="middle" fontSize={14} fontWeight={650} style={{ fill: b.on ? 'var(--acton)' : 'var(--ink)' }}>{a}</text>{two && <text x={pos[i][0]} y={pos[i][1] + 14} textAnchor="middle" fontSize={14} fontWeight={650} style={{ fill: b.on ? 'var(--acton)' : 'var(--ink)' }}>{ws.slice(Math.ceil(ws.length / 2)).join(' ')}</text>}</g>; })}
  </Frame>;
}
