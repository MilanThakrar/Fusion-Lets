import { diffDays } from "./dates";

export function ageOn(dob: string, onDay: string): number {
  const birth = dob.slice(0, 10);
  const day = onDay.slice(0, 10);
  let age = Number(day.slice(0, 4)) - Number(birth.slice(0, 4));
  if (day.slice(5) < birth.slice(5)) age -= 1;
  return age;
}

export function daysInMonth(iso: string): number {
  const [year, month] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function partMonthPence(monthlyPence: number, from: string, toExclusive: string): { days: number; daily: number; amount: number } {
  const days = Math.max(0, diffDays(from, toExclusive));
  const daily = Math.round(monthlyPence / daysInMonth(from));
  return { days, daily, amount: daily * days };
}

export function boroughFromPostcode(postcode: string): string {
  const prefix = postcode.trim().toUpperCase().split(/\s+/)[0] ?? "";
  if (prefix.startsWith("HA0") || prefix.startsWith("HA9")) return "Brent";
  if (prefix.startsWith("HA")) return "Harrow";
  if (prefix.startsWith("UB")) return "Hillingdon";
  if (prefix.startsWith("EN")) return "Barnet";
  return "Unknown";
}
