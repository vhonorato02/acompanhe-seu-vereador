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
import { writeExports } from "./exports";
import { StagedFiles } from "./staged-files";
import { officialId, memberMap, parseNumberAndYear, toEnactedMeasure, toLegislativeRecord, toMember } from "../data/derive";
import type { Dataset, CollectionRun, EnactedMeasure, LegislativeRecord, RecordType, CouncilMember } from "../data/types";

export const SCOPE_START = "2025-01-01";
const START_YEAR = 2025;

export const LEGISLATION_TYPES = ["Leis-Ordinarias", "Leis-Complementares", "Emendas-a-Lei-Organica", "Resolucoes", "Decretos-Legislativos"];
export const FULL_REFRESH_DAYS = 30;
export const OVERLAP_DAYS = 45;
const MAX_PAGES = 1500;

const MAX_DROP = 0.1;

export interface CouncilApi {
  get(call: string, params?: Record<string, string | number>): Promise<unknown>;
  readonly requests: number;
}

export interface CollectionOptions {

  root: string;

  client?: CouncilApi;
  production: boolean;

  full?: boolean;
  downloadPhoto?: (url: string) => Promise<Buffer>;

  lastPublished?: () => Promise<{ proposals: number; measures: number } | null>;
  now?: () => Date;
  log?: (msg: string) => void;
  pause?: (ms: number) => Promise<void>;
}

