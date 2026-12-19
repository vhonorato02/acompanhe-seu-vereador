import { MEMBER_ALIASES } from "../content/aliases";
import { normalizeText } from "./derive";
import { filterRecords, sortRecords, type QueryContext, type Filters } from "./query";
import type { LegislativeRecord, CouncilMember } from "./types";

const TYPE_ALIASES: Array<[RegExp, string]> = [
  [/^(req|reqs|requerimentos?)$/, "Requerimentos"],
  [/^(ind|indicacao|indicacoes)$/, "Indicacoes"],
  [/^(mocao|mocoes|moc)$/, "Mocoes"],
  [/^(emenda|emendas)$/, "Emendas"],
  [/^(pl|plo|projeto|projetos)$/, "Projetos-de-Lei-Ordinaria"],
  [/^plc$/, "Projetos-de-Lei-Complementar"],
  [/^pr$/, "Projetos-de-Resolucao"],
  [/^pdl$/, "Projetos-de-Decreto-Legislativo"],
  [/^(veto|vetos)$/, "Vetos"],
];

const GENERIC = /^(proposicao|proposicoes|preposicao|preposicoes)$/;

export interface SearchQuery {
  text: string;
  type?: string;
  number?: number;
  year?: number;
}

export interface SearchResponse {
  q: string;
  query?: SearchQuery;
  total: number;
  items: LegislativeRecord[];
  members: CouncilMember[];
  authors: CouncilMember[];
  measures: number;
}

export function parseQuery(q: string): SearchQuery {
  let rest = normalizeText(q).replace(/\bn\s*[.º°]+\s*/g, " ");
  const out: SearchQuery = { text: "" };
  const num = /\b(\d{1,5})\s*\/\s*(\d{4})\b/.exec(rest);
  if (num?.[1] && num[2]) {
    out.number = Number(num[1]);
    out.year = Number(num[2]);
    rest = rest.replace(num[0], " ");
  }
  const remainder: string[] = [];
  for (const p of rest.split(" ").filter(Boolean)) {
    if (GENERIC.test(p)) continue;
    const t = TYPE_ALIASES.find(([re]) => re.test(p));
    if (t && out.type === undefined) out.type = t[1];
    else if (/^\d{1,5}$/.test(p) && out.number === undefined) out.number = Number(p);
    else remainder.push(p);
  }
  out.text = remainder.join(" ");
  return out;
}

export function matchingMembers(q: string, members: readonly CouncilMember[]): CouncilMember[] {
  const n = normalizeText(q);
  if (n.length < 3) return [];
  return members.filter((v) => {
    const targets = [`${v.name} ${v.party}`, ...(MEMBER_ALIASES[v.slug] ?? [])].map(normalizeText);
    return targets.some((a) => a.includes(n)) || n.includes(normalizeText(v.name));
  });
}

export function searchRecords<T extends LegislativeRecord>(records: readonly T[], q: string, extra: Filters = {}, ctx: QueryContext = {}): T[] {
  const c = parseQuery(q);
  const base = filterRecords(records, { ...extra, type: extra.type ?? c.type, q: c.text || undefined }, ctx);
  const byNumber =
    c.number !== undefined
      ? base.filter((r) => r.number === c.number && (c.year === undefined || r.year === c.year))
      : base;
  return sortRecords(byNumber);
}
