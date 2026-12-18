import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CollectionError } from "@/lib/council/client";
import { collectDataset, type CouncilApi } from "@/lib/collection/collect";
import type { Dataset } from "@/lib/data/types";

const OFFICIAL = "https://www.pindamonhangaba.sp.leg.br";
const NAMES = ["Ana Paula Goffi", "Marco Mayor", "Renato Cebola", "Rogério Ramos", "Gilson Nagrin", "Norberto Moraes", "Gari Abençoado", "Professor Everton", "Felipinho César"];

function members() {
  return NAMES.map((name) => ({ nome: name, partido: "X", funcao: "Vereador", imagem: `${OFFICIAL}/fotos/${name.length}.jpg`, link: `${OFFICIAL}/vereadores/${name.length}` }));
}

interface Item { data: string; titulo: string; ementa: string; autoria: string; link: string }
const item = (id: number, data: string, authorship = "Ana Paula Goffi", summary = "no bairro Araretama"): Item => ({
  data: `${data} 10:00:00`, titulo: `REQUERIMENTO N.º ${id}/${data.slice(0, 4)}`, ementa: summary, autoria: authorship, link: `${OFFICIAL}/proposicoes/0/0/0/0/${id}#pesquisa`,
});
const law = (id: number, data: string): Item => ({ ...item(id, data), titulo: `LEI ORDINÁRIA N.º ${id}/${data.slice(0, 4)}`, autoria: "" });

class FakeApi implements CouncilApi {
  requests = 0;
  calls: string[] = [];
  fail?: (call: string, params: Record<string, string | number>) => unknown;
  constructor(public props: Item[], public measures: Item[], public pageSize = 3) {}
  async get(call: string, params: Record<string, string | number> = {}): Promise<unknown> {
    this.requests++;
    this.calls.push(`${call}:${params.tipo ?? ""}:${params.pagina ?? ""}`);
    const changed = this.fail?.(call, params);
    if (changed !== undefined) {
      if (changed instanceof Error) throw changed;
      return changed;
    }
    if (call === "vereadores") return members();
    if (call === "proposicoes_tipos") return [{ contract: "Requerimentos", titulo: "Requerimentos", link: `${OFFICIAL}/proposicoes/Requerimentos` }];
    if (call === "legislacoes_tipos") return [{ contract: "Leis-Ordinarias", titulo: "Leis Ordinárias", link: `${OFFICIAL}/legislacao/Leis-Ordinarias` }];
    const expected = call === "proposicoes" ? "Requerimentos" : "Leis-Ordinarias";
    if (params.tipo !== expected) return [];
    const source = call === "proposicoes" ? this.props : this.measures;
    const sorted = [...source].sort((a, b) => b.data.localeCompare(a.data));
    const page = Number(params.pagina);
    return sorted.slice((page - 1) * this.pageSize, page * this.pageSize);
  }
}

let root: string;
const DAY = (iso: string) => () => new Date(`${iso}T12:00:00Z`);
const base = (api: CouncilApi, extra: Partial<Parameters<typeof collectDataset>[0]> = {}) => ({
  root, client: api, production: true, log: () => undefined, pause: async () => undefined, now: DAY("2026-11-05"), ...extra,
});
const read = async (rel: string) => JSON.parse(await readFile(path.join(root, rel), "utf8")) as unknown;
const withoutRun = (d: Dataset) => ({ ...d, run: undefined });

function initialProps(): Item[] {
  return [
    item(10, "2026-10-01"), item(11, "2026-09-01", "Marco Mayor; Ana Paula Goffi"), item(12, "2026-06-01", "Renato Cebola"),
    item(13, "2026-02-01", "Rogério Ramos"), item(14, "2025-08-01", "Gilson Nagrin"), item(15, "2025-02-01", "Norberto Moraes"),
    item(16, "2024-11-01", "Gari Abençoado"),
  ];
}

beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), "coleta-"));
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe("full collection", () => {
  it("keeps only the scope and writes dataset, open data and manifest with the same totals", async () => {
    const api = new FakeApi(initialProps(), [law(7000, "2026-05-01")]);
    const d = await collectDataset(base(api));
    expect(d.run.mode).toBe("full");
    expect(d.proposals.map((r) => r.id).sort()).toEqual(["10", "11", "12", "13", "14", "15"]);
    const manifest = (await read("public/dados/manifesto.json")) as { totais: { proposicoes: number; normas: number }; execucao: { modo: string } };
    expect(manifest.totais).toMatchObject({ proposicoes: 6, normas: 1 });
    expect(manifest.execucao.modo).toBe("completo");
    const [first] = (await read("public/dados/proposicoes.json")) as Record<string, unknown>[];
    expect(Object.keys(first ?? {}).sort()).toEqual(["ano", "autores", "autoresVereadores", "autoria", "data", "ementa", "id", "link", "numero", "tipo", "titulo"]);
    expect(((await read("public/dados/proposicoes.json")) as unknown[]).length).toBe(6);
    const csv = await readFile(path.join(root, "public/dados/proposicoes.csv"), "utf8");
    expect(csv.trim().split("\r\n")).toHaveLength(7);
    expect(d.proposals.find((r) => r.id === "11")?.memberAuthors.sort()).toEqual(["ana-paula-goffi", "marco-mayor"]);
  });

  it("is deterministic: collecting the same snapshot twice gives the same result without duplicates", async () => {
    const api = new FakeApi(initialProps(), [law(7000, "2026-05-01")]);
    const a = await collectDataset(base(api, { full: true }));
    const b = await collectDataset(base(new FakeApi(initialProps(), [law(7000, "2026-05-01")]), { full: true }));
    expect(withoutRun(b)).toEqual(withoutRun(a));
    expect(new Set(b.proposals.map((r) => `${r.type}:${r.id}`)).size).toBe(b.proposals.length);
  });

  it("the same id repeated by the API becomes one record (the last version wins)", async () => {
    const props = [item(10, "2026-10-01"), { ...item(10, "2026-10-01"), ementa: "corrected version" }, item(12, "2026-06-01")];
    const d = await collectDataset(base(new FakeApi(props, [law(7000, "2026-05-01")], 10)));
    expect(d.proposals.filter((r) => r.id === "10")).toHaveLength(1);
    expect(d.proposals.find((r) => r.id === "10")?.summary).toBe("corrected version");
  });
});

