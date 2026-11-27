import { describe, expect, it } from "vitest";
import { clientKey, createRateLimiter, rateLimitHeaders } from "@/lib/http/rate-limit";

describe("rate limiter", () => {
  it("allows up to the limit per window and rejects the rest", () => {
    let t = 0;
    const limit = createRateLimiter({ limit: 3, windowMs: 1000, now: () => t });
    expect([1, 2, 3].map(() => limit("a").allowed)).toEqual([true, true, true]);
    const fourth = limit("a");
    expect(fourth).toMatchObject({ allowed: false, firstRejection: true, remaining: 0, resetSeconds: 1 });
    expect(limit("a").firstRejection).toBe(false);
    expect(limit("b").allowed).toBe(true);
    t = 1000;
    expect(limit("a")).toMatchObject({ allowed: true, remaining: 2 });
  });

  it("bounds memory by evicting expired and then oldest keys", () => {
    let t = 0;
    const limit = createRateLimiter({ limit: 1, windowMs: 1000, maxKeys: 2, now: () => t });
    limit("a");
    limit("b");
    t = 10;
    limit("c");
    expect(limit("a").allowed).toBe(true);
    t = 2000;
    expect(limit("c").allowed).toBe(true);
  });

  it("emits standard headers and Retry-After only when rejecting", () => {
    expect(rateLimitHeaders({ allowed: true, firstRejection: false, limit: 5, remaining: 4, resetSeconds: 60 })).toEqual({
      "RateLimit-Limit": "5",
      "RateLimit-Remaining": "4",
      "RateLimit-Reset": "60",
    });
    expect(rateLimitHeaders({ allowed: false, firstRejection: true, limit: 5, remaining: 0, resetSeconds: 7 })["Retry-After"]).toBe("7");
  });

  it("keys requests by the platform client address", () => {
    expect(clientKey(new Headers({ "x-real-ip": "203.0.113.9", "x-forwarded-for": "198.51.100.1" }))).toBe("203.0.113.9");
    expect(clientKey(new Headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" }))).toBe("198.51.100.1");
    expect(clientKey(new Headers())).toBe("anonymous");
  });
});
