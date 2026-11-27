import type { Dataset, CouncilMember } from "../data/types";
import { SITE } from "../site";

type Ld = Record<string, unknown>;

const ORG_ID = `${SITE.url}/#organizacao`;
const COUNCIL = {
  "@type": "GovernmentOrganization",
  name: "Câmara Municipal de Pindamonhangaba",
  url: "https://www.pindamonhangaba.sp.leg.br",
} as const;
const CITY = {
  "@type": "City",
  name: "Pindamonhangaba",
  containedInPlace: { "@type": "State", name: "São Paulo" },
} as const;

export function organizationLd(): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "NGO",
    "@id": ORG_ID,
    name: SITE.organization,
    legalName: SITE.legalName,
    taxID: SITE.cnpj,
    url: SITE.osb.site,
    logo: `${SITE.url}/marca/logo-osb.png`,
    email: SITE.contactEmail,
    description: `Associação civil sem fins lucrativos e apartidária. Missão: ${SITE.mission}`,
    foundingDate: SITE.founded,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rua Deputado Claro César, 44, sobreloja",
      addressLocality: "Pindamonhangaba",
      addressRegion: "SP",
      postalCode: "12400-220",
      addressCountry: "BR",
    },
    areaServed: CITY,
    sameAs: [SITE.osb.instagram, SITE.osb.facebook, SITE.osb.youtube],
    parentOrganization: { "@type": "NGO", name: "Observatório Social do Brasil", url: SITE.osb.network },
  };
}

export function websiteLd(): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#site`,
    name: `${SITE.name} — ${SITE.city}`,
    url: SITE.url,
    description: SITE.motto,
    inLanguage: "pt-BR",
    publisher: { "@id": ORG_ID },
    about: COUNCIL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE.url}/proposicoes?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbLd(items: ReadonlyArray<{ name: string; url: string }>): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE.url}${item.url === "/" ? "" : item.url}`,
    })),
  };
}

export function datasetLd(d: Dataset): Ld {
  const file = (name: string, format: string) => ({
    "@type": "DataDownload",
    encodingFormat: format,
    contentUrl: `${SITE.url}/dados/${name}`,
  });
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Proposições, normas e vereadores da Câmara Municipal de Pindamonhangaba",
    description: `${d.scope.description}. Coletado da API de dados abertos da Câmara, com o link para o documento oficial de cada registro.`,
    url: `${SITE.url}/dados`,
    inLanguage: "pt-BR",
    isAccessibleForFree: true,
    license: `${SITE.url}/termos`,
    creator: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    isBasedOn: d.source.url,
    spatialCoverage: CITY,
    temporalCoverage: `${d.scope.start}/..`,
    dateModified: d.run.collectedAt,
    variableMeasured: ["tipo", "número", "ano", "data de publicação", "autoria", "ementa", "link oficial"],
    distribution: [
      file("proposicoes.csv", "text/csv"),
      file("proposicoes.json", "application/json"),
      file("normas.csv", "text/csv"),
      file("normas.json", "application/json"),
      file("vereadores.json", "application/json"),
    ],
  };
}

export function memberLd(v: CouncilMember): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: v.name,
    jobTitle: v.role && v.role !== "Vereador" ? `Vereador (${v.role} da Mesa Diretora)` : "Vereador",
    url: `${SITE.url}/vereadores/${v.slug}`,
    ...(v.photo ? { image: `${SITE.url}${v.photo}` } : {}),
    sameAs: [v.link],
    worksFor: COUNCIL,
    workLocation: CITY,
  };
}

export function serializeLd(ld: Ld | Ld[]): string {
  return JSON.stringify(ld).replace(/</g, "\\u003c");
}
