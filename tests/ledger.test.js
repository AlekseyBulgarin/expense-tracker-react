import test from 'node:test';
import assert from 'node:assert/strict';
import { formatMoney, parseCents, totals } from '../src/money.js';

import reduce from '../src/context/AppReducer.js';

test('accepts both decimal separators and optional signs', () => {
  assert.equal(parseCents(' +12.3 '), 1230n);
  assert.equal(parseCents('-0,01'), -1n);
  assert.equal(parseCents('002'), 200n);
});

test('rejects empty, zero, ambiguous and overprecise values', () => {
  for (const value of ['', ' ', '-0', '0.00', '1e3', '1,2.3', '0.001', 'Infinity', '--2']) {
    assert.equal(parseCents(value), null, value);
  }
});

test('balances decimal payments exactly', () => {
  const rows = ['0.1', '0.2', '-0.30'].map(value => ({ cents: parseCents(value) }));
  assert.deepEqual(totals(rows), { income: 30n, expenses: 30n, balance: 0n });
});

test('formats signs, leading zeroes and large balances', () => {
  assert.equal(formatMoney(-1n), '-$0.01');
  assert.equal(formatMoney(0n), '$0.00');
  assert.equal(formatMoney(900719925474099301n), '$9,007,199,254,740,993.01');
});

const add = (state, id, cents) => reduce(state, { type: 'ADD_TRANSACTION', payload: { id, cents } });
const remove = (state, payload) => reduce(state, { type: 'DELETE_TRANSACTION', payload });
const undo = state => reduce(state, { type: 'UNDO_DELETE' });
const state = add(add(add({ transactions: [] }, 1, 100n), 2, -40n), 3, 10n);

test('undo restores the original position and balance exactly once', () => {
  const deleted = remove(state, 2);
  assert.equal(totals(deleted.transactions).balance, 110n);
  assert.equal(totals(state.transactions).balance, 70n);
  const restored = undo(deleted);
  assert.deepEqual(restored, state);
  assert.equal(undo(restored), restored);
});

test('only the last deletion is reversible until the next addition', () => {
  assert.equal(remove(state, 45), state);
  const twice = remove(remove(state, 1), 2);
  assert.deepEqual(undo(twice).transactions.map(row => row.id), [3, 2]);
  const added = add(twice, 4, 50n);
  assert.equal(undo(added), added);
});

test('accepts fractional shorthand and pasted minus signs without guessing grouping', () => {
  assert.equal(parseCents('.5'), 50n);
  assert.equal(parseCents('−,09'), -9n);
  assert.equal(parseCents('−600'), -60000n);
  for (const invalid of ['.', '-,', '1,000', '-.003', '−-1']) {
    assert.equal(parseCents(invalid), null);
  }
});

test('never silently accepts the first 20 characters of a larger amount', () => {
  assert.equal(parseCents('9'.repeat(20)), 10n ** 22n - 100n);
  assert.equal(parseCents('9'.repeat(21)), null);
  assert.equal(parseCents('-' + '1'.repeat(20)), null);
});
