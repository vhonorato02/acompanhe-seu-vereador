import { describe, expect, it } from "vitest";
import { batchYears, peakNotes } from "@/lib/content/peaks";
import { OUTCOME } from "@/lib/content/card";
import { NATURE } from "@/lib/content/nature";
import { outcomeOf } from "@/lib/data/card";
import { deriveFields } from "@/lib/data/enrichment";
import { neighborhoodsOf } from "@/lib/data/extraction";
import { isKnownPlace } from "@/lib/data/gazetteer";
import { natureOf } from "@/lib/data/nature";
import { substituteOf } from "@/lib/data/norms";
import { peaks } from "@/lib/data/peaks";
import { parseQuery } from "@/lib/data/search";
import { countBy } from "@/lib/data/query";
import { repeatedRequests } from "@/lib/data/repeated";
import { GROUPS } from "@/lib/content/categories";
import { displayLabel, SHORT_LABELS, SINGULAR } from "@/lib/content/types";
import { collectionDay, publicationDate } from "@/lib/format";
import type { LegislativeRecord } from "@/lib/data/types";

const record = (over: Partial<LegislativeRecord>): LegislativeRecord => ({
  id: "1",
  type: "Requerimentos",
  title: "Requerimento 1/2026",
  number: 1,
  year: 2026,
  summary: "Solicita poda de árvore na Rua A.",
  authorship: "Ana Silva",
  authors: ["Ana Silva"],
  memberAuthors: ["ana-silva"],
  publishedAt: "2026-03-02 10:00:00",
  link: "https://x",
  ...over,
});

const onDay = (day: string, count: number) => Array.from({ length: count }, (_, i) => record({ id: `${day}-${i}`, publishedAt: `${day} 10:00:00` }));

describe("natureza das leis", () => {
  it.each([
    ["DISPÕE SOBRE A DENOMINAÇÃO DAS AVENIDAS E RUAS LOCALIZADAS NO LOTEAMENTO JARDIM EUROPA", "Nome de rua, prédio ou espaço"],
    ["CONCEDE O TÍTULO DE CIDADÃO PINDAMONHANGABENSE", "Homenagem"],
    ['INSTITUI O "DIA DO GUIA DE TURISMO" NO MUNICÍPIO DE PINDAMONHANGABA E ESTABELECE SESSÃO SOLENE', "Data ou calendário"],
    ["INSTITUI O “AGOSTO VERDE” NO ÂMBITO DO MUNICÍPIO", "Data ou calendário"],
    ["DISPÕE SOBRE A ABERTURA DE CRÉDITO ADICIONAL SUPLEMENTAR", "Orçamento ou gasto"],
    ["INSTITUI A PLANTA GENÉRICA DE VALORES DO MUNICÍPIO", "Imposto, taxa ou dívida"],
    ["DISPÕE SOBRE A MAJORAÇÃO DE SALÁRIOS PARA O QUADRO DE PESSOAL DA CÂMARA", "Cargos, estrutura e regras gerais"],
    ["AUTORIZA A DESAFETAÇÃO E A DOAÇÃO DE IMÓVEL DE PROPRIEDADE DO MUNICÍPIO", "Imóvel, convênio ou acordo"],
    ["INSTITUI O PROGRAMA QUE INCENTIVA A DOAÇÃO DE LIVROS INFANTIS", "Direito, política ou serviço"],
    ["DISPÕE SOBRE A OBRIGATORIEDADE DE EXIBIÇÃO DE PROPAGANDA EDUCATIVA", "Obrigação ou proibição"],
    ["DISPÕE SOBRE A FISCALIZAÇÃO DOS SERVIÇOS PRESTADOS PELA CONCESSIONÁRIA", "Fiscalização e transparência"],
  ])("%s", (summary, expected) => {
    expect(natureOf(summary)).toBe(expected);
  });

  it("não adivinha quando a ementa só cita outra lei", () => {
    expect(natureOf("ALTERA O DISPOSTO NA LEI 6438/2021.")).toBe(NATURE.other);
  });
});

describe("meses com publicação em lote", () => {
  const usual = ["2026-01-05", "2026-02-05", "2026-03-05", "2026-04-05"].flatMap((day) => onDay(day, 10));

  it("marca só o dia fora do padrão e guarda o total do mês", () => {
    const found = peaks([...usual, ...onDay("2026-05-06", 40), ...onDay("2026-05-20", 8)]);
    expect(found).toEqual([{ month: "2026-05", total: 48, days: [{ day: "2026-05-06", n: 40 }], usual: 10 }]);
    expect(peakNotes(found)["2026-05"]).toContain("40 em");
    expect(Object.keys(batchYears(found))).toEqual(["2026"]);
  });

  it("não marca nada quando os meses se parecem", () => {
    expect(peaks(usual)).toEqual([]);
  });
});