const cacheEntrySchema = z.object({ items: z.record(z.string(), proposalSchema) });
const cacheSchema = z.object({
  version: z.literal(1),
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
    cache: path.join(cacheDir, "coleta.json"),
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
  const log = o.log ?? ((m: string) => console.log(`[coleta] ${m}`));
  const pause = o.pause ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const p = paths(o.root);
  const start = now().getTime();
  const warnings: string[] = [];
  const output = new StagedFiles(path.join(o.root, `.coleta-tmp-${process.pid}-${start}`));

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
      if (o.production) throw new CollectionError("CAMARA_API_TOKEN ausente no ambiente de produção.", "vazio");
      log("Sem CAMARA_API_TOKEN: usando a amostra real em fixtures/ (só para desenvolvimento).");
      const fx = JSON.parse(await readFile(p.fixture, "utf8")) as {
        vereadores: unknown;
        proposicoes_tipos: unknown;
        legislacoes_tipos: unknown;
        proposicoes: Record<string, unknown>;
        legislacoes: Record<string, unknown>;
      };
      apiMembers = membersResponse.parse(fx.vereadores);
      proposalTypes = typesOf(fx.proposicoes_tipos, "proposicao");
      measureTypes = typesOf(fx.legislacoes_tipos, "norma").filter((t) => LEGISLATION_TYPES.includes(t.contract));
      proposalsByType = Object.fromEntries(Object.entries(fx.proposicoes).map(([k, v]) => [k, proposalsResponse.parse(v).filter(inScope)]));
      measuresByType = Object.fromEntries(Object.entries(fx.legislacoes).map(([k, v]) => [k, proposalsResponse.parse(v).filter(inScope)]));
      mode = "amostra";
      warnings.push("Dados de amostra: build sem token. Não usar em produção.");
    } else {
      const client = o.client;
      const cache = await readCache(p.cache, warnings);
      const incremental =
        cache !== null &&
        cache.completedAt !== null &&
        now().getTime() - Date.parse(cache.completedAt) < FULL_REFRESH_DAYS * 86_400_000 &&
        !o.full;
      mode = incremental ? "incremental" : "completo";
      log(`Modo ${mode}${cache?.completedAt ? ` (última coleta completa: ${cache.completedAt})` : ""}.`);

      const rawMembers = await client.get("vereadores");
      const extras = unknownKeys("vereador", rawMembers);
      if (extras.length) warnings.push(`vereadores: campos novos na API: ${extras.join(", ")}`);
      const parsedMembers = membersResponse.safeParse(rawMembers);
      if (!parsedMembers.success) throw new CollectionError("Formato inesperado em vereadores", "formato");
      apiMembers = parsedMembers.data;
      if (apiMembers.length < 9 || apiMembers.length > 21) {
        throw new CollectionError(`${apiMembers.length} vereadores em exercício: fora do plausível`, "plausibilidade");
      }
      proposalTypes = typesOf(await client.get("proposicoes_tipos"), "proposicao");
      measureTypes = typesOf(await client.get("legislacoes_tipos"), "norma").filter((t) => LEGISLATION_TYPES.includes(t.contract));

      const nextCache: Cache = {
        version: 1,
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
        photos.set(slug, await fetchPhoto(v, slug, { ...p, output, download: o.downloadPhoto, pause, warnings, now }));
      }
    }

    const members: CouncilMember[] = apiMembers
      .map((v) => toMember(v, null))
      .map((v) => ({ ...v, photo: photos.get(v.slug) ?? null }))
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    if (new Set(members.map((v) => v.slug)).size !== members.length) {
      throw new CollectionError("Dois vereadores geraram o mesmo endereço (slug).", "formato");
    }
    const map = memberMap(members);
    const proposals: LegislativeRecord[] = Object.entries(proposalsByType)
      .flatMap(([type, items]) => items.map((it) => toLegislativeRecord(it, type, map)))
      .sort(stableOrder);
    const measures: EnactedMeasure[] = Object.entries(measuresByType)
      .flatMap(([type, items]) => items.map((it) => toEnactedMeasure(it, type, members)))
      .sort(stableOrder);
    if (proposals.length === 0) throw new CollectionError("Nenhuma proposição no escopo: coletor quebrado.", "plausibilidade");

    if (mode !== "amostra" && o.lastPublished) {
      const before = await o.lastPublished().catch(() => null);
      if (before === null) throw new CollectionError("Cannot verify totals against the published manifest.", "plausibilidade");
      else {
        for (const [name, current, previous] of [["proposições", proposals.length, before.proposals], ["normas", measures.length, before.measures]] as const) {
          if (previous > 20 && current < previous * (1 - MAX_DROP)) {
            throw new CollectionError(`${current} ${name} agora contra ${previous} na última publicação: queda brusca = coletor quebrado.`, "plausibilidade");
          }
        }
      }
    }

    for (const v of members) {
      if (!proposals.some((r) => r.memberAuthors.includes(v.slug))) {
        warnings.push(`${v.name} não tem nenhuma proposição ligada ao nome. Possível troca de nome parlamentar: revisar src/lib/content/aliases.ts.`);
      }
    }
    const withoutYear = proposals.filter((r) => r.year === null).length;
    if (withoutYear > 0) warnings.push(`${withoutYear} proposições sem número/ano reconhecível no título.`);
    const tomorrow = new Date(now().getTime() + 86_400_000).toISOString().slice(0, 10);
    const future = [...proposals, ...measures].filter((r) => r.data.slice(0, 10) > tomorrow).length;
    if (future > 0) warnings.push(`${future} registros com data de publicação no futuro: conferir na fonte.`);

    const types: RecordType[] = [
      ...proposalTypes.map((t) => ({ contract: t.contract, title: t.titulo, group: "proposicao" as const })),
      ...measureTypes.map((t) => ({ contract: t.contract, title: t.titulo, group: "norma" as const })),
    ];
    const dataset: Dataset = {
      source: {
        name: "API de Dados Abertos da Câmara Municipal de Pindamonhangaba",
        url: "https://www.pindamonhangaba.sp.leg.br/dadosabertos",
        terms:
          "Acesso livre para qualquer finalidade, respeitada a legislação. A Câmara responde pelas informações até o momento do acesso; depois da extração, a responsabilidade pelo uso é de quem usa.",
      },
      scope: { start: SCOPE_START, description: "Legislatura 2025–2028" },
      run: { collectedAt: now().toISOString(), mode, requests, durationMs: now().getTime() - start, warnings },
      members,
      types,
      proposals,
      measures,
    };

    await output.write(p.dataset, JSON.stringify(dataset));
    await writeExports(output, p.data, dataset);
    await output.publish();
    for (const a of warnings) log(`aviso: ${a}`);
    log(`${proposals.length} proposições, ${measures.length} normas, ${members.length} vereadores; ${requests} requisições em ${Math.round(dataset.run.durationMs / 1000)} s.`);
    return dataset;
  } catch (e) {
    await output.discard();
    throw e;
  }
}

