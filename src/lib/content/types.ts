export const SINGULAR: Record<string, string> = {
  Requerimentos: "Requerimento",
  Indicacoes: "Indicação",
  "Indicacoes-de-Projetos-de-Lei": "Indicação de projeto de lei",
  Mocoes: "Moção",
  Emendas: "Emenda",
  "Emenda-Impositiva-Individual--Geral-": "Emenda impositiva",
  "Emenda-Impositiva-Individual--Saude-": "Emenda impositiva de saúde",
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
  "Emenda-Impositiva-Individual--Geral-": "Emendas impositivas (geral)",
  "Emenda-Impositiva-Individual--Saude-": "Emendas impositivas (saúde)",
  "Projetos-de-Lei-Ordinaria": "Projetos de lei",
  "Projetos-de-Lei-Complementar": "Leis complementares (projetos)",
  "Projetos-de-Lei-de-Iniciativa-Popular": "Projetos de iniciativa popular",
  "Projetos-de-Resolucao": "Projetos de resolução",
  "Projetos-de-Decreto-Legislativo": "Decretos legislativos (projetos)",
  "Propostas-de-Emenda-a-Lei-Organica": "Emendas à Lei Orgânica",
  "Relatorio-Final---Comissao-de-Assuntos-Relevantes": "Relatórios finais de comissão",
  "Representacao-ao-Conselho-de-Etica-e-Decoro-Parlamentar": "Representações ao Conselho de Ética",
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

const PROPER_NAMES = ["Pindamonhangaba", "Moreira César", "São Paulo", "Câmara Municipal", "Prefeitura Municipal", "(TEA)", "(PCDs)", "(CAPS)", "/SP"];

export function displayLabel(text: string): string {
  const note = text.search(/\s\((?:substitutivo|projeto|de autoria)/i);
  if (note > 0) return sentenceCase(text.slice(0, note)) + text.slice(note);
  return sentenceCase(text);
}

function sentenceCase(text: string): string {
  const letters = text.replace(/[^\p{L}]/gu, "");
  if (letters.length < 12) return text;
  const uppercase = letters.replace(/[^\p{Lu}]/gu, "").length;
  if (uppercase / letters.length < 0.8) return text;
  const low = text.toLocaleLowerCase("pt-BR");
  const cased = low.replace(/(^\s*\p{L}|[.!?]\s+\p{L}|\n\s*\(?\p{L})/gu, (m) => m.toLocaleUpperCase("pt-BR"));
  return PROPER_NAMES.reduce((out, name) => out.replaceAll(name.toLocaleLowerCase("pt-BR"), name), cased);
}
