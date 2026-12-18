import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import postgres from "postgres";

const raw = await readFile("data/generated/dataset.json", "utf8");
const { run, proposals, members, measures } = JSON.parse(raw);
if (!["full", "incremental"].includes(run.mode) || !proposals.length || !members.length || !measures.length) {
  throw new Error("Invalid production collection");
}
const hash = (s) => createHash("sha256").update(s).digest("hex");
const digest = hash(raw);
const sql = postgres(process.env.DATABASE_URL, { max: 1, connect_timeout: 5, query_timeout: 30000 });
try {
  const payload = await sql.begin(async (tx) => {
    const [existing] = await tx`SELECT digest FROM public.collections WHERE collected_at = ${run.collectedAt}`;
    if (!existing) {
      await tx`INSERT INTO public.collections (collected_at,payload,digest)
        VALUES (${run.collectedAt},${raw},${digest}) ON CONFLICT DO NOTHING`;
    }
    const [row] = await tx`SELECT payload FROM public.collections WHERE collected_at = ${run.collectedAt}`;
    if (hash(row.payload) !== digest) throw new Error("Collection digest mismatch");
    return row.payload;
  });
  await writeFile("/tmp/portal-dataset.json", payload, { mode: 0o600 });
  process.env.PORTAL_DATA_FILE = "/tmp/portal-dataset.json";
  process.env.PORTAL_DATA_DIGEST = digest;
  console.log("[storage] PostgreSQL", run.collectedAt, proposals.length);
} catch (error) {
  console.error("[storage] Failed to load collection", error.code ?? "integrity");
  process.exitCode = 1;
} finally {
  await sql.end();
}
if (!process.exitCode) await import("./server.js");
