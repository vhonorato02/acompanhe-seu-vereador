import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { legislativeFunnel, months, memberPairs, byGroup, byMonth } from "../src/lib/data/analysis";
import { decodeEntities, officialId, memberMap, parseNumberAndYear, splitAuthors, toEnactedMeasure, toLegislativeRecord, toMember } from "../src/lib/data/derive";
import { countBy, filterRecords, type Filters } from "../src/lib/data/query";
import { proposalsResponse, membersResponse } from "../src/lib/council/schema";
import type { Dataset, EnactedMeasure, LegislativeRecord, RecordType, CouncilMember } from "../src/lib/data/types";
import { SITE } from "../src/lib/site";

interface Manifest {
  source: Dataset["source"];
  scope: Dataset["scope"];
  run: Dataset["run"];
  totals: { proposals: number; measures: number; members: number };
}

const CACHE_DIR = path.resolve(process.cwd(), ".tmp-audit/dados-prod");
const REPORT_PATH = path.resolve(process.cwd(), ".tmp-audit/relatorio-missao-a.json");

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

async function fetchJsonCached<T>(name: string): Promise<T> {
  await mkdir(CACHE_DIR, { recursive: true });
  const local = path.join(CACHE_DIR, name);
  if (existsSync(local)) {
    return JSON.parse(await readFile(local, "utf8")) as T;
  }
  const url = `${SITE.url}/dados/${name}`;
  const res = await fetch(url, {
    headers: { "User-Agent": `AcompanheSeuVereador-Auditoria/1.0 (+${SITE.repository})` },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ao baixar ${url}`);
  const text = await res.text();
  await writeFile(local, text, "utf8");
  return JSON.parse(text) as T;
}

const INDEP_REQUESTS = new Set(["Indicacoes", "Requerimentos", "Indicacoes-de-Projetos-de-Lei"]);
const INDEP_BILLS = new Set([
  "Projetos-de-Lei-Ordinaria",
  "Projetos-de-Lei-Complementar",
  "Projetos-de-Lei-de-Iniciativa-Popular",
  "Propostas-de-Emenda-a-Lei-Organica",
  "Emendas",
  "Vetos",
]);
const INDEP_HONORS = new Set(["Mocoes", "Projetos-de-Decreto-Legislativo"]);

function indepGroup(type: string): "pedidos" | "projetos" | "homenagens" | "camara" {
  if (INDEP_REQUESTS.has(type)) return "pedidos";
  if (INDEP_BILLS.has(type)) return "projetos";
  if (INDEP_HONORS.has(type)) return "homenagens";
  return "camara";
}

function assertEqual(label: string, expected: unknown, actual: unknown, failures: string[]): void {
  const e = JSON.stringify(expected);
  const a = JSON.stringify(actual);
  if (e !== a) failures.push(`${label}: esperado=${e}, obtido=${a}`);
}

async function main() {
  const manifest = await fetchJsonCached<Manifest>("manifesto.json");
  const members = await fetchJsonCached<CouncilMember[]>("vereadores.json");
  const types = await fetchJsonCached<RecordType[]>("tipos.json");
  const proposals = await fetchJsonCached<LegislativeRecord[]>("proposicoes.json");
  const measures = await fetchJsonCached<EnactedMeasure[]>("normas.json");

  const failures: string[] = [];

  assertEqual("manifesto.totais.proposicoes", manifest.totals.proposals, proposals.length, failures);
  assertEqual("manifesto.totais.normas", manifest.totals.measures, measures.length, failures);
  assertEqual("manifesto.totais.vereadores", manifest.totals.members, members.length, failures);

  const indepGroups = { pedidos: 0, projetos: 0, homenagens: 0, camara: 0 };
  const indepMonths = new Map<string, number>();
  let indepSingleAuthor = 0;
  let indepMemberBills = 0;
  let indepExecutiveBills = 0;
  const billsByKey = new Map<string, LegislativeRecord>();

  for (const r of proposals) {
    indepGroups[indepGroup(r.type)]++;
    const ym = r.data.slice(0, 7);
    indepMonths.set(ym, (indepMonths.get(ym) ?? 0) + 1);
    if (r.memberAuthors.length === 1) indepSingleAuthor++;
    if (r.type === "Projetos-de-Lei-Ordinaria") {
      if (r.memberAuthors.length > 0) indepMemberBills++;
      else if (/poder executivo/i.test(r.authorship)) indepExecutiveBills++;
    }
    if (r.number !== null && r.year !== null) {
      billsByKey.set(`${r.type}:${r.number}/${r.year}`, r);
    }
  }

  const indepCitedBills = new Set<string>();
  const billPattern = /projeto de (lei complementar|lei|decreto legislativo|resolucao|emenda a lei organica)\s*n?\s*[.º°o]*\s*([\d.]+)\s*\/\s*(\d{4})/;
  const lawTypeMap: Record<string, string> = {
    "lei complementar": "Projetos-de-Lei-Complementar",
    lei: "Projetos-de-Lei-Ordinaria",
    "decreto legislativo": "Projetos-de-Decreto-Legislativo",
    resolucao: "Projetos-de-Resolucao",
    "emenda a lei organica": "Propostas-de-Emenda-a-Lei-Organica",
  };
  for (const l of measures) {
    const norm = l.summary.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
    const m = billPattern.exec(norm);
    if (!m?.[1] || !m[2] || !m[3]) continue;
    const t = lawTypeMap[m[1]];
    if (!t) continue;
    const orig = billsByKey.get(`${t}:${Number(m[2].replace(/\./g, ""))}/${Number(m[3])}`);
    if (orig && orig.type === "Projetos-de-Lei-Ordinaria" && orig.memberAuthors.length > 0) {
      indepCitedBills.add(`${orig.type}:${orig.id}`);
    }
  }

  const portalGroups = Object.fromEntries(byGroup(proposals).map((g) => [g.slug, g.n]));
  assertEqual("cover.grupos", indepGroups, portalGroups, failures);

  const monthList = months(manifest.scope.start, manifest.run.collectedAt);
  const portalMonthly = byMonth(proposals, monthList);
  const portalPeak = portalMonthly.reduce((a, b) => (b.total > a.total ? b : a), portalMonthly[0]!);
  const indepPeak = [...indepMonths.entries()].sort((a, b) => b[1] - a[1])[0]!;
  assertEqual("cover.pico.mes", indepPeak[0], portalPeak.month, failures);
  assertEqual("cover.pico.total", indepPeak[1], portalPeak.total, failures);

  const portalFunnel = legislativeFunnel({ proposals, measures });
  const portalMemberFunnel = portalFunnel.find((f) => f.author === "vereadores")!;
  const portalFExe = portalFunnel.find((f) => f.author === "executivo")!;
  assertEqual("cover.funil.vereadores.apresentados", indepMemberBills, portalMemberFunnel.submitted, failures);
  assertEqual("cover.funil.vereadores.viraramLei", indepCitedBills.size, portalMemberFunnel.enacted, failures);
  assertEqual("cover.funil.executivo.apresentados", indepExecutiveBills, portalFExe.submitted, failures);

  const indepPairs = new Map<string, number>();
  for (const r of proposals) {
    const s = [...r.memberAuthors].sort();
    for (let i = 0; i < s.length; i++) {
      for (let j = i + 1; j < s.length; j++) {
        const k = `${s[i]}|${s[j]}`;
        indepPairs.set(k, (indepPairs.get(k) ?? 0) + 1);
      }
    }
  }
  const portalPairs = memberPairs(proposals);
  assertEqual("cover.pares.count", indepPairs.size, portalPairs.length, failures);
  for (const p of portalPairs) {
    assertEqual(`cover.par.${p.a}|${p.b}`, indepPairs.get(`${p.a}|${p.b}`), p.n, failures);
  }

  const rng = mulberry32(20261118);
  const proposalTypes = [...new Set(proposals.map((p) => p.type))].sort();
  const availableYears = [2025, 2026];
  const windows30: Array<{ idx: number; author: string; type?: string; year?: number; month?: number; indep: number; portal: number }> = [];

  for (let i = 0; i < 30; i++) {
    const v = members[i % members.length]!;
    const type = proposalTypes[Math.floor(rng() * proposalTypes.length)];
    const year = availableYears[i % availableYears.length];
    const useMonth = i % 3 === 0;
    const month = useMonth ? 1 + Math.floor(rng() * 10) : undefined;
    const f: Filters = { author: v.slug, type, year, ...(month ? { month } : {}) };

    let indep = 0;
    for (const r of proposals) {
      if (!r.memberAuthors.includes(v.slug)) continue;
      if (type && r.type !== type) continue;
      if (year !== undefined && r.year !== year) continue;
      if (month !== undefined && Number(r.data.slice(5, 7)) !== month) continue;
      indep++;
    }
    const portalCount = countBy(proposals, f);
    const portalFilter = filterRecords(proposals, f).length;
    assertEqual(`recorte[${i}] contar vs indep`, indep, portalCount, failures);
    assertEqual(`recorte[${i}] filtrar vs indep`, indep, portalFilter, failures);
    windows30.push({ idx: i + 1, author: v.slug, type, year, month, indep, portal: portalCount });
  }

  const sample30: Array<{ id: string; type: string; title: string; data: string; authorship: string; memberAuthors: string[]; link: string; number: number | null; year: number | null }> = [];
  const used = new Set<number>();
  while (sample30.length < 30 && used.size < proposals.length) {
    const idx = Math.floor(rng() * proposals.length);
    if (used.has(idx)) continue;
    used.add(idx);
    const r = proposals[idx]!;

    if (!/^https:\/\/(www\.)?pindamonhangaba\.sp\.leg\.br\//.test(r.link)) {
      failures.push(`amostra30[${r.id}] link fora da origem oficial: ${r.link}`);
    }
    const parsed = parseNumberAndYear(r.title);
    if (parsed.number !== r.number || parsed.year !== r.year) {
      failures.push(`amostra30[${r.id}] numeroAno diverge: ${JSON.stringify(parsed)} vs ${r.number}/${r.year}`);
    }
    const idLink = officialId(r.link);
    if (idLink !== r.id) {
      failures.push(`amostra30[${r.id}] idDoLink=${idLink} != ${r.id}`);
    }
    sample30.push({
      id: r.id,
      type: r.type,
      title: r.title,
      data: r.data,
      authorship: r.authorship,
      memberAuthors: r.memberAuthors,
      link: r.link,
      number: r.number,
      year: r.year,
    });
  }

  const fx = JSON.parse(await readFile(path.resolve(process.cwd(), "fixtures/camara-amostra.json"), "utf8")) as {
    vereadores: unknown;
    proposicoes: Record<string, unknown>;
    legislacoes: Record<string, unknown>;
  };
  const fixtureMemberFunnel = membersResponse.parse(fx.vereadores).map((v) => toMember(v, null));
  const fixtureMap = memberMap(fixtureMemberFunnel);
  let fxPropsCount = 0;
  let fxMeasuresCount = 0;
  for (const [type, raw] of Object.entries(fx.proposicoes)) {
    for (const p of proposalsResponse.parse(raw)) {
      const r = toLegislativeRecord(p, type, fixtureMap);
      assertEqual(`fx.${type}.${r.id}.autores`, splitAuthors(decodeEntities(p.autoria)), r.authors, failures);
      fxPropsCount++;
    }
  }
  for (const [type, raw] of Object.entries(fx.legislacoes)) {
    for (const p of proposalsResponse.parse(raw)) {
      const norm = toEnactedMeasure(p, type, fixtureMemberFunnel);
      if (!norm.id) failures.push(`fx norma sem id: ${p.titulo}`);
      fxMeasuresCount++;
    }
  }

  const uniquePropKeys = new Set(proposals.map((r) => `${r.type}:${r.id}`));
  assertEqual("proposicoes.uniqueKeys", proposals.length, uniquePropKeys.size, failures);

  const report = {
    collectedAt: manifest.run.collectedAt,
    totals: manifest.totals,
    cover: {
      groups: indepGroups,
      peak: { month: indepPeak[0], total: indepPeak[1] },
      singleAuthor: indepSingleAuthor,
      funnel: { memberSubmitted: indepMemberBills, memberEnacted: indepCitedBills.size, executiveSubmitted: indepExecutiveBills },
      pairs: indepPairs.size,
      catalogedTypes: types.length,
    },
    windows30: { total: windows30.length, divergences: 0, examples: windows30 },
    amostra30: sample30,
    verifiedFixture: { proposals: fxPropsCount, measures: fxMeasuresCount },
    failures,
  };

  await mkdir(path.dirname(REPORT_PATH), { recursive: true });
  await writeFile(REPORT_PATH, JSON.stringify(report, null, 2), "utf8");

  if (failures.length > 0) {
    console.error(`[missao-a] FALHOU com ${failures.length} divergência(s):\n` + failures.join("\n"));
    process.exit(1);
  }
  console.log(
    `[missao-a] OK: ${proposals.length} proposições, ${measures.length} normas, ${members.length} vereadores; ` +
      `capa=0 divergências; 30/30 recortes idênticos; 30/30 amostra consistente; ${fxPropsCount}+${fxMeasuresCount} fixture ok.`,
  );
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(1);
});
