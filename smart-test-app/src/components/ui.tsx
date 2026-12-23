import katex from 'katex';
import { Fragment, memo, type ReactNode } from 'react';
import { MACROS } from './macros';

export const Tex = memo(function Tex({ t, block }: { t: string; block?: boolean }) {
  const html = katex.renderToString(t, { displayMode: block, macros: { ...MACROS }, trust: true, strict: 'ignore', throwOnError: false });
  return block ? <div className="scroll" dangerouslySetInnerHTML={{ __html: html }} /> : <span dangerouslySetInnerHTML={{ __html: html }} />;
});
/** Renders "$maths$" and "**bold**" inside plain text. Content is authored in this app, never user input. */
export const Rich = memo(function Rich({ t }: { t: string }) {
  return <>{t.split(/(\$[^$]+\$|\*\*[^*]+\*\*)/).map((s, i) => s.startsWith('$') && s.length > 1 ? <Tex key={i} t={s.slice(1, -1)} /> : s.startsWith('**') ? <strong key={i}><Rich t={s.slice(2, -2)} /></strong> : <Fragment key={i}>{s}</Fragment>)}</>;
});
export const Panel = ({ children, className = '' }: { children: ReactNode; className?: string }) => <section className={`rounded-2xl bg-panel p-4 shadow-card sm:p-6 ${className}`}>{children}</section>;
export const H1 = ({ children, sub }: { children: ReactNode; sub?: ReactNode }) => <header className="mb-6"><h1 className="text-3xl sm:text-4xl">{children}</h1>{sub && <p className="mt-2 max-w-[68ch] text-soft">{sub}</p>}</header>;
export const H2 = ({ children }: { children: ReactNode }) => <h2 className="mb-3 text-xl sm:text-2xl">{children}</h2>;
export const Tag = ({ children, tone = 'soft' }: { children: ReactNode; tone?: 'soft' | 'an' | 'un' | 'act' | 'bad' }) => {
  const c = { soft: 'text-soft border-line', an: 'text-an border-an', un: 'text-un border-un', act: 'text-act border-act', bad: 'text-bad border-bad' }[tone];
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-medium ${c}`}>{children}</span>;
};
export const Bar = ({ v, label, tone = 'bg-act' }: { v: number; label: string; tone?: string }) => <div role="img" aria-label={`${label}: ${Math.round(v * 100)}%`} className="h-2.5 w-full overflow-hidden rounded-full bg-line"><div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.max(0, Math.min(1, v)) * 100}%`, transition: 'width .5s' }} /></div>;
export const toneFor = (p: number) => (p >= 0.7 ? 'bg-an' : p >= 0.4 ? 'bg-un' : 'bg-bad');
export const Bullets = ({ items }: { items: string[] }) => <ul className="list-disc space-y-1.5 pl-5">{items.map((x) => <li key={x}><Rich t={x} /></li>)}</ul>;
export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { v: T; t: string; /** shown instead of the text, for example a symbol */ n?: ReactNode; l?: string }[]; onChange: (v: T) => void; label: string }) {
  return <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap rounded-xl border-[1.5px] border-line bg-raise p-1">{options.map((o) => <button key={o.v} type="button" aria-label={o.l} aria-pressed={o.v === value} onClick={() => onChange(o.v)} className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${o.v === value ? 'bg-act text-acton' : 'text-soft hover:text-ink'}`}>{o.n ?? o.t}</button>)}</div>;
}
export const clock = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60); return `${h ? `${h}:` : ''}${h ? String(m).padStart(2, '0') : m}:${String(x).padStart(2, '0')}`; };
export const pct = (x: number) => `${Math.round(x * 100)}%`;
