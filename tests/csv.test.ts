import { describe, expect, it } from "vitest";
import { csv } from "@/lib/data/csv";

describe("legislative data CSV", () => {
  it("uses UTF-8 with BOM, semicolon separator and CRLF", () => {
    expect(csv([["autor", "ementa"], ["Ana", "Rua; praça"]])).toBe("\ufeffautor;ementa\r\nAna;\"Rua; praça\"\r\n");
  });

  it("escapes quotes and line breaks without losing content", () => {
    expect(csv([['Diz "oi"', "linha 1\nlinha 2"]])).toBe('\ufeff"Diz ""oi""";"linha 1\nlinha 2"\r\n');
  });

  it.each(["=SUM(1,1)", "+cmd", "-2+3", "@SUM(A1:A2)", " \t=HYPERLINK(\"https://x\")", "\ufeff=1+1"])(
    "neutraliza texto de fonte externa que inicia fórmula: %s",
    (input) => {
      expect(csv([[input]])).toBe(csv([["'" + input]]));
    },
  );

  it("does not alter legitimate negative numbers", () => {
    expect(csv([[-5, 2026]])).toBe("\ufeff-5;2026\r\n");
  });
});
