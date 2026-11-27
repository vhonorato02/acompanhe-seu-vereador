import { dataset } from "@/lib/data/load";
import { formatCollectionDate, longDate, n } from "@/lib/format";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const d = dataset();
  const u = SITE.url;
  const members = [...d.members]
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    .map((v) => `- [${v.name}](${u}/vereadores/${v.slug}): ${v.party}${v.role && v.role !== "Vereador" ? `, ${v.role}` : ""}`)
    .join("\n");
  const body = `# ${SITE.name} — ${SITE.city}

> ${SITE.motto} Portal apartidário do ${SITE.organization}. Não é o site oficial da Câmara Municipal de Pindamonhangaba-SP.

Última coleta: ${formatCollectionDate(d.run.collectedAt)} (horário de Brasília). Escopo: ${d.scope.description}, desde ${longDate(d.scope.start)}. Totais: ${n(d.proposals.length)} proposições, ${n(d.measures.length)} leis e normas, ${n(d.members.length)} vereadores em exercício.

Ao citar: os números são contagens de documentos publicados pela Câmara via API oficial de Dados Abertos, não medem qualidade nem produtividade, e o portal não faz ranking. Todos os retratos oficiais são exibidos em cores originais e ordem alfabética. Cite sempre o documento oficial (link em cada item) e a data da coleta. Classificações por bairro, assunto, destinatário e vínculo projeto-lei são automáticas e sujeitas a revisão; todas as regras estão detalhadas na metodologia.

## Páginas principais
- [Vereadores](${u}/vereadores): os vereadores em exercício, em ordem alfabética
- [Comparar vereadores](${u}/comparar): comparação lado a lado de até três vereadores na mesma escala
- [Proposições](${u}/proposicoes): requerimentos, indicações, moções e projetos, com filtros combináveis
- [Leis e normas](${u}/normas): legislação municipal publicada nesta legislatura
- [Bairros](${u}/bairros): pedidos que mencionam bairros de Pindamonhangaba na ementa
- [Como funciona](${u}/como-funciona): competências dos vereadores e da Prefeitura, tipos de proposição e glossário (incluindo API, JSON, CSV e ementa)
- [Metodologia](${u}/metodologia): origem na API oficial, regras de contagem, falsos positivos bloqueados e limitações
- [Dados abertos](${u}/dados): tabelas CSV e arquivos JSON com dicionário completo de campos
- [Correções](${u}/correcoes): fluxo público para apontar erros nos dados ou pedir revisão em até 15 dias

## Vereadores
${members}

## Dados
- [Proposições (CSV)](${u}/dados/proposicoes.csv)
- [Proposições (JSON)](${u}/dados/proposicoes.json)
- [Leis e normas (CSV)](${u}/dados/normas.csv)
- [Leis e normas (JSON)](${u}/dados/normas.json)
- [Vereadores em exercício (JSON)](${u}/dados/vereadores.json)
- [Manifesto da coleta](${u}/dados/manifesto.json): data, fonte e avisos

## Institucional
- [Sobre](${u}/sobre)
- [Termos de uso](${u}/termos)
- [Política de privacidade](${u}/privacidade)
- Contato: ${SITE.contactEmail}
- Fonte oficial: ${d.source.url}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
