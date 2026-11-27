import type { ApiProposal, CouncilMemberResponse } from "../council/schema";
import { MEMBER_ALIASES } from "../content/aliases";
import { WITHHELD_KEYS, WITHHELD_SUMMARY } from "../content/omissions";
import type { EnactedMeasure, LegislativeRecord, CouncilMember } from "./types";

export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

const ENTITIES: Record<string, string> = { quot: '"', apos: "'", amp: "&", lt: "<", gt: ">", nbsp: " " };

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]+);/gi, (whole, body: string) => {
    if (body.startsWith("#")) {
      const cp = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isInteger(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : whole;
    }
    return ENTITIES[body.toLowerCase()] ?? whole;
  });
}

export function slugify(text: string): string {
  return normalizeText(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function referenceYear(r: { year: number | null; publishedAt: string }): number {
  return r.year ?? Number(r.publishedAt.slice(0, 4));
}

export function parseNumberAndYear(title: string): { number: number | null; year: number | null } {
  const m = /n\.?\s*[º°o]?\s*([\d.]+)\s*\/\s*(\d{4})/i.exec(title);
  if (!m || m[1] === undefined || m[2] === undefined) return { number: null, year: null };
  return { number: Number(m[1].replace(/\./g, "")), year: Number(m[2]) };
}

export function officialId(link: string): string | null {
  const m = /\/(\d+)(?:#.*)?$/.exec(link);
  return m?.[1] ?? null;
}

export function splitAuthors(authorship: string): string[] {
  return authorship
    .split(";")
    .map((a) => a.trim())
    .filter((a) => a.length > 0);
}

export function memberMap(members: readonly Pick<CouncilMember, "slug" | "name">[]): Map<string, string> {
  const m = new Map(members.map((v) => [normalizeText(v.name), v.slug]));
  const active = new Set(members.map((v) => v.slug));
  for (const [slug, names] of Object.entries(MEMBER_ALIASES)) {
    if (!active.has(slug)) continue;
    for (const name of names) if (!m.has(normalizeText(name))) m.set(normalizeText(name), slug);
  }
  return m;
}

export function toMember(v: CouncilMemberResponse, photo: string | null): CouncilMember {
  return {
    slug: slugify(v.nome),
    name: v.nome,
    party: v.partido,
    role: v.funcao,
    photo,
    photoSource: v.imagem,
    link: v.link,
  };
}

export function toLegislativeRecord(
  p: ApiProposal,
  type: string,
  members: Map<string, string>,
  withheld: ReadonlySet<string> = WITHHELD_KEYS,
): LegislativeRecord {
  const id = officialId(p.link);
  if (id === null) throw new Error(`Link has no numeric id: ${p.link}`);
  const authorship = decodeEntities(p.autoria);
  const authors = splitAuthors(authorship);
  const memberAuthors = unique(
    authors.map((a) => members.get(normalizeText(a))).filter((s): s is string => s !== undefined),
  );
  return {
    id,
    type,
    title: decodeEntities(p.titulo).trim(),
    ...parseNumberAndYear(p.titulo),
    summary: withheld.has(`${type}:${id}`) ? WITHHELD_SUMMARY : decodeEntities(p.ementa).replace(/\r\n?/g, "\n").trim(),
    authorship: authorship.trim(),
    authors,
    memberAuthors,
    publishedAt: p.data,
    link: p.link.replace(/#.*$/, ""),
  };
}

export function citedAuthor(summary: string, members: readonly Pick<CouncilMember, "slug" | "name">[]): string[] {
  const text = normalizeText(summary);
  const excerpt = /de autoria d[oa]s? (?:vereador|vereadora|vereadores|vereadoras)\b(.*)/.exec(text);
  if (!excerpt?.[1]) return [];
  const rest = excerpt[1];
  return members.filter((v) => rest.includes(normalizeText(v.name))).map((v) => v.slug);
}

export function toEnactedMeasure(
  p: ApiProposal,
  type: string,
  members: readonly CouncilMember[],
  withheld: ReadonlySet<string> = WITHHELD_KEYS,
): EnactedMeasure {
  const base = toLegislativeRecord(p, type, memberMap(members), withheld);

  return { ...base, authorshipCitedInSummary: citedAuthor(decodeEntities(p.ementa), members) };
}

function unique<T>(xs: T[]): T[] {
  return [...new Set(xs)];
}
