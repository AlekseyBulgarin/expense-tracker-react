import { totals } from './money.js';

export function filterHistory(rows, query, kind) {
  const term = query.trim().toLowerCase();
  const matches = rows.filter(({ text, cents }) => {
    if (kind === 'income' && cents < 0n) return false;
    if (kind === 'expense' && cents > 0n) return false;
    return text.toLowerCase().includes(term);
  });
  return { matches, filtered: Boolean(term) || kind !== 'all', subtotal: totals(matches).balance };
}
