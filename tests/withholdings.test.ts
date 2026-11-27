import { describe, expect, it } from "vitest";
import { WITHHELD_RECORDS, WITHHELD_SUMMARY } from "@/lib/content/omissions";
import { toEnactedMeasure, toLegislativeRecord } from "@/lib/data/derive";

const OFFICIAL = "https://www.pindamonhangaba.sp.leg.br";
const members = [{ slug: "renato-cebola", name: "Renato Cebola", party: "União", role: "Vereador", photo: null, photoSource: "", link: `${OFFICIAL}/v/1` }];
const honor = {
  data: "2026-11-06 10:00:00",
  titulo: "DECRETO LEGISLATIVO N.º 12/2026",
  ementa: "Concede o título de cidadão ao Sr. Fulano de Tal (Projeto de Decreto Legislativo n° 8/2026, de autoria do Vereador Renato Cebola).",
  autoria: "Renato Cebola",
  link: `${OFFICIAL}/normas/0/0/0/0/777#x`,
};

describe("summary withheld at the request of a cited person (LGPD)", () => {
  it("replaces only the summary: the record, authorship and official link remain", () => {
    const r = toLegislativeRecord(honor, "Decretos-Legislativos", new Map([["renato cebola", "renato-cebola"]]), new Set(["Decretos-Legislativos:777"]));
    expect(r.summary).toBe(WITHHELD_SUMMARY);
    expect(r.summary).not.toContain("Fulano");
    expect(r.memberAuthors).toEqual(["renato-cebola"]);
    expect(r.link).toBe(`${OFFICIAL}/normas/0/0/0/0/777`);
    expect(r.number).toBe(12);
  });

  it("in a measure, member authorship cited in the original summary stays linked to the profile", () => {
    const n = toEnactedMeasure(honor, "Decretos-Legislativos", members, new Set(["Decretos-Legislativos:777"]));
    expect(n.summary).toBe(WITHHELD_SUMMARY);
    expect(n.authorshipCitedInSummary).toEqual(["renato-cebola"]);
  });

  it("without a request, the summary appears as published", () => {
    expect(toLegislativeRecord(honor, "Decretos-Legislativos", new Map(), new Set()).summary).toContain("Fulano");
  });

  it("the public list holds only valid keys, a date and a reference, never a name", () => {
    expect(WITHHELD_RECORDS.length).toBeGreaterThanOrEqual(3);
    for (const o of WITHHELD_RECORDS) {
      expect(o.key).toMatch(/^[A-Za-z-]+:\d+$/);
      expect(o.since).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(o.reference).toMatch(/^[\w#.-]+$/);
    }
  });

  it("applies the default LGPD withholding list when converting records", () => {
    const r = toLegislativeRecord(
      { ...honor, link: "https://www.pindamonhangaba.sp.leg.br/proposicoes/0/0/0/0/130774#pesquisa" },
      "Requerimentos",
      new Map(),
    );
    expect(r.summary).toBe(WITHHELD_SUMMARY);
  });
});
