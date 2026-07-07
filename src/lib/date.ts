/** Date helpers that operate on plain yyyy-mm-dd strings using UTC to avoid
 * timezone/DST drift when doing day-count arithmetic. */

export function todayISO(): string {
  return formatISODate(new Date());
}

export function formatISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return formatISODate(new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/** Whole days from `fromIso` to `toIso` (positive if `toIso` is later). */
export function daysBetween(fromIso: string, toIso: string): number {
  const from = parseISODate(fromIso).getTime();
  const to = parseISODate(toIso).getTime();
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

export function isSameDay(a: string, b: string): boolean {
  return a === b;
}

/** A local-time Date instance for a given calendar date and time of day,
 * suitable for scheduling local notifications (avoids UTC-midnight drift). */
export function toLocalDateTime(iso: string, hour = 0, minute = 0): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, hour, minute, 0, 0);
}
