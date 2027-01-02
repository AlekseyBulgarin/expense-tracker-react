import test from 'node:test';
import assert from 'node:assert/strict';
import { filterHistory, historyPage } from '../src/history.js';

const rows = [
  { text: 'Кофе', cents: -155n },
  { text: 'Возврат за кофе', cents: 100n },
  { text: 'Bus', cents: -200n },
];

test('combines a case-insensitive query and a sign filter without mutating the ledger', () => {
  assert.deepEqual(filterHistory(rows, ' КОФЕ ', 'expense'), {
    matches: [rows[0]], subtotal: -155n, filtered: true,
  });
  assert.equal(filterHistory(rows, '', 'income').subtotal, 100n);
  assert.equal(filterHistory(rows, 'кофе', 'all').subtotal, -55n);
  assert.equal(filterHistory(rows, '  ', 'all').subtotal, -255n);
});

test('an empty result has a zero subtotal and can still be cleared', () => {
  assert.deepEqual(filterHistory(rows, 'bus', 'income'), { matches: [], filtered: true, subtotal: 0n });
});

test('search normalizes Unicode and spacing without changing stored text', () => {
  const item = { text: 'Чаи\u0306\u00a0  с молоком', cents: -5n };
  assert.equal(filterHistory([item], 'ЧАЙ с', 'all').matches[0], item);
  assert.equal(item.text, 'Чаи\u0306\u00a0  с молоком');
});

test('sorts exact signed amounts and keeps ties stable without mutating the ledger', () => {
  const n = 2n ** 60n;
  const items = Object.freeze([n + 1n, n, -1n, n].map((cents, id) => ({ id, text: 'x', cents })));
  const ids = order => filterHistory(items, '', 'all', order).matches.map(x => x.id);
  assert.deepEqual(ids('ascending'), [2, 1, 3, 0]);
  assert.deepEqual(ids('descending'), [0, 1, 3, 2]);
  assert.deepEqual(ids('original'), [0, 1, 2, 3]);
});

test('pagination clamps after deletion and preserves the full filtered subtotal', () => {
  const list = Array.from({ length: 101 }, (_, id) => ({ id, cents: -1n, text: 'Bus' }));
  const { matches, subtotal } = filterHistory(list, 'bus', 'expense');
  assert.equal(subtotal, -101n);
  assert.equal(historyPage(matches, 1).items.length, 50);
  assert.deepEqual(historyPage(matches, 3), { page: 3, pages: 3, items: [list[100]] });
  assert.equal(historyPage(matches.slice(0, 100), 3).page, 2);
  assert.deepEqual(historyPage([], 1), { page: 1, pages: 1, items: [] });
});
