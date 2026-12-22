import { useEffect, useState, type RefObject } from 'react';

/** False on iPhones and inside pages that block it. */
export const canFullscreen = () => typeof document.documentElement.requestFullscreen === 'function' && document.fullscreenEnabled;
const enter = (el: Element) => (canFullscreen() ? el.requestFullscreen().catch(() => undefined) : undefined);

/** Whole app. */
export function useAppFullscreen(): [boolean, () => void] {
  const [on, setOn] = useState(!!document.fullscreenElement);
  useEffect(() => { const f = () => setOn(!!document.fullscreenElement); document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  return [on, () => { if (document.fullscreenElement) void document.exitFullscreen(); else void enter(document.documentElement); }];
}

/** One element. It always fills the window; where the browser allows it, it fills the screen too. */
export function useBigView(ref: RefObject<HTMLElement | null>): [boolean, () => void] {
  const [big, setBig] = useState(false);
  useEffect(() => {
    if (!big) return;
    const el = ref.current, before = document.body.style.overflow; let real = document.fullscreenElement === el;
    document.body.style.overflow = 'hidden';
    const change = () => { if (document.fullscreenElement === el) real = true; else if (real) setBig(false); };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBig(false);
      if (e.key !== 'Tab' || !el) return;
      const f = [...el.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input')], a = document.activeElement, end = e.shiftKey ? f[0] : f[f.length - 1];
      if (a === end || !el.contains(a)) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0])?.focus(); }
    };
    document.addEventListener('fullscreenchange', change); document.addEventListener('keydown', key);
    return () => { document.body.style.overflow = before; document.removeEventListener('fullscreenchange', change); document.removeEventListener('keydown', key); if (el && document.fullscreenElement === el) void document.exitFullscreen(); };
  }, [big]);
  return [big, () => { if (!big && ref.current) void enter(ref.current); setBig(!big); }];
}
