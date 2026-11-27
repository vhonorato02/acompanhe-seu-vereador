import path from "node:path";
import { CouncilClient } from "../src/lib/council/client";
import { fetchOfficialPhoto } from "../src/lib/council/photos";
import { collectDataset, type PublishedBaseline } from "../src/lib/collection/collect";
import { SITE } from "../src/lib/site";

const log = (line: string) => console.log(`[collect] ${line}`);

async function lastPublished(): Promise<PublishedBaseline> {
  const url = `${SITE.url}/dados/manifesto.json`;
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000), redirect: "follow" });
  if (res.status === 404) return "absent";
  if (!res.ok) throw new Error(`HTTP ${res.status} at ${url}`);
  const m = (await res.json()) as { totais?: { proposicoes?: unknown; normas?: unknown }; execucao?: { modo?: unknown } };
  if (m.execucao?.modo === "amostra") return "absent";
  const { proposicoes: proposals, normas: measures } = m.totais ?? {};
  if (typeof proposals !== "number" || typeof measures !== "number") throw new Error(`${url} has no numeric totals`);
  return { proposals, measures };
}

const token = process.env.CAMARA_API_TOKEN?.trim();
const production = process.env.VERCEL_ENV === "production";

collectDataset({
  root: path.resolve(__dirname, ".."),
  client: token ? new CouncilClient({ token, log }) : undefined,
  production,
  full: process.env.COLLECT_FULL === "1",
  downloadPhoto: (url) => fetchOfficialPhoto(url),
  lastPublished: production ? lastPublished : undefined,
  log,
}).catch((e: unknown) => {
  console.error(`[collect] FAILED: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
