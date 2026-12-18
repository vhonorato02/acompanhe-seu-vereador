import { slugify } from "./derive";
import { isKnownPlace } from "./gazetteer";
import { deriveFields } from "./enrichment";
import { GROUPS, RECIPIENTS } from "@/lib/content/categories";
import { originatingBill, type RecordGroup } from "./extraction";
import { countBy, type QueryContext, type Filters } from "./query";
import { TOPICS } from "@/lib/content/topics";
import type { Dataset, EnactedMeasure, LegislativeRecord } from "./types";

export const MIN_NEIGHBORHOOD = 3;
export const MIN_MEMBER_NEIGHBORHOOD = 2;
const BILLS = ["Projetos-de-Lei-Ordinaria", "Projetos-de-Lei-Complementar"];

export interface Count {
  slug: string;
  name: string;
  n: number;
  filter: Filters;
  validated?: boolean;
}

export interface MonthlyCount {
  month: string;
  total: number;
  byGroup: Record<RecordGroup, number>;
}

export interface MemberPair {
  a: string;
  b: string;
  n: number;
}

export interface Bill {
  bill: LegislativeRecord;
  law: EnactedMeasure;
}

export function months(start: string, end: string): string[] {
  const out: string[] = [];
  let [a, m] = start.slice(0, 7).split("-").map(Number) as [number, number];
  const [fa, fm] = end.slice(0, 7).split("-").map(Number) as [number, number];
  while (a < fa || (a === fa && m <= fm)) {
    out.push(`${a}-${String(m).padStart(2, "0")}`);
    m++;
    if (m > 12) {
      m = 1;
      a++;
    }
  }
  return out;
}

function emptyGroup(): Record<RecordGroup, number> {
  return { pedidos: 0, projetos: 0, homenagens: 0, camara: 0 };
}

export function byMonth(records: readonly LegislativeRecord[], list: string[]): MonthlyCount[] {
  const idx = new Map(list.map((m, i) => [m, i]));
  const out = list.map((month) => ({ month, total: 0, byGroup: emptyGroup() }));
  for (const r of records) {
    const i = idx.get(r.publishedAt.slice(0, 7));
    if (i === undefined) continue;
    const target = out[i];
    if (!target) continue;
    target.total++;
    target.byGroup[deriveFields(r).group]++;
  }
  return out;
}

export function byGroup(records: readonly LegislativeRecord[], base: Filters = {}): Count[] {
  return GROUPS.map((g) => ({ slug: g.slug, name: g.name, n: countBy(records, { ...base, group: g.slug }), filter: { ...base, group: g.slug } }));
}

export function byTopic(records: readonly LegislativeRecord[], base: Filters = {}): Count[] {
  return TOPICS.map((t) => ({ slug: t.slug, name: t.name, n: countBy(records, { ...base, topic: t.slug }), filter: { ...base, topic: t.slug } }))
    .filter((c) => c.n > 0)
    .sort((x, y) => y.n - x.n || x.name.localeCompare(y.name, "pt-BR"));
}

