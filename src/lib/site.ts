import { INSTITUTION } from "./content/institution";

export const SITE = {
  version: "1.0.0",
  ...INSTITUTION,
  city: INSTITUTION.postal.locality,
  url: "https://acompanhe-seu-vereador.vercel.app",
  repository: "https://github.com/vhonorato02/acompanhe-seu-vereador",
  contactEmail: "pindamonhangaba@osbrasil.org.br",
  cnpj: "30.197.903/0001-75",
  founded: "2018-01-29",
  osb: {
    site: "https://pindamonhangaba.sistemaosb.com.br",
    donation: "https://pindamonhangaba.sistemaosb.com.br/doe/",
    privacy: "https://pindamonhangaba.sistemaosb.com.br/politica-de-privacidade-2/",
    instagram: "https://www.instagram.com/observatoriosocial_pinda/",
    facebook: "https://www.facebook.com/observatoriosocialdepinda/",
    youtube: "https://www.youtube.com/@Observat%C3%B3rioSocialPinda",
    network: "https://www.osbrasil.org.br",
  },
  anpd: "https://www.gov.br/anpd",
  policiesEffectiveDate: "2026-11-26",
} as const;

export const REPORT_ERROR_URL = `${SITE.repository}/issues/new?template=data-error.yml`;

const ascii = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^\x20-\x7e]/g, "-");

export const COLLECTOR_PRODUCT = "AcompanheSeuVereador";

export const COLLECTOR_USER_AGENT = `${COLLECTOR_PRODUCT}/${SITE.version} (${ascii(SITE.organization)}; ${SITE.contactEmail}; +${SITE.repository})`;

export function publishedRevision(env: Record<string, string | undefined> = process.env): string {
  const raw = env.VERCEL_GIT_COMMIT_SHA?.trim() || env.GIT_COMMIT_SHA?.trim() || "local";
  return raw.slice(0, 12);
}
