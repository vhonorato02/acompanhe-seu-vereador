import { dataset } from "@/lib/data/load";
import { SITE, publishedRevision } from "@/lib/site";

export function GET() {
  const d = dataset();
  return Response.json(
    {
      ok: true,
      storage: process.env.PORTAL_DATA_FILE ? "postgres" : "file",
      version: SITE.version,
      sha: publishedRevision(),
      collectedAt: d.run.collectedAt,
      proposals: d.proposals.length,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
