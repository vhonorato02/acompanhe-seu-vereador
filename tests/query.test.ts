import { describe, expect, it } from "vitest";
import { countBy, filterRecords, listUrl, readFilters, paginate } from "@/lib/data/query";
import type { LegislativeRecord } from "@/lib/data/types";

function record(p: Partial<LegislativeRecord> & { id: string }): LegislativeRecord {
  return {
    type: "Requerimentos",
    title: `REQUERIMENTO N.º ${p.id}/2026`,
    number: Number(p.id),
    year: 2026,
    summary: "",
    authorship: "",
    authors: [],
    memberAuthors: [],
    data: "2026-01-01 10:00:00",
    link: `https://x/${p.id}`,
    ...p,
  };
}

const base: LegislativeRecord[] = [
  record({ id: "1", memberAuthors: ["ana"], summary: "Iluminação no Araretama" }),
  record({ id: "2", memberAuthors: ["ana", "beto"], year: 2025 }),
  record({ id: "3", type: "Indicacoes", memberAuthors: ["beto"], summary: "Buraco na rua" }),
  record({ id: "4", memberAuthors: [] }),
];

describe("número = lista", () => {
  const filters = [
    {},
    { author: "ana" },
    { author: "beto", type: "Requerimentos" },
    { author: "ana", year: 2025 },
    { q: "araretama" },
    { q: "ILUMINACAO araretama" },
    { type: "Indicacoes", year: 2026 },
  ];
  for (const f of filters) {
    it(`contagem igual ao tamanho da lista para ${JSON.stringify(f)}`, () => {
      expect(countBy(base, f)).toBe(filterRecords(base, f).length);
    });
  }

  it("coautoria conta para cada coautor", () => {
    expect(countBy(base, { author: "ana" })).toBe(2);
    expect(countBy(base, { author: "beto" })).toBe(2);
    expect(countBy(base, {})).toBe(4);
  });

  it("busca ignora acento e caixa", () => {
    expect(filterRecords(base, { q: "iluminacao" }).map((r) => r.id)).toEqual(["1"]);
  });
});

describe("filtros vindos da URL", () => {
  const types = new Set(["Requerimentos", "Indicacoes"]);
  const authors = new Set(["ana", "beto"]);

  it("descarta valores inválidos", () => {
    expect(readFilters({ tipo: "<script>", ano: "abc", autor: "zz", pagina: "-3" }, types, authors)).toEqual({
      type: undefined,
      year: undefined,
      author: undefined,
      q: undefined,
      page: 1,
    });
  });

  it("aceita valores válidos e o href reconstrói os mesmos filtros", () => {
    const f = readFilters({ tipo: "Indicacoes", ano: "2026", autor: "beto", q: "rua" }, types, authors);
    expect(f).toMatchObject({ type: "Indicacoes", year: 2026, author: "beto", q: "rua" });
    expect(listUrl("/proposicoes", f)).toBe("/proposicoes?tipo=Indicacoes&ano=2026&autor=beto&q=rua");
  });

  it("pagina sem perder itens", () => {
    const xs = Array.from({ length: 120 }, (_, i) => i);
    const all = [1, 2, 3].flatMap((p) => paginate(xs, p, 50).items);
    expect(all).toEqual(xs);
    expect(paginate(xs, 99, 50).page).toBe(3);
  });
});
