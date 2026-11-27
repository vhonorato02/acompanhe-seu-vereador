import { describe, expect, it } from "vitest";
import { CouncilClient, CollectionError } from "@/lib/council/client";

function client(responses: Array<{ status: number; body: string; retryAfter?: string } | Error>) {
  const urls: string[] = [];
  const pauses: number[] = [];
  const c = new CouncilClient({
    token: "SEGREDO",
    sleep: async (ms) => {
      pauses.push(ms);
    },
    fetchImpl: async (url) => {
      urls.push(url);
      const r = responses.shift();
      if (!r) throw new Error("sem resposta");
      if (r instanceof Error) throw r;
      return { status: r.status, text: async () => r.body, headers: { get: (k: string) => (k.toLowerCase() === "retry-after" ? (r.retryAfter ?? null) : null) } };
    },
  });
  return { c, urls, pauses: pauses };
}

describe("CamaraClient", () => {
  it("devolve o JSON e envia o token na query", async () => {
    const { c, urls } = client([{ status: 200, body: "[]" }]);
    await expect(c.get("vereadores")).resolves.toEqual([]);
    expect(urls[0]).toContain("call=vereadores");
    expect(urls[0]).toContain("keysoft=SEGREDO");
  });

  it("trata 200 com corpo vazio como erro (é assim que a API responde sem token)", async () => {
    const { c } = client([{ status: 200, body: "" }]);
    await expect(c.get("vereadores")).rejects.toMatchObject({ kind: "vazio" });
  });

  it("para no desafio anti-robô sem tentar de novo", async () => {
    const { c, urls } = client([{ status: 200, body: "<title>Bot Verification</title>" }]);
    await expect(c.get("vereadores")).rejects.toMatchObject({ kind: "bloqueio" });
    expect(urls).toHaveLength(1);
  });

  it("repete só falha de rede e 5xx, com espera crescente", async () => {
    const { c, urls } = client([new Error("ECONNRESET"), { status: 503, body: "x" }, { status: 200, body: "[1]" }]);
    await expect(c.get("pautas", { page: 1 })).resolves.toEqual([1]);
    expect(urls).toHaveLength(3);
  });

  it("não repete 4xx", async () => {
    const { c, urls } = client([{ status: 403, body: "no" }]);
    await expect(c.get("vereadores")).rejects.toBeInstanceOf(CollectionError);
    expect(urls).toHaveLength(1);
  });

  it("a mensagem de erro não contém o token", async () => {
    const { c } = client([{ status: 200, body: "" }]);
    await expect(c.get("vereadores")).rejects.toSatisfy((e: unknown) => !String((e as Error).message).includes("SEGREDO"));
  });
  it("não revela token quando a falha de rede inclui a URL no erro", async () => {
    const { c } = client([
      new Error("fetch https://host/?keysoft=SEGREDO failed"),
      new Error("fetch https://host/?keysoft=SEGREDO failed"),
      new Error("fetch https://host/?keysoft=SEGREDO failed"),
    ]);
    await expect(c.get("vereadores")).rejects.toSatisfy(
      (e: unknown) => e instanceof Error && !e.message.includes("SEGREDO"),
    );
  });

  it("em 429 espera o Retry-After (com teto) e tenta de novo", async () => {
    const { c, urls, pauses } = client([{ status: 429, body: "", retryAfter: "7" }, { status: 200, body: "[2]" }]);
    await expect(c.get("vereadores")).resolves.toEqual([2]);
    expect(urls).toHaveLength(2);
    expect(pauses).toContain(7000);
  });

  it("Retry-After absurdo é limitado a 60 s; 429 persistente falha", async () => {
    const { c, pauses } = client([
      { status: 429, body: "", retryAfter: "99999" },
      { status: 429, body: "", retryAfter: "99999" },
      { status: 429, body: "", retryAfter: "99999" },
    ]);
    await expect(c.get("vereadores")).rejects.toMatchObject({ kind: "http" });
    expect(Math.max(...pauses)).toBeLessThanOrEqual(60_000);
  });
});
