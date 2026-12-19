import { describe, expect, it } from "vitest";
import {
  contentDigest,
  publicManifest,
  publicMeasure,
  publicMember,
  publicRecord,
  publicType,
  readPublicManifest,
  readPublicMeasure,
  readPublicMember,
  readPublicRecord,
  readPublicType,
} from "@/lib/collection/exports";
import type { Dataset, EnactedMeasure } from "@/lib/data/types";

const measure: EnactedMeasure = {
  id: "lei-1",
  type: "Lei",
  title: "Lei Ordinária 1/2026",
  number: 1,
  year: 2026,
  summary: "Denomina rua no bairro Araretama.",
  authorship: "Ana Silva",
  authors: ["Ana Silva"],
  memberAuthors: ["ana-silva"],
  publishedAt: "2026-03-01 10:00:00",
  link: "https://www.pindamonhangaba.sp.leg.br/x",
  authorshipCitedInSummary: ["ana-silva"],
};

const dataset: Dataset = {
  source: { name: "Câmara", url: "https://example.org", terms: "CC BY" },
  scope: { start: "2025-01-01", description: "Mandato 2025-2028" },
  run: { collectedAt: "2026-03-02T00:00:00.000Z", mode: "incremental", requests: 4, durationMs: 1200, warnings: [] },
  members: [{ slug: "ana-silva", name: "Ana Silva", party: "X", role: "Vereadora", photo: null, photoSource: "", link: "https://x" }],
  types: [{ contract: "Lei", title: "Lei Ordinária", group: "measure" }],
  proposals: [measure],
  measures: [measure],
};

describe("public data mappers", () => {
  it("round-trips records, measures, members and types", () => {
    const { authorshipCitedInSummary, ...record } = measure;
    expect(authorshipCitedInSummary).toHaveLength(1);
    expect(readPublicRecord(publicRecord(record))).toEqual(record);
    expect(readPublicMeasure(publicMeasure(measure))).toEqual(measure);
    const [member] = dataset.members;
    const [type] = dataset.types;
    expect(readPublicMember(publicMember(member!))).toEqual(member);
    expect(readPublicType(publicType(type!))).toEqual(type);
  });

  it("round-trips the manifest and derives totals from the dataset", () => {
    expect(readPublicManifest(publicManifest(dataset))).toEqual({
      source: dataset.source,
      scope: dataset.scope,
      run: dataset.run,
      totals: { proposals: 1, measures: 1, members: 1 },
    });
  });

  it("declares the license of the derived data", () => {
    expect(publicManifest(dataset).licenca).toMatchObject({ nome: "CC BY 4.0" });
  });

  it("keeps the content hash when only the run or the order changes, and moves it when a record changes", () => {
    const other: EnactedMeasure = { ...measure, id: "lei-2" };
    const content = contentDigest([measure, other]);
    expect(contentDigest([other, measure])).toBe(content);
    expect(contentDigest([measure, { ...other, summary: "Outra ementa." }])).not.toBe(content);
    const later = { ...dataset, run: { ...dataset.run, collectedAt: "2026-03-03T00:00:00.000Z" } };
    const [before, after] = [publicManifest(dataset).hash, publicManifest(later).hash];
    expect(after.conteudo).toBe(before.conteudo);
    expect(after.conjunto).not.toBe(before.conjunto);
  });
});
