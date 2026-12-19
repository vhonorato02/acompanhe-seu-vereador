export interface GlossaryEntry {
  contract: string;
  short: string;
  explanation: string;
}

export const GLOSSARY: GlossaryEntry[] = [
  {
    contract: "Requerimentos",
    short: "Pedido formal de informação ou providência",
    explanation:
      "Pedido escrito em que o vereador cobra informações, documentos ou providências da Prefeitura, das secretarias ou de empresas de serviço público, como Sabesp e EDP. Em geral passa pelo plenário antes de ser enviado.",
  },
  {
    contract: "Indicacoes",
    short: "Sugestão de serviço ou obra à Prefeitura",
    explanation:
      "Sugestão enviada ao prefeito para um reparo ou melhoria na cidade, como tapa-buraco, troca de lâmpada ou poda de árvore. A Prefeitura decide se e quando executa.",
  },
  {
    contract: "Mocoes",
    short: "Manifestação de aplauso, apoio, pesar ou protesto",
    explanation:
      "Posição pública da Câmara sobre um fato ou uma homenagem a pessoas e entidades. Não cria lei nem autoriza gasto.",
  },
  {
    contract: "Emendas",
    short: "Mudança proposta em um projeto",
    explanation:
      "Texto que acrescenta, altera ou retira partes de um projeto antes da votação final. Sempre acompanha o projeto principal.",
  },
  {
    contract: "Projetos-de-Lei-Ordinaria",
    short: "Proposta que cria ou altera lei municipal",
    explanation:
      "Proposta de lei sobre programas, regras da cidade e nomes de ruas, entre outros temas. Pode vir de vereadores ou do prefeito. Passa pelas comissões, é votada em plenário e depois vai à sanção do prefeito.",
  },
  {
    contract: "Projetos-de-Lei-Complementar",
    short: "Lei sobre temas que a Lei Orgânica reserva",
    explanation:
      "Trata de temas que a Lei Orgânica reserva, como impostos, zoneamento, plano diretor e estatuto dos servidores. Só é aprovada com o voto da maioria absoluta dos vereadores.",
  },
  {
    contract: "Projetos-de-Resolucao",
    short: "Regra interna da Câmara",
    explanation: "Trata do funcionamento da própria Câmara, como o Regimento Interno e a criação de comissões.",
  },
  {
    contract: "Projetos-de-Decreto-Legislativo",
    short: "Decisão da Câmara que não vai ao prefeito",
    explanation:
      "Decisão que só a Câmara toma e que não precisa de sanção do prefeito, como títulos de cidadania e o julgamento das contas anuais da Prefeitura, após parecer do Tribunal de Contas.",
  },
  {
    contract: "Indicacoes-de-Projetos-de-Lei",
    short: "Sugere ao prefeito um projeto que só ele pode propor",
    explanation:
      "Alguns temas, como criação de cargos, salários de servidores e créditos do orçamento, só podem virar projeto de lei por iniciativa do prefeito. Nesses casos, o vereador sugere que o prefeito envie o projeto.",
  },
  {
    contract: "Vetos",
    short: "Recusa do prefeito a um projeto aprovado",
    explanation:
      "Quando o prefeito discorda de um projeto aprovado, ele pode recusá-lo no todo ou em parte. A Câmara então vota se mantém ou derruba o veto.",
  },
  {
    contract: "Emenda-Impositiva-Individual--Geral-",
    short: "Indica onde gastar parte do orçamento",
    explanation:
      "O vereador propõe, no orçamento, o destino de uma parte do dinheiro público. Os dados coletados trazem o documento da emenda. Não dizem se o valor foi pago.",
  },
  {
    contract: "Emenda-Impositiva-Individual--Saude-",
    short: "Indica onde gastar parte do orçamento da saúde",
    explanation:
      "É a emenda ao orçamento com destino na saúde. Os dados coletados trazem o documento da emenda. Não dizem se o valor foi pago.",
  },
  {
    contract: "Propostas-de-Emenda-a-Lei-Organica",
    short: "Muda a Lei Orgânica do município",
    explanation:
      "Altera a Lei Orgânica de Pindamonhangaba, que funciona como a constituição da cidade. É votada em dois turnos e precisa de maioria qualificada.",
  },
];

export function glossaryEntry(contract: string): GlossaryEntry | undefined {
  return GLOSSARY.find((v) => v.contract === contract);
}

export const TYPE_ORDER = [
  "Projetos-de-Lei-Ordinaria",
  "Projetos-de-Lei-Complementar",
  "Emendas",
  "Emenda-Impositiva-Individual--Geral-",
  "Emenda-Impositiva-Individual--Saude-",
  "Requerimentos",
  "Indicacoes",
  "Indicacoes-de-Projetos-de-Lei",
  "Mocoes",
  "Projetos-de-Resolucao",
  "Projetos-de-Decreto-Legislativo",
];
