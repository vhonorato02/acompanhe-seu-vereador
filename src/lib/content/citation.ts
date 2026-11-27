import type { Dataset } from "../data/types";
import { formatCollectionDate, longDate, monthYear, n } from "../format";
import { SITE } from "../site";

const roleSuffix = (role?: string) => (role && role !== "Vereador" ? `, ${role}` : "");

export function citationText(d: Dataset): string {
  const u = SITE.url;
  const members = [...d.members]
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    .map((v) => `- [${v.name}](${u}/vereadores/${v.slug}): ${v.party}${roleSuffix(v.role)}`)
    .join("\n");
  return `# ${SITE.name} — ${SITE.city}

> ${SITE.motto} Portal apartidário do ${SITE.organization}. Não é o site oficial da ${SITE.councilName}.

Última coleta: ${formatCollectionDate(d.run.collectedAt)} (horário de Brasília). Escopo: ${d.scope.description}, desde ${longDate(d.scope.start)}. Totais: ${n(d.proposals.length)} proposições, ${n(d.measures.length)} leis e normas, ${n(d.members.length)} vereadores em exercício.

Ao citar: os números são contagens de documentos publicados pela Câmara na API oficial de Dados Abertos. Não medem qualidade nem produtividade, e o portal não faz ranking. Os retratos oficiais aparecem em cores originais e os vereadores, em ordem alfabética. Cite sempre o documento oficial (há um link em cada item) e a data da coleta. As classificações por bairro, assunto, destinatário e vínculo entre projeto e lei são automáticas e podem ser revistas; as regras estão na metodologia.

## Páginas principais
- [Vereadores](${u}/vereadores): os vereadores em exercício, em ordem alfabética
- [Comparar vereadores](${u}/comparar): até três vereadores lado a lado, na mesma escala
- [Proposições](${u}/proposicoes): requerimentos, indicações, moções e projetos, com filtros combináveis
- [Leis e normas](${u}/normas): legislação municipal publicada desde ${monthYear(d.scope.start)}
- [Bairros](${u}/bairros): pedidos que citam bairros de ${SITE.city} na ementa
- [Como funciona](${u}/como-funciona): o papel dos vereadores e da Prefeitura, os tipos de proposição e o glossário
- [Metodologia](${u}/metodologia): origem dos dados, regras de contagem e limitações
- [Dados abertos](${u}/dados): tabelas CSV e arquivos JSON com o dicionário dos campos
- [Correções](${u}/correcoes): como apontar um erro nos dados, com resposta em até ${SITE.responseDeadline}

## Vereadores
${members}

## Dados
- [Proposições (CSV)](${u}/dados/proposicoes.csv)
- [Proposições (JSON)](${u}/dados/proposicoes.json)
- [Leis e normas (CSV)](${u}/dados/normas.csv)
- [Leis e normas (JSON)](${u}/dados/normas.json)
- [Vereadores em exercício (JSON)](${u}/dados/vereadores.json)
- [Tipos de documento (JSON)](${u}/dados/tipos.json)
- [Manifesto da coleta](${u}/dados/manifesto.json): data, fonte e avisos

## Institucional
- [Sobre](${u}/sobre)
- [Termos de uso](${u}/termos)
- [Política de privacidade](${u}/privacidade)
- Contato: ${SITE.contactEmail}
- Fonte oficial: ${d.source.url}
`;
}

export const SOCIAL_IMAGE = {
  alt: `${SITE.name}: o que os vereadores de ${SITE.city} apresentam na Câmara`,
  subtitle: `${SITE.city} · ${SITE.organization}`,
  headline: (start: string) => `proposições apresentadas na Câmara desde ${monthYear(start)}, cada uma com o documento oficial`,
  footer: (collectedAt: string) => `Dados da ${SITE.councilName}, coletados em ${formatCollectionDate(collectedAt)}`,
} as const;
