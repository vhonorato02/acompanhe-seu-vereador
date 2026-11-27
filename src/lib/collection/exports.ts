import path from "node:path";
import type { CollectionRun, CouncilMember, Dataset, EnactedMeasure, LegislativeRecord, RecordType } from "../data/types";
import { csv } from "../data/csv";
import type { StagedFiles } from "./staged-files";

export const CSV_COLUMNS = ["id", "tipo", "titulo", "numero", "ano", "data_publicacao", "autoria", "ementa", "link_oficial"] as const;

const PUBLIC_MODE: Record<CollectionRun["mode"], string> = { full: "completo", incremental: "incremental", sample: "amostra" };
const PUBLIC_GROUP: Record<RecordType["group"], string> = { proposal: "proposicao", measure: "norma" };

export function publicMode(mode: CollectionRun["mode"]): string {
  return PUBLIC_MODE[mode];
}

export function publicRecord(r: LegislativeRecord) {
  return {
    id: r.id,
    tipo: r.type,
    titulo: r.title,
    numero: r.number,
    ano: r.year,
    ementa: r.summary,
    autoria: r.authorship,
    autores: r.authors,
    autoresVereadores: r.memberAuthors,
    data: r.publishedAt,
    link: r.link,
  };
}

export function publicMeasure(r: EnactedMeasure) {
  return { ...publicRecord(r), autoriaCitadaNaEmenta: r.authorshipCitedInSummary };
}

export function publicMember(m: CouncilMember) {
  return { slug: m.slug, nome: m.name, partido: m.party, funcao: m.role, foto: m.photo, fotoOrigem: m.photoSource, link: m.link };
}

export function publicType(t: RecordType) {
  return { contract: t.contract, titulo: t.title, grupo: PUBLIC_GROUP[t.group] };
}

export function publicManifest(d: Dataset) {
  return {
    fonte: { nome: d.source.name, url: d.source.url, termos: d.source.terms },
    escopo: { inicio: d.scope.start, descricao: d.scope.description },
    execucao: {
      coletadoEm: d.run.collectedAt,
      modo: publicMode(d.run.mode),
      requisicoes: d.run.requests,
      duracaoMs: d.run.durationMs,
      avisos: d.run.warnings,
    },
    totais: { proposicoes: d.proposals.length, normas: d.measures.length, vereadores: d.members.length },
  };
}

export async function writeExports(output: StagedFiles, dir: string, d: Dataset) {
  const row = (r: LegislativeRecord) => [r.id, r.type, r.title, r.number, r.year, r.publishedAt, r.authorship, r.summary, r.link];
  await output.write(path.join(dir, "proposicoes.csv"), csv([[...CSV_COLUMNS], ...d.proposals.map(row)]));
  await output.write(path.join(dir, "normas.csv"), csv([[...CSV_COLUMNS], ...d.measures.map(row)]));
  await output.write(path.join(dir, "proposicoes.json"), JSON.stringify(d.proposals.map(publicRecord)));
  await output.write(path.join(dir, "normas.json"), JSON.stringify(d.measures.map(publicMeasure)));
  await output.write(path.join(dir, "vereadores.json"), JSON.stringify(d.members.map(publicMember)));
  await output.write(path.join(dir, "tipos.json"), JSON.stringify(d.types.map(publicType)));
  await output.write(path.join(dir, "manifesto.json"), JSON.stringify(publicManifest(d), null, 2));
}

export type PublicRecord = ReturnType<typeof publicRecord>;
export type PublicMeasure = ReturnType<typeof publicMeasure>;
export type PublicMember = ReturnType<typeof publicMember>;
export type PublicType = ReturnType<typeof publicType>;
export type PublicManifest = ReturnType<typeof publicManifest>;

const MODE_FROM_PUBLIC: Record<string, CollectionRun["mode"]> = { completo: "full", incremental: "incremental", amostra: "sample" };

export function readPublicRecord(r: PublicRecord): LegislativeRecord {
  return {
    id: r.id,
    type: r.tipo,
    title: r.titulo,
    number: r.numero,
    year: r.ano,
    summary: r.ementa,
    authorship: r.autoria,
    authors: r.autores,
    memberAuthors: r.autoresVereadores,
    publishedAt: r.data,
    link: r.link,
  };
}

export function readPublicMeasure(r: PublicMeasure): EnactedMeasure {
  return { ...readPublicRecord(r), authorshipCitedInSummary: r.autoriaCitadaNaEmenta };
}

export function readPublicMember(m: PublicMember): CouncilMember {
  return { slug: m.slug, name: m.nome, party: m.partido, role: m.funcao, photo: m.foto, photoSource: m.fotoOrigem, link: m.link };
}

export function readPublicType(t: PublicType): RecordType {
  return { contract: t.contract, title: t.titulo, group: t.grupo === "norma" ? "measure" : "proposal" };
}

export function readPublicManifest(m: PublicManifest) {
  return {
    source: { name: m.fonte.nome, url: m.fonte.url, terms: m.fonte.termos },
    scope: { start: m.escopo.inicio, description: m.escopo.descricao },
    run: {
      collectedAt: m.execucao.coletadoEm,
      mode: MODE_FROM_PUBLIC[m.execucao.modo] ?? "sample",
      requests: m.execucao.requisicoes,
      durationMs: m.execucao.duracaoMs,
      warnings: m.execucao.avisos,
    },
    totals: { proposals: m.totais.proposicoes, measures: m.totais.normas, members: m.totais.vereadores },
  };
}
