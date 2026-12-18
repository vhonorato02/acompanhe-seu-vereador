import { GAZETTEER_SOURCE } from "@/lib/content/gazetteer";
import Link from "next/link";
import { Toc } from "@/components/Toc";
import { RECIPIENTS } from "@/lib/content/categories";
import { EXCLUDED_NEIGHBORHOODS, NEIGHBORHOOD_VARIANTS } from "@/lib/content/neighborhoods";
import { TOPICS } from "@/lib/content/topics";
import { MIN_MEMBER_NEIGHBORHOOD, MIN_NEIGHBORHOOD, percent } from "@/lib/data/analysis";
import { FULL_REFRESH_DAYS, OVERLAP_DAYS, START_YEAR } from "@/lib/collection/scope";
import { deriveFields } from "@/lib/data/enrichment";
import { dataset } from "@/lib/data/load";
import { panorama } from "@/lib/data/dashboard";
import { formatCollectionDate, n, publicationDate } from "@/lib/format";
import { SITE } from "@/lib/site";

export const METHODOLOGY = {
  title: "Metodologia",
  description: `De onde vêm os dados do ${SITE.name}, como cada número é contado, o que é leitura automática e quais são os limites conhecidos.`,
} as const;

const SECTIONS = [
  { id: "fonte", label: "1. Origem dos dados" },
  { id: "periodo", label: "2. Período e datas" },
  { id: "camadas", label: "3. Três camadas de informação" },
  { id: "contagem", label: "4. Regras de contagem" },
  { id: "derivados", label: "5. Leitura automática" },
  { id: "privacidade", label: "6. Proteção de dados pessoais" },
  { id: "limites", label: "7. Limites conhecidos" },
] as const;

const RUN_MODE = {
  full: "coleta completa, desde o início do período",
  incremental: `coleta incremental: registros novos e releitura dos ${OVERLAP_DAYS} dias anteriores`,
  sample: "amostra reduzida de desenvolvimento",
} as const;