describe("incremental collection", () => {
  it("checks beyond an isolated old page before ending pagination", async () => {
    const api = new FakeApi(initialProps(), [law(7000, "2026-05-01")]);
    api.fail = (call, params) => call === "proposicoes" && params.pagina === 1 ? [item(888, "2024-01-01")] : undefined;
    const d = await collectDataset(base(api));
    expect(d.proposals.length).toBeGreaterThan(0);
    expect(d.proposals.every((r) => r.id !== "888")).toBe(true);
  });

  it("uses the cache, fetches only recent pages and adds new records", async () => {
    await collectDataset(base(new FakeApi(initialProps(), [law(7000, "2026-05-01")])));
    const api = new FakeApi([item(20, "2026-11-04"), ...initialProps()], [law(7000, "2026-05-01")]);
    const d = await collectDataset(base(api, { now: DAY("2026-11-10") }));
    expect(d.run.mode).toBe("incremental");
    expect(d.proposals.map((r) => r.id)).toContain("20");
    expect(d.proposals).toHaveLength(7);

    expect(api.calls.filter((c) => c.startsWith("proposicoes:")).length).toBe(3);
  });

  it("within the 45-day overlap, a source correction replaces the cached version", async () => {
    await collectDataset(base(new FakeApi(initialProps(), [law(7000, "2026-05-01")])));
    const corrected = initialProps().map((p) => (p.link.endsWith("/10#pesquisa") ? { ...p, ementa: "corrected summary" } : p));
    const d = await collectDataset(base(new FakeApi(corrected, [law(7000, "2026-05-01")]), { now: DAY("2026-11-10") }));
    expect(d.proposals.find((r) => r.id === "10")?.summary).toBe("corrected summary");
  });

  it("after 30 days it runs a full collection and notices records removed by the Câmara", async () => {
    await collectDataset(base(new FakeApi(initialProps(), [law(7000, "2026-05-01")])));
    const withoutOne = initialProps().filter((p) => !p.link.endsWith("/14#pesquisa"));
    const d = await collectDataset(base(new FakeApi(withoutOne, [law(7000, "2026-05-01")]), { now: DAY("2026-12-10") }));
    expect(d.run.mode).toBe("full");
    expect(d.proposals.map((r) => r.id)).not.toContain("14");
  });

  it("a corrupted cache does not break: it becomes a full collection and is only logged", async () => {
    await mkdir(path.join(root, ".next/cache/acompanhe"), { recursive: true });
    await writeFile(path.join(root, ".next/cache/acompanhe/collection.json"), '{"versao":1,"completoEm":"2026-11-01","proposicoes":{"x":{"itens":{"1":{"data":"lixo"}}}}}');
    const lines: string[] = [];
    const d = await collectDataset(base(new FakeApi(initialProps(), [law(7000, "2026-05-01")]), { log: (l) => lines.push(l) }));
    expect(d.run.mode).toBe("full");
    expect(d.run.warnings.join(" ")).not.toMatch(/cache/i);
    expect(lines.join(" ")).toMatch(/cache/i);
  });
});

