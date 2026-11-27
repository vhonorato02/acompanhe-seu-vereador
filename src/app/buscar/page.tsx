import { redirect } from "next/navigation";
import { QUERY_MAX_LENGTH } from "@/lib/data/limits";

const FORWARDED = new Set(["q", "tipo", "ano", "mes", "autor", "coautor", "tema", "bairro", "grupo", "pub", "destino", "conjunto", "origem", "lei", "pagina"]);

export default async function Search({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (typeof v === "string" && FORWARDED.has(k)) p.set(k, k === "q" ? v.slice(0, QUERY_MAX_LENGTH) : v);
  }
  const s = p.toString();
  redirect(s ? `/proposicoes?${s}` : "/proposicoes");
}
