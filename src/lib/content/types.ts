export const SINGULAR: Record<string, string> = {
  Requerimentos: "Requerimento",
  Indicacoes: "Indicação",
  "Indicacoes-de-Projetos-de-Lei": "Indicação de projeto de lei",
  Mocoes: "Moção",
  Emendas: "Emenda",
  "Projetos-de-Lei-Ordinaria": "Projeto de lei",
  "Projetos-de-Lei-Complementar": "Projeto de lei complementar",
  "Projetos-de-Lei-de-Iniciativa-Popular": "Projeto de lei de iniciativa popular",
  "Projetos-de-Resolucao": "Projeto de resolução",
  "Projetos-de-Decreto-Legislativo": "Projeto de decreto legislativo",
  "Propostas-de-Emenda-a-Lei-Organica": "Proposta de emenda à Lei Orgânica",
  "Relatorio-Final---Comissao-de-Assuntos-Relevantes": "Relatório final de comissão",
  "Representacao-ao-Conselho-de-Etica-e-Decoro-Parlamentar": "Representação ao Conselho de Ética",
  Vetos: "Veto",
  "Leis-Ordinarias": "Lei",
  "Leis-Complementares": "Lei complementar",
  "Emendas-a-Lei-Organica": "Emenda à Lei Orgânica",
  Resolucoes: "Resolução",
  "Decretos-Legislativos": "Decreto legislativo",
};

export const SHORT_LABELS: Record<string, string> = {
  Requerimentos: "Requerimentos",
  Indicacoes: "Indicações",
  "Indicacoes-de-Projetos-de-Lei": "Indicações de PL",
  Mocoes: "Moções",
  Emendas: "Emendas",
  "Projetos-de-Lei-Ordinaria": "Projetos de lei",
  "Projetos-de-Lei-Complementar": "Leis complementares (projetos)",
  "Projetos-de-Resolucao": "Projetos de resolução",
  "Projetos-de-Decreto-Legislativo": "Decretos legislativos (projetos)",
  "Propostas-de-Emenda-a-Lei-Organica": "Emendas à Lei Orgânica",
  Vetos: "Vetos",
  "Leis-Ordinarias": "Leis",
  "Leis-Complementares": "Leis complementares",
  "Emendas-a-Lei-Organica": "Emendas à Lei Orgânica",
  Resolucoes: "Resoluções",
  "Decretos-Legislativos": "Decretos legislativos",
};

export function recordTitle(type: string, number: number | null, year: number | null, officialTitle: string): string {
  const s = SINGULAR[type];
  if (!s || number === null || year === null) return officialTitle;
  return `${s} ${number}/${year}`;
}

export function displayLabel(text: string): string {
  const letters = text.replace(/[^\p{L}]/gu, "");
  if (letters.length < 12) return text;
  const uppercase = letters.replace(/[^\p{Lu}]/gu, "").length;
  if (uppercase / letters.length < 0.8) return text;
  const low = text.toLocaleLowerCase("pt-BR");
  return low.replace(/(^\s*\p{L}|[.!?]\s+\p{L}|\n\s*\(?\p{L})/gu, (m) => m.toLocaleUpperCase("pt-BR"));
}
