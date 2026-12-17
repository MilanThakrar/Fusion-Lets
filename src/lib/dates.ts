/** Calendar dates are YYYY-MM-DD. Business time is Europe/London. */

export function londonToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function formatUkDate(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatUkStamp(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

export function diffDays(from: string, to: string): number {
  const a = Date.parse(`${from.slice(0, 10)}T00:00:00Z`);
  const b = Date.parse(`${to.slice(0, 10)}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

export function addDays(iso: string, days: number): string {
  const next = new Date(Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) + days * 86_400_000);
  return next.toISOString().slice(0, 10);
}

export function monthBounds(month: string): { start: string; endExclusive: string } {
  const [year, mon] = month.split("-").map(Number);
  const start = `${month}-01`;
  const end = mon === 12 ? `${year + 1}-01-01` : `${year}-${String(mon + 1).padStart(2, "0")}-01`;
  return { start, endExclusive: end };
}

/** Nights of a half-open stay that fall inside a half-open month. */
export function nightsOverlapping(
  stayStart: string,
  stayDepart: string,
  windowStart: string,
  windowEnd: string,
): number {
  const from = stayStart > windowStart ? stayStart : windowStart;
  const to = stayDepart < windowEnd ? stayDepart : windowEnd;
  if (to <= from) return 0;
  return diffDays(from, to);
}

/**
 * Nights after the booking departure up to and including the last lease day.
 * Departure is the exclusive end of the stay. 15 Jan → 31 Jan is 16 nights.
 */
export function exposureNights(departure: string, leaseFinishInclusive: string): number {
  if (departure > leaseFinishInclusive) return 0;
  return diffDays(departure, leaseFinishInclusive);
}
