export const OUTCOME = {
  norm: "Norma publicada. Os dados coletados não dizem se está sendo cumprida.",
  law: "Virou norma publicada",
  bill: "Nenhuma norma coletada cita este projeto na ementa.",
  request: "Os dados coletados não trazem resposta da Prefeitura nem execução.",
  other: "Os dados coletados não trazem o desfecho.",
};

export const CARD = {
  provenance: (id: string) => `Fonte: Câmara de Pindamonhangaba, documento ${id}`,
  alsoPublished: "Outra publicação",
  substitute: (substitute: string, bill: string) => `Substitutivo ${substitute} ao projeto ${bill}.`,
};
