import { monthBounds, nightsOverlapping } from "./dates";

export type Stay = { start: string; depart: string; nightlyPence: number; rateKey: string };
export type RateSlice = { start: string; end: string; nightlyPence: number; rateKey: string };

export type ChargeDraft = {
  periodStart: string;
  periodEnd: string;
  nights: number;
  ratePence: number;
  amountPence: number;
  rateKey: string;
};

/** Split a stay into charge lines at month ends and rate changes. */
export function chargeLinesForStay(stayStart: string, stayDepart: string, rates: RateSlice[], month: string): ChargeDraft[] {
  const { start, endExclusive } = monthBounds(month);
  const lines: ChargeDraft[] = [];
  for (const rate of rates) {
    const from = [stayStart, rate.start, start].sort().at(-1)!;
    const toCandidates = [stayDepart, rate.end, endExclusive].sort();
    const to = toCandidates[0];
    const nights = nightsOverlapping(from, to, from, to);
    if (nights <= 0) continue;
    lines.push({
      periodStart: from,
      periodEnd: to,
      nights,
      ratePence: rate.nightlyPence,
      amountPence: nights * rate.nightlyPence,
      rateKey: rate.rateKey,
    });
  }
  return lines;
}

export function forecastForMonth(stay: Stay | null, month: string): number {
  if (!stay || stay.nightlyPence === 0) return 0;
  const { start, endExclusive } = monthBounds(month);
  const nights = nightsOverlapping(stay.start, stay.depart, start, endExclusive);
  return nights * stay.nightlyPence;
}

export function spread(payablePence: number, forecastPence: number): number {
  return forecastPence - payablePence;
}

export function percentOf(part: number, whole: number): number {
  if (whole === 0) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

export function occupancy(occupied: number, leased: number): number {
  if (leased === 0) return 0;
  return Math.round((occupied / leased) * 1000) / 10;
}
