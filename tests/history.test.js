import test from 'node:test';
import assert from 'node:assert/strict';
import { filterHistory } from '../src/history.js';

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
