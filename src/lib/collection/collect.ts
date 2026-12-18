import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { z } from "zod";
import { CollectionError } from "../council/client";
import { validatePhotoUrl } from "../council/photos";
import {
  proposalSchema,
  proposalsResponse,
  typesResponse,
  unknownKeys,
  membersResponse,
  type ApiProposal,
  type ApiType,
  type CouncilMemberResponse,
} from "../council/schema";
import { DATA_SOURCE, SCOPE_DESCRIPTION, COLLECTION_WARNINGS as W } from "../content/collection";
import { diffAgainst, writeExports } from "./exports";
import { FULL_REFRESH_DAYS, LEGISLATION_TYPES, OVERLAP_DAYS, SCOPE_START, START_YEAR } from "./scope";
import { StagedFiles } from "./staged-files";
import { officialId, memberMap, parseNumberAndYear, toEnactedMeasure, toLegislativeRecord, toMember } from "../data/derive";
import type { Dataset, CollectionRun, EnactedMeasure, LegislativeRecord, RecordType, CouncilMember } from "../data/types";

const MAX_PAGES = 1500;

const MAX_DROP = 0.1;

export interface CouncilApi {
  get(call: string, params?: Record<string, string | number>): Promise<unknown>;
  readonly requests: number;
}

export interface PublishedTotals {
  proposals: number;
  measures: number;
}

export type PublishedBaseline = (PublishedTotals & { collectedAt?: string; records?: ReadonlyMap<string, string> }) | "absent";

export interface CollectionOptions {
  root: string;
  client?: CouncilApi;
  production: boolean;
  full?: boolean;
  downloadPhoto?: (url: string) => Promise<Buffer>;
  lastPublished?: () => Promise<PublishedBaseline>;
  now?: () => Date;
  log?: (msg: string) => void;
  pause?: (ms: number) => Promise<void>;
}

const cacheEntrySchema = z.object({ items: z.record(z.string(), proposalSchema) });
const cacheSchema = z.object({
  version: z.literal(2),
  completedAt: z.string().nullable(),
  proposals: z.record(z.string(), cacheEntrySchema),
  measures: z.record(z.string(), cacheEntrySchema),
});
type Cache = z.infer<typeof cacheSchema>;
type CacheEntry = z.infer<typeof cacheEntrySchema>;

function paths(root: string) {
  const cacheDir = path.join(root, ".next/cache/acompanhe");
  return {
    dataset: path.join(root, "data/generated/dataset.json"),
    data: path.join(root, "public/dados"),
    photos: path.join(root, "public/fotos"),
    cacheDir,
    cache: path.join(cacheDir, "collection.json"),
    fixture: path.join(root, "fixtures/camara-amostra.json"),
  };
}

export function inScope(p: ApiProposal): boolean {
  const { year } = parseNumberAndYear(p.titulo);
  return p.data.slice(0, 10) >= SCOPE_START || (year !== null && year >= START_YEAR);
}

function daysAgo(iso: string, days: number): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

