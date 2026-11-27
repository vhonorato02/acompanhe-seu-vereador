import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { dataset } from "@/lib/data/load";
import { SOCIAL_IMAGE } from "@/lib/content/citation";
import { n } from "@/lib/format";
import { SITE } from "@/lib/site";

export const alt = SOCIAL_IMAGE.alt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const d = dataset();

  const emblem = `data:image/png;base64,${readFileSync(join(process.cwd(), "public/marca/emblema.png")).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f6f7f3", color: "#161914", borderTop: "12px solid #90c040", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <img src={emblem} width={99} height={96} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 56, fontWeight: 700, letterSpacing: -1 }}>{SITE.name}</div>
            <div style={{ fontSize: 28, color: "#50574c" }}>{SOCIAL_IMAGE.subtitle}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 120, fontWeight: 700, color: "#3d6b10", letterSpacing: -3 }}>{n(d.proposals.length)}</div>
          <div style={{ fontSize: 40, maxWidth: 980 }}>{SOCIAL_IMAGE.headline(d.scope.start)}</div>
        </div>
        <div style={{ fontSize: 24, color: "#50574c" }}>
          {SOCIAL_IMAGE.footer(d.run.collectedAt)}
        </div>
      </div>
    ),
    size,
  );
}
