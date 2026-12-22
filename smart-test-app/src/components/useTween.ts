import { useEffect, useRef, useState } from 'react';
export type Nums = Record<string, number>;
const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Moves a set of numbers smoothly to new targets. New keys start from `from` (default: the target). */
export function useTween(target: Nums, from: Nums = {}, ms = 700): Nums {
  const cur = useRef<Nums | null>(null);
  const [, tick] = useState(0);
  if (!cur.current) cur.current = Object.fromEntries(Object.keys(target).map((k) => [k, from[k] ?? target[k]]));
  const key = JSON.stringify(target);
  useEffect(() => {
    const a: Nums = {}, c = cur.current!;
    for (const k in target) a[k] = c[k] ?? from[k] ?? target[k];
    if (still()) { cur.current = { ...target }; tick((n) => n + 1); return; }
    let id = 0; const t0 = performance.now();
    const f = (t: number) => {
      const p = Math.min(1, (t - t0) / ms), e = 1 - (1 - p) ** 3, o: Nums = {};
      for (const k in target) o[k] = a[k] + (target[k] - a[k]) * e;
      cur.current = o; tick((n) => n + 1);
      if (p < 1) id = requestAnimationFrame(f);
    };
    id = requestAnimationFrame(f);
    return () => cancelAnimationFrame(id);
  }, [key, ms]);
  const out: Nums = {};
  for (const k in target) out[k] = cur.current[k] ?? from[k] ?? target[k];
  return out;
}
