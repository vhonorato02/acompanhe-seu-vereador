import { describe, expect, it } from "vitest";
import { searchRecords, parseQuery, matchingMembers } from "@/lib/data/search";
import { yearRanges } from "@/lib/data/profile";
import { countBy } from "@/lib/data/query";
import { displayLabel, recordTitle } from "@/lib/content/types";
import type { LegislativeRecord, CouncilMember } from "@/lib/data/types";

describe("busca inteligente", () => {
  it("entende tipo, número e ano", () => {
    expect(parseQuery("req 2398/2026")).toEqual({ text: "", type: "Requerimentos", number: 2398, year: 2026 });
    expect(parseQuery("Requerimento nº 2398/2026")).toMatchObject({ type: "Requerimentos", number: 2398, year: 2026 });
    expect(parseQuery("PL 45")).toEqual({ text: "", type: "Projetos-de-Lei-Ordinaria", number: 45 });
  });

  it("não come pedaços de palavras comuns", () => {
    expect(parseQuery("Nossa Senhora do Perpétuo Socorro").text).toBe("nossa senhora do perpetuo socorro");
    expect(parseQuery("iluminação Araretama")).toEqual({ text: "iluminacao araretama" });
  });

  const records: LegislativeRecord[] = [
    { id: "1", type: "Requerimentos", title: "REQUERIMENTO N.º 2398/2026", number: 2398, year: 2026, summary: "Sabesp", authorship: "", authors: [], memberAuthors: ["ana"], data: "2026-10-15 09:55:00", link: "x" },
    { id: "2", type: "Indicacoes", title: "INDICAÇÃO N.º 2398/2025", number: 2398, year: 2025, summary: "Buraco", authorship: "", authors: [], memberAuthors: ["ana"], data: "2025-03-02 10:00:00", link: "y" },
    { id: "3", type: "Indicacoes", title: "INDICAÇÃO N.º 7/2026", number: 7, year: 2026, summary: "Iluminação no Araretama", authorship: "", authors: [], memberAuthors: ["beto"], data: "2026-03-20 10:00:00", link: "z" },
  ];

  it("acha pelo número e pelo texto", () => {
    expect(searchRecords(records, "req 2398/2026").map((r) => r.id)).toEqual(["1"]);
    expect(searchRecords(records, "2398").map((r) => r.id)).toEqual(["1", "2"]);
    expect(searchRecords(records, "araretama").map((r) => r.id)).toEqual(["3"]);
  });

  it("sugere vereador pelo nome e por apelido histórico", () => {
    const vs = [
      { slug: "ana", name: "Ana Paula Goffi", party: "União" },
      { slug: "norberto-moraes", name: "Norberto Moraes", party: "PP" },
    ] as CouncilMember[];
    expect(matchingMembers("goffi", vs)).toHaveLength(1);
    expect(matchingMembers("norbertinho", vs).map((v) => v.slug)).toEqual(["norberto-moraes"]);
    expect(matchingMembers("go", vs)).toHaveLength(0);
  });

  it("recortes do perfil: cada número bate com o filtro da lista", () => {
    for (const r of yearRanges(records, "ana")) {
      const f = r.year === null ? { author: "ana" } : { author: "ana", year: r.year };
      expect(r.total).toBe(countBy(records, f));
      for (const t of r.byType) expect(t.n).toBe(countBy(records, { ...f, type: t.type }));
      r.byMonth.forEach((n, i) => expect(n).toBe(countBy(records, { ...f, month: i + 1 })));
      if (r.year !== null) expect(r.byMonth.reduce((a, b) => a + b, 0)).toBe(r.total);
    }
  });
});

describe("textos", () => {
  it("nomeia itens no singular", () => {
    expect(recordTitle("Requerimentos", 2398, 2026, "REQUERIMENTO N.º 2398/2026")).toBe("Requerimento 2398/2026");
    expect(recordTitle("Desconhecido", 1, 2026, "X N.º 1/2026")).toBe("X N.º 1/2026");
  });

  it("deixa legível ementa em caixa alta, sem mexer no resto", () => {
    expect(displayLabel("INSTITUI A POLÍTICA MUNICIPAL DE TRANSPARÊNCIA. DÁ OUTRAS PROVIDÊNCIAS.")).toBe(
      "Institui a política municipal de transparência. Dá outras providências.",
    );
    expect(displayLabel("à Sabesp, solicitando providências")).toBe("à Sabesp, solicitando providências");
  });
});
