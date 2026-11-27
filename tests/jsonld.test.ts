import { describe, expect, it } from "vitest";
import type { Dataset, CouncilMember } from "@/lib/data/types";
import { breadcrumbLd, datasetLd, organizationLd, serializeLd, memberLd, websiteLd } from "@/lib/seo/jsonld";
import { SITE } from "@/lib/site";

const member: CouncilMember = {
  slug: "ana", name: "Ana", party: "X", role: "Presidente", photo: "/fotos/ana.jpg", photoSource: "", link: "https://www.pindamonhangaba.sp.leg.br/v/1",
};
const d = {
  source: { name: "API", url: "https://www.pindamonhangaba.sp.leg.br/dadosabertos", terms: "" },
  scope: { start: "2025-01-01", description: "Legislatura 2025–2028" },
  run: { collectedAt: "2026-11-08T03:00:00.000Z", mode: "incremental", requests: 1, durationMs: 1, warnings: [] },
  members: [member], types: [], proposals: [], measures: [],
} satisfies Dataset;

describe("structured data (schema.org)", () => {
  it("organization: CNPJ, address and contact come from site.ts", () => {
    const o = organizationLd();
    expect(o["@type"]).toBe("NGO");
    expect(o.taxID).toBe(SITE.cnpj);
    expect(o.email).toBe(SITE.contactEmail);
    expect(JSON.stringify(o.address)).toContain("Pindamonhangaba");
    const ws = websiteLd();
    expect(ws.publisher).toEqual({ "@id": o["@id"] });
    expect(ws.potentialAction).toMatchObject({
      "@type": "SearchAction",
      target: `${SITE.url}/proposicoes?q={search_term_string}`,
    });
  });

  it("breadcrumb: builds a hierarchical trail with absolute URLs", () => {
    const b = breadcrumbLd([
      { name: "Início", url: "/" },
      { name: "Vereadores", url: "/vereadores" },
      { name: "Ana", url: "/vereadores/ana" },
    ]);
    expect(b["@type"]).toBe("BreadcrumbList");
    const items = b.itemListElement as Array<{ position: number; name: string; item: string }>;
    expect(items).toEqual([
      { "@type": "ListItem", position: 1, name: "Início", item: SITE.url },
      { "@type": "ListItem", position: 2, name: "Vereadores", item: `${SITE.url}/vereadores` },
      { "@type": "ListItem", position: 3, name: "Ana", item: `${SITE.url}/vereadores/ana` },
    ]);
  });

  it("dataset: one download per published file and the collection date", () => {
    const ld = datasetLd(d);
    expect(ld.dateModified).toBe(d.run.collectedAt);
    const urls = (ld.distribution as Array<{ contentUrl: string }>).map((x) => x.contentUrl);
    expect(urls).toContain(`${SITE.url}/dados/proposicoes.csv`);
    expect(urls.every((x) => x.startsWith(`${SITE.url}/dados/`))).toBe(true);
  });

  it("council member: institutional facts, no party and no evaluation", () => {
    const v = member;
    const ld = memberLd(v);
    expect(ld.jobTitle).toBe("Vereador (Presidente da Mesa Diretora)");
    expect(ld.image).toBe(`${SITE.url}/fotos/ana.jpg`);
    expect(ld.name).toBe(v.name);
    expect(ld.sameAs).toEqual([v.link]);
    const text = JSON.stringify(ld);
    expect(text).not.toMatch(/rating|review|award|affiliation/i);
  });

  it("serialization never lets text close the <script> tag", () => {
    expect(serializeLd({ x: "</script><script>alert(1)</script>" })).not.toContain("</script>");
  });
});
