import type { Metadata } from "next";
import Link from "next/link";
import { EXCLUDED_NEIGHBORHOODS, NEIGHBORHOOD_VARIANTS } from "@/lib/content/neighborhoods";
import { MIN_NEIGHBORHOOD, percent } from "@/lib/data/analysis";
import { deriveFields } from "@/lib/data/enrichment";
import { RECIPIENTS } from "@/lib/data/extraction";
import { dataset } from "@/lib/data/load";
import { panorama } from "@/lib/data/dashboard";
import { TOPICS } from "@/lib/data/topics";
import { formatCollectionDate, n } from "@/lib/format";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Metodologia",
  description:
    "Origem dos dados na API da Câmara de Pindamonhangaba, regras de contagem, separação de leitura automática e limitações conhecidas.",
  alternates: { canonical: "/metodologia" },
};

export default function Methodology() {
  const d = dataset();
  const pa = panorama();
  const withoutMember = d.proposals.filter((p) => p.memberAuthors.length === 0).length;
  const classified = pa.requests.filter((r) => deriveFields(r).topics.length > 0).length;
  const withNeighborhood = d.proposals.filter((r) => deriveFields(r).neighborhoods.length > 0).length;
  const citations = pa.neighborhoods.reduce((a, b) => a + b.n, 0);
  const mode =
    d.run.mode === "full"
      ? "coleta completa a partir do início"
      : d.run.mode === "incremental"
        ? "coleta incremental (registros novos e revisão de 45 dias anteriores)"
        : "amostra reduzida de desenvolvimento";

  return (
    <div className="prose">
      <h1>Metodologia</h1>
      <p className="lede">
        De onde vem cada número? Veja quais documentos da Câmara entram na contagem, como aparecem os pedidos assinados em conjunto e como conferir um resultado na fonte.
      </p>

      <nav className="toc" aria-label="Nesta página">
        <p className="toc-title">Nesta página</p>
        <ul>
          <li><a href="#fonte">1. Origem dos dados e API</a></li>
          <li><a href="#periodo">2. Período e datas</a></li>
          <li><a href="#camadas">3. Três camadas de informação</a></li>
          <li><a href="#contagem">4. Regras de contagem</a></li>
          <li><a href="#derivados">5. Classificação automática</a></li>
          <li><a href="#privacidade">6. Proteção de dados (LGPD)</a></li>
          <li><a href="#limites">7. Limites conhecidos</a></li>
        </ul>
      </nav>

      <h2 id="fonte">1. Origem dos dados e API oficial</h2>
      <p>
        Todos os documentos provêm da <a href={d.source.url}>{d.source.name}</a>. Termos declarados pela fonte: {d.source.terms}
      </p>
      <p>
        <strong>Última coleta publicada:</strong> {formatCollectionDate(d.run.collectedAt)} ({mode}
        {d.run.requests > 0 ? `, ${n(d.run.requests)} requisições à API` : ""}).
      </p>
      <div className="accordions">
        <details className="accordion" open>
          <summary>Como funciona a coleta na API e a validação antes da publicação</summary>
          <div className="accordion-body">
            <p>
              <strong>O que é a API e o token de acesso:</strong> a Câmara mantém uma API (Interface de Programação de Aplicações) que entrega
              registros públicos em formato estruturado para leitura automatizada. Para autenticação nesse serviço oficial, o coletor usa uma
              chave institucional chamada <em>token de cidadão</em>, mantida apenas em variável secreta no ambiente de publicação.
            </p>
            <p>
              <strong>Frequência:</strong> a coleta roda cerca de duas vezes por dia e relê os últimos 45 dias para captar ementas
              corrigidas. A cada 30 dias, uma coleta completa relê todo o período para refletir exclusões ou correções antigas na fonte.
            </p>
            <p>
              <strong>Travas de integridade:</strong> o coletor aguarda intervalo mínimo de 1 segundo entre requisições e aborta imediatamente
              caso a API altere sua estrutura, exiba bloqueio automatizado ou apresente redução abrupta superior a 10% nos registros. Quando
              qualquer trava é acionada, a publicação anterior íntegra permanece no ar.
            </p>
          </div>
        </details>
      </div>

      <h2 id="periodo">2. Período coberto e critérios de data</h2>
      <p>
        <strong>Recorte atual:</strong> {d.scope.description}, reunindo proposições e normas publicadas desde{" "}
        {d.scope.start.split("-").reverse().join("/")} ou numeradas a partir de 2025.
      </p>
      <p>
        Ao filtrar pelo campo <strong>Ano</strong> (por exemplo, <code>2026</code>), considera-se o ano presente no número oficial do documento
        (como <em>Requerimento 2398/2026</em>). Os gráficos <strong>Por mês</strong>, por sua vez, agrupam pela data de publicação registrada no
        sistema da Câmara, o que explica eventuais variações em viradas de ano.
      </p>

      <h2 id="camadas">3. Três camadas de informação</h2>
      <ol className="steps">
        <li>
          <strong>Fato oficial da fonte:</strong> tipo, número, título, data, autoria, ementa e endereço oficial mantêm o conteúdo publicado
          pela Câmara, com conversão apenas de entidades HTML residuais (como <code>&amp;quot;</code>) e ajuste de caixa alta para leitura.
        </li>
        <li>
          <strong>Contagem verificável:</strong> cada total exibido em painéis, cartões ou barras usa a mesma função de filtro da lista de
          destino, garantindo correspondência exata entre o número e os itens abertos ao clicar.
        </li>
        <li>
          <strong>Classificação derivada do texto:</strong> assunto, bairro citado, destinatário e vínculo projeto-lei são inferidos a partir da
          ementa por regras públicas abertas e vêm sempre identificados como leitura automática.
        </li>
      </ol>

      <h2 id="contagem">4. Regras de contagem e ausência de ranking</h2>
      <ul>
        <li>
          <strong>Coautoria contada para cada signatário ativo:</strong> quando dois ou mais vereadores assinam o mesmo documento, ele integra a
          lista de cada autor em exercício. A soma dos totais individuais supera o total de documentos únicos do Legislativo.
        </li>
        <li>
          <strong>Apelidos parlamentares reconciliados:</strong> nomes anteriores ou variações oficiais (como <em>Norbertinho</em> /{" "}
          <em>Norberto Moraes</em>) apontam para o mesmo perfil para preservar o histórico completo do mandato.
        </li>
        <li>
          <strong>Iniciativas fora dos perfis individuais:</strong> nesta coleta, {n(withoutMember)} proposições têm autoria do Poder Executivo,
          de comissões, da Mesa Diretora ou de suplentes fora de exercício, permanecendo visíveis nas listas gerais.
        </li>
        <li>
          <strong>Sem ranking nem nota:</strong> volume documental não mede qualidade legislativa. Indicações rotineiras e projetos de lei têm
          naturezas distintas, e quem ocupa a presidência da Casa exerce atribuições regimentais próprias.
        </li>
      </ul>

      <h2 id="derivados">5. Regras da classificação automática</h2>

      <h3 id="temas">Assuntos dos pedidos</h3>
      <p>
        Listas públicas de expressões regulares são aplicadas às ementas dos <strong>Pedidos</strong> após normalização de acentos e maiúsculas.
        Um pedido pode corresponder a mais de um assunto (ex.: luminária de LED em via pública entra em <em>Iluminação</em> e{" "}
        <em>Ruas e asfalto</em>) ou permanecer sem categoria. Nesta coleta, <strong>{percent(classified, pa.requests.length)}%</strong> dos{" "}
        {n(pa.requests.length)} pedidos foram classificados em ao menos um assunto.
      </p>
      <div className="accordions">
        <details className="accordion">
          <summary>Ver as 12 categorias de assunto e falsos positivos bloqueados</summary>
          <div className="accordion-body">
            <p>
              As expressões evitam coincidências falsas observadas na base real: <em>“posteriormente”</em> não aciona <em>poste</em>,{" "}
              <em>“aguardar”</em> não entra em <em>água</em>, o sobrenome <em>“Matos”</em> não vira <em>mato</em>, <em>“garrafa PET”</em> é
              isolada de <em>Animais</em>, <em>“medição”</em> não entra em <em>Saúde</em> e menções nominais ao vereador{" "}
              <em>“Professor Everton”</em> não inflam <em>Educação</em>.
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

      <h3 id="bairros">Bairros citados no texto</h3>
      <p>
        Como o campo técnico de bairro vem vazio na API, o portal identifica menções explícitas na ementa (como <em>“no bairro Araretama”</em>{" "}
        ou <em>“distrito de Moreira César”</em>), totalizando {n(withNeighborhood)} proposições identificadas nesta coleta. O catálogo exibe localidades
        com ao menos <strong>{MIN_NEIGHBORHOOD} ocorrências</strong> ({n(pa.neighborhoods.length)} bairros e {n(citations)} citações); nos perfis individuais,
        o limite mínimo é de 2 citações. Citar um bairro indica menção no texto do pedido, não execução de obra.
      </p>
      <div className="accordions">
        <details className="accordion">
          <summary>Ver variantes de grafia agrupadas e termos descartados</summary>
          <div className="accordion-body">
            <ul className="small">
              {NEIGHBORHOOD_VARIANTS.map((g) => (
                <li key={g.name}>
                  <strong>{g.name}:</strong> {g.variants.join(", ")}
                </li>
              ))}
            </ul>
            <p className="small soft">
              Expressões genéricas após “bairro” ({EXCLUDED_NEIGHBORHOODS.join(", ")}) são descartadas automaticamente. Loteamentos distintos com nomes
              próximos permanecem separados salvo confirmação local. Para sugerir ajuste, acesse <Link href="/correcoes">Correções</Link>.
            </p>
          </div>
        </details>
      </div>

      <h3 id="destinos">Destinatários dos pedidos</h3>
      <p>
        O vocativo inicial dos primeiros 160 caracteres da ementa identifica o órgão acionado (como <em>“Ao Executivo Municipal”</em> ou{" "}
        <em>“À Sabesp”</em>), com todas as <strong>Indicações</strong> atribuídas por definição à Prefeitura. Categorias ativas:{" "}
        {RECIPIENTS.map((x) => x.name).join(", ")}, além de “Outros”.
      </p>

      <h3 id="leis">Vínculo entre projeto de lei e norma publicada</h3>
      <p>
        Sempre que a ementa de uma norma publicada menciona o projeto original (ex.: <em>“Projeto de Lei nº 148/2026”</em>), os dois registros
        são associados e a norma passa a constar no perfil dos signatários do projeto ({n(pa.enacted.length)} normas vinculadas nesta coleta).
        Por ausência de menção frequente em leis do Executivo e pela presença de projetos em tramitação no total apresentado, esse número
        representa apenas um mínimo observável.
      </p>

      <h2 id="privacidade">6. Proteção de dados pessoais (LGPD)</h2>
      <p>
        Quando uma ementa de requerimento expõe nome civil ligado a saúde, vulnerabilidade ou menoridade, o registro oficial (número, data,
        autoria e link da Câmara) é mantido intacto, mas o texto exibido no site e nos arquivos abertos é substituído por nota neutra de
        privacidade. Consulte o procedimento completo em <Link href="/privacidade">Política de privacidade</Link>.
      </p>

      <h2 id="limites">7. Limites conhecidos</h2>
      <ul>
        <li><strong>Votações nominais, presença e tramitação:</strong> não constam na API de Dados Abertos da Câmara.</li>
        <li><strong>Vereadores fora de exercício:</strong> o cadastro da API lista apenas parlamentares ativos na data da coleta.</li>
        <li><strong>Exclusões raras na origem:</strong> atualizam na coleta completa executada mensalmente.</li>
        <li>
          <strong>Títulos fora do padrão:</strong> {n(d.proposals.filter((r) => r.year === null).length)} proposições não trazem número e ano
          no formato “Tipo nº N/AAAA”. Elas aparecem nas listas e nos totais, mas não nos filtros por ano.
        </li>
        <li><strong>Íntegra dos documentos:</strong> mantida exclusivamente no site oficial da Câmara, acessível via link externo em cada item.</li>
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
        Para conferir os arquivos brutos, acesse <Link href="/dados">Dados abertos</Link>; para apontar falhas na leitura automática, consulte{" "}
        <Link href="/correcoes">Correções</Link>.
      </p>
    </div>
  );
}
