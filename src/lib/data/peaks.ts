import type { LegislativeRecord } from "./types";

export interface Peak {
  month: string;
  total: number;
  days: Array<{ day: string; n: number }>;
  usual: number;
}

export const PEAK_FACTOR = 1.5;

export function peaks(records: readonly LegislativeRecord[]): Peak[] {
  const months = new Map<string, Map<string, number>>();
  for (const r of records) {
    const day = r.publishedAt.slice(0, 10);
    const days = months.get(day.slice(0, 7)) ?? new Map<string, number>();
    days.set(day, (days.get(day) ?? 0) + 1);
    months.set(day.slice(0, 7), days);
  }
  const busiest = [...months.values()].map((days) => Math.max(...days.values())).sort((a, b) => a - b);
  const usual = busiest[Math.floor(busiest.length / 2)] ?? 0;
  return [...months]
    .map(([month, days]) => ({
      month,
      total: [...days.values()].reduce((a, b) => a + b, 0),
      days: [...days]
        .filter(([, count]) => count > usual * PEAK_FACTOR)
        .map(([day, count]) => ({ day, n: count }))
        .sort((a, b) => a.day.localeCompare(b.day)),
      usual,
    }))
    .filter((p) => p.days.length > 0)
    .sort((a, b) => a.month.localeCompare(b.month));
}
