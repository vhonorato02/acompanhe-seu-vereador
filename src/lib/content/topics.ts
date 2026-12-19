import { normalizeText } from "@/lib/data/derive";

export interface Topic {
  slug: string;
  name: string;
  description: string;
  terms: RegExp;
}

export const TOPICS: Topic[] = [
  {
    slug: "ruas-e-asfalto",
    name: "Ruas e asfalto",
    description: "Pavimentação, buracos, recape, cascalho, calçadas e estradas rurais.",
    terms: /\b(afundament\w*|asfalt\w*|pavimenta\w*|recape\w*|tapa.?buraco\w*|buraco\w*|cascalh\w*|pedregulho\w*|pedra de brita|patrolament\w*|calcament\w*|calcada\w*|guia\w? e sarjeta\w*|sarjet\w*|meio.?fio|operacao tapa|rebaixamento (?:da |de )?guia|estradas rurais|(?:manutencao|recuperacao|reparos?|conservacao|melhorias?|reforma|readequacao) (?:\w+ ){0,3}?(?:da|das|na|nas|de) (?:estradas?|viela)|manutencao (?:da|na) (?:rua|avenida|travessa|alameda)|nivelament\w*|terraplenage\w*)\b/,
  },
  {
    slug: "iluminacao",
    name: "Iluminação",
    description: "Lâmpadas, postes e iluminação pública.",
    terms: /\b(ilumina\w*|lampada\w*|posteamento|(?:instalacao|implantacao|colocacao) (?:de )?(?:um |novos? |\d+ )?postes?(?! de sinaliza)|holofote\w*|refletor\w*|luminaria\w*|reator\w*|led)\b/,
  },
  {
    slug: "limpeza-e-meio-ambiente",
    name: "Limpeza e meio ambiente",
    description: "Roçada, poda, capina, limpeza, lixo, entulho, árvores e áreas verdes.",
    terms: /\b(meio ambiente|ambienta\w*|ecologic\w*|lixeira\w*|reciclage\w*|rocad\w*|roca\w*|poda\w*|capina\w*|mato|matagal\w*|limpeza\w*|zeladoria|entulho\w*|lixo\w*|coleta de lixo|varricao|corte de arvore\w*|supressao de arvore\w*|arvore\w*)\b/,
  },
  {
    slug: "agua-esgoto-drenagem",
    name: "Água, esgoto e drenagem",
    description: "Sabesp, vazamentos, esgoto, galerias, bueiros e alagamentos.",
    terms: /\b(sabesp|esgoto\w*|vazament\w*|aguas?|pluvia\w*|drenage\w*|bueiro\w*|galeria\w*|bocas? de lobo|alagament\w*|desassorea\w*|caixa de gordura|enchente\w*|enxurrada\w*|saneamento|canalizacao)\b/,
  },
  {
    slug: "transito-e-transporte",
    name: "Trânsito e transporte",
    description: "Sinalização, lombadas, semáforos, ônibus e mobilidade.",
    terms: /\b(faixa elevada|transito|sinaliza\w*|lombada\w*|redutor\w* de velocidade|semaforo\w*|faixa de pedest\w*|onibus|transporte\w*|ponto\w* de onibus|abrigo\w*|estacionament\w*|mobilidade|ciclovia\w*|viva pinda|placas? de (?:transito|sinalizacao|pare|proibido|velocidade)|ciclofaixa\w*|carga e descarga|proibido estacionar|terminal rodoviario|trafego|travessia\w*|passarela\w*|ligacao viaria|fluxo de motos)\b/,
  },
  {
    slug: "saude",
    name: "Saúde",
    description: "UBS, hospitais, médicos, remédios e vacinas.",
    terms: /\b(saude|ubs|hospita\w*|medic(?!ao|oes)\w*|remedio\w*|vacina\w*|posto de saude|pronto.?socorro|upa|samu|consultas?(?! publica)|exame\w*|dengue|nebuliza\w*|neurolog\w*|odontolog\w*|diabet\w*|transplant\w*|densitometria|angiorressonancia|esf|enfermag\w*)\b/,
  },
  {
    slug: "educacao",
    name: "Educação",
    description: "Escolas, creches e professores.",
    terms: /\b(escola\w*|creche\w*|educa\w*|ensino|aluno\w*|professor(?:a|es|as)?\b(?! (?:everton|felipe))|merenda|cmei|emef|emeief|ee )\b/,
  },
  {
    slug: "esporte-lazer-cultura",
    name: "Esporte, lazer e cultura",
    description: "Praças, quadras, parques, eventos e cultura.",
    terms: /\b(parque infantil|centro comunitari\w*|centro de convivencia|praca\w*|quadras?|campo de futebol|campo society|parques? (?:ecologic\w*|linear\w*)|esport\w*|lazer|parquinho\w*|parque da cidade|centro esportivo|estadio|ginasi\w*|ginastica|skate|basquete|futebol|artistas|playground|academia ao ar livre|cultur\w*|evento\w*|festa\w*|biblioteca\w*|teatro)\b/,
  },
  {
    slug: "assistencia-social",
    name: "Assistência social",
    description: "Idosos, pessoas com deficiência, CRAS e programas sociais.",
    terms: /\b((?:programas?|politicas? publicas?|atendimento|acolhimento|cadastro|censo|beneficios?|direitos) (?:\w+ ){0,4}?(?:idos\w*|deficien\w*|pcd|autis\w*|tea)|cras|creas|assistencia social|vulnerab\w*|morador\w* de rua|situacao de rua|conselho tutelar|socioassistencia\w*|auxilio ao desempregado|banco (?:municipal )?de alimentos|atendimento social|cesta\w* basica\w*)\b/,
  },
  {
    slug: "seguranca",
    name: "Segurança",
    description: "Guarda municipal, polícia, câmeras e ronda.",
    terms: /\b(seguranca publica|guarda (?:civil|municipal)|gcm|policiamento|policia\w*|ronda\w*|camera\w*|monitorament\w*|videomonitorament\w*|vandalismo|furto\w*|roubo\w*)\b/,
  },
  {
    slug: "animais",
    name: "Animais",
    description: "Castração, abandono, zoonoses e bem-estar animal.",
    terms: /\b(anima\w*|cao|caes|cachorro\w*|gato\w*|castracao\w*|zoonose\w*|(?<!garrafas? )pets?|cavalo\w*|equino\w*|veterinari\w*)\b/,
  },
  {
    slug: "homenagens",
    name: "Homenagens",
    description: "Moções de aplauso, títulos, medalhas, datas comemorativas e nomes de ruas.",
    terms: /\b(aplauso\w*|congratula\w*|homenage\w*|titulo de cidada\w*|cidadao pindamonhangabense|medalha\w*|comenda\w*|denomina\w*|da nome|dia municipal|semana municipal|pesar|voto\w* de)\b/,
  },
];

