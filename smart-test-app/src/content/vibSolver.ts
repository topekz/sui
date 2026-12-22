/** Free vibration of one-degree-of-freedom lever systems by the equivalent-system method in the notes. */
import { num } from '../engine/format';
import { curve, r, sc } from './kit';
import type { LeverItem, Scene, Visual } from './types';

export type ElKind = 'k' | 'c' | 'm' | 'disc' | 'beam' | 'I';
/** `arm` is the distance from the pivot whose movement the element shares. `I`: val is already kg·m². */
export interface El { kind: ElKind; name: string; val: number; arm: number; up?: boolean; note?: string }
export interface VibProblem { els: El[]; ref: { name: string; arm: number }; pivot?: string }

const share = (e: El, b: number) => e.kind === 'I' ? e.val / b ** 2 : (e.kind === 'disc' ? 0.5 : e.kind === 'beam' ? 1 / 3 : 1) * e.val * (e.arm / b) ** 2;
const sum = (p: VibProblem, ks: ElKind[]) => p.els.filter((e) => ks.includes(e.kind)).reduce((s, e) => s + share(e, Math.abs(p.ref.arm)), 0);
export function solveVib(p: VibProblem) {
  const K = sum(p, ['k']), C = sum(p, ['c']), M = sum(p, ['m', 'disc', 'beam', 'I']), wn = Math.sqrt(K / M), Cc = 2 * Math.sqrt(K * M), z = C / Cc, wd = wn * Math.sqrt(Math.max(0, 1 - z * z)), Td = (2 * Math.PI) / wd, ln = (2 * Math.PI * z) / Math.sqrt(1 - z * z);
  return { K, C, M, wn, f: wn / (2 * Math.PI), Cc, z, wd, Td, ln, ratio: Math.exp(ln) };
}
export const leverPic = (p: VibProblem, highlight?: string, caption?: string): Visual => ({ k: 'lever', pivot: p.pivot, refAt: p.ref.arm, highlight, caption, items: [
  ...p.els.filter((e) => e.kind !== 'I' && !(e.kind === 'beam')).map((e): LeverItem => ({ x: e.arm, kind: e.kind === 'k' ? 'spring' : e.kind === 'c' ? 'damper' : 'mass', label: e.name.replace(/[{}_\\]/g, ''), up: e.up })),
  { x: p.ref.arm, kind: 'point', label: p.ref.name }] });
