export const OUTCOME = {
  norm: "Norma publicada. A fonte não informa se está sendo cumprida.",
  law: "Virou norma publicada",
  bill: "Nenhuma norma coletada cita este projeto na ementa.",
  request: "A fonte não publica resposta da Prefeitura nem execução.",
  other: "A fonte não publica o desfecho.",
};

export const CARD = {
  provenance: (id: string) => `Fonte: Câmara de Pindamonhangaba, documento ${id}`,
  alsoPublished: "Outra publicação",
  substitute: (substitute: string, bill: string) => `Substitutivo ${substitute} ao projeto ${bill}.`,
};
