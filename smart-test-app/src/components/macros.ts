/** Colour roles inside formulas. Styled in index.css so they follow the theme. */
export const MACROS: Record<string, string> = {
  '\\kn': '\\htmlClass{kn}{#1}', '\\un': '\\htmlClass{un}{#1}', '\\an': '\\htmlClass{an}{#1}', '\\cv': '\\htmlClass{cv}{#1}',
};

/** Replace every \an{…} result with a question mark, so a student sees the set-up but not the value. */
export function hideAnswers(t: string): string {
  let out = '', i = 0;
  for (;;) {
    const k = t.indexOf('\\an{', i); if (k < 0) return out + t.slice(i);
    let d = 1, j = k + 4; while (d && j < t.length) { if (t[j] === '{') d++; else if (t[j] === '}') d--; j++; }
    out += `${t.slice(i, k)}\\un{\\;?\\;}`; i = j;
  }
}
