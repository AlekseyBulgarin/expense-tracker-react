export const MAX_BYTES = 2 * 1024 * 1024;
export const MAX_ROWS = 5000;

function validateRow(text, cents, index) {
  if (typeof text !== 'string' || !text.trim() || text.length > 100 ||
      typeof cents !== 'string' || !/^-?[1-9][0-9]{0,21}$/.test(cents)) {
    throw new Error('Invalid transaction at row ' + (index + 1));
  }
}

export function makeBackup(rows) {
  if (!rows.length) throw new Error("Cannot export an empty ledger.");
  if (rows.length > MAX_ROWS) throw new Error('Backup supports up to 5,000 transactions.');
  const transactions = rows.map(({ text, cents }, index) => {
    const amount = typeof cents === 'bigint' ? cents.toString() : null;
    validateRow(text, amount, index);
    return { text: text.trim(), cents: amount };
  });
  const file = new Blob([JSON.stringify({ version: 1, currency: 'USD', transactions })],
    { type: 'application/json' });
  if (file.size > MAX_BYTES) throw new Error('Backup exceeds 2 MiB.');
  return file;
}

export async function readBackup(file) {
  if (file.size > MAX_BYTES) throw new Error('Backup exceeds 2 MiB.');
  const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()));
  const rows = data?.transactions;
  if (data?.version !== 1 || data.currency !== 'USD' || !Array.isArray(rows)
    || !rows.length || rows.length > MAX_ROWS) throw new Error('Unsupported or empty backup.');
  return rows.map((row, index) => {
    const { text, cents } = row ?? {};
    validateRow(text, cents, index);
    // Interactive entries use positive IDs. Never trust IDs from the file.
    return { id: -(index + 1), text: text.trim(), cents: BigInt(cents) };
  });
}
