import { normalizeText } from "./derive";
import type { EnactedMeasure } from "./types";

const fingerprint = (m: EnactedMeasure) => normalizeText(m.summary).replace(/[^a-z0-9]+/g, "").slice(0, 200);

export function uniqueMeasures(measures: readonly EnactedMeasure[]): EnactedMeasure[] {
  const groups = new Map<string, EnactedMeasure[]>();
  for (const m of measures) {
    const key = m.number === null || m.year === null ? `id:${m.type}:${m.id}` : `${m.type}:${m.number}/${m.year}:${fingerprint(m)}`;
    const group = groups.get(key);
    if (group) group.push(m);
    else groups.set(key, [m]);
  }
  return [...groups.values()].map((group) => {
    const [kept, ...rest] = [...group].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.id.localeCompare(a.id)) as [
      EnactedMeasure,
      ...EnactedMeasure[],
    ];
    if (rest.length === 0) return kept;
    return {
      ...kept,
      authorshipCitedInSummary: [...new Set(group.flatMap((m) => m.authorshipCitedInSummary))],
      alsoPublished: rest.map((m) => ({ id: m.id, link: m.link, publishedAt: m.publishedAt })),
    };
  });
}

export function substituteOf(summary: string): { substitute: string; bill: string } | null {
  const m = /substitutivo\s*(?:n\s*[.º°o]*\s*)?([\d.]+\s*\/\s*\d{4})\s+ao\s+projeto\s+de\s+[a-z ]*?n\s*[.º°o]*\s*([\d.]+\s*\/\s*\d{4})/.exec(
    normalizeText(summary),
  );
  if (!m?.[1] || !m[2]) return null;
  return { substitute: m[1].replace(/\s/g, ""), bill: m[2].replace(/\s/g, "") };
}
