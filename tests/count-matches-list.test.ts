import { describe, expect, it } from "vitest";
import { legislativeFunnel, enactedIds, byRecipient, enactedBills } from "@/lib/data/analysis";
import { searchRecords } from "@/lib/data/search";
import { countBy, filterRecords, listUrl, readFilters } from "@/lib/data/query";
import type { Dataset, EnactedMeasure, LegislativeRecord } from "@/lib/data/types";

let seq = 0;
function record(p: Partial<LegislativeRecord>): LegislativeRecord {
  seq++;
  return {
    id: String(seq), type: "Requerimentos", title: `REQUERIMENTO N.º ${seq}/2026`, number: seq, year: 2026, summary: "",
    authorship: "", authors: [], memberAuthors: [], publishedAt: "2026-03-10 10:00:00", link: `https://x/${seq}`, ...p,
  };
}
const law = (summary: string): EnactedMeasure => ({ ...record({ type: "Leis-Ordinarias", summary }), authorshipCitedInSummary: [] });

const bill1 = record({ type: "Projetos-de-Lei-Ordinaria", number: 10, year: 2026, memberAuthors: ["ana"] });
const bill2 = record({ type: "Projetos-de-Lei-Ordinaria", number: 11, year: 2026, memberAuthors: ["ana", "beto"] });
const bill3 = record({ type: "Projetos-de-Lei-Ordinaria", number: 12, year: 2026, authorship: "Poder Executivo" });
const d = {
  proposals: [
    bill1, bill2, bill3,
    record({ summary: "À Sabesp, solicitando reparo", memberAuthors: ["ana"] }),
    record({ type: "Indicacoes", summary: "Ao Executivo Municipal, roçada", memberAuthors: ["ana", "beto"] }),
    record({ summary: "À Mesa Diretora, solicitando", memberAuthors: ["beto"] }),
  ],
  measures: [law("(Projeto de Lei n° 10/2026, de autoria...)"), law("Altera a Lei... (Projeto de Lei nº 10/2026)"), law("(Projeto de Lei n° 12/2026)")],
} as unknown as Dataset;

describe("number = list also for recipient, coauthorship and 'virou lei'", () => {
  const ctx = { enacted: enactedIds(d) };

  it("every recipient has a list with the same total", () => {
    for (const x of byRecipient(d.proposals)) expect(x.n).toBe(countBy(d.proposals, x.filter, ctx));
    expect(byRecipient(d.proposals).find((x) => x.slug === "sabesp")?.n).toBe(1);
  });

  it("signed by more than one council member", () => {
    expect(countBy(d.proposals, { author: "ana", joint: true })).toBe(2);
  });

  it("funnel: submitted and cited-in-law counts match the lists", () => {
    const f = legislativeFunnel(d).find((x) => x.author === "vereadores")!;
    expect(f.submitted).toBe(countBy(d.proposals, f.submittedFilter, ctx));
    expect(f.enacted).toBe(countBy(d.proposals, f.enactedFilter, ctx));
    expect(f).toMatchObject({ submitted: 2, enacted: 1 });
    const e = legislativeFunnel(d).find((x) => x.author === "executivo")!;
    expect(e.submitted).toBe(countBy(d.proposals, e.submittedFilter, ctx));
    expect(e).toMatchObject({ submitted: 1 });
  });

  it("the 'lei' filter without the bill set is a programming error, not an empty list", () => {
    expect(() => filterRecords(d.proposals, { law: true })).toThrow();
  });

  it("search accepts the same context", () => {
    expect(searchRecords(d.proposals, "", { law: true }, ctx).map((r) => r.id)).toEqual([bill3.id, bill1.id]);
  });
});

describe("new URL filters", () => {
  const types = new Set(["Requerimentos"]);
  const authors = new Set(["ana"]);
  it("reads and rebuilds recipient, joint, origin and law", () => {
    const f = readFilters({ destino: "sabesp", conjunto: "1", origem: "executivo", lei: "1" }, types, authors);
    expect(f).toMatchObject({ recipient: "sabesp", joint: true, origin: "executivo", law: true });
    expect(listUrl("/proposicoes", f)).toBe("/proposicoes?destino=sabesp&conjunto=1&origem=executivo&lei=1");
  });
  it("drops unknown recipients and flags with other values", () => {
    expect(readFilters({ destino: "<x>", conjunto: "sim", lei: "0", origem: "camara" }, types, authors)).toMatchObject({
      recipient: undefined, joint: undefined, law: undefined, origin: undefined,
    });
  });
});

describe("forms preserve the active filters", () => {
  it("paramsOfFilter returns the same pairs as the href, without the page", async () => {
    const { filterParams: paramsOfFilter } = await import("@/lib/data/query");
    const f = { neighborhood: "araretama", topic: "saude", pub: "2026-03", month: 3, coauthor: "beto", group: "pedidos", recipient: "sabesp", joint: true as const };
    const pairs = paramsOfFilter(f);
    expect(`/proposicoes?${new URLSearchParams(pairs).toString()}`).toBe(listUrl("/proposicoes", f));
    expect(pairs.map(([k]) => k)).toEqual(expect.arrayContaining(["bairro", "tema", "pub", "mes", "coautor", "grupo", "destino", "conjunto"]));
  });
});
