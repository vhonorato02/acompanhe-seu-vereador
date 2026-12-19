import { n } from "@/lib/format";

export const proposalWord = (total: number) => (total === 1 ? "proposição" : "proposições");

export const NETWORK = {
  label: "Rede de coautoria entre os vereadores",
  pick: "Escolha um vereador",
  all: "Mostrar todos",
  partners: "Com quem",
  partnersSuffix: "mais assina junto",
  proposals: proposalWord,
  hint: "Toque num rosto ou num nome para ver com quem a pessoa mais assina junto.",
} as const;

export const CHART = {
  monthOf: (month: string, year: string) => `${month} de ${year}`,
  proposals: proposalWord,
  in: "em",
  month: "Mês",
  total: "Total",
  remark: "Observação",
  batchMark: "*",
  ofTotal: (total: number) => `Porcentagens sobre ${n(total)} ${total === 1 ? "documento" : "documentos"}.`,
  lessThanOne: "menos de 1%",
  showMore: (hidden: number) => `Mostrar mais ${hidden}`,
  asTable: "Ver como tabela",
} as const;
