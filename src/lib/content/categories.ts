export const RECIPIENTS = [
  { slug: "prefeitura", name: "Prefeitura", re: /\b(executivo|prefeit\w*|secretari\w*|departament\w*|administracao municipal|municipalidade)\b/ },
  { slug: "edp", name: "EDP (energia)", re: /\bedp\b|bandeirante energia|energia eletrica/ },
  { slug: "sabesp", name: "Sabesp (água e esgoto)", re: /\bsabesp\b|companhia de saneamento/ },
  { slug: "der", name: "DER (rodovias estaduais)", re: /\bder\b|departamento de estradas de rodagem/ },
  { slug: "onibus", name: "Viva Pinda (ônibus)", re: /viva pinda/ },
  { slug: "mesa", name: "Mesa Diretora da Câmara", re: /mesa diretora/ },
  { slug: "estado-uniao", name: "Governo do Estado ou federal", re: /\b(governador|governo do estado|deputad\w*|ministr\w*|presidente da republica|vice-presidente da republica|senador\w*|secretaria estadual|estado de sao paulo)\b/ },
] as const;

export const GROUPS = [
  { slug: "pedidos", name: "Pedidos", description: "Indicações e requerimentos", types: ["Indicacoes", "Requerimentos", "Indicacoes-de-Projetos-de-Lei"] },
  { slug: "projetos", name: "Projetos e emendas", description: "Projetos de lei, emendas (inclusive impositivas) e vetos", types: ["Projetos-de-Lei-Ordinaria", "Projetos-de-Lei-Complementar", "Projetos-de-Lei-de-Iniciativa-Popular", "Propostas-de-Emenda-a-Lei-Organica", "Emendas", "Emenda-Impositiva-Individual--Saude-", "Emenda-Impositiva-Individual--Geral-", "Vetos"] },
  { slug: "homenagens", name: "Homenagens", description: "Moções e decretos legislativos", types: ["Mocoes", "Projetos-de-Decreto-Legislativo"] },
  { slug: "camara", name: "Funcionamento da Câmara", description: "Resoluções, relatórios e representações", types: ["Projetos-de-Resolucao", "Relatorio-Final---Comissao-de-Assuntos-Relevantes", "Representacao-ao-Conselho-de-Etica-e-Decoro-Parlamentar"] },
] as const;
