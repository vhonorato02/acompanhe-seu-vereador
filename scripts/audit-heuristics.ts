import { readFile } from "node:fs/promises";
import path from "node:path";
import { WITHHELD_KEYS } from "../src/lib/content/omissions";
import { decodeEntities } from "../src/lib/data/derive";
import { byNeighborhood } from "../src/lib/data/analysis";
import { deriveFields } from "../src/lib/data/enrichment";
import { TOPICS } from "../src/lib/data/topics";
import { readPublicRecord, type PublicRecord } from "../src/lib/collection/exports";
import type { LegislativeRecord } from "../src/lib/data/types";
import { SITE } from "../src/lib/site";

async function load(origin: string): Promise<LegislativeRecord[]> {
  const raw = origin.startsWith("http")
    ? await (await fetch(`${origin}/proposicoes.json`, { signal: AbortSignal.timeout(60_000) })).text()
    : await readFile(path.join(origin, "proposicoes.json"), "utf8");

  return (JSON.parse(raw) as PublicRecord[]).map(readPublicRecord).map((r) => ({ ...r, summary: decodeEntities(r.summary) }));
}

async function main() {
  const origin = process.argv[2] ?? `${SITE.url}/dados`;
  const props = await load(origin);
  const requests = props.filter((r) => deriveFields(r).group === "pedidos");
  const withoutTopic = requests.filter((r) => deriveFields(r).topics.length === 0);
  const rows: string[] = [`# Revisão das classificações automáticas`, ``, `Fonte: ${origin} (${props.length} proposições).`, ``];

  rows.push(`## Assuntos`, ``, `${requests.length} pedidos, ${withoutTopic.length} sem assunto.`, ``);
  for (const t of TOPICS) rows.push(`- ${t.name}: ${requests.filter((r) => deriveFields(r).topics.includes(t.slug)).length}`);
  rows.push(``, `Amostra sem assunto (revise se falta uma palavra na regra):`, ``);
  for (const r of withoutTopic.slice(0, 15)) rows.push(`- ${r.title}: ${r.summary.slice(0, 160).replace(/\s+/g, " ")}`);

  const neighborhoods = byNeighborhood(props, {}, 1);
  rows.push(``, `## Bairros`, ``, `${props.filter((r) => deriveFields(r).neighborhoods.length > 0).length} proposições citam bairro; ${neighborhoods.filter((b) => b.n >= 3).length} bairros com 3 ou mais citações.`, ``);
  rows.push(`Nomes com 1 ou 2 citações (possíveis grafias novas para \`src/lib/content/neighborhoods.ts\`):`, ``);
  rows.push(neighborhoods.filter((b) => b.n < 3).map((b) => `${b.name} (${b.n})`).join(", "));
  rows.push(``, `Todos com 3 ou mais:`, ``, neighborhoods.filter((b) => b.n >= 3).map((b) => `${b.name} (${b.n})`).join(", "));

  const recipients = new Map<string, number>();
  for (const r of requests) {
    const d = deriveFields(r).recipient ?? "nenhum";
    recipients.set(d, (recipients.get(d) ?? 0) + 1);
  }
  rows.push(``, `## Destinatários`, ``, ...[...recipients].map(([d, n]) => `- ${d}: ${n}`));

  const active = props.filter((r) => !WITHHELD_KEYS.has(`${r.type}:${r.id}`));
  const lgpdPatterns: Array<[string, RegExp]> = [
    ["CPF", /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/],
    ["E-mail", /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/],
    ["Telefone", /\(\d{2}\)\s*\d{4,5}-\d{4}/],
    ["Prontuário/Patologia/Paciente nomeado", /\b(prontu[aá]rio\s*n?[º°.]?\s*\d+|patologia\s+d[aeo]\s+paciente|paciente\s+\p{Lu}\p{L}+)/u],
  ];
  rows.push(``, `## Varredura LGPD (dados sensíveis / identificadores em ementas)`, ``);
  for (const [label, re] of lgpdPatterns) {
    const hits = active.filter((r) => re.test(r.summary));
    rows.push(`- ${label}: ${hits.length} registro(s)${hits.length ? ` (${hits.slice(0, 5).map((r) => `${r.type}:${r.id}`).join(", ")})` : ""}`);
  }
  console.log(rows.join("\n"));
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(1);
});
