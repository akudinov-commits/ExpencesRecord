const formatter = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const integerFormatter = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });

/** Display only: never use this rounded text for calculations or submissions. */
export function displayAmount(value: number | string): string {
  if (typeof value === 'number') return formatter.format(value);
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(value);
  if (!match) return value;
  const fraction = (match[3] ?? '').padEnd(3, '0');
  const cents = BigInt(match[2]!) * 100n + BigInt(fraction.slice(0, 2)) + (fraction[2]! >= '5' ? 1n : 0n);
  const whole = integerFormatter.format(cents / 100n);
  return `${match[1]}${whole}.${String(cents % 100n).padStart(2, '0')}`;
}
