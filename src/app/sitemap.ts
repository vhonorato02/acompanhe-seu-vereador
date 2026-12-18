import type { MetadataRoute } from "next";
import { dataset } from "@/lib/data/load";
import { panorama } from "@/lib/data/dashboard";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const d = dataset();
  const collection = new Date(d.run.collectedAt);
  const fixed = ["/", "/vereadores", "/bairros", "/proposicoes", "/normas", "/comparar", "/metodologia", "/lacunas", "/comecar", "/como-funciona", "/dados", "/correcoes", "/sobre", "/privacidade", "/termos"];
  return [
    ...fixed.map((p) => ({ url: `${SITE.url}${p === "/" ? "" : p}`, lastModified: collection })),
    ...d.members.map((v) => ({ url: `${SITE.url}/vereadores/${v.slug}`, lastModified: collection })),
    ...panorama().neighborhoods.map((b) => ({ url: `${SITE.url}/bairros/${b.slug}`, lastModified: collection })),
  ];
}
