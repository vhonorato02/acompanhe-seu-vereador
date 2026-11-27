import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${SITE.name} · ${SITE.city}`,

    short_name: "Vereadores",
    description: SITE.motto,
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    categories: ["government", "news"],
    background_color: "#f6f7f3",
    theme_color: "#f6f7f3",
    shortcuts: [
      { name: "Vereadores", url: "/vereadores", icons: [{ src: "/icones/icone-192.png", sizes: "192x192" }] },
      { name: "O seu bairro", url: "/bairros", icons: [{ src: "/icones/icone-192.png", sizes: "192x192" }] },
      { name: "Buscar", url: "/buscar", icons: [{ src: "/icones/icone-192.png", sizes: "192x192" }] },
    ],
    icons: [
      { src: "/icones/icone-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icones/icone-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