function stableOrder(a: LegislativeRecord, b: LegislativeRecord): number {
  return b.data.localeCompare(a.data) || a.type.localeCompare(b.type) || Number(b.id) - Number(a.id);
}

async function readCache(file: string, warnings: string[]): Promise<Cache | null> {
  let raw: string;
  try {
    raw = await readFile(file, "utf8");
  } catch {
    return null;
  }
  try {
    const r = cacheSchema.safeParse(JSON.parse(raw));
    if (r.success) return r.data;
  } catch {
    warnings.push("Cache de coleta ilegível: feita coleta completa.");
    return null;
  }
  warnings.push("Cache de coleta ilegível ou em formato antigo: feita coleta completa.");
  return null;
}

function typesOf(raw: unknown, group: RecordType["group"]): ApiType[] {
  const parsed = typesResponse.safeParse(raw);
  if (!parsed.success) throw new CollectionError(`Formato inesperado em tipos (${group})`, "formato");
  if (parsed.data.length === 0) throw new CollectionError(`Lista de tipos (${group}) vazia`, "plausibilidade");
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

  for (let pageNumber = 1; pageNumber <= MAX_PAGES; pageNumber++) {
    const raw = await client.get(call, { type: contract, pagina: pageNumber });
    const extras = unknownKeys("proposicao", raw);
    if (extras.length) warnings.push(`${call}/${contract}: campos novos na API: ${extras.join(", ")}`);
    const parsed = proposalsResponse.safeParse(raw);
    if (!parsed.success) {
      throw new CollectionError(`Formato inesperado em ${call}/${contract} p.${pageNumber}: ${parsed.error.message.slice(0, 300)}`, "formato");
    }
    const page = parsed.data;
    if (page.length === 0) {
      if (pageNumber === 1 && previous && Object.keys(previous.items).length > 0) {
        throw new CollectionError(`${call}/${contract}: primeira página vazia apesar de registros anteriores`, "plausibilidade");
      }
      break;
    }
    let newOnPage = 0;
    for (const item of page) {
      const id = officialId(item.link);
      if (!id) {
        warnings.push(`${call}/${contract}: registro sem id numérico no link ignorado (${item.titulo.slice(0, 60)}).`);
        continue;
      }
      if (!seen.has(id)) newOnPage++;
      seen.add(id);

      if (inScope(item)) items[id] = item;
    }

    if (newOnPage === 0 && page.length >= 5) throw new CollectionError(`${call}/${contract}: página ${pageNumber} só repete registros (paginação em loop).`, "plausibilidade");
    if (page.every((it) => it.data.slice(0, 10) < SCOPE_START)) break;
    if (cutoff && page.every((it) => it.data.slice(0, 10) < cutoff)) break;
    if (pageNumber === MAX_PAGES) throw new CollectionError(`${contract}: limite de páginas atingido`, "plausibilidade");
  }

  const before = previous ? Object.keys(previous.items).length : 0;
  const after = Object.keys(items).length;
  if (!incremental && before > 20 && after < before * (1 - MAX_DROP)) {
    throw new CollectionError(
      `${call}/${contract}: ${after} registros agora contra ${before} na coleta anterior. Queda brusca = coletor quebrado, não "menos proposições".`,
      "plausibilidade",
    );
  }
  ctx.log(`${call}/${contract}: ${after} registros no escopo (${incremental ? "incremental" : "completo"})`);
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
  },
): Promise<string | null> {
  if (!o.download) return null;
  try {
    const origin = validatePhotoUrl(v.imagem);
    const ext = (/\.(jpe?g|png|webp)$/i.exec(origin.pathname)?.[1] ?? "jpg").toLowerCase().replace("jpeg", "jpg");
    const name = `${slug}.${ext}`;
    const hash = createHash("sha256").update(origin.href).digest("hex").slice(0, 16);
    const photoCache = path.join(o.cacheDir, "fotos", `${slug}-${hash}.${ext}`);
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
    o.warnings.push(`Foto de ${v.nome} não baixada (${e instanceof Error ? e.message : "erro desconhecido"}); a página mostra só o nome.`);
    return null;
  }
}
