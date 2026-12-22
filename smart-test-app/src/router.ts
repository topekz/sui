import { useSyncExternalStore } from 'react';
/** Plain "#name-param" hashes, so the single-file build works from disk and inside a sandboxed frame. */
const read = () => location.hash.slice(1) || 'dashboard';
export const useRoute = () => {
  const h = useSyncExternalStore((f) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, read);
  const i = h.indexOf('-');
  return i < 0 ? { page: h, arg: '' } : { page: h.slice(0, i), arg: h.slice(i + 1) };
};
export const go = (h: string) => { location.hash = h; };
