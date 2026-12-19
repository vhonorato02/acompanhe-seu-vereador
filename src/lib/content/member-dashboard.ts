import { proposalWord } from "./charts";

export const MEMBER_DASHBOARD = {
  title: "Ano a ano",
  period: "Período",
  all: "Tudo",
  total: (total: number, year: number | null) =>
    `${proposalWord(total)}${year === null ? " na legislatura" : ` em ${year}`}, com autoria ou coautoria. Soma tipos de peso diferente e não mede o mandato.`,
  pickYear: "Selecione um ano acima para acompanhar a frequência mês a mês.",
  byMonth: (year: number) => `Por mês de publicação em ${year}`,
  month: (month: string, total: string, count: number) => `${month}: ${total} ${proposalWord(count)}`,
  monthHint: "Por mês de publicação na Câmara. Selecione uma coluna para abrir os registros.",
  byType: "Por tipo",
  empty: "Nenhuma proposição neste período.",
} as const;
