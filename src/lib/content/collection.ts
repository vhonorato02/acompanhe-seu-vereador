import { INSTITUTION } from "./institution";

export const DATA_SOURCE = {
  name: `API de Dados Abertos da ${INSTITUTION.councilName}`,
  url: INSTITUTION.council.openData,
  terms:
    "Acesso livre para qualquer finalidade, respeitada a legislação. A Câmara responde pelas informações até o momento do acesso; depois da extração, a responsabilidade pelo uso é de quem usa.",
} as const;

export const SCOPE_DESCRIPTION = "Legislatura 2025–2028";

export const COLLECTION_WARNINGS = {
  newFields: (endpoint: string, fields: readonly string[]) =>
    `${endpoint}: a API passou a enviar campos novos (${fields.join(", ")}). Avaliar e incluir em src/lib/council/schema.ts.`,
  memberWithoutRecords: (name: string) =>
    `${name} não tem nenhuma proposição ligada ao nome. Se o nome parlamentar mudou, registrar a grafia nova em src/lib/content/aliases.ts.`,
  futureDates: (count: number) =>
    `${count} ${count === 1 ? "registro tem" : "registros têm"} data de publicação no futuro. Conferir na fonte e comunicar a Câmara.`,
  recordWithoutId: (endpoint: string, title: string) =>
    `${endpoint}: registro sem identificador numérico no link foi descartado (${title}). Comunicar a Câmara.`,
  photoUnavailable: (name: string) =>
    `A foto de ${name} não pôde ser obtida da fonte oficial; a página mostra só o nome. Conferir o endereço da foto no site da Câmara.`,
} as const;
