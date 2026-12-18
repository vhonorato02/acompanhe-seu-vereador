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
    terms: /\b(afundament\w*|asfalt\w*|pavimenta\w*|recape\w*|tapa.?buraco\w*|buraco\w*|cascalh\w*|patrolament\w*|calcament\w*|calcada\w*|guia\w? e sarjeta\w*|sarjet\w*|estrada\w*|meio.?fio|operacao tapa|nivelament\w*|terraplenage\w*)\b/,
  },
  {
    slug: "iluminacao",
    name: "Iluminação",
    description: "Lâmpadas, postes e iluminação pública.",
    terms: /\b(ilumina\w*|lampada\w*|poste(?:s|amento)?|luminaria\w*|reator\w*|led)\b/,
  },
  {
    slug: "limpeza-e-meio-ambiente",
    name: "Limpeza e meio ambiente",
    description: "Roçada, poda, capina, limpeza, lixo, entulho, árvores e áreas verdes.",
    terms: /\b(meio ambiente|ambienta\w*|ecologic\w*|lixeira\w*|reciclage\w*|rocad\w*|roca\w*|poda\w*|capina\w*|mato|matagal\w*|limpeza\w*|entulho\w*|lixo\w*|coleta de lixo|varricao|corte de arvore\w*|supressao de arvore\w*|arvore\w*)\b/,
  },
  {
    slug: "agua-esgoto-drenagem",
    name: "Água, esgoto e drenagem",
    description: "Sabesp, vazamentos, esgoto, galerias, bueiros e alagamentos.",
    terms: /\b(sabesp|esgoto\w*|vazament\w*|aguas?|pluvia\w*|drenage\w*|bueiro\w*|galeria\w*|bocas? de lobo|alagament\w*|enchente\w*|enxurrada\w*|saneamento|corrego\w*|canalizacao)\b/,
  },
  {
    slug: "transito-e-transporte",
    name: "Trânsito e transporte",
    description: "Sinalização, lombadas, semáforos, ônibus e mobilidade.",
    terms: /\b(faixa elevada|transito|sinaliza\w*|lombada\w*|redutor\w* de velocidade|semaforo\w*|faixa de pedest\w*|onibus|transporte\w*|ponto\w* de onibus|abrigo\w*|estacionament\w*|mobilidade|ciclovia\w*|viva pinda|placa\w*)\b/,
  },
  {
    slug: "saude",
    name: "Saúde",
    description: "UBS, hospitais, médicos, remédios e vacinas.",
    terms: /\b(saude|ubs|hospita\w*|medic(?!ao|oes)\w*|remedio\w*|vacina\w*|posto de saude|pronto.?socorro|upa|samu|consultas?(?! publica)|exame\w*|dengue|enfermag\w*)\b/,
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
    terms: /\b(parque infantil|centro comunitari\w*|centro de convivencia|praca\w*|quadras?|campo de futebol|esport\w*|lazer|parquinho\w*|playground|academia ao ar livre|cultur\w*|evento\w*|festa\w*|biblioteca\w*|teatro)\b/,
  },
  {
    slug: "assistencia-social",
    name: "Assistência social",
    description: "Idosos, pessoas com deficiência, CRAS e programas sociais.",
    terms: /\b(idos\w*|deficien\w*|pcd|autis\w*|tea\b|cras|creas|assistencia social|vulnerab\w*|morador\w* de rua|situacao de rua|cesta\w* basica\w*|acessibilidade)\b/,
  },
  {
    slug: "seguranca",
    name: "Segurança",
    description: "Guarda municipal, polícia, câmeras e ronda.",
    terms: /\b(seguranca|guarda municipal|policia\w*|ronda\w*|camera\w*|monitorament\w*|videomonitorament\w*|vandalismo|furto\w*|roubo\w*)\b/,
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

const matching = (text: string) => {
  const t = normalizeText(text);
  return TOPICS.filter((topic) => topic.terms.test(t)).map((topic) => topic.slug);
};

export function topicsOf(text: string, places: readonly string[] = []): string[] {
  let subject = text.replace(STREET_NAME, "$1");
  for (const place of places) subject = subject.replaceAll(place, " ");
  const found = matching(subject.replace(DEPARTMENT_NAME, "$1"));
  return found.length > 0 ? found : matching(subject);
}

export function topic(slug: string): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug);
}
