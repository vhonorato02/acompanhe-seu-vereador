import { EXCLUDED_NEIGHBORHOODS, NEIGHBORHOOD_VARIANTS } from "../content/neighborhoods";
import { normalizeText, slugify } from "./derive";
import { GROUPS, RECIPIENTS } from "@/lib/content/categories";

const TRIGGER = /\b(bairros?|distrito(?:\s+de|(?=\s+moreira\s+c[eé]sar\b)))\b/giu;
const ARTICLE = new Set(["de", "do", "da", "dos", "das"]);

const END = new Set([
  "a", "o", "as", "os", "ao", "aos", "na", "no", "nas", "nos", "em", "entre", "proximo", "proxima", "onde", "que", "para",
  "pelo", "pela", "com", "sendo", "junto", "perto", "atras", "frente", "conforme", "ate", "pois", "visando", "devido",
  "tendo", "sentido", "altura", "rua", "avenida", "av", "estrada", "travessa", "praca", "regiao", "area", "rodovia",
  "referido", "referida", "citado", "citada", "mesmo", "mesma", "inteiro", "todo", "toda", "localizado", "localizada",
  "localizados", "localizadas", "situado", "situada", "solicitando", "solicito", "sobre", "conhecido", "conhecida",
  "questao", "cujo", "cuja", "seja", "sejam", "e", "ou", "x", "se", "nao", "apos", "visto",
]);

const PREFIX = new Set([
  "santa", "santo", "sao", "vila", "jardim", "parque", "alto", "cidade", "residencial", "nova", "novo", "boa", "bela",
  "bom", "campo", "portal", "terra", "chacara", "chacaras", "loteamento", "conjunto", "recanto", "nossa", "senhora",
]);
const ROMAN = /^(?:i{1,3}|iv|v|vi{1,3})$/i;
const MAX_WORDS = 6;

const TO_CANONICAL = new Map<string, string>(
  NEIGHBORHOOD_VARIANTS.flatMap((g) => [g.name, ...g.variants].map((v) => [slugify(v), g.name] as const)),
);
const BLOCKED = new Set(EXCLUDED_NEIGHBORHOODS.map(slugify));

const uppercase = (p: string) => /^[\p{Lu}\d]/u.test(p) || ROMAN.test(p);

function lowercaseTail(tail: readonly string[]): boolean {
  return tail.length > 0 && tail.length <= 3 && tail.every((w) => ARTICLE.has(normalizeText(w)) || !END.has(normalizeText(w)));
}