describe("failures never become a new snapshot", () => {
  async function publishFirst() {
    await collectDataset(base(new FakeApi(initialProps(), [law(7000, "2026-05-01")])));
    return {
      dataset: await readFile(path.join(root, "data/generated/dataset.json"), "utf8"),
      manifest: await readFile(path.join(root, "public/dados/manifesto.json"), "utf8"),
    };
  }
  async function expectFailurePreserving(api: FakeApi, kind: CollectionError["kind"], extra: Partial<Parameters<typeof collectDataset>[0]> = {}) {
    const before = await publishFirst();
    await expect(collectDataset(base(api, { now: DAY("2026-11-10"), ...extra }))).rejects.toMatchObject({ kind });
    expect(await readFile(path.join(root, "data/generated/dataset.json"), "utf8")).toBe(before.dataset);
    expect(await readFile(path.join(root, "public/dados/manifesto.json"), "utf8")).toBe(before.manifest);
    expect((await readdir(root)).filter((f) => f.startsWith(".collection-tmp"))).toEqual([]);
  }

  it("missing token in production", async () => {
    await expect(collectDataset({ root, production: true, log: () => undefined })).rejects.toMatchObject({ kind: "empty" });
  });

  it("empty first page when records existed", async () => {
    const api = new FakeApi(initialProps(), [law(7000, "2026-05-01")]);
    api.fail = (call, p) => (call === "proposicoes" && p.pagina === 1 ? [] : undefined);
    await expectFailurePreserving(api, "plausibility");
  });

  it("shape change in the middle of pagination", async () => {
    const api = new FakeApi(initialProps(), [law(7000, "2026-05-01")]);
    api.fail = (call, p) => (call === "proposicoes" && p.pagina === 2 ? [{ data: "05/11/2026", titulo: "x" }] : undefined);
    await expectFailurePreserving(api, "format", { full: true });
  });

  it("anti-bot challenge or HTTP error from the client", async () => {
    const api = new FakeApi(initialProps(), [law(7000, "2026-05-01")]);
    api.fail = (call) => (call === "legislacoes" ? new CollectionError("Anti-bot challenge", "blocked") : undefined);
    await expectFailurePreserving(api, "blocked");
  });

  it("link outside the official domain", async () => {
    const api = new FakeApi(initialProps(), [law(7000, "2026-05-01")]);
    api.fail = (call, p) => (call === "proposicoes" && p.pagina === 1 ? [{ ...item(30, "2026-11-01"), link: "https://evil.example/1" }] : undefined);
    await expectFailurePreserving(api, "format");
  });

  it("sudden volume drop in a full collection", async () => {
    const api = new FakeApi(initialProps().slice(0, 1), [law(7000, "2026-05-01")]);
    const before = await publishFirst();

    await expect(
      collectDataset(base(api, { full: true, lastPublished: async () => ({ proposals: 600, measures: 1 }) })),
    ).rejects.toMatchObject({ kind: "plausibility" });
    expect(await readFile(path.join(root, "data/generated/dataset.json"), "utf8")).toBe(before.dataset);
  });

  it("pagination loop (the API keeps returning the same page)", async () => {
    const many = Array.from({ length: 12 }, (_, i) => item(100 + i, `2026-0${1 + (i % 9)}-15`));
    const api = new FakeApi(many, [law(7000, "2026-05-01")], 5);
    const first = [...many].sort((a, b) => b.data.localeCompare(a.data)).slice(0, 5);
    api.fail = (call, p) => (call === "proposicoes" && Number(p.pagina) > 1 ? first : undefined);
    await expect(collectDataset(base(api))).rejects.toThrow(/pagination loop/);

    expect(api.calls.filter((c) => c.startsWith("proposicoes:")).length).toBe(2);
  });

  it("preserves the published snapshot when baseline totals cannot be read", async () => {
    const lastPublished = async (): Promise<never> => {
      throw new Error("HTTP 503");
    };
    await expectFailurePreserving(new FakeApi(initialProps(), [law(7000, "2026-05-01")]), "plausibility", { lastPublished });
  });

  it("publishes the first snapshot when no manifest exists yet", async () => {
    const d = await collectDataset(base(new FakeApi(initialProps(), [law(7000, "2026-05-01")]), { lastPublished: async () => "absent" as const }));
    expect(d.proposals.length).toBeGreaterThan(0);
  });
});

describe("photos", () => {
  it("an invalid photo becomes a warning and the page shows only the name", async () => {
    const d = await collectDataset(base(new FakeApi(initialProps(), [law(7000, "2026-05-01")]), {
      downloadPhoto: async () => {
        throw new Error("Image signature mismatch");
      },
    }));
    expect(d.members.every((v) => v.photo === null)).toBe(true);
    expect(d.run.warnings.some((a) => /foto de/i.test(a))).toBe(true);
  });

  it("a valid photo is published under /fotos and reused from cache on the next collection", async () => {
    let downloads = 0;
    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
    const downloadPhoto = async () => {
      downloads++;
      return jpg;
    };
    await collectDataset(base(new FakeApi(initialProps(), [law(7000, "2026-05-01")]), { downloadPhoto }));
    const d = await collectDataset(base(new FakeApi(initialProps(), [law(7000, "2026-05-01")]), { downloadPhoto, now: DAY("2026-11-10") }));
    expect(downloads).toBe(NAMES.length);
    expect(d.members[0]?.photo).toMatch(/^\/fotos\/.+\.jpg$/);
  });
});

describe("development sample", () => {
  it("without a token outside production it uses the sample and records the mode", async () => {
    await mkdir(path.join(root, "fixtures"), { recursive: true });
    const fx = await readFile(path.resolve(__dirname, "../fixtures/camara-amostra.json"), "utf8");
    await writeFile(path.join(root, "fixtures/camara-amostra.json"), fx);
    const d = await collectDataset({ root, production: false, log: () => undefined });
    expect(d.run.mode).toBe("sample");
    expect(d.run.warnings).toEqual([]);
  });
});
