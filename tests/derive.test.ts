import { describe, expect, it } from "vitest";
import fixture from "../fixtures/camara-amostra.json";
import { proposalsResponse, membersResponse } from "@/lib/council/schema";
import { citedAuthor, officialId, memberMap, parseNumberAndYear, slugify, toLegislativeRecord, toMember } from "@/lib/data/derive";

const members = membersResponse.parse(fixture.vereadores).map((v) => toMember(v, null));

describe("derivations", () => {
  it("extracts number and year from the official title", () => {
    expect(parseNumberAndYear("REQUERIMENTO N.º 2490/2026")).toEqual({ number: 2490, year: 2026 });
    expect(parseNumberAndYear("INDICAÇÃO DE PROJETO DE LEI N.º 001/2009")).toEqual({ number: 1, year: 2009 });
    expect(parseNumberAndYear("LEI ORDINÁRIA N.º 7.197/2026")).toEqual({ number: 7197, year: 2026 });
    expect(parseNumberAndYear("Pauta da 38ª Sessão")).toEqual({ number: null, year: null });
  });

  it("extracts the id from the official link", () => {
    expect(officialId("https://www.pindamonhangaba.sp.leg.br/proposicoes/0/0/0/0/154351#pesquisa")).toBe("154351");
  });

  it("produces stable, accent-free slugs", () => {
    expect(slugify("Carlos Moura - Magrão")).toBe("carlos-moura-magrao");
    expect(slugify("Rogério Ramos")).toBe("rogerio-ramos");
  });

  it("every council member in the sample has a unique slug", () => {
    expect(new Set(members.map((v) => v.slug)).size).toBe(members.length);
  });

  it("splits coauthors on ';' and links them to sitting council members", () => {
    const map = memberMap(members);
    const r = toLegislativeRecord(
      {
        data: "2026-10-21 16:52:51",
        titulo: "EMENDA N.º 1/2026",
        ementa: "x",
        autoria: "Marco Mayor; Felipinho César; Professor Everton",
        link: "https://www.pindamonhangaba.sp.leg.br/proposicoes/0/0/0/0/1#pesquisa",
      },
      "Emendas",
      map,
    );
    expect(r.authors).toEqual(["Marco Mayor", "Felipinho César", "Professor Everton"]);
    expect(r.memberAuthors).toEqual(["marco-mayor", "felipinho-cesar", "professor-everton"]);
    expect(r.link).not.toContain("#");
  });

  it("does not link authors who are not sitting council members", () => {
    const r = toLegislativeRecord(
      { data: "2026-10-22 15:51:38", titulo: "PROJETO DE LEI ORDINÁRIA N.º 242/2026", ementa: "", autoria: "Poder Executivo", link: "https://x.leg.br/p/242" },
      "Projetos-de-Lei-Ordinaria",
      memberMap(members),
    );
    expect(r.authors).toEqual(["Poder Executivo"]);
    expect(r.memberAuthors).toEqual([]);
  });

  it("finds the authorship cited in a law summary (derived information)", () => {
    const summary =
      "INSTITUI A POLÍTICA MUNICIPAL DE TRANSPARÊNCIA... (Projeto de Lei n° 148/2026, de autoria do Vereador Professor Felipe Guimarães).";
    expect(citedAuthor(summary, members)).toEqual(["professor-felipe-guimaraes"]);
    expect(citedAuthor("Dispõe sobre crédito suplementar.", members)).toEqual([]);
  });

  it("every real proposal in the sample passes the schema and becomes a record", () => {
    const map = memberMap(members);
    for (const [type, items] of Object.entries(fixture.proposicoes)) {
      for (const p of proposalsResponse.parse(items)) {
        const r = toLegislativeRecord(p, type, map);
        expect(r.id).toMatch(/^\d+$/);
        expect(r.year).not.toBeNull();
      }
    }
  });
});

describe("aliases", () => {
  it("links a former name to the sitting council member", () => {
    const map = memberMap(members);
    const r = toLegislativeRecord(
      { data: "2025-03-01 10:00:00", titulo: "MOÇÃO N.º 3/2025", ementa: "x", autoria: "Norbertinho; Rogério Ramos", link: "https://x/9" },
      "Mocoes",
      map,
    );
    expect(r.memberAuthors).toEqual(["norberto-moraes", "rogerio-ramos"]);
  });
});

describe("HTML entities from the API", () => {
  it("decodes &quot; and &#39; in the summary, title and authorship", () => {
    const r = toLegislativeRecord(
      {
        data: "2026-05-01 10:00:00",
        titulo: "PROJETO DE LEI N.º 10/2026",
        ementa: "Institui o programa &quot;Farmácia Pet Solidária&quot; e o &#39;Dia D&#39; &amp; outros",
        autoria: "Marco Mayor",
        link: "https://www.pindamonhangaba.sp.leg.br/proposicoes/0/0/0/0/9#pesquisa",
      },
      "Projetos-de-Lei-Ordinaria",
      memberMap(members),
    );
    expect(r.summary).toBe("Institui o programa \"Farmácia Pet Solidária\" e o 'Dia D' & outros");
  });

  it("does not interpret markup: only known entities are replaced", () => {
    expect(
      toLegislativeRecord(
        { data: "2026-05-01 10:00:00", titulo: "X N.º 1/2026", ementa: "a &lt;b&gt; &#x41; &foo;", autoria: "", link: "https://www.pindamonhangaba.sp.leg.br/proposicoes/0/0/0/0/8" },
        "Requerimentos",
        new Map(),
      ).summary,
    ).toBe("a <b> A &foo;");
  });
});
