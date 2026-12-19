import { deriveFields } from "./enrichment";
import { isKnownPlace } from "./gazetteer";
import { slugify } from "./derive";
import { countBy, type Filters } from "./query";
import type { LegislativeRecord } from "./types";

export const MIN_REPEATED = 3;

export interface Repeated {
  topic: string;
  place: string;
  recipient: string;
  n: number;
  filter: Filters;
}

export function repeatedRequests(records: readonly LegislativeRecord[], base: Filters, limit = 6): Repeated[] {
  const seen = new Map<string, { topic: string; place: string; recipient: string; n: number }>();
  for (const r of records) {
    const f = deriveFields(r);
    if (f.group !== "pedidos" || !f.recipient) continue;
    for (const place of f.neighborhoods.filter(isKnownPlace)) {
      for (const topic of f.topics) {
        const key = `${topic}|${slugify(place)}|${f.recipient}`;
        const hit = seen.get(key);
        if (hit) hit.n += 1;
        else seen.set(key, { topic, place, recipient: f.recipient, n: 1 });
      }
    }
  }
  return [...seen.values()]
    .filter((c) => c.n >= MIN_REPEATED)
    .sort((a, b) => b.n - a.n)
    .slice(0, limit)
    .map((c) => {
      const filter: Filters = { ...base, group: "pedidos", topic: c.topic, neighborhood: slugify(c.place), recipient: c.recipient };
      return { ...c, filter, n: countBy(records, filter) };
    });
}
