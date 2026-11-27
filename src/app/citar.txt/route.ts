import { citationText } from "@/lib/content/citation";
import { dataset } from "@/lib/data/load";

export const dynamic = "force-static";

export function GET() {
  return new Response(citationText(dataset()), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