export async function collectDataset(o: CollectionOptions): Promise<Dataset> {
  const now = o.now ?? (() => new Date());
  const log = o.log ?? ((m: string) => console.log(`[collect] ${m}`));
  const pause = o.pause ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const p = paths(o.root);
  const start = now().getTime();
  const warnings: string[] = [];
  const output = new StagedFiles(path.join(o.root, `.collection-tmp-${process.pid}-${start}`));

  try {
    let apiMembers: CouncilMemberResponse[];
    let proposalTypes: ApiType[];
    let measureTypes: ApiType[];
    let proposalsByType: Record<string, ApiProposal[]>;
    let measuresByType: Record<string, ApiProposal[]>;
    let mode: CollectionRun["mode"];
    let requests = 0;
    const photos = new Map<string, string | null>();

    if (!o.client) {
      if (o.production) throw new CollectionError("CAMARA_API_TOKEN is not set in the production environment.", "empty");
      log("CAMARA_API_TOKEN is not set: using the recorded sample in fixtures/ (development only).");
      const fx = JSON.parse(await readFile(p.fixture, "utf8")) as {
        vereadores: unknown;
        proposicoes_tipos: unknown;
        legislacoes_tipos: unknown;
        proposicoes: Record<string, unknown>;
        legislacoes: Record<string, unknown>;
      };
      apiMembers = membersResponse.parse(fx.vereadores);
      proposalTypes = typesOf(fx.proposicoes_tipos, "proposal");
      measureTypes = typesOf(fx.legislacoes_tipos, "measure").filter((t) => LEGISLATION_TYPES.includes(t.contract));
      proposalsByType = Object.fromEntries(Object.entries(fx.proposicoes).map(([k, v]) => [k, proposalsResponse.parse(v).filter(inScope)]));
      measuresByType = Object.fromEntries(Object.entries(fx.legislacoes).map(([k, v]) => [k, proposalsResponse.parse(v).filter(inScope)]));
      mode = "sample";
    } else {
      const client = o.client;
      const cache = await readCache(p.cache, log);
      const incremental =
        cache !== null &&
        cache.completedAt !== null &&
        now().getTime() - Date.parse(cache.completedAt) < FULL_REFRESH_DAYS * 86_400_000 &&
        !o.full;
      mode = incremental ? "incremental" : "full";
      log(`Mode ${mode}${cache?.completedAt ? ` (last full collection: ${cache.completedAt})` : ""}.`);

      const rawMembers = await client.get("vereadores");
      const extras = unknownKeys("member", rawMembers);
      if (extras.length) warnings.push(W.newFields("vereadores", extras));
      const parsedMembers = membersResponse.safeParse(rawMembers);
      if (!parsedMembers.success) throw new CollectionError("Unexpected response shape for vereadores", "format");
      apiMembers = parsedMembers.data;
      if (apiMembers.length < 9 || apiMembers.length > 21) {
        throw new CollectionError(`${apiMembers.length} sitting council members is outside the plausible range`, "plausibility");
      }
      proposalTypes = typesOf(await client.get("proposicoes_tipos"), "proposal");
      measureTypes = typesOf(await client.get("legislacoes_tipos"), "measure").filter((t) => LEGISLATION_TYPES.includes(t.contract));

      const nextCache: Cache = {
        version: 2,
        completedAt: incremental ? (cache?.completedAt ?? null) : now().toISOString(),
        proposals: {},
        measures: {},
      };
      const ctx = { client, incremental, warnings, log };
      for (const t of proposalTypes) nextCache.proposals[t.contract] = await collectType(ctx, "proposicoes", t.contract, cache?.proposals[t.contract]);
      for (const t of measureTypes) nextCache.measures[t.contract] = await collectType(ctx, "legislacoes", t.contract, cache?.measures[t.contract]);
      requests = client.requests;
      await output.write(p.cache, JSON.stringify(nextCache));
      proposalsByType = Object.fromEntries(Object.entries(nextCache.proposals).map(([k, v]) => [k, Object.values(v.items)]));
      measuresByType = Object.fromEntries(Object.entries(nextCache.measures).map(([k, v]) => [k, Object.values(v.items)]));

      for (const v of apiMembers) {
        const slug = toMember(v, null).slug;
        photos.set(slug, await fetchPhoto(v, slug, { ...p, output, download: o.downloadPhoto, pause, warnings, now, log }));
      }
    }

    const members: CouncilMember[] = apiMembers
      .map((v) => toMember(v, null))
      .map((v) => ({ ...v, photo: photos.get(v.slug) ?? null }))
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    if (new Set(members.map((v) => v.slug)).size !== members.length) {
      throw new CollectionError("Two council members produced the same slug.", "format");
    }
    const map = memberMap(members);
    const proposals: LegislativeRecord[] = Object.entries(proposalsByType)
      .flatMap(([type, items]) => items.map((it) => toLegislativeRecord(it, type, map)))
      .sort(stableOrder);
    const measures: EnactedMeasure[] = Object.entries(measuresByType)
      .flatMap(([type, items]) => items.map((it) => toEnactedMeasure(it, type, members)))
      .sort(stableOrder);
    if (proposals.length === 0) throw new CollectionError("No proposals in scope; the collector is broken.", "plausibility");

    const before =
      mode !== "sample" && o.lastPublished ? await checkAgainstPublished(o.lastPublished, proposals.length, measures.length, log) : null;
    const diff =
      before?.collectedAt && before.records
        ? diffAgainst({ collectedAt: before.collectedAt, records: before.records }, [...proposals, ...measures])
        : undefined;

    for (const v of members) {
      if (!proposals.some((r) => r.memberAuthors.includes(v.slug))) {
        warnings.push(W.memberWithoutRecords(v.name));
      }
    }
    const tomorrow = new Date(now().getTime() + 86_400_000).toISOString().slice(0, 10);
    const future = [...proposals, ...measures].filter((r) => r.publishedAt.slice(0, 10) > tomorrow).length;
    if (future > 0) warnings.push(W.futureDates(future));

    const types: RecordType[] = [
      ...proposalTypes.map((t) => ({ contract: t.contract, title: t.titulo, group: "proposal" as const })),
      ...measureTypes.map((t) => ({ contract: t.contract, title: t.titulo, group: "measure" as const })),
    ];
    const dataset: Dataset = {
      source: { ...DATA_SOURCE },
      scope: { start: SCOPE_START, description: SCOPE_DESCRIPTION },
      run: { collectedAt: now().toISOString(), mode, requests, durationMs: now().getTime() - start, warnings: [...new Set(warnings)], diff },
      members,
      types,
      proposals,
      measures,
    };

    await output.write(p.dataset, JSON.stringify(dataset));
    await writeExports(output, p.data, dataset);
    await output.publish();
    for (const a of dataset.run.warnings) log(`warning: ${a}`);
    log(`${proposals.length} proposals, ${measures.length} measures, ${members.length} members; ${requests} requests in ${Math.round(dataset.run.durationMs / 1000)} s.`);
    return dataset;
  } catch (e) {
    await output.discard();
    throw e;
  }
}