function mostUsedName(spellings: Map<string, number> | undefined, slug: string): string {
  if (!spellings) return slug;
  return [...spellings.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"))[0]?.[0] ?? slug;
}

export function byNeighborhood(records: readonly LegislativeRecord[], base: Filters = {}, minimum = MIN_NEIGHBORHOOD): Count[] {
  const names = new Map<string, Map<string, number>>();
  const counter = new Map<string, number>();
  for (const r of records) {
    const fields = deriveFields(r);
    fields.neighborhoods.forEach((name, i) => {
      const s = fields.neighborhoodSlugs[i] ?? slugify(name);
      const spellings = names.get(s) ?? new Map<string, number>();
      spellings.set(name, (spellings.get(name) ?? 0) + 1);
      names.set(s, spellings);
      counter.set(s, (counter.get(s) ?? 0) + 1);
    });
  }
  return [...counter.entries()]
    .filter(([, n]) => n >= minimum)
    .map(([slug, n]) => {
      const name = mostUsedName(names.get(slug), slug);
      return { slug, name, n, filter: { ...base, neighborhood: slug }, validated: isKnownPlace(name) };
    })
    .sort((x, y) => y.n - x.n || x.name.localeCompare(y.name, "pt-BR"));
}

export function byRecipient(records: readonly LegislativeRecord[], base: Filters = {}): Count[] {
  return [...RECIPIENTS.map((d) => ({ slug: d.slug as string, name: d.name as string })), { slug: "outros", name: "Outros" }]
    .map((d) => ({ ...d, filter: { ...base, recipient: d.slug } }))
    .map((d) => ({ ...d, n: countBy(records, d.filter) }))
    .filter((d) => d.n > 0)

    .sort((a, b) => (a.slug === "outros" ? 1 : b.slug === "outros" ? -1 : b.n - a.n));
}

export function memberPairs(records: readonly LegislativeRecord[]): MemberPair[] {
  const counter = new Map<string, number>();
  for (const r of records) {
    const vs = [...r.memberAuthors].sort();
    for (let i = 0; i < vs.length; i++)
      for (let j = i + 1; j < vs.length; j++) {
        const k = `${vs[i]}|${vs[j]}`;
        counter.set(k, (counter.get(k) ?? 0) + 1);
      }
  }
  return [...counter.entries()].map(([k, n]) => {
    const [a = "", b = ""] = k.split("|");
    return { a, b, n };
  });
}

export function enactedBills(d: Pick<Dataset, "proposals" | "measures">): Bill[] {
  const byKey = new Map(d.proposals.map((p) => [`${p.type}:${p.number}/${p.year}`, p]));
  const out: Bill[] = [];
  for (const law of d.measures) {
    const o = originatingBill(law.summary);
    if (!o) continue;
    const bill = byKey.get(`${o.type}:${o.number}/${o.year}`);
    if (bill) out.push({ bill, law });
  }
  return out;
}

const memoEnacted = new WeakMap<object, ReadonlySet<string>>();

export function enactedIds(d: Pick<Dataset, "proposals" | "measures">): ReadonlySet<string> {
  const hit = memoEnacted.get(d);
  if (hit) return hit;
  const ids = new Set(enactedBills(d).map((v) => `${v.bill.type}:${v.bill.id}`));
  memoEnacted.set(d, ids);
  return ids;
}

export function context(d: Pick<Dataset, "proposals" | "measures">): QueryContext {
  return { enacted: enactedIds(d) };
}

export interface FunnelChart {
  author: "vereadores" | "executivo";
  submitted: number;
  enacted: number;
  submittedFilter: Filters;
  enactedFilter: Filters;
}

export function legislativeFunnel(d: Pick<Dataset, "proposals" | "measures">): FunnelChart[] {
  const ctx = context(d);
  return (["vereadores", "executivo"] as const).map((author) => {
    const submittedFilter: Filters = { type: "Projetos-de-Lei-Ordinaria", origin: author };
    const enactedFilter: Filters = { ...submittedFilter, law: true };
    return {
      author,
      submitted: countBy(d.proposals, submittedFilter, ctx),
      enacted: countBy(d.proposals, enactedFilter, ctx),
      submittedFilter,
      enactedFilter,
    };
  });
}

export function billsOf(d: Dataset, slug: string): LegislativeRecord[] {
  return d.proposals.filter((p) => BILLS.includes(p.type) && p.memberAuthors.includes(slug));
}

export function lawUnits<L extends { id: string; type: string }>(pairs: ReadonlyArray<{ law: L; bill: { id: string; type: string } }>) {
  const laws = pairs.filter((p) => p.law.type.startsWith("Leis"));
  const bills = new Map(laws.map((p) => [p.bill.id, p.bill.type]));
  return {
    laws: [...new Map(laws.map((p) => [p.law.id, p.law])).values()],
    bills: bills.size,
    ordinary: [...bills.values()].filter((t) => t === "Projetos-de-Lei-Ordinaria").length,
  };
}

export function percent(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 100);
}

export function percent1(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 1000) / 10;
}
