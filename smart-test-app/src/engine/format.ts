/** Number → readable string. 4 significant figures (5 from 1000 up), no needless zeros. */
export function num(x: number, sf?: number): string {
  if (Math.abs(x) < 1e-9) return '0';
  const a = Math.abs(x);
  const s = Number(x.toPrecision(sf ?? (a >= 1000 ? 5 : 4)));
  if (a < 1e-4) { const [m, e] = s.toExponential().split('e'); return `${m}\\times10^{${Number(e)}}`; }
  return String(s);
}
/** Signed number in brackets when negative, for substitution lines. */
export const par = (x: number, sf?: number) => (x < 0 ? `(${num(x, sf)})` : num(x, sf));
export const degs = (x: number) => String(Number(x.toFixed(1)));
/** Join signed terms: [1,-2] -> "1 - 2" */
export const plus = (xs: number[], sf?: number) =>
  xs.map((x, i) => (i === 0 ? num(x, sf) : `${num(x, sf).startsWith('-') ? '-' : '+'} ${num(Math.abs(x), sf)}`)).join(' ');
