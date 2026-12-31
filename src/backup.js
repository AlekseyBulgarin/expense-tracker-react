export const MAX_BYTES = 2 * 1024 * 1024;
export const MAX_ROWS = 5000;

export function makeBackup(rows) {
  if (rows.length > MAX_ROWS) throw new Error('Backup supports up to 5,000 transactions.');
  const transactions = rows.map(({ text, cents }) => ({ text, cents: cents.toString() }));
  const file = new Blob([JSON.stringify({ version: 1, currency: 'USD', transactions })],
    { type: 'application/json' });
  if (file.size > MAX_BYTES) throw new Error('Backup exceeds 2 MiB.');
  return file;
}