function stableOrder(a: LegislativeRecord, b: LegislativeRecord): number {
  return b.publishedAt.localeCompare(a.publishedAt) || a.type.localeCompare(b.type) || Number(b.id) - Number(a.id);
}

async function checkAgainstPublished(
  lastPublished: () => Promise<PublishedBaseline>,
  proposals: number,
  measures: number,
  log: (m: string) => void,
): Promise<Exclude<PublishedBaseline, "absent"> | null> {
  let before: PublishedBaseline;
  try {
    before = await lastPublished();
  } catch (e) {
    throw new CollectionError(`Cannot read the published manifest to verify totals: ${e instanceof Error ? e.message : String(e)}`, "plausibility");
  }
  if (before === "absent") {
    log("No published manifest yet: first publication of this instance, totals check skipped.");
    return null;
  }
  for (const [name, current, previous] of [["proposals", proposals, before.proposals], ["measures", measures, before.measures]] as const) {
    if (previous > 20 && current < previous * (1 - MAX_DROP)) {
      throw new CollectionError(`${current} ${name} now against ${previous} in the last publication; a sudden drop means the collector is broken.`, "plausibility");
    }
  }
  return before;
}

async function readCache(file: string, log: (m: string) => void): Promise<Cache | null> {
  let raw: string;
  try {
    raw = await readFile(file, "utf8");
  } catch {
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    log("Collection cache is not valid JSON: running a full collection.");
    return null;
  }
  const r = cacheSchema.safeParse(parsed);
  if (r.success) return r.data;
  log("Collection cache has an outdated or unknown shape: running a full collection.");
  return null;
}

function typesOf(raw: unknown, group: RecordType["group"]): ApiType[] {
  const parsed = typesResponse.safeParse(raw);
  if (!parsed.success) throw new CollectionError(`Unexpected response shape for the ${group} type list`, "format");
  if (parsed.data.length === 0) throw new CollectionError(`The ${group} type list is empty`, "plausibility");
  return parsed.data;
}

