import type { LegislativeRecord } from "./types";

export interface Peak {
  month: string;
  total: number;
  day: string;
  onDay: number;
}

export function peaks(records: readonly LegislativeRecord[]): Peak[] {
  const months = new Map<string, Map<string, number>>();
  for (const r of records) {
    const day = r.publishedAt.slice(0, 10);
    const month = day.slice(0, 7);
    const days = months.get(month) ?? new Map<string, number>();
    days.set(day, (days.get(day) ?? 0) + 1);
    months.set(month, days);
  }
  const totals = [...months].map(([month, days]) => {
    const [day, onDay] = [...days].sort((a, b) => b[1] - a[1])[0] as [string, number];
    return { month, total: [...days.values()].reduce((a, b) => a + b, 0), day, onDay };
  });
  const sorted = totals.map((t) => t.total).sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
  return totals.filter((t) => t.total > median * 1.5 || t.onDay >= 150).sort((a, b) => a.month.localeCompare(b.month));
}
