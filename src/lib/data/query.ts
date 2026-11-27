import { normalizeText, referenceYear } from "./derive";
import { deriveFields } from "./enrichment";
import { RECIPIENTS } from "@/lib/content/categories";
import { QUERY_MAX_LENGTH } from "./limits";
import type { LegislativeRecord } from "./types";

const VALID_RECIPIENTS = new Set<string>([...RECIPIENTS.map((d) => d.slug), "outros"]);

export interface Filters {
  type?: string;
  year?: number;
  month?: number;
  author?: string;
  coauthor?: string;
  q?: string;
  topic?: string;
  neighborhood?: string;
  group?: string;
  pub?: string;
  recipient?: string;
  joint?: true;
  origin?: "vereadores" | "executivo";
  law?: true;
}

export interface QueryContext {
  enacted?: ReadonlySet<string>;
}

const memoText = new WeakMap<LegislativeRecord, string>();

function searchText(r: LegislativeRecord): string {
  let t = memoText.get(r);
  if (t === undefined) {
    t = normalizeText(`${r.title} ${r.summary} ${r.authorship}`);
    memoText.set(r, t);
  }
  return t;
}

export function filterRecords<T extends LegislativeRecord>(records: readonly T[], f: Filters, ctx: QueryContext = {}): T[] {
  const terms = f.q ? normalizeText(f.q).split(" ").filter(Boolean) : [];
  const enacted = ctx.enacted;
  if (f.law && !enacted) throw new Error("The law filter needs QueryContext.enacted.");
  return records.filter((r) => {
    if (f.type && r.type !== f.type) return false;
    if (f.year !== undefined && referenceYear(r) !== f.year) return false;
    if (f.month !== undefined && Number(r.publishedAt.slice(5, 7)) !== f.month) return false;
    if (f.author && !r.memberAuthors.includes(f.author)) return false;
    if (f.coauthor && !r.memberAuthors.includes(f.coauthor)) return false;
    if (f.pub && r.publishedAt.slice(0, 7) !== f.pub) return false;
    if (f.joint && r.memberAuthors.length < 2) return false;
    if (f.origin === "vereadores" && r.memberAuthors.length === 0) return false;
    if (f.origin === "executivo" && (r.memberAuthors.length > 0 || !/poder executivo/i.test(r.authorship))) return false;
    if (f.law && !enacted?.has(`${r.type}:${r.id}`)) return false;
    if (f.topic || f.neighborhood || f.group || f.recipient) {
      const fields = deriveFields(r);
      if (f.topic && !fields.topics.includes(f.topic)) return false;
      if (f.neighborhood && !fields.neighborhoodSlugs.includes(f.neighborhood)) return false;
      if (f.group && fields.group !== f.group) return false;
      if (f.recipient && fields.recipient !== f.recipient) return false;
    }
    if (terms.length > 0) {
      const target = searchText(r);
      if (!terms.every((t) => target.includes(t))) return false;
    }
    return true;
  });
}

export function countBy(records: readonly LegislativeRecord[], f: Filters, ctx: QueryContext = {}): number {
  return filterRecords(records, f, ctx).length;
}

export function sortRecords<T extends LegislativeRecord>(records: readonly T[]): T[] {
  return [...records].sort(
    (a, b) =>
      b.publishedAt.localeCompare(a.publishedAt) ||
      (b.number ?? 0) - (a.number ?? 0) ||
      b.id.localeCompare(a.id),
  );
}

export function paginate<T>(xs: readonly T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(xs.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  return {
    items: xs.slice((current - 1) * pageSize, current * pageSize),
    page: current,
    totalPages,
    total: xs.length,
  };
}

export function filterParams(f: Filters): Array<[string, string]> {
  const p: Array<[string, string]> = [];
  const by = (k: string, v: string | number | undefined) => {
    if (v !== undefined && v !== "") p.push([k, String(v)]);
  };
  by("tipo", f.type);
  by("ano", f.year);
  by("mes", f.month);
  by("autor", f.author);
  by("coautor", f.coauthor);
  by("q", f.q);
  by("tema", f.topic);
  by("bairro", f.neighborhood);
  by("grupo", f.group);
  by("pub", f.pub);
  by("destino", f.recipient);
  if (f.joint) p.push(["conjunto", "1"]);
  by("origem", f.origin);
  if (f.law) p.push(["lei", "1"]);
  return p;
}

export function listUrl(base: "/proposicoes" | "/normas", f: Filters, page?: number): string {
  const p = new URLSearchParams(filterParams(f));
  if (page && page > 1) p.set("pagina", String(page));
  const s = p.toString();
  return s ? `${base}?${s}` : base;
}

export function readFilters(
  sp: Record<string, string | string[] | undefined>,
  validTypes: ReadonlySet<string>,
  validAuthors: ReadonlySet<string>,
): Filters & { page: number } {
  const single = (k: string) => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const type = single("tipo");
  const year = Number(single("ano"));
  const month = Number(single("mes"));
  const author = single("autor");
  const coauthor = single("coautor");
  const q = single("q")?.slice(0, QUERY_MAX_LENGTH).trim();
  const slug = (k: string) => {
    const v = single(k);
    return v && /^[a-z0-9-]{2,80}$/.test(v) ? v : undefined;
  };
  const page = Number(single("pagina"));
  const recipient = single("destino");
  const origin = single("origem");
  return {
    type: type && validTypes.has(type) ? type : undefined,
    year: Number.isInteger(year) && year >= 1900 && year <= 2100 ? year : undefined,
    month: Number.isInteger(month) && month >= 1 && month <= 12 ? month : undefined,
    author: author && validAuthors.has(author) ? author : undefined,
    coauthor: coauthor && validAuthors.has(coauthor) ? coauthor : undefined,
    q: q ? q : undefined,
    topic: slug("tema"),
    neighborhood: slug("bairro"),
    group: slug("grupo"),
    pub: /^\d{4}-\d{2}$/.test(single("pub") ?? "") ? single("pub") : undefined,
    recipient: recipient && VALID_RECIPIENTS.has(recipient) ? recipient : undefined,
    joint: single("conjunto") === "1" ? true : undefined,
    origin: origin === "vereadores" || origin === "executivo" ? origin : undefined,
    law: single("lei") === "1" ? true : undefined,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}
