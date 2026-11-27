const POSTAL = {
  street: "Rua Deputado Claro César, 44, sobreloja",
  district: "Centro",
  locality: "Pindamonhangaba",
  region: "SP",
  state: "São Paulo",
  postalCode: "12400-220",
  country: "BR",
} as const;

export const INSTITUTION = {
  name: "Acompanhe seu Vereador",
  motto: `O que os vereadores de ${POSTAL.locality} apresentam na Câmara, com o documento oficial de cada item.`,
  organization: `Observatório Social do Brasil – ${POSTAL.locality}`,
  organizationShort: `OSB ${POSTAL.locality}`,
  legalName: `Observatório Social do Brasil – ${POSTAL.locality}/${POSTAL.region}`,
  postal: POSTAL,
  address: `${POSTAL.street}, ${POSTAL.district}, ${POSTAL.locality}-${POSTAL.region}, CEP ${POSTAL.postalCode}`,
  mission: "Despertar o espírito da cidadania fiscal na sociedade, tornando-a proativa e engajada na vigilância social, integrada ao Sistema OSB.",
  councilName: `Câmara Municipal de ${POSTAL.locality}`,
  council: {
    site: "https://www.pindamonhangaba.sp.leg.br",
    openData: "https://www.pindamonhangaba.sp.leg.br/dadosabertos",
  },
  forum: `Comarca de ${POSTAL.locality}-${POSTAL.region}`,
  dataLicense: {
    name: "CC BY 4.0",
    title: "Creative Commons Atribuição 4.0 Internacional",
    url: "https://creativecommons.org/licenses/by/4.0/deed.pt-br",
    canonical: "https://creativecommons.org/licenses/by/4.0/",
  },
  codeLicense: "MIT",
  refreshCadence: "cerca de duas vezes por dia",
  responseDeadline: "15 dias corridos",
} as const;
