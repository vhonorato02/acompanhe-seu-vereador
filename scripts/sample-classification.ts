import { createHash } from "node:crypto";
import { writeFileSync, readFileSync } from "node:fs";
import { TOPICS } from "@/lib/content/topics";
import { deriveFields } from "@/lib/data/enrichment";
import type { Dataset, LegislativeRecord } from "@/lib/data/types";

const [seed = "dev", randomSize = "150", perTopic = "12", out = "sample.json", ...exclude] = process.argv.slice(2);
const data = JSON.parse(readFileSync("data/generated/dataset.json", "utf8")) as Dataset;
const used = new Set(exclude.flatMap((f) => (JSON.parse(readFileSync(f, "utf8")) as { key: string }[]).map((x) => x.key)));
const key = (r: LegislativeRecord) => `${r.type}:${r.id}`;
const hash = (s: string) => createHash("sha256").update(`${seed}:${s}`).digest("hex");
const requests = data.proposals.filter((r) => deriveFields(r).group === "pedidos");
const population = requests.filter((r) => !used.has(key(r)));

const period = (r: LegislativeRecord) => `${r.publishedAt.slice(0, 4)}-${Number(r.publishedAt.slice(5, 7)) <= 6 ? 1 : 2}`;
const stratum = (r: LegislativeRecord) => `${r.type}|${period(r)}|${r.memberAuthors[0] ?? ""}|${hash(key(r))}`;
const ordered = [...population].sort((a, b) => stratum(a).localeCompare(stratum(b)));
const step = ordered.length / Number(randomSize);
const random = Array.from({ length: Number(randomSize) }, (_, i) => ordered[Math.floor(i * step + step / 2)]!);

const chosen = new Map(random.map((r) => [key(r), { record: r, random: true, stratum: "aleatoria" }]));
for (const t of TOPICS.filter((x) => x.slug !== "homenagens")) {
  population
    .filter((r) => !chosen.has(key(r)) && deriveFields(r).topics.includes(t.slug))
    .sort((a, b) => hash(key(a)).localeCompare(hash(key(b))))
    .slice(0, Number(perTopic))
    .forEach((r) => chosen.set(key(r), { record: r, random: false, stratum: t.slug }));
}

const items = [...chosen.values()]
  .sort((a, b) => hash(`order:${key(a.record)}`).localeCompare(hash(`order:${key(b.record)}`)))
  .map(({ record, random, stratum }) => ({
    key: key(record),
    random,
    stratum,
    type: record.type,
    period: period(record),
    member: record.memberAuthors[0] ?? "",
    text: record.summary.replace(/\(?\b\d{2}\)?\s?9?\d{4}-\d{4}\b/g, "[telefone]"),
  }));
writeFileSync(out, JSON.stringify(items, null, 1));
console.log(JSON.stringify({ requests: requests.length, sample: items.length, random: random.length }));
