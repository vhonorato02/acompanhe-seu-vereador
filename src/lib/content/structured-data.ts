import { SITE } from "../site";

export const STRUCTURED_DATA = {
  organizationDescription: `Associação civil sem fins lucrativos e apartidária. Missão: ${SITE.mission}`,
  network: "Observatório Social do Brasil",
  websiteName: `${SITE.name} — ${SITE.city}`,
  datasetName: `Proposições, normas e vereadores da ${SITE.councilName}`,
  datasetDescription: (scope: string) =>
    `${scope}. Coletado da API de dados abertos da Câmara, com o link para o documento oficial de cada registro.`,
  member: "Vereador",
  memberWithRole: (role: string) => `Vereador (${role} da Mesa Diretora)`,
} as const;
