import { describe, expect, it } from "vitest";
import { RULES_VERSION } from "@/lib/collection/exports";
import { evaluate, type GoldenItem } from "@/lib/data/evaluation";
import published from "@/lib/content/classification-quality.json";
import golden from "./fixtures/golden-topics.json";

const items = golden.items as GoldenItem[];
const split = (name: string) => items.filter((item) => item.split === name);

const FLOORS = {
  exact: 255,
  categories: {
    "ruas-e-asfalto": { precision: 0.84, recall: 0.97 },
    iluminacao: { precision: 0.96, recall: 0.8 },
    "limpeza-e-meio-ambiente": { precision: 0.97, recall: 0.94 },
    "agua-esgoto-drenagem": { precision: 0.89, recall: 1 },
    "transito-e-transporte": { precision: 0.95, recall: 0.88 },
    saude: { precision: 0.77, recall: 0.89 },
    educacao: { precision: 0.85, recall: 1 },
    "esporte-lazer-cultura": { precision: 0.87, recall: 0.9 },
    "assistencia-social": { precision: 0.53, recall: 1 },
    seguranca: { precision: 0.9, recall: 0.9 },
    animais: { precision: 0.85, recall: 0.66 },
  },
};

describe("classificação de assuntos contra o conjunto dourado", () => {
  it("publica exatamente o que a regra atual mede na validação", () => {
    const report = { rulesVersion: RULES_VERSION, seed: golden.seed, reviewedOn: golden.reviewedOn, ...evaluate(split("validacao")) };
    expect(published).toEqual(report);
  });

  it("não piora o conjunto de ajuste", () => {
    const report = evaluate(split("ajuste"));
    expect(report.exact.hits).toBeGreaterThanOrEqual(FLOORS.exact);
    for (const category of report.categories) {
      const floor = FLOORS.categories[category.slug as keyof typeof FLOORS.categories];
      expect(category.precision.hits / category.precision.total, category.slug).toBeGreaterThanOrEqual(floor.precision);
      expect(category.recall.hits / category.recall.total, category.slug).toBeGreaterThanOrEqual(floor.recall);
    }
  });

  it("não repete pedido entre ajuste e validação", () => {
    expect(new Set(items.map((item) => item.key)).size).toBe(items.length);
  });
});
