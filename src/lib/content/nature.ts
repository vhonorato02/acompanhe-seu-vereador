export const NATURES = [
  { slug: "denominacao", name: "Nome de rua, prédio ou espaço", re: /\bdenomina\w*|\bda nova denominacao/ },
  { slug: "calendario", name: "Data ou calendário", re: /\b(dia|semana|mes) (municipal|da|do|de)\b|calendario oficial|\bfesta\b/ },
  { slug: "gasto", name: "Orçamento ou gasto", re: /credito (adicional|suplementar|especial)|orcament\w*|plano plurianual|diretrizes orcamentarias|subvenc\w*|repass\w*|abertura de credito/ },
  { slug: "estrutural", name: "Regra estrutural", re: /estrutura administrativa|\bcargos?\b|regimento interno|plano diretor|\bcodigo\b|lei organica|regime juridico/ },
  { slug: "obrigacao", name: "Obrigação ou proibição", re: /\bobriga\w*|torna obrigatori\w*|\bdever\w*|\bproib\w*|\bveda\b/ },
  { slug: "fiscalizacao", name: "Fiscalização e transparência", re: /transparencia|divulgacao|publicidade|fiscaliz\w*|prestacao de contas/ },
  { slug: "direito", name: "Direito ou serviço", re: /\bassegura\w*|\bgarant\w*|\bdireito\b|\bprograma\b|\bservico\w*|atendimento|prioridade/ },
] as const;

export const NATURE = {
  other: "Outra ou não identificada",
  title: "O que essas leis fazem",
  note: "Leitura automática da ementa. Cada lei conta uma vez, na primeira categoria que o texto indica.",
};
