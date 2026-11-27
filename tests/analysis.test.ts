import { describe, expect, it } from "vitest";
import { months, memberPairs, byNeighborhood, byGroup, byMonth, byTopic } from "@/lib/data/analysis";
import { neighborhoodsOf, recipientOf, groupOf, originatingBill } from "@/lib/data/extraction";
import { countBy } from "@/lib/data/query";
import { topicsOf } from "@/lib/content/topics";
import type { LegislativeRecord } from "@/lib/data/types";

let seq = 0;
function record(p: Partial<LegislativeRecord>): LegislativeRecord {
  seq++;
  return {
    id: String(seq), type: "Indicacoes", title: `INDICAÇÃO N.º ${seq}/2026`, number: seq, year: 2026, summary: "",
    authorship: "", authors: [], memberAuthors: [], publishedAt: "2026-03-10 10:00:00", link: `https://x/${seq}`, ...p,
  };
}

describe("extractors (derived information)", () => {
  it("finds neighborhoods and splits lists", () => {
    expect(neighborhoodsOf("Troca de lâmpadas na Rua X, no bairro Araretama.")).toEqual(["Araretama"]);
    expect(neighborhoodsOf("nos bairros Morumbi I e Morumbi II")).toEqual(["Morumbi I", "Morumbi II"]);
    expect(neighborhoodsOf("no distrito de Moreira César. A população pede")).toEqual(["Distrito de Moreira César"]);
    expect(neighborhoodsOf("Pede melhorias na cidade.")).toEqual([]);
  });

  it("classifies topics by rules", () => {
    expect(topicsOf("Indico a troca de lâmpadas queimadas")).toContain("iluminacao");
    expect(topicsOf("roçada na praça do bairro")).toEqual(expect.arrayContaining(["limpeza-e-meio-ambiente", "esporte-lazer-cultura"]));
    expect(topicsOf("Requerimento ao Professor Everton")).not.toContain("educacao");
  });

  it("identifies who a request is addressed to", () => {
    expect(recipientOf("à Sabesp, solicitando providências", "Requerimentos")).toBe("sabesp");
    expect(recipientOf("à EDP São Paulo, requeiro estudo", "Requerimentos")).toBe("edp");
    expect(recipientOf("A colocação de um novo portão no campo", "Indicacoes")).toBe("prefeitura");
  });

  it("finds the originating bill in the law summary", () => {
    expect(originatingBill("INSTITUI... (Projeto de Lei n° 148/2026, de autoria do Vereador X).")).toEqual({
      type: "Projetos-de-Lei-Ordinaria", number: 148, year: 2026,
    });
    expect(originatingBill("(Projeto de Decreto Legislativo n° 01/2025, de autoria...)")?.type).toBe("Projetos-de-Decreto-Legislativo");
    expect(originatingBill("Dispõe sobre crédito.")).toBeNull();
  });

  it("groups types", () => {
    expect(groupOf("Requerimentos")).toBe("pedidos");
    expect(groupOf("Mocoes")).toBe("homenagens");
    expect(groupOf("Projetos-de-Lei-Ordinaria")).toBe("projetos");
  });
});

describe("aggregates: every number matches the list for the same filter", () => {
  const records = [
    record({ summary: "lâmpadas no bairro Araretama", memberAuthors: ["ana"] }),
    record({ summary: "asfalto no bairro Araretama", memberAuthors: ["ana", "beto"] }),
    record({ summary: "roçada no bairro Araretama", memberAuthors: ["beto"], publishedAt: "2026-04-02 09:00:00" }),
    record({ type: "Mocoes", summary: "aplauso ao time", memberAuthors: ["ana"] }),
    record({ type: "Projetos-de-Lei-Ordinaria", summary: "institui o dia do ciclista", memberAuthors: ["beto"] }),
  ];

  it("by group, topic and neighborhood", () => {
    for (const c of [...byGroup(records), ...byTopic(records), ...byNeighborhood(records, {}, 1)]) {
      expect(c.n).toBe(countBy(records, c.filter));
    }
    expect(byNeighborhood(records, {}, 1)[0]).toMatchObject({ name: "Araretama", n: 3 });
  });

  it("monthly counts add up to the total", () => {
    const m = byMonth(records, months("2026-01-01", "2026-06-30"));
    expect(m).toHaveLength(6);
    expect(m.reduce((a, x) => a + x.total, 0)).toBe(records.length);
    expect(m[2]?.byGroup.pedidos).toBe(2);
  });

  it("coauthorship pairs", () => {
    expect(memberPairs(records)).toEqual([{ a: "ana", b: "beto", n: 1 }]);
  });
});

describe("monthly columns", () => {
  it("every column matches the publication month filter", () => {
    const records = [
      record({ publishedAt: "2026-01-05 10:00:00", year: 2025 }),
      record({ publishedAt: "2026-01-20 10:00:00" }),
      record({ publishedAt: "2026-02-01 10:00:00" }),
    ];
    for (const m of byMonth(records, months("2026-01-01", "2026-02-28"))) {
      expect(m.total).toBe(countBy(records, { pub: m.month }));
    }
  });
});
