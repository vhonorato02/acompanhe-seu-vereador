import { CSV_COLUMNS } from "../collection/exports";
import { STRUCTURED_DATA as T } from "../content/structured-data";
import type { CouncilMember, Dataset } from "../data/types";
import { SITE } from "../site";

type Ld = Record<string, unknown>;

const ORG_ID = `${SITE.url}/#organizacao`;
const COUNCIL = { "@type": "GovernmentOrganization", name: SITE.councilName, url: SITE.council.site } as const;
const CITY = {
  "@type": "City",
  name: SITE.city,
  containedInPlace: { "@type": "State", name: SITE.postal.state },
} as const;
const DOWNLOADS = [
  ["proposicoes.csv", "text/csv"],
  ["proposicoes.json", "application/json"],
  ["normas.csv", "text/csv"],
  ["normas.json", "application/json"],
  ["vereadores.json", "application/json"],
  ["tipos.json", "application/json"],
  ["manifesto.json", "application/json"],
] as const;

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
    description: T.organizationDescription,
    foundingDate: SITE.founded,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.postal.street,
      addressLocality: SITE.postal.locality,
      addressRegion: SITE.postal.region,
      postalCode: SITE.postal.postalCode,
      addressCountry: SITE.postal.country,
    },
    areaServed: CITY,
    sameAs: [SITE.osb.instagram, SITE.osb.facebook, SITE.osb.youtube],
    parentOrganization: { "@type": "NGO", name: T.network, url: SITE.osb.network },
  };
}

export function websiteLd(): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#site`,
    name: T.websiteName,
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
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: T.datasetName,
    description: T.datasetDescription(d.scope.description),
    url: `${SITE.url}/dados`,
    inLanguage: "pt-BR",
    isAccessibleForFree: true,
    license: SITE.dataLicense.canonical,
    usageInfo: `${SITE.url}/termos#reuso`,
    creator: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    isBasedOn: d.source.url,
    spatialCoverage: CITY,
    temporalCoverage: `${d.scope.start}/..`,
    dateModified: d.run.collectedAt,
    variableMeasured: [...CSV_COLUMNS],
    distribution: DOWNLOADS.map(([name, encodingFormat]) => ({
      "@type": "DataDownload",
      encodingFormat,
      contentUrl: `${SITE.url}/dados/${name}`,
    })),
  };
}

export function memberLd(v: CouncilMember): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: v.name,
    jobTitle: v.role && v.role !== T.member ? T.memberWithRole(v.role) : T.member,
    url: `${SITE.url}/vereadores/${v.slug}`,
    ...(v.photo ? { image: `${SITE.url}${v.photo}` } : {}),
    sameAs: [v.link],
    worksFor: COUNCIL,
    workLocation: CITY,
  };
}

export function serializeLd(ld: Ld | Ld[]): string {
  return JSON.stringify(ld).replace(/[<>&\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
}
