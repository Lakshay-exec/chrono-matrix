/**
 * Returns local YYYY-MM-DD for a given Date.
 */
export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns an array of YYYY-MM-DD strings ending at `endDate` (inclusive),
 * spanning `count` consecutive days chronologically.
 */
export function getLastNDays(count: number, endDate: Date = new Date()): string[] {
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(endDate);
    d.setDate(d.getDate() - i);
    days.push(toDateKey(d));
  }
  return days;
}

/**
 * Computes duration in hours between bedTime ("HH:mm") and wakeTime ("HH:mm"),
 * handling overnight crossings cleanly.
 */
export function computeSleepDuration(bedTime: string, wakeTime: string): number {
  const [bh, bm] = bedTime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  if ([bh, bm, wh, wm].some((n) => Number.isNaN(n))) return 0;

  let startMins = bh * 60 + bm;
  let endMins = wh * 60 + wm;
  if (endMins <= startMins) {
    endMins += 24 * 60;
  }
  return Math.round(((endMins - startMins) / 60) * 100) / 100;
}

export function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getDayLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2);
}