function readName(excerpt: string, allowArticle = true): string | null {
  const words = excerpt.trim().split(/\s+/).filter(Boolean);
  const name: string[] = [];
  let i = 0;
  let afterArticle = false;
  if (allowArticle && words[0] && ARTICLE.has(normalizeText(words[0]))) {
    i = 1;
    afterArticle = true;
  }
  for (; i < words.length && name.length < MAX_WORDS; i++) {
    const p = (words[i] ?? "").replace(/^["“'(]+|["”')]+$/g, "");
    const n = normalizeText(p);
    if (!p) break;
    if (name.length === 0) {
      if (END.has(n) || ARTICLE.has(n)) break;
      if (!uppercase(p) && !afterArticle) break;
      name.push(p);
      continue;
    }
    if (ARTICLE.has(n)) {
      const next = words[i + 1];
      if (next && uppercase(next) && !END.has(normalizeText(next))) {
        name.push(n);
        continue;
      }
      if (lowercaseTail(words.slice(i))) {
        name.push(...words.slice(i));
        break;
      }
      break;
    }
    if (END.has(n)) break;
    const previous = normalizeText(name[name.length - 1] ?? "");
    if (uppercase(p) || PREFIX.has(previous)) {
      name.push(p);
      continue;
    }

    if (lowercaseTail(words.slice(i))) name.push(...words.slice(i));
    break;
  }
  return name.length > 0 ? name.join(" ") : null;
}

function canonical(name: string): string {
  const title = name
    .replace(/^(?:Loteamento|Bairro)\s+/i, "")
    .replace(/\s+([1-5])$/, (_, d: string) => ` ${["I", "II", "III", "IV", "V"][Number(d) - 1]}`)
    .split(/\s+/)
    .map((p, i) => {
      const b = p.toLocaleLowerCase("pt-BR");
      if (i > 0 && ["de", "do", "da", "dos", "das", "e"].includes(b)) return b;
      if (ROMAN.test(p)) return p.toUpperCase();
      if (/^[A-Z]{2,5}$/.test(p)) return p;
      return b.charAt(0).toLocaleUpperCase("pt-BR") + b.slice(1);
    })
    .join(" ");
  return TO_CANONICAL.get(slugify(title)) ?? title;
}

export function neighborhoodsOf(text: string): string[] {
  const findings = new Map<string, string>();
  const keep = (raw: string | null, prefix: string) => {
    if (!raw) return;
    const name = canonical(prefix + raw.replace(/[.]+$/, ""));
    const slug = slugify(name);
    if (slug.length < 3 || BLOCKED.has(slug) || /^(?:zona|regiao)(?:-|$)/.test(slug)) return;
    findings.set(slug, name);
  };
  for (const m of text.matchAll(TRIGGER)) {
    const trigger = normalizeText(m[1] ?? "");
    const start = (m.index ?? 0) + m[0].length;

    const rest = text.slice(start).replace(/Nossa Sra\.?/gi, "Nossa Senhora").split(/[.;:!?()\n/–—]\s|[;:()\n/–—]|\.$/)[0] ?? "";
    const exact = rest.trim().match(/^(?:(?:do|de)\s+)?(araretama|moreira\s+c[eé]sar)\b/iu);
    if (exact && trigger !== "bairros" && !/^\s+e\s+/iu.test(rest.trim().slice(exact[0].length))) {
      keep(exact[1] ?? null, "");
      continue;
    }
    if (trigger.startsWith("distrito")) {
      keep(readName(rest.split(",")[0] ?? "", false), "Distrito de ");
    } else if (trigger === "bairros") {
      for (const [n, item] of rest.split(/,\s*|\s+e\s+/).entries()) {
        const name = readName(item, n === 0);
        if (!name) break;
        keep(name, "");
      }
    } else {
      const excerpt = (rest.split(",")[0] ?? "").replace(/\bResidencial e Comercial\b/gi, "Residencial_e_Comercial");

      for (const part of excerpt.split(/\s+e\s+(?=[\p{Lu}])/u)) {
        const name = readName(part);
        if (!name) break;
        keep(name.replace(/_/g, " "), "");
      }
    }
  }
  return [...findings.values()];
}

export type Recipient = (typeof RECIPIENTS)[number]["slug"] | "outros";

export function recipientOf(summary: string, type = ""): Recipient {
  const start = normalizeText(summary.slice(0, 160));
  const specific = RECIPIENTS.filter((d) => d.slug !== "prefeitura");
  for (const d of specific) if (d.re.test(start)) return d.slug;

  if (RECIPIENTS[0].re.test(start) || /^indico\b/.test(start) || type.startsWith("Indicacoes")) return "prefeitura";
  return "outros";
}

export function originatingBill(summary: string): { type: string; number: number; year: number } | null {
  const m =
    /projeto de (lei complementar|lei(?: ordinaria)?|decreto legislativo|resolucao|emenda a lei organica)\s*n?\s*[.º°o]*\s*([\d.]+)\s*\/\s*(\d{4})/.exec(
      normalizeText(summary),
    );
  if (!m?.[1] || !m[2] || !m[3]) return null;
  const type = {
    "lei complementar": "Projetos-de-Lei-Complementar",
    lei: "Projetos-de-Lei-Ordinaria",
    "lei ordinaria": "Projetos-de-Lei-Ordinaria",
    "decreto legislativo": "Projetos-de-Decreto-Legislativo",
    resolucao: "Projetos-de-Resolucao",
    "emenda a lei organica": "Propostas-de-Emenda-a-Lei-Organica",
  }[m[1]];
  if (!type) return null;
  return { type, number: Number(m[2].replace(/\./g, "")), year: Number(m[3]) };
}

export type RecordGroup = (typeof GROUPS)[number]["slug"];

export function groupOf(type: string): RecordGroup {
  return GROUPS.find((g) => (g.types as readonly string[]).includes(type))?.slug ?? "camara";
}
