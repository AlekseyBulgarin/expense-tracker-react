import { totals } from './money.js';

function searchKey(value) {
  return value.normalize('NFC').trim().replace(/\s+/gu, ' ').toLowerCase();
}

export function filterHistory(rows, query, kind) {
  const term = searchKey(query);
  const matches = rows.filter(({ text, cents }) => {
    if (kind === 'income' && cents < 0n) return false;
    if (kind === 'expense' && cents > 0n) return false;
    return searchKey(text).includes(term);
  });
  return { matches, filtered: Boolean(term) || kind !== 'all', subtotal: totals(matches).balance };
}
