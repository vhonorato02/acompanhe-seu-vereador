import path from "node:path";
import { CouncilClient } from "../src/lib/council/client";
import { fetchOfficialPhoto } from "../src/lib/council/photos";
import { collectDataset } from "../src/lib/collection/collect";
import { SITE } from "../src/lib/site";

async function lastPublished(): Promise<{ proposals: number; measures: number } | null> {
  const res = await fetch(`${SITE.url}/dados/manifesto.json`, { signal: AbortSignal.timeout(10_000), redirect: "follow" });
  if (!res.ok) return null;
  const m = (await res.json()) as { totals?: { proposals?: unknown; measures?: unknown }; run?: { mode?: unknown } };

  if (m.run?.mode === "amostra") return null;
  const { proposals, measures } = m.totals ?? {};
  return typeof proposals === "number" && typeof measures === "number" ? { proposals, measures } : null;
}

const token = process.env.CAMARA_API_TOKEN?.trim();
const production = process.env.VERCEL_ENV === "production";

collectDataset({
  root: path.resolve(__dirname, ".."),
  client: token ? new CouncilClient({ token }) : undefined,
  production,
  full: process.env.COLETA_COMPLETA === "1",
  downloadPhoto: (url) => fetchOfficialPhoto(url),
  lastPublished: production ? lastPublished : undefined,
}).catch((e: unknown) => {
  console.error(`[coleta] FALHOU: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
