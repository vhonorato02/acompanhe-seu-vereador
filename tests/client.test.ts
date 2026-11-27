import { describe, expect, it } from "vitest";
import { CHALLENGE_COOLDOWN_MS, CouncilClient, CollectionError } from "@/lib/council/client";

function client(responses: Array<{ status: number; body: string; retryAfter?: string } | Error>) {
  const urls: string[] = [];
  const pauses: number[] = [];
  const c = new CouncilClient({
    token: "SECRET",
    sleep: async (ms) => {
      pauses.push(ms);
    },
    fetchImpl: async (url) => {
      urls.push(url);
      const r = responses.shift();
      if (!r) throw new Error("no response queued");
      if (r instanceof Error) throw r;
      return { status: r.status, text: async () => r.body, headers: { get: (k: string) => (k.toLowerCase() === "retry-after" ? (r.retryAfter ?? null) : null) } };
    },
  });
  return { c, urls, pauses: pauses };
}

describe("CouncilClient", () => {
  it("returns the JSON and sends the token in the query", async () => {
    const { c, urls } = client([{ status: 200, body: "[]" }]);
    await expect(c.get("vereadores")).resolves.toEqual([]);
    expect(urls[0]).toContain("call=vereadores");
    expect(urls[0]).toContain("keysoft=SECRET");
  });

  it("treats a 200 with an empty body as an error (the API answers this way without a token)", async () => {
    const { c } = client([{ status: 200, body: "" }]);
    await expect(c.get("vereadores")).rejects.toMatchObject({ kind: "empty" });
  });

  it("cools down after an anti-bot challenge and fails when it persists", async () => {
    const challenge = { status: 200, body: "<title>Bot Verification</title>" };
    const { c, urls, pauses } = client([challenge, challenge, challenge]);
    await expect(c.get("vereadores")).rejects.toMatchObject({ kind: "blocked" });
    expect(urls).toHaveLength(3);
    expect(pauses).toEqual(expect.arrayContaining([...CHALLENGE_COOLDOWN_MS]));
    expect(c.challenges).toBe(3);
  });

  it("recovers when the challenge clears and slows its pace afterwards", async () => {
    const { c, urls, pauses } = client([{ status: 200, body: "<title>Bot Verification</title>" }, { status: 200, body: "[3]" }]);
    const before = c.intervalMs;
    await expect(c.get("vereadores")).resolves.toEqual([3]);
    expect(urls).toHaveLength(2);
    expect(pauses).toContain(CHALLENGE_COOLDOWN_MS[0]);
    expect(c.intervalMs).toBeGreaterThan(before);
  });

  it("retries only network failures and 5xx, with growing backoff", async () => {
    const { c, urls } = client([new Error("ECONNRESET"), { status: 503, body: "x" }, { status: 200, body: "[1]" }]);
    await expect(c.get("pautas", { page: 1 })).resolves.toEqual([1]);
    expect(urls).toHaveLength(3);
  });

  it("does not retry 4xx", async () => {
    const { c, urls } = client([{ status: 403, body: "no" }]);
    await expect(c.get("vereadores")).rejects.toBeInstanceOf(CollectionError);
    expect(urls).toHaveLength(1);
  });

  it("the error message does not contain the token", async () => {
    const { c } = client([{ status: 200, body: "" }]);
    await expect(c.get("vereadores")).rejects.toSatisfy((e: unknown) => !String((e as Error).message).includes("SECRET"));
  });
  it("does not reveal the token when a network failure includes the URL", async () => {
    const { c } = client([
      new Error("fetch https://host/?keysoft=SECRET failed"),
      new Error("fetch https://host/?keysoft=SECRET failed"),
      new Error("fetch https://host/?keysoft=SECRET failed"),
    ]);
    await expect(c.get("vereadores")).rejects.toSatisfy(
      (e: unknown) => e instanceof Error && !e.message.includes("SECRET"),
    );
  });

  it("on 429 it waits for Retry-After (capped) and retries", async () => {
    const { c, urls, pauses } = client([{ status: 429, body: "", retryAfter: "7" }, { status: 200, body: "[2]" }]);
    await expect(c.get("vereadores")).resolves.toEqual([2]);
    expect(urls).toHaveLength(2);
    expect(pauses).toContain(7000);
  });

  it("an absurd Retry-After is capped at 60 s; a persistent 429 fails", async () => {
    const { c, pauses } = client([
      { status: 429, body: "", retryAfter: "99999" },
      { status: 429, body: "", retryAfter: "99999" },
      { status: 429, body: "", retryAfter: "99999" },
    ]);
    await expect(c.get("vereadores")).rejects.toMatchObject({ kind: "http" });
    expect(Math.max(...pauses)).toBeLessThanOrEqual(60_000);
  });
});
