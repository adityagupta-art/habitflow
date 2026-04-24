/**
 * Date utility functions for the habit tracker spreadsheet grid.
 */

/** Returns today's date as YYYY-MM-DD (local time). */
export function todayString(): string {
  const now = new Date();
  return dateString(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** Builds a YYYY-MM-DD string from year, month (1-based), day. */
export function dateString(year: number, month: number, day: number): string {
  const m = String(month).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

/** Returns the number of days in a given month (month is 1-based). */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/** Checks if a YYYY-MM-DD string is today. */
export function isToday(dateStr: string): boolean {
  return dateStr === todayString();
}

/** Checks if a YYYY-MM-DD string is in the future (after today). */
export function isFutureDate(dateStr: string): boolean {
  return dateStr > todayString();
}

/** Returns a display-friendly month label, e.g. "April 2026". */
export function monthLabel(year: number, month: number): string {
  return new Date(year, month - 1, 1).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });
}

export interface MonthDay {
  day: number;
  dateStr: string;
  isToday: boolean;
  isFuture: boolean;
}

/** Returns an array of MonthDay objects for every day in the given month. */
export function getMonthDays(year: number, month: number): MonthDay[] {
  const days = getDaysInMonth(year, month);
  const today = todayString();
  return Array.from({ length: days }, (_, i) => {
    const day = i + 1;
    const ds = dateString(year, month, day);
    return { day, dateStr: ds, isToday: ds === today, isFuture: ds > today };
  });
}

/** Formats a streak number as a human-readable string, e.g. "5 days". */
export function formatStreak(n: number): string {
  if (n === 0) return "No streak";
  if (n === 1) return "1 day";
  return `${n} days`;
}

/** Formats a Date object as YYYY-MM-DD. */
export function formatDate(date: Date): string {
  return dateString(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

/** Converts a Unix nanosecond timestamp (bigint) to a Date. */
export function fromNano(nano: bigint): Date {
  return new Date(Number(nano) / 1_000_000);
}

/** Converts a nanosecond timestamp to a YYYY-MM-DD string. */
export function timestampToDateString(nano: bigint): string {
  return formatDate(fromNano(nano));
}

/** Returns the abbreviated day-of-week label for a YYYY-MM-DD string (e.g. "Mon"). */
export function dayOfWeekLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleString("default", { weekday: "short" });
}
