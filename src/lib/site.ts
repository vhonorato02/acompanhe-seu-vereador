export const SITE = {
  version: "1.0.0",
  name: "Acompanhe seu Vereador",
  city: "Pindamonhangaba",
  motto: "O que os vereadores de Pindamonhangaba apresentam na Câmara, com o documento oficial de cada item.",
  organization: "Observatório Social do Brasil – Pindamonhangaba",
  organizationShort: "OSB Pindamonhangaba",
  url: "https://acompanhe-seu-vereador.vercel.app",
  repository: "https://github.com/vhonorato02/acompanhe-seu-vereador",
  contactEmail: "pindamonhangaba@osbrasil.org.br",
  cnpj: "30.197.903/0001-75",
  legalName: "Observatório Social do Brasil – Pindamonhangaba/SP",
  address: "Rua Deputado Claro César, 44, sobreloja, Centro, Pindamonhangaba-SP, CEP 12400-220",
  mission: "Despertar o espírito da cidadania fiscal na sociedade, tornando-a proativa e engajada na vigilância social, integrada ao Sistema OSB.",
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
  policiesEffectiveDate: "2026-11-26",
} as const;

export const REPORT_ERROR_URL = `${SITE.repository}/issues/new?template=data-error.yml`;

export const COLLECTOR_USER_AGENT = `AcompanheSeuVereador/${SITE.version} (Observatorio Social do Brasil - Pindamonhangaba; ${SITE.contactEmail}; +${SITE.repository})`;

export function publishedRevision(env: Record<string, string | undefined> = process.env): string {
  const raw = env.VERCEL_GIT_COMMIT_SHA?.trim() || env.GIT_COMMIT_SHA?.trim() || "local";
  return raw.slice(0, 12);
}
