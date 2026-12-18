import { afterEach, describe, expect, it, vi } from "vitest";
import { SITE, publishedRevision } from "@/lib/site";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/data/load", () => ({
  dataset: () => ({
    run: { collectedAt: "2026-11-18T04:17:33.473Z", mode: "incremental", requests: 62, durationMs: 1000, warnings: [] },
    proposals: [{ id: "1" }, { id: "2" }],
  }),
}));

describe("application health (/api/health)", () => {
  const originalVercelSha = process.env.VERCEL_GIT_COMMIT_SHA;
  const originalGitSha = process.env.GIT_COMMIT_SHA;

  afterEach(() => {
    if (originalVercelSha === undefined) delete process.env.VERCEL_GIT_COMMIT_SHA;
    else process.env.VERCEL_GIT_COMMIT_SHA = originalVercelSha;
    if (originalGitSha === undefined) delete process.env.GIT_COMMIT_SHA;
    else process.env.GIT_COMMIT_SHA = originalGitSha;
  });

  it("extracts the short SHA from Vercel, the container or the local fallback", () => {
    expect(publishedRevision({ VERCEL_GIT_COMMIT_SHA: "abcdef1234567890" })).toBe("abcdef123456");
    expect(publishedRevision({ GIT_COMMIT_SHA: "9876543210abcdef" })).toBe("9876543210ab");
    expect(publishedRevision({})).toBe("local");
    expect(publishedRevision({ VERCEL_GIT_COMMIT_SHA: "   " })).toBe("local");
  });

  it("returns ok, version, sha, collectedAt and the proposal total with no-store", async () => {
    process.env.VERCEL_GIT_COMMIT_SHA = "1234567890abcdef";
    const { GET } = await import("@/app/api/health/route");
    const res = GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    await expect(res.json()).resolves.toEqual({
      ok: true,
      storage: "file",
      version: SITE.version,
      sha: "1234567890ab",
      collectedAt: "2026-11-18T04:17:33.473Z",
      proposals: 2,
      digest: null,
    });
  });
});
