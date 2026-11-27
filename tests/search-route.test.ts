import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/data/load", () => ({
  dataset: () => ({ proposals: [], measures: [], members: [] }),
}));

const { GET } = await import("@/app/api/busca/route");
const call = (query: string, ip = "192.0.2.1") => GET(new Request(`https://example.test/api/busca${query}`, { headers: { "x-real-ip": ip } }));

describe("search API (/api/busca)", () => {
  it("returns an empty, uncached result for short queries", async () => {
    const res = call("?q=a");
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    expect(res.headers.get("RateLimit-Limit")).toBe("120");
    await expect(res.json()).resolves.toMatchObject({ q: "a", total: 0, items: [] });
  });

  it("rejects oversized queries and unknown parameters", async () => {
    expect(call(`?q=${"x".repeat(121)}`).status).toBe(400);
    expect(call("?q=rua&debug=1").status).toBe(400);
    await expect(call("?debug=1").json()).resolves.toEqual({ error: "invalid_query" });
  });

  it("answers 429 with Retry-After once a client exceeds the limit", async () => {
    const ip = "198.51.100.77";
    for (let i = 0; i < 120; i++) expect(call("?q=rua", ip).status).toBe(200);
    const blocked = call("?q=rua", ip);
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
    expect(call("?q=rua", "198.51.100.78").status).toBe(200);
  });
});
