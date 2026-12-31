import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBackup, MAX_ROWS } from '../src/backup.js';

const row = { id: 8, text: 'Перевод', cents: -900719925474099301n };

test('exports exact cents as strings and excludes internal identifiers', async () => {
  const file = makeBackup([row]);
  assert.deepEqual(JSON.parse(await file.text()), {
    version: 1, currency: 'USD', transactions: [{ text: row.text, cents: '-900719925474099301' }],
  });
});

test('rejects oversized exports rather than saving a truncated history', () => {
  assert.throws(() => makeBackup(Array(MAX_ROWS + 1).fill(row)), /5,000/);
});
