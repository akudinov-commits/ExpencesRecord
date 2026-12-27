export const release = {
  version: '2.6.0',
  summary: 'A floating spinner shows when you save a new expense or edit an existing one. A brief checkmark confirms success, and warnings stay available if a save needs attention.',
} as const;

export function publicationDate(value: string | undefined): string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Publication pending';
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return 'Publication pending';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}
