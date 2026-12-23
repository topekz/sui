import { toTex, type Node } from './expression';

export interface Undo { why: string; tex: string }
export interface Rearranged { node: Node; steps: Undo[] }
const bin = (op: '+' | '-' | '*' | '/' | '^', a: Node, b: Node): Node => ({ t: 'bin', op, a, b });
const n = (v: number): Node => ({ t: 'num', v });
export const count = (x: Node, id: string): number => x.t === 'var' ? +(x.n === id) : x.t === 'num' ? 0 : x.t === 'bin' ? count(x.a, id) + count(x.b, id) : count(x.a, id);
const factors = (x: Node): Node[] => (x.t === 'bin' && x.op === '*' ? [...factors(x.a), ...factors(x.b)] : [x]);
const product = (xs: Node[]) => xs.reduce((a, b) => bin('*', a, b));
/** Division and multiplication that keep one tidy fraction instead of fractions inside fractions. */
const over = (a: Node, b: Node): Node => b.t === 'bin' && b.op === '/' ? times(a, b.b, b.a) : a.t === 'bin' && a.op === '/' ? bin('/', a.a, bin('*', a.b, b)) : bin('/', a, b);
const times = (a: Node, b: Node, d?: Node): Node => { const top = a.t === 'bin' && a.op === '/' ? bin('/', bin('*', a.a, b), a.b) : bin('*', a, b); return d ? over(top, d) : top; };

/** Makes `id` the subject of out = expr, one undo at a time. Null when it appears more than once or sits in a function that cannot be undone here. */
export function rearrange(out: string, expr: Node, id: string, sym: Record<string, string>): Rearranged | null {
  if (count(expr, id) !== 1) return null;
  let L: Node = { t: 'var', n: out }, R = expr; const steps: Undo[] = [], T = (x: Node) => `$${toTex(x, sym)}$`;
  const push = (why: string, l: Node, r: Node) => { L = l; R = r; steps.push({ why, tex: `${toTex(l, sym)} = ${toTex(r, sym)}` }); };
  while (R.t !== 'var') {
    if (R.t === 'num') return null;
    if (R.t === 'neg') { push('Change the sign on both sides.', { t: 'neg', a: L }, R.a); continue; }
    if (R.t === 'sqrt') { push('Square both sides to remove the root.', bin('^', L, n(2)), R.a); continue; }
    if (R.t === 'fn') {
      if (R.f === 'exp') push('Take the natural logarithm of both sides. It undoes the exponential.', { t: 'fn', f: 'ln', a: L }, R.a);
      else if (R.f === 'ln') push('Raise e to the power of both sides. It undoes the logarithm.', { t: 'fn', f: 'exp', a: L }, R.a);
      else return null;
      continue;
    }
    const inA = count(R.a, id) === 1, { a, b } = R as Extract<Node, { t: 'bin' }>;
    switch (R.op) {
      case '+': { const o = inA ? b : a; push(`Subtract ${T(o)} from both sides.`, bin('-', L, o), inA ? a : b); break; }
      case '-': if (inA) push(`Add ${T(b)} to both sides.`, bin('+', L, b), a); else push(`Add ${T(b)} to both sides, then subtract ${T(L)}.`, bin('-', a, L), b); break;
      case '*': { const fs = factors(R), hit = fs.find((x) => count(x, id) === 1)!, rest = product(fs.filter((x) => x !== hit)); push(`Divide both sides by ${T(rest)}.`, over(L, rest), hit); break; }
      case '/': if (inA) push(`Multiply both sides by ${T(b)}.`, times(L, b), a); else push(`Multiply both sides by ${T(b)}, then divide by ${T(L)}.`, over(a, L), b); break;
      case '^': if (inA) push(b.t === 'num' && b.v === 2 ? 'Take the square root of both sides.' : `Raise both sides to the power ${T(bin('/', n(1), b))}.`, b.t === 'num' && b.v === 2 ? { t: 'sqrt', a: L } : bin('^', L, bin('/', n(1), b)), a);
        else push(`Take logarithms of both sides, then divide by ${T({ t: 'fn', f: 'ln', a })}.`, bin('/', { t: 'fn', f: 'ln', a: L }, { t: 'fn', f: 'ln', a }), b);
    }
  }
  if (steps.length) steps[steps.length - 1].why += ' The unknown now stands alone.';
  return { node: L, steps: steps.map((s, i) => (i === steps.length - 1 ? { ...s, tex: `${sym[id]} = ${toTex(L, sym)}` } : s)) };
}
