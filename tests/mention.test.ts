import { describe, expect, it } from "vitest";
import { splitMention } from "../src/lib/data/mention";

describe("trecho que cita o local", () => {
  it("acha o nome sem depender de acento ou caixa", () => {
    expect(splitMention("Rua A, no bairro MOREIRA CESAR.", "Moreira César")).toEqual(["Rua A, no bairro ", "MOREIRA CESAR", "."]);
  });

  it("não marca nada quando o nome não aparece", () => {
    expect(splitMention("Rua A.", "Araretama")).toEqual(["Rua A."]);
  });
});
