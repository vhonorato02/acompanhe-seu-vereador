import { describe, expect, it } from "vitest";
import { proposalSchema, apiMember, typeSchema } from "@/lib/council/schema";
import { councilOrigin } from "@/lib/council/origin";

const link = "https://www.pindamonhangaba.sp.leg.br/proposicoes/0/0/0/0/154351#pesquisa";
const record = { data: "2026-10-21 16:52:51", titulo: "REQUERIMENTO N.º 1/2026", autoria: "", ementa: "", link };

describe("source contracts", () => {
  it("accepts an HTTPS link from the Câmara", () => {
    expect(proposalSchema.safeParse(record).success).toBe(true);
    expect(councilOrigin(link)?.hostname).toBe("www.pindamonhangaba.sp.leg.br");
  });

  it.each([
    "javascript:alert(1)",
    "https://evil.example/proposicoes/123",
    "https://www.pindamonhangaba.sp.leg.br.evil.example/proposicoes/123",
    "http://www.pindamonhangaba.sp.leg.br/proposicoes/123",
    "https://127.0.0.1/proposicoes/123",
  ])("bloqueia link não oficial: %s", (invalidLink) => {
    expect(proposalSchema.safeParse({ ...record, link: invalidLink }).success).toBe(false);
    expect(apiMember.safeParse({ name: "Teste", party: "", role: "", image: "", link: invalidLink }).success).toBe(false);
    expect(typeSchema.safeParse({ contract: "Teste", title: "Teste", link: invalidLink }).success).toBe(false);
  });
});
