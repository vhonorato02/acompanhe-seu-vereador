import { TYPE_ORDER } from "../content/glossary";
import { countBy, filterRecords } from "./query";
import type { LegislativeRecord } from "./types";

export interface YearRange {

  year: number | null;
  total: number;
  byType: Array<{ type: string; n: number }>;

  byMonth: number[];
}

export function yearRanges(records: readonly LegislativeRecord[], author: string): YearRange[] {
  const theirs = filterRecords(records, { author });
  const years = [...new Set(theirs.map((r) => r.year).filter((a): a is number => a !== null))].sort((a, b) => a - b);
  const types = [
    ...TYPE_ORDER,
    ...[...new Set(theirs.map((r) => r.type))].filter((t) => !TYPE_ORDER.includes(t)),
  ];
  const slice = (year: number | null): YearRange => {
    const f = year === null ? { author } : { author, year };
    return {
      year,
      total: countBy(records, f),
      byType: types.map((type) => ({ type, n: countBy(records, { ...f, type }) })).filter((x) => x.n > 0),
      byMonth: year === null ? [] : Array.from({ length: 12 }, (_, i) => countBy(records, { ...f, month: i + 1 })),
    };
  };
  return [...years.map(slice), slice(null)];
}
