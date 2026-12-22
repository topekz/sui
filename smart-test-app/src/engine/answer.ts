import type { Part, Rich } from '../content/types';
import { parse, toTex } from './expression';
import { num } from './format';

/** The correct answer of one part, ready to display. */
export function answerOf(p: Part): Rich {
  if (p.kind === 'mcq') return p.options[p.answer].text;
  if (p.kind === 'text') return p.model;
  if (p.kind === 'numeric') return `$${num(p.value)}$${p.unit === '–' ? '' : p.unit === '°' ? '°' : ` ${p.unit}`}`;
  return `$${p.lhs ?? 'I ='} ${toTex(parse(p.expr, p.vars.map((x) => x.id)), Object.fromEntries(p.vars.map((x) => [x.id, x.tex]))).replace(/(?:\\left)?\((\\?[a-zA-Z]+)(?:\\right)?\)\^/g, '$1^')}$`;
}