const STREET_NAME =
  /\b(Rua|Avenida|Av\.|Travessa|Alameda|Rodovia|Estrada|Praça)\s+(?:(?:de|do|da|dos|das)\s+)?(?:\p{Lu}[\p{L}'.]*|\d+)(?:\s+(?:(?:de|do|da|dos|das|e)\s+)?\p{Lu}[\p{L}'.]*)*/gu;

const DEPARTMENT_NAME =
  /\b(Secretaria|Departamento|Subprefeitura)(?:\s+(?:Municipal|Estadual))?\s+(?:de|do|da)\s+\p{Lu}\p{L}*(?:(?:\s+(?:e|de|do|da))?\s+\p{Lu}\p{L}*)*/gu;

const matching = (text: string) => TOPICS.filter((topic) => topic.terms.test(text)).map((topic) => topic.slug);

const LANDMARK =
  /\b(em frente|defronte|proxim[oa]s?|proximidades?|ao lado|atras|nos fundos|adjacente|(?:no|ao) entorno|(?:a|na) beira|entrada(?: principal)?|calcada|acesso)((?: (?:a|ao|as|aos|da|do|das|dos|de))?(?: (?:antig[oa]|predio|portao lateral|referid[oa])(?: (?:da|do|de))?)?) (?:escola\w*(?: (?:municipal|estadual))?|creche|ubs|upa|esf|unidade(?: \w+){0,2} de saude|usf|posto de saude|ee|e\.e\.|cmei|corrego|rio|ponte|lago|estacao da sabesp|ete da sabesp|campo de futebol|pista de skate|hospital|praca|quadra(?: (?:de esportes|poliesportiva))?|parquinho(?: infantil)?|centro (?:comunitario|esportivo|educacional)|academia(?: (?:ao ar livre|da melhor idade))?|posto policial|igreja|cemiterio)\b/g;

const HARMLESS = /\b(animais peconhentos|insetos|olhos? de gato|(?:tunel de|bica d.?|ze d.?) ?agua|instituto medico legal)\b/g;

const JUSTIFICATION =
  /\b(tendo em vista|uma vez que|considerando|visando|a fim de|com o objetivo|com a finalidade|devido|em razao|ressalt\w+|a presente (?:solicitacao|indicacao)|tal situacao|a solicitacao)\b/g;

const CEREMONY = /\bmesa diretora\b.*\b(sessao solene|homenage\w*|orador)\b/;

const prepared = (text: string) => normalizeText(text).replace(LANDMARK, "$1$2 ").replace(HARMLESS, " ");

const request = (text: string) => {
  const cut = [...text.matchAll(JUSTIFICATION)].find((m) => m.index > 80);
  if (!cut) return text;
  const head = text.slice(0, cut.index);
  return matching(head).length > 0 ? head : text;
};

export function topicsOf(text: string, places: readonly string[] = []): string[] {
  if (CEREMONY.test(normalizeText(text))) return matching(normalizeText(text)).filter((slug) => slug === "homenagens");
  let subject = text.replace(STREET_NAME, "$1");
  for (const place of places) subject = subject.replaceAll(place, " ");
  const found = matching(request(prepared(subject.replace(DEPARTMENT_NAME, "$1"))));
  return found.length > 0 ? found : matching(request(prepared(subject)));
}

export function topic(slug: string): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug);
}
