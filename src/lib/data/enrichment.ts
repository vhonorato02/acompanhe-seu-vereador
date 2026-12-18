import { slugify } from "./derive";
import { neighborhoodsOf, recipientOf, groupOf, type Recipient, type RecordGroup } from "./extraction";
import { topicsOf } from "@/lib/content/topics";
import type { LegislativeRecord } from "./types";

export interface DerivedData {
  topics: string[];
  neighborhoods: string[];
  neighborhoodSlugs: string[];
  recipient: Recipient | null;
  group: RecordGroup;
}

const cache = new Map<string, DerivedData>();

export function deriveFields(r: LegislativeRecord): DerivedData {
  const k = `${r.type}:${r.id}:${r.summary}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const neighborhoods = neighborhoodsOf(r.summary);
  const group = groupOf(r.type);
  const v: DerivedData = {
    topics: topicsOf(r.summary, neighborhoods).filter((t) => group !== "pedidos" || t !== "homenagens"),
    neighborhoods,
    neighborhoodSlugs: neighborhoods.map(slugify),
    recipient: group === "pedidos" ? recipientOf(r.summary, r.type) : null,
    group,
  };
  cache.set(k, v);
  return v;
}
