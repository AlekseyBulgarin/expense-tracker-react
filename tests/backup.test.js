import test from 'node:test';
import assert from 'node:assert/strict';
import reduce from '../src/context/AppReducer.js';
import { makeBackup, MAX_ROWS, MAX_BYTES, readBackup } from '../src/backup.js';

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

test('round trip preserves order and separates restored IDs from new entries', async () => {
  const rows = await readBackup(makeBackup([row, { ...row, cents: 1n }]));
  assert.deepEqual(rows, [{ ...row, id: -1 }, { ...row, id: -2, cents: 1n }]);
  const restored = reduce({ transactions: [] }, { type: 'RESTORE', payload: rows });
  const added = reduce(restored, { type: 'ADD_TRANSACTION', payload: { ...row, id: 1 } });
  assert.deepEqual(reduce(added, { type: 'DELETE_TRANSACTION', payload: 1 }).transactions, rows);
});

test('restore never overwrites new entries or pending undo', () => {
  for (const state of [{ transactions: [row] }, { transactions: [], removed: { item: row, index: 0 } }]) {
    assert.equal(reduce(state, { type: 'RESTORE', payload: [row] }), state);
  }
});

test('rejects malformed or oversized files and unsupported currencies', async () => {
  await assert.rejects(readBackup({ size: MAX_BYTES + 1 }), /2 MiB/);
  await assert.rejects(readBackup(new Blob(['{'])), SyntaxError);
  const valid = JSON.parse(await makeBackup([row]).text());
  for (const patch of [{ currency: 'EUR' }, { version: 2 }, { transactions: [] }]) {
    await assert.rejects(readBackup(new Blob([JSON.stringify({ ...valid, ...patch })])));
  }
});

test('one invalid row rejects the entire file', async () => {
  const data = JSON.parse(await makeBackup([row]).text());
  const first = data.transactions[0];
  for (const bad of [null, { text: ' ' }, { cents: 2 }, { cents: '0' }, { cents: '1e6' }, { cents: '1'.repeat(23) }]) {
    data.transactions[1] = bad && { ...first, ...bad };
    await assert.rejects(readBackup(new Blob([JSON.stringify(data)])), /row 2/);
  }
});

test('export rejects entries that cannot be restored exactly', () => {
  assert.throws(() => makeBackup([]), /empty/);
  for (const patch of [{ cents: 0n }, { cents: 1.5 }, { cents: 10n ** 22n },
    { text: ' ' }, { text: 'a'.repeat(101) }]) {
    assert.throws(() => makeBackup([row, { ...row, ...patch }]), /row 2/);
  }
});

test('rejects invalid UTF-8 rather than silently changing a description', async () => {
  const bytes = new Uint8Array(await makeBackup([row]).arrayBuffer());
  bytes[bytes.indexOf(0xd0)] = 0xff;
  await assert.rejects(readBackup(new Blob([bytes])), TypeError);
});

test('a full ledger can still be saved, restored and backed up again', async () => {
  const full = Array(MAX_ROWS).fill({ text: 'Я'.repeat(100), cents: -(10n ** 22n - 1n) });
  const file = makeBackup(full);
  const restored = await readBackup(file);
  assert.equal(restored.length, MAX_ROWS);
  assert.equal(await makeBackup(restored).text(), await file.text());
});