async function collectType(
  ctx: { client: CouncilApi; incremental: boolean; warnings: string[]; log: (m: string) => void },
  call: "proposicoes" | "legislacoes",
  contract: string,
  previous: CacheEntry | undefined,
): Promise<CacheEntry> {
  const { client, incremental, warnings } = ctx;
  const items: Record<string, ApiProposal> = incremental && previous ? { ...previous.items } : {};
  const mostRecent = previous ? Object.values(previous.items).map((i) => i.data).sort().at(-1) : undefined;
  const cutoff = incremental && mostRecent ? daysAgo(mostRecent, OVERLAP_DAYS) : null;
  const seen = new Set<string>();

  let pastBoundary = false;
  for (let pageNumber = 1; pageNumber <= MAX_PAGES; pageNumber++) {
    const raw = await client.get(call, { tipo: contract, pagina: pageNumber });
    const extras = unknownKeys("proposal", raw);
    if (extras.length) warnings.push(W.newFields(`${call}/${contract}`, extras));
    const parsed = proposalsResponse.safeParse(raw);
    if (!parsed.success) {
      throw new CollectionError(`Unexpected response shape for ${call}/${contract} page ${pageNumber}: ${parsed.error.message.slice(0, 300)}`, "format");
    }
    const page = parsed.data;
    if (page.length === 0) {
      if (pageNumber === 1 && previous && Object.keys(previous.items).length > 0) {
        throw new CollectionError(`${call}/${contract}: first page is empty although earlier records exist`, "plausibility");
      }
      break;
    }
    let newOnPage = 0;
    for (const item of page) {
      const id = officialId(item.link);
      if (!id) {
        warnings.push(W.recordWithoutId(`${call}/${contract}`, item.titulo.slice(0, 60)));
        continue;
      }
      if (!seen.has(id)) newOnPage++;
      seen.add(id);

      if (inScope(item)) items[id] = item;
    }

    if (newOnPage === 0 && page.length >= 5) throw new CollectionError(`${call}/${contract}: page ${pageNumber} only repeats records (pagination loop).`, "plausibility");
    const boundary = cutoff && cutoff > SCOPE_START ? cutoff : SCOPE_START;
    const older = page.every((it) => it.data.slice(0, 10) < boundary);
    if (older && pastBoundary) break;
    pastBoundary = older;

    if (pageNumber === MAX_PAGES) throw new CollectionError(`${contract}: page limit reached`, "plausibility");
  }

  const before = previous ? Object.keys(previous.items).length : 0;
  const after = Object.keys(items).length;
  if (!incremental && before > 20 && after < before * (1 - MAX_DROP)) {
    throw new CollectionError(
      `${call}/${contract}: ${after} records now against ${before} in the previous collection; a sudden drop means the collector is broken.`,
      "plausibility",
    );
  }
  ctx.log(`${call}/${contract}: ${after} records in scope (${incremental ? "incremental" : "full"})`);
  return { items };
}

async function fetchPhoto(
  v: CouncilMemberResponse,
  slug: string,
  o: {
    photos: string;
    cacheDir: string;
    output: StagedFiles;
    download?: (url: string) => Promise<Buffer>;
    pause: (ms: number) => Promise<void>;
    warnings: string[];
    now: () => Date;
    log: (msg: string) => void;
  },
): Promise<string | null> {
  if (!o.download) return null;
  try {
    const origin = validatePhotoUrl(v.imagem);
    const ext = (/\.(jpe?g|png|webp)$/i.exec(origin.pathname)?.[1] ?? "jpg").toLowerCase().replace("jpeg", "jpg");
    const name = `${slug}.${ext}`;
    const hash = createHash("sha256").update(origin.href).digest("hex").slice(0, 16);
    const photoCache = path.join(o.cacheDir, "photos", `${slug}-${hash}.${ext}`);
    let bytes: Buffer | null = null;
    try {
      const s = await stat(photoCache);
      if (o.now().getTime() - s.mtimeMs < FULL_REFRESH_DAYS * 86_400_000) bytes = await readFile(photoCache);
    } catch {
      bytes = null;
    }
    if (!bytes) {
      await o.pause(1100);
      bytes = await o.download(origin.href);
      await mkdir(path.dirname(photoCache), { recursive: true });
      await writeFile(photoCache, bytes);
    }
    await o.output.write(path.join(o.photos, name), bytes);
    return `/fotos/${name}`;
  } catch (e) {
    o.log(`photo for ${slug} skipped: ${e instanceof Error ? e.message : String(e)}`);
    o.warnings.push(W.photoUnavailable(v.nome));
    return null;
  }
}
