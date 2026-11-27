import { z } from "zod";
import { searchRecords, parseQuery, matchingMembers, type SearchResponse } from "@/lib/data/search";
import { dataset } from "@/lib/data/load";
import { QUERY_MAX_LENGTH } from "@/lib/data/limits";
import { clientKey, createRateLimiter, rateLimitHeaders } from "@/lib/http/rate-limit";
import { logEvent } from "@/lib/log";

const NO_STORE = { "Cache-Control": "private, no-store" } as const;
const MIN_QUERY_LENGTH = 2;
const PREVIEW_ITEMS = 6;
const PREVIEW_MEMBERS = 3;
const REQUESTS_PER_MINUTE = 120;

const SearchParams = z.strictObject({
  q: z.string().max(QUERY_MAX_LENGTH).optional(),
});

const limiter = createRateLimiter({ limit: REQUESTS_PER_MINUTE, windowMs: 60_000 });

function emptyResponse(q: string): SearchResponse {
  return { q, total: 0, items: [], members: [], authors: [], measures: 0 };
}

export function GET(req: Request) {
  const decision = limiter(clientKey(req.headers));
  const headers = { ...NO_STORE, ...rateLimitHeaders(decision) };
  if (!decision.allowed) {
    if (decision.firstRejection) logEvent("warn", "rate_limited", { route: "/api/busca", requestId: req.headers.get("x-vercel-id") ?? undefined });
    return Response.json({ error: "rate_limited" }, { status: 429, headers });
  }

  const parsed = SearchParams.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return Response.json({ error: "invalid_query" }, { status: 400, headers });

  const q = parsed.data.q?.trim() ?? "";
  if (q.length < MIN_QUERY_LENGTH) return Response.json(emptyResponse(q), { headers });

  const d = dataset();
  const matches = searchRecords(d.proposals, q);
  const preview = matches.slice(0, PREVIEW_ITEMS);
  const slugs = new Set(preview.flatMap((r) => r.memberAuthors));
  const body: SearchResponse = {
    q,
    query: parseQuery(q),
    total: matches.length,
    items: preview,
    members: matchingMembers(q, d.members).slice(0, PREVIEW_MEMBERS),
    authors: d.members.filter((v) => slugs.has(v.slug)),
    measures: searchRecords(d.measures, q).length,
  };
  return Response.json(body, { headers });
}
