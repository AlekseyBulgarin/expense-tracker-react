export function parseCents(input) {
  if (input.trim().length > 20) return null;
  const normalized = input.trim().replace(/^−/, '-').replace(/^([+-]?)(?=[.,])/, sign => sign + '0');
  const match = /^([+-]?)(\d+)(?:[.,](\d{1,2}))?$/.exec(normalized);
  if (!match) return null;
  const [, sign, dollars, fraction = ''] = match;
  const cents = BigInt(dollars + fraction.padEnd(2, '0'));
  if (cents === 0n) return null;
  return sign === '-' ? -cents : cents;
}

const groups = new Intl.NumberFormat('en-US');

export function formatMoney(cents) {
  const abs = cents < 0n ? -cents : cents;
  const fraction = String(abs % 100n).padStart(2, '0');
  return (cents < 0n ? '-$' : '$') + groups.format(abs / 100n) + '.' + fraction;
}

export function totals(transactions) {
  let income = 0n;
  let expenses = 0n;
  for (const { cents } of transactions) {
    if (cents > 0n) income += cents;
    else expenses -= cents;
  }
  return { income, expenses, balance: income - expenses };
}
