import { totals } from './money.js';

function searchKey(value) {
  return value.normalize('NFC').trim().replace(/\s+/gu, ' ').toLowerCase();
}

export function filterHistory(rows, query, kind, order = 'original') {
  const term = searchKey(query);
  const matches = rows.filter(({ text, cents }) => {
    if (kind === 'income' && cents < 0n) return false;
    if (kind === 'expense' && cents > 0n) return false;
    return searchKey(text).includes(term);
  });
  if (order === 'ascending' || order === 'descending') {
    const direction = order === 'ascending' ? 1 : -1;
    matches.sort((a, b) => a.cents === b.cents ? 0 : a.cents < b.cents ? -direction : direction);
  }
  return { matches, filtered: Boolean(term) || kind !== 'all', subtotal: totals(matches).balance };
}

export function historyPage(matches, requested) {
  const size = 50;
  const pages = Math.max(1, Math.ceil(matches.length / size));
  const page = Math.max(1, Math.min(requested, pages));
  return { page, pages, items: matches.slice((page - 1) * size, page * size) };
}
