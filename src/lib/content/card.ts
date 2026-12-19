export const OUTCOME = {
  norm: "Norma publicada. Os dados coletados não dizem se está sendo cumprida.",
  law: "Virou norma publicada",
  bill: "Nenhuma norma coletada cita este projeto na ementa.",
  request: "Os dados coletados não trazem a resposta do destinatário nem dizem se o pedido foi atendido.",
  suggestion: "Sugestão de projeto. Os dados coletados não dizem se ela foi aceita.",
  honour: "Moção ou homenagem. Os dados coletados não dizem se foi aprovada.",
  budgetAmendment: "Os dados coletados não dizem se o valor foi empenhado ou pago.",
  amendment: "Emenda a um projeto. Os dados coletados não dizem se foi aceita.",
  other: "Os dados coletados não trazem o desfecho.",
};

export const CARD = {
  published: "Publicado em",
  provenance: (id: string, collected?: string) =>
    `Fonte: Câmara de Pindamonhangaba, documento ${id}${collected ? `, coletado em ${collected}` : ""}`,
  alsoPublished: "Outra publicação",
  substitute: (substitute: string, bill: string) => `Substitutivo ${substitute} ao projeto ${bill}.`,
  share: (summary: string, published: string, outcome: string | undefined, source: string) =>
    [summary, `Publicado em ${published}.`, outcome, `${source}.`].filter(Boolean).join(" "),
};
