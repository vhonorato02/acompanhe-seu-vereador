import type { MetadataRoute } from "next";
import { APP_MANIFEST } from "@/lib/content/pwa";
import { SITE } from "@/lib/site";

const SHORTCUT_ICON = { src: "/icones/icone-192.png", sizes: "192x192", type: "image/png", purpose: "any" } as const;

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${SITE.name} · ${SITE.city}`,
    short_name: APP_MANIFEST.shortName,
    description: SITE.motto,
    lang: "pt-BR",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    launch_handler: { client_mode: "navigate-existing" },
    prefer_related_applications: false,
    categories: ["government", "news"],
    background_color: "#f6f7f3",
    theme_color: "#f6f7f3",
    shortcuts: APP_MANIFEST.shortcuts.map((s) => ({
      name: s.name,
      short_name: s.shortName,
      description: s.description,
      url: s.url,
      icons: [SHORTCUT_ICON],
    })),
    icons: [
      { src: "/icones/icone-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icones/icone-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    screenshots: APP_MANIFEST.screenshots.map((s) => ({
      src: s.src,
      sizes: s.sizes,
      type: "image/jpeg",
      form_factor: s.formFactor,
      label: s.label,
    })),
  };
}
