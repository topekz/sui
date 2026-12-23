/** Small safe expression parser (no eval): + - * / ^ ( ), implicit multiplication, sqrt, exp, ln, sin, cos, e, pi. */
type Fn = 'exp' | 'ln' | 'sin' | 'cos';
const FNS: Record<Fn, (x: number) => number> = { exp: Math.exp, ln: Math.log, sin: Math.sin, cos: Math.cos };
export type Node =
  | { t: 'num'; v: number } | { t: 'var'; n: string } | { t: 'neg'; a: Node } | { t: 'sqrt'; a: Node } | { t: 'fn'; f: Fn; a: Node }
  | { t: 'bin'; op: '+' | '-' | '*' | '/' | '^'; a: Node; b: Node };

export function parse(src: string, vars: string[]): Node {
  const names = [...vars, 'sqrt', 'pi', 'exp', 'ln', 'sin', 'cos', 'e'].sort((a, b) => b.length - a.length);
  const s = src.replace(/\s+/g, '').replace(/×|·/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3')
    .replace(/βE/g, 'E').replace(/ω/g, 'w').replace(/α/g, 'a').replace(/π/g, 'pi').replace(/\*\*/g, '^');
  if (!s) throw new Error('Type an expression first.');
  let i = 0;
  const peek = () => s[i];
  const fail = (m: string): never => { throw new Error(m); };
  function expr(): Node {
    let a = term();
    while (peek() === '+' || peek() === '-') { const op = s[i++] as '+' | '-'; a = { t: 'bin', op, a, b: term() }; }
    return a;
  }
  function term(): Node {
    let a = unary();
    for (;;) {
      if (peek() === '*' || peek() === '/') { const op = s[i++] as '*' | '/'; a = { t: 'bin', op, a, b: unary() }; }
      else if (peek() !== undefined && /[A-Za-z0-9.(]/.test(peek())) a = { t: 'bin', op: '*', a, b: power() };
      else return a;
    }
  }
  function unary(): Node {
    if (peek() === '-') { i++; return { t: 'neg', a: unary() }; }
    if (peek() === '+') { i++; return unary(); }
    return power();
  }
  function power(): Node {
    const a = atom();
    if (peek() === '^') { i++; return { t: 'bin', op: '^', a, b: unary() }; }
    return a;
  }
  function atom(): Node {
    const c = peek();
    if (c === undefined) return fail('The expression ends too early.');
    if (c === '(') { i++; const a = expr(); if (peek() !== ')') fail('A bracket is not closed.'); i++; return a; }
    const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (m) { i += m[0].length; return { t: 'num', v: Number(m[0]) }; }
    const n = names.find((x) => s.startsWith(x, i));
    if (!n) return fail(`“${c}” is not one of the allowed symbols.`);
    i += n.length;
    if (n === 'pi') return { t: 'num', v: Math.PI };
    if (n === 'sqrt') { if (peek() !== '(') fail('Write sqrt( … ).'); return { t: 'sqrt', a: atom() }; }
    if (!vars.includes(n) && n in FNS) { if (peek() !== '(') fail(`Write ${n}( … ) with brackets.`); return { t: 'fn', f: n as Fn, a: atom() }; }
    if (n === 'e' && !vars.includes('e')) return { t: 'num', v: Math.E };
    return { t: 'var', n };
  }
  const out = expr();
  if (i < s.length) fail(`Unexpected “${s[i]}”.`);
  return out;
}
export function evaluate(n: Node, v: Record<string, number>): number {
  switch (n.t) {
    case 'num': return n.v;
    case 'var': return v[n.n];
    case 'neg': return -evaluate(n.a, v);
    case 'sqrt': return Math.sqrt(evaluate(n.a, v));
    case 'fn': return FNS[n.f](evaluate(n.a, v));
    case 'bin': {
      const a = evaluate(n.a, v), b = evaluate(n.b, v);
      return n.op === '+' ? a + b : n.op === '-' ? a - b : n.op === '*' ? a * b : n.op === '/' ? a / b : a ** b;
    }
  }
}
/** One symbol, or a number already in brackets: safe to raise to a power as it stands. */
const simple = (t: string) => /^(\\?[a-zA-Z]|\\[a-zA-Z]+)(_(\w|\{[^}]*\}))?$|^\([^()]*\)$/.test(t);
export function toTex(n: Node, sym: Record<string, string>): string {
  const wrap = (c: Node) => (c.t === 'bin' && (c.op === '+' || c.op === '-')) || c.t === 'neg' ? `\\left(${toTex(c, sym)}\\right)` : toTex(c, sym);
  switch (n.t) {
    case 'num': return n.v === Math.PI ? '\\pi' : n.v === Math.E ? 'e' : String(n.v);
    case 'var': return sym[n.n] ?? n.n;
    case 'neg': return `-${wrap(n.a)}`;
    case 'fn': return n.f === 'exp' ? `e^{${toTex(n.a, sym)}}` : `\\${n.f}\\left(${toTex(n.a, sym)}\\right)`;
    case 'sqrt': return `\\sqrt{${toTex(n.a, sym)}}`;
    case 'bin':
      if (n.op === '/') return `\\frac{${toTex(n.a, sym)}}{${toTex(n.b, sym)}}`;
      if (n.op === '^') return n.a.t === 'var' && simple(sym[n.a.n] ?? n.a.n) ? `{${sym[n.a.n] ?? n.a.n}}^{${toTex(n.b, sym)}}` : `${n.a.t === 'bin' || n.a.t === 'neg' || n.a.t === 'var' ? `\\left(${toTex(n.a, sym)}\\right)` : toTex(n.a, sym)}^{${toTex(n.b, sym)}}`;
      if (n.op === '*') return `${wrap(n.a)}${n.b.t === 'num' ? '\\times ' : '\\,'}${wrap(n.b)}`;
      return `${toTex(n.a, sym)} ${n.op} ${n.op === '-' ? wrap(n.b) : toTex(n.b, sym)}`;
  }
}
/** Same function? Compared numerically at several positive sample points. */
export function equivalent(a: Node, b: Node, vars: string[]): boolean {
  for (let k = 0; k < 6; k++) {
    const v: Record<string, number> = {};
    vars.forEach((x, j) => (v[x] = 0.7 + ((k * 7 + j * 5) % 11) * 0.37 + j * 0.13));
    const p = evaluate(a, v), q = evaluate(b, v);
    if (!Number.isFinite(p) || Math.abs(p - q) > 1e-7 * Math.max(1, Math.abs(q))) return false;
  }
  return true;
}
