import { readFileSync, writeFileSync } from "node:fs";
import { RULES_VERSION } from "@/lib/collection/exports";
import { evaluate, type GoldenItem } from "@/lib/data/evaluation";

const golden = JSON.parse(readFileSync("tests/fixtures/golden-topics.json", "utf8")) as { seed: string; reviewedOn: string; items: GoldenItem[] };
const report = { rulesVersion: RULES_VERSION, seed: golden.seed, reviewedOn: golden.reviewedOn, ...evaluate(golden.items.filter((i) => i.split === "validacao")) };
writeFileSync("src/lib/content/classification-quality.json", `${JSON.stringify(report, null, 1)}\n`);
console.log(JSON.stringify({ exact: report.exact, previousExact: report.previousExact }));
for (const c of report.categories) {
  const f = (r: { hits: number; total: number }) => `${r.hits}/${r.total}`;
  console.log(c.slug, "P", f(c.precision), "R", f(c.recall), "| antes P", f(c.previousPrecision), "R", f(c.previousRecall), "| depois-aleatoria P", f(c.randomPrecision));
}
