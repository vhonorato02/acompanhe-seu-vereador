import { searchRecords, parseQuery, matchingMembers, type SearchResponse } from "@/lib/data/search";
import { dataset } from "@/lib/data/load";

const headers = { "Cache-Control": "private, no-store" } as const;

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.slice(0, 120).trim() ?? "";
  if (q.length < 2) {
    const empty: SearchResponse = { q, total: 0, items: [], members: [], authors: [], measures: 0 };
    return Response.json(empty, { headers });
  }
  const d = dataset();
  const matches = searchRecords(d.proposals, q);
  const preview = matches.slice(0, 6);
  const slugs = new Set(preview.flatMap((r) => r.memberAuthors));
  const body: SearchResponse = {
    q,
    query: parseQuery(q),
    total: matches.length,
    items: preview,
    members: matchingMembers(q, d.members).slice(0, 3),
    authors: d.members.filter((v) => slugs.has(v.slug)),
    measures: searchRecords(d.measures, q).length,
  };
  return Response.json(body, { headers });
}