describe("desfecho no cartão", () => {
  it.each([
    ["Requerimentos", OUTCOME.request],
    ["Indicacoes-de-Projetos-de-Lei", OUTCOME.suggestion],
    ["Mocoes", OUTCOME.honour],
    ["Emenda-Impositiva", OUTCOME.budgetAmendment],
    ["Emendas", OUTCOME.amendment],
    ["Projetos-de-Lei-Ordinaria", OUTCOME.bill],
  ])("%s", (type, expected) => {
    expect(outcomeOf(record({ type, summary: "Texto." }))).toBe(expected);
  });
});

describe("homenagem não vira assunto de pedido", () => {
  const summary = "Voto de congratulações e homenagem à equipe de futebol da escola.";

  it("a moção fica no grupo das homenagens", () => {
    expect(deriveFields(record({ type: "Mocoes", summary })).group).toBe("homenagens");
  });

  it("o requerimento com a mesma frase não ganha o assunto homenagem", () => {
    const fields = deriveFields(record({ type: "Requerimentos", summary }));
    expect(fields.group).toBe("pedidos");
    expect(fields.topics).not.toContain("homenagens");
  });
});

describe("busca pela palavra errada", () => {
  it.each(["preposição", "preposições", "proposição"])("trata %s como a palavra genérica", (word) => {
    expect(parseQuery(`${word} 12/2026`)).toEqual({ text: "", number: 12, year: 2026 });
  });
});

describe("nomes de bairro", () => {
  it("aceita o nome curto só quando ele aponta para um único lugar", () => {
    expect(isKnownPlace("Jardim Araretama")).toBe(true);
    expect(isKnownPlace("Quadra Coberta")).toBe(false);
  });

  it("separa o bairro das Campinas da cidade de Campinas", () => {
    expect(isKnownPlace("Campinas")).toBe(true);
    expect(neighborhoodsOf("quadra no bairro das Campinas")).toEqual(["Campinas"]);
    for (const city of ["o município de Campinas", "visita à cidade de Campinas", "hospital em Campinas/SP"]) expect(neighborhoodsOf(city)).toEqual([]);
  });
});

describe("substitutivo", () => {
  it("lê as grafias usadas nas ementas", () => {
    expect(substituteOf("(Substitutivo nº 21/2026 ao Projeto de Lei nº 50/2026, de autoria do Vereador)")).toEqual({ substitute: "21/2026", bill: "50/2026" });
    expect(substituteOf("SUBSTITUTIVO N.º 5/2025 AO PROJETO DE LEI COMPLEMENTAR N.º 3/2025")).toEqual({ substitute: "5/2025", bill: "3/2025" });
    expect(substituteOf("Projeto de Lei n° 50/2026")).toBeNull();
  });
});

describe("labels and dates shown on the card", () => {
  it("writes both dates as day, month and year", () => {
    expect(publicationDate("2026-03-02 10:00:00")).toBe("02/03/2026");
    expect(publicationDate("2026-12-18T15:39:53.835Z")).toBe("18/12/2026");
    expect(collectionDay("2026-12-18T15:39:53.835Z")).toBe("18/12/2026");
    expect(collectionDay("2026-12-19T01:30:00.000Z")).toBe("18/12/2026");
  });

  it("has a readable name for every document type that enters a group", () => {
    const types = GROUPS.flatMap((g) => [...g.types]);
    expect(types.filter((t) => !SHORT_LABELS[t] || !SINGULAR[t])).toEqual([]);
  });

  it("restores acronyms when it lowers an all-caps summary", () => {
    expect(displayLabel("DIREITO DA PESSOA COM AUTISMO (TEA) EM PINDAMONHANGABA/SP")).toBe("Direito da pessoa com autismo (TEA) em Pindamonhangaba/SP");
  });

  it("keeps proper names and the substitute note when it lowers an all-caps summary", () => {
    expect(displayLabel("DENOMINA RUA NO DISTRITO DE MOREIRA CÉSAR (substitutivo ao Projeto 1/2026)")).toBe(
      "Denomina rua no distrito de Moreira César (substitutivo ao Projeto 1/2026)",
    );
  });
});

describe("repeated requests", () => {
  const ask = (id: string, summary: string) => record({ id, summary });
  const poda = "Requer ao Prefeito Municipal a poda de árvore no bairro Araretama";
  const buraco = "Requer ao Prefeito Municipal operação tapa-buraco no bairro Cidade Nova";
  const records = [1, 2, 3].map((i) => ask(`p${i}`, poda)).concat([1, 2, 3, 4].map((i) => ask(`b${i}`, buraco)));

  it("shows the same count as the list it opens, largest first", () => {
    const groups = repeatedRequests(records, {});
    expect(groups.length).toBeGreaterThan(0);
    expect(groups.map((g) => countBy(records, g.filter))).toEqual(groups.map((g) => g.n));
    expect(groups.map((g) => g.n)).toEqual(groups.map((g) => g.n).toSorted((a, b) => b - a));
  });
});