export function MethodologyContent() {
  const d = dataset();
  const pa = panorama();
  const withoutMember = d.proposals.filter((p) => p.memberAuthors.length === 0).length;
  const classified = pa.requests.filter((r) => deriveFields(r).topics.length > 0).length;
  const withNeighborhood = d.proposals.filter((r) => deriveFields(r).neighborhoods.length > 0).length;
  const citations = pa.neighborhoods.reduce((a, b) => a + b.n, 0);
  const untitled = d.proposals.filter((r) => r.year === null).length;
  const mode = RUN_MODE[d.run.mode];

  return (
    <div className="prose">
      <h1>Metodologia</h1>
      <p className="lede">
        De onde vem cada número? Veja quais documentos da Câmara entram na contagem, o que o portal deduz sozinho a partir do texto e como
        conferir qualquer resultado na fonte oficial.
      </p>

      <Toc items={SECTIONS} />

      <h2 id="fonte">1. Origem dos dados</h2>
      <p>
        Todos os documentos vêm da <a href={d.source.url}>{d.source.name}</a>. Termos de uso declarados pela fonte: {d.source.terms}
      </p>
      <p>
        <strong>Última coleta publicada:</strong> {formatCollectionDate(d.run.collectedAt)} ({mode}
        {d.run.requests > 0 ? `, ${n(d.run.requests)} requisições à API` : ""}).
      </p>
      <div className="accordions">
        <details className="accordion" open>
          <summary>Como a coleta funciona e o que é conferido antes de publicar</summary>
          <div className="accordion-body">
            <p>
              <strong>API e chave de acesso.</strong> A Câmara oferece uma API, um serviço que entrega os registros públicos em formato
              estruturado para leitura por programas. O coletor se identifica com uma chave institucional, o <em>token de cidadão</em>,
              guardada apenas como variável secreta do ambiente de publicação.
            </p>
            <p>
              <strong>Frequência.</strong> A coleta roda {SITE.refreshCadence} e relê os últimos {OVERLAP_DAYS} dias para captar ementas
              corrigidas. A cada {FULL_REFRESH_DAYS} dias, uma coleta completa relê todo o período, o que reflete exclusões e correções
              antigas feitas na fonte.
            </p>
            <p>
              <strong>Travas de integridade.</strong> O coletor espera pelo menos 1 segundo entre requisições e reduz o ritmo quando o
              servidor da Câmara pede verificação contra robôs. A publicação é cancelada se a API mudar de estrutura, continuar bloqueando o
              acesso ou devolver mais de 10% menos registros do que a coleta anterior. Nesses casos, a última versão válida continua no ar.
            </p>
          </div>
        </details>
      </div>

      <h2 id="periodo">2. Período coberto e datas</h2>
      <p>
        <strong>Recorte atual:</strong> {d.scope.description}. Entram proposições e normas publicadas desde {publicationDate(d.scope.start)}{" "}
        ou numeradas a partir de {START_YEAR}.
      </p>
      <p>
        O filtro <strong>Ano</strong> usa o ano do número oficial do documento (em <em>Requerimento 2398/2026</em>, o ano é 2026) e, quando o título não traz número, o ano da data de publicação. Os
        gráficos <strong>Por mês</strong> usam a data de publicação registrada no sistema da Câmara. Por isso, um documento numerado em um ano
        e publicado no seguinte pode aparecer em anos diferentes nas duas visões.
      </p>

      <h2 id="camadas">3. Três camadas de informação</h2>
      <ol className="steps">
        <li>
          <strong>Fato oficial.</strong> Tipo, número, título, data, autoria, ementa e endereço mantêm o conteúdo publicado pela Câmara. O
          portal apenas converte códigos de formatação esquecidos no texto (como <code>&amp;quot;</code>) e ajusta textos escritos todos em
          maiúsculas para facilitar a leitura.
        </li>
        <li>
          <strong>Contagem verificável.</strong> Cada total de um painel, cartão ou barra é calculado pelo mesmo filtro da lista para onde o
          clique leva. O número exibido é sempre igual à quantidade de itens da lista.
        </li>
        <li>
          <strong>Leitura automática.</strong> Assunto, bairro citado, destinatário e vínculo entre projeto e lei são deduzidos da ementa por
          regras públicas e aparecem sempre sinalizados como leitura automática.
        </li>
      </ol>

      <h2 id="contagem">4. Regras de contagem</h2>
      <ul>
        <li>
          <strong>Coautoria conta para cada signatário.</strong> Um documento assinado por dois ou mais vereadores aparece na lista de cada
          um. Por isso, a soma dos totais individuais é maior que o total de documentos da Câmara.
        </li>
        <li>
          <strong>Nomes parlamentares unificados.</strong> Variações do mesmo nome na fonte (como <em>Norbertinho</em> e{" "}
          <em>Norberto Moraes</em>) levam ao mesmo perfil, para que o histórico do mandato fique completo.
        </li>
        <li>
          <strong>Autorias fora dos perfis.</strong> Nesta coleta, {n(withoutMember)} proposições são do Poder Executivo, de comissões, da
          Mesa Diretora ou de suplentes fora de exercício. Elas aparecem nas listas gerais.
        </li>
        <li>
          <strong>Sem ranking nem nota.</strong> Quantidade de documentos não mede qualidade. Uma indicação de rotina e um projeto de lei
          têm pesos diferentes, e quem preside a Câmara tem atribuições próprias que não geram proposições.
        </li>
      </ul>

      <h2 id="derivados">5. Leitura automática</h2>

      <h3 id="temas">Assuntos dos pedidos</h3>
      <p>
        Listas públicas de termos são comparadas com as ementas dos <strong>Pedidos</strong>, sem diferenciar acentos nem maiúsculas. Um
        pedido pode entrar em mais de um assunto (uma luminária de LED na rua conta em <em>Iluminação</em> e em <em>Ruas e asfalto</em>) ou
        em nenhum. Nesta coleta, <strong>{n(classified)}</strong> de {n(pa.requests.length)} pedidos ({percent(classified, pa.requests.length)}%) têm ao menos
        um assunto.
      </p>
      <div className="accordions">
        <details className="accordion">
          <summary>{`As ${TOPICS.length} categorias de assunto e os falsos positivos bloqueados`}</summary>
          <div className="accordion-body">
            <p>
              Os termos evitam coincidências encontradas na base real: <em>“posteriormente”</em> não conta como <em>poste</em>,{" "}
              <em>“aguardar”</em> não conta como <em>água</em>, o sobrenome <em>“Matos”</em> não conta como <em>mato</em>,{" "}
              <em>“garrafa PET”</em> não conta como <em>Animais</em>, <em>“medição”</em> não conta como <em>Saúde</em> e o nome do vereador{" "}
              <em>“Professor Everton”</em> não conta como <em>Educação</em>.
            </p>
            <ul>
              {TOPICS.map((t) => (
                <li key={t.slug}>
                  <strong>{t.name}:</strong> {t.description}
                </li>
              ))}
            </ul>
          </div>
        </details>
      </div>

      <h3 id="bairros">Bairros e distritos citados no texto</h3>
      <p>
        Cada nome é comparado com a lista de bairros e localidades de Pindamonhangaba do{" "}
        <a href={GAZETTEER_SOURCE.url}>{GAZETTEER_SOURCE.name}</a> (licença {GAZETTEER_SOURCE.license}, consulta em 18/12/2026). Nome fora da
        lista aparece como não conferido e fica fora dos destaques. A lista pode estar incompleta.
      </p>
      <p>Procuramos nomes após “bairro”, “bairros” ou “distrito de”. Também reconhecemos “distrito Moreira César”. Cada local conta uma vez por proposição. Não somamos bairros ao distrito. Para encontrar outras menções, inclusive destinatários, use a busca geral.</p>
      <p>
        A API da Câmara não preenche o campo de bairro. O portal procura menções explícitas na ementa (como <em>“no bairro Araretama”</em>{" "}
        ou <em>“distrito de Moreira César”</em>) e encontrou {n(withNeighborhood)} proposições com bairro nesta coleta. A página de bairros
        mostra os lugares com pelo menos <strong>{MIN_NEIGHBORHOOD} menções</strong> ({n(pa.neighborhoods.length)} locais, {n(citations)}{" "}
        menções); nos perfis dos vereadores, o mínimo é {MIN_MEMBER_NEIGHBORHOOD}. Citar um bairro significa que ele aparece no texto do
        pedido, não que uma obra foi feita.
      </p>
      <div className="accordions">
        <details className="accordion">
          <summary>Grafias agrupadas e termos descartados</summary>
          <div className="accordion-body">
            <ul className="small">
              {NEIGHBORHOOD_VARIANTS.map((g) => (
                <li key={g.name}>
                  <strong>{g.name}:</strong> {g.variants.join(", ")}
                </li>
              ))}
            </ul>
            <p className="small soft">
              Palavras genéricas depois de “bairro” ({EXCLUDED_NEIGHBORHOODS.join(", ")}) são descartadas. Loteamentos diferentes com nomes
              parecidos continuam separados até haver confirmação local. Para sugerir um ajuste, use <Link href="/correcoes">Correções</Link>.
            </p>
          </div>
        </details>
      </div>

      <h3 id="precisao">Quanto essa leitura acerta</h3>
      <p>
        Em 18/12/2026 sorteamos 60 pedidos entre 16.415 e conferimos um a um. Quem conferiu foi um assistente de inteligência artificial,
        não uma pessoa da equipe nem um auditor externo.
      </p>
      <ul>
        <li>
          <strong>Assuntos:</strong> 47 de 60 sem erro (78%). Em 10 entrou um assunto a mais e em 3 faltou um assunto. Com uma amostra desse
          tamanho, o acerto real pode ficar entre cerca de 66% e 87%.
        </li>
        <li>
          <strong>Bairros:</strong> os 31 pedidos que receberam bairro estavam certos. Em 3 o texto citava um local sem a palavra
          “bairro” e ele ficou de fora.
        </li>
      </ul>
      <p>
        Os erros mais comuns vêm de palavras que aparecem no texto sem ser o pedido, como “placa”, “estrada” no nome de um lugar ou um
        prédio usado como ponto de referência. Antes de tirar conclusão sobre um assunto, abra a lista e leia as ementas.
      </p>

      <h3 id="destinos">Destinatários dos pedidos</h3>
      <p>
        O órgão acionado é identificado pela saudação no início da ementa (como <em>“Ao Executivo Municipal”</em> ou <em>“À Sabesp”</em>).
        Toda <strong>Indicação</strong> é atribuída à Prefeitura, porque é a ela que esse tipo de documento se dirige. Destinatários
        reconhecidos: {RECIPIENTS.map((x) => x.name).join(", ")} e Outros.
      </p>

      <h3 id="leis">Vínculo entre projeto e lei</h3>
      <p>
        A Câmara publica algumas normas duas vezes. Quando tipo, número, ano e início da ementa coincidem, o portal conta uma só e mantém o
        link da outra publicação. Os arquivos CSV e JSON trazem os registros como a fonte publicou.
      </p>
      <p>
        Quando a ementa de uma norma cita o projeto de origem (por exemplo, <em>“Projeto de Lei nº 148/2026”</em>), os dois registros são
        ligados e a norma passa a aparecer no perfil de quem assinou o projeto. Nesta coleta, {n(pa.enacted.length)} normas têm esse vínculo.
        É um mínimo: muitas leis de iniciativa do Executivo não citam o projeto, e parte dos projetos ainda está em tramitação.
      </p>

      <h2 id="privacidade">6. Proteção de dados pessoais</h2>
      <p>
        Quando a ementa de um requerimento expõe o nome de um cidadão ligado a saúde, vulnerabilidade ou idade menor de 18 anos, o registro
        oficial continua visível (número, data, autoria e link da Câmara), mas o texto exibido no portal e nos arquivos abertos é trocado por
        uma nota de privacidade. O procedimento completo está na <Link href="/privacidade">Política de privacidade</Link>.
      </p>

      <h2 id="limites">7. Limites conhecidos</h2>
      <ul>
        <li>
          <strong>Votos, presença e tramitação:</strong> não constam na API de Dados Abertos da Câmara.
        </li>
        <li>
          <strong>Vereadores fora de exercício:</strong> a API lista apenas quem está no mandato na data da coleta.
        </li>
        <li>
          <strong>Exclusões na fonte:</strong> aparecem aqui na coleta completa seguinte, feita a cada {FULL_REFRESH_DAYS} dias.
        </li>
        <li>
          <strong>Títulos fora do padrão:</strong> {n(untitled)} proposições não trazem número e ano no formato “Tipo nº N/AAAA”. Elas
          aparecem nas listas e nos totais; no filtro de ano, vale o ano da data de publicação.
        </li>
        <li>
          <strong>Texto integral:</strong> fica no site oficial da Câmara, aberto pelo link de cada registro.
        </li>
      </ul>

      {d.run.warnings.length > 0 && (
        <>
          <h2 id="avisos">Avisos técnicos da última coleta</h2>
          <ul>
            {d.run.warnings.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </>
      )}

      <p>
        Os arquivos completos estão em <Link href="/dados">Dados abertos</Link>. Para apontar um erro de leitura automática, use{" "}
        <Link href="/correcoes">Correções</Link>.
      </p>
    </div>
  );
}
