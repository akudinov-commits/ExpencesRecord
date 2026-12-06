export const release = {
  version: '2.0.0',
  summary: 'The yearly spending chart now shows monthly totals in KZT or CHF. Statistics and expense screens display amounts to two decimal places while preserving the precision of saved values.',
} as const;

export function publicationDate(value: string | undefined): string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Publication pending';
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return 'Publication pending';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}