/** One line of the transfer: formula, numbers, result. */
export function lineTex(e: El, b: number): string {
  const v = num(share(e, b)), q = Math.abs(e.arm), same = Math.abs(q - b) < 1e-9, sq = `\\left(\\frac{\\kn{${num(q)}}}{${num(b)}}\\right)^2`, head = `${e.name}:\\ `;
  if (e.kind === 'I') return `${head}\\frac{I_O}{b^2} = \\frac{\\kn{${num(e.val)}}}{${num(b)}^2} = ${v}`;
  const f = e.kind === 'disc' ? '\\tfrac12' : e.kind === 'beam' ? '\\tfrac13' : '';
  return `${head}${f}(\\kn{${num(e.val)}})${same ? (f ? ` = ${v}` : `\\quad\\text{(already at the reference)}`) : `${sq} = ${v}`}`;
}
export const total = (sym: string, p: VibProblem, ks: ElKind[], unit: string) => { const v = p.els.filter((e) => ks.includes(e.kind)).map((e) => num(share(e, Math.abs(p.ref.arm)))); return `${sym}_{eq} = ${v.length > 1 ? `${v.join(' + ')} = ` : ''}\\an{${num(sum(p, ks))}\\ \\text{${unit}}}`; };
const MASS: ElKind[] = ['m', 'disc', 'beam', 'I'];
export const vibTex = (p: VibProblem) => {
  const s = solveVib(p), b = Math.abs(p.ref.arm), L = (ks: ElKind[]) => p.els.filter((e) => ks.includes(e.kind)).map((e) => lineTex(e, b));
  return { K: [...L(['k']), total('K', p, ['k'], 'N/m')], C: [...L(['c']), total('C', p, ['c'], 'N s/m')], M: [...L(MASS), total('M', p, MASS, 'kg')],
    wn: `\\omega_n = \\sqrt{\\frac{K_{eq}}{M_{eq}}} = \\sqrt{\\frac{${num(s.K)}}{${num(s.M)}}} = \\an{${num(s.wn)}\\ \\text{rad/s}}`,
    z: [`C_c = 2M_{eq}\\omega_n = 2(${num(s.M)})(${num(s.wn)}) = ${num(s.Cc)}\\ \\text{N s/m}`, `\\zeta = \\frac{C_{eq}}{C_c} = \\frac{${num(s.C)}}{${num(s.Cc)}} = \\an{${num(s.z)}}`],
    Td: [`\\omega_d = \\omega_n\\sqrt{1-\\zeta^2} = ${num(s.wn)}\\sqrt{1-${num(s.z)}^2} = ${num(s.wd)}\\ \\text{rad/s}`, `T_d = \\frac{2\\pi}{\\omega_d} = \\an{${num(s.Td)}\\ \\text{s}}`],
    ratio: (n = 1) => [`\\ln\\frac{X_0}{X_${n}} = \\frac{${n === 1 ? '' : n}2\\pi\\zeta}{\\sqrt{1-\\zeta^2}} = \\frac{${n === 1 ? '' : `${n}(`}2\\pi(${num(s.z)})${n === 1 ? '' : ')'}}{\\sqrt{1-${num(s.z)}^2}} = ${num(n * s.ln)}`, `\\frac{X_0}{X_${n}} = e^{${num(n * s.ln)}} = \\an{${num(Math.exp(n * s.ln))}}`] };
};
export const smd = (p: VibProblem, caption?: string): Visual => { const s = solveVib(p); return { k: 'smd', m: `${num(s.M, 3)} kg`, kk: `${num(s.K, 4)} N/m`, c: s.C ? `${num(s.C, 4)} N·s/m` : undefined, zeta: s.z, wn: s.wn, caption }; };
export const decayPic = (p: VibProblem, caption?: string): Visual => {
  const s = solveVib(p), T = 2.6 * s.Td, x = (t: number) => Math.exp(-s.z * s.wn * t) * Math.cos(s.wd * t);
  return { k: 'plot', xl: 't (s)', yl: 'x / X₀', y: [-1.1, 1.25], curves: [{ role: 'known', pts: curve(x, 0, T, 140) }, { role: 'ghost', dash: true, pts: curve((t) => Math.exp(-s.z * s.wn * t), 0, T, 40) }, { role: 'ghost', dash: true, pts: curve((t) => -Math.exp(-s.z * s.wn * t), 0, T, 40) }], marks: [{ x: 0, y: 1, t: 'X₀' }, { x: s.Td, y: x(s.Td), t: 'X₁' }], ticks: { x: [[s.Td, `Td = ${num(s.Td, 3)} s`]] }, caption };
};
export function vibScenes(p: VibProblem, read: { why: string; tex: string[] }, opt: { ratio?: boolean; caption?: string } = {}): Scene[] {
  const s = solveVib(p), t = vibTex(p), out: Scene[] = [
    sc('Read the figure and choose a reference point', 'Read', read.why, read.tex, leverPic(p, undefined, opt.caption)),
    sc('Move every spring to the reference', 'Combine', r`A spring at arm $a$ stores the same energy as one of stiffness $k(a/b)^2$ at the reference arm $b$. All of them move together, so the transferred values add.`, t.K, leverPic(p, 'spring', opt.caption)),
  ];
  if (s.C) out.push(sc('Move every damper to the reference', 'Combine', 'The same rule as springs, with the same distances.', t.C, leverPic(p, 'damper', opt.caption)));
  out.push(sc('Move every mass to the reference', 'Combine', r`A lump of mass uses $(a/b)^2$ too. A solid disc whose rim moves with the cable counts as **half** its mass at the rim. A body with a known $I_O$ counts as $I_O/b^2$.`, t.M, leverPic(p, 'mass', opt.caption)));
  out.push(sc('Natural frequency', 'Calculate', s.C ? 'The lever is now one mass on one spring and one damper. Leave the damper out for the natural frequency.' : 'The lever is now one mass on one spring.', [t.wn], smd(p, 'Equivalent single system')));
  if (s.C) {
    out.push(sc('Damping ratio', 'Calculate', s.z < 1 ? r`Compare the damping with the critical value. Below 1, so the system **does oscillate**.` : r`At or above 1, so there is no oscillation.`, t.z, smd(p, 'Equivalent single system')));
    out.push(sc('Damped frequency and period', 'Calculate', 'Damping slows the oscillation a little. The time for one real cycle uses the damped frequency.', t.Td, decayPic(p)));
    if (opt.ratio) out.push(sc('How much is lost in one cycle', 'Calculate', 'The logarithmic decrement links the damping ratio to two peaks one cycle apart.', t.ratio(), decayPic(p)));
  } else out.push(sc('Frequency in hertz', 'Convert', 'One cycle is 2π radians.', [`f_n = \\cv{\\frac{1}{2\\pi}}\\times${num(s.wn)} = \\an{${num(s.f)}\\ \\text{Hz}}`], smd(p, 'Equivalent single system')));
  return out;
}
