import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
import { DistrictSummary } from "@/lib/content/district";
import { Source } from "@/lib/content/source";
import { BarChart, ColumnChart, Proportion } from "@/components/charts/Charts";
import { NetworkChart } from "@/components/charts/NetworkChart";
import { DerivedLabel } from "@/components/DerivedLabel";
import { MemberPortrait } from "@/components/MemberPortrait";
import { percent } from "@/lib/data/analysis";
import { peaks } from "@/lib/data/peaks";
import { START } from "@/lib/content/start";
import { PEAKS, peakLine, peakNotes } from "@/lib/content/peaks";
import { panorama } from "@/lib/data/dashboard";
import { listUrl } from "@/lib/data/query";
import { formatCollectionDate, monthName, monthYear, n } from "@/lib/format";
import { SITE } from "@/lib/site";

export function HomeContent() {
  const p = panorama();
  const { d } = p;
  const total = d.proposals.length;
  const batches = peaks(d.proposals);
  const requests = p.groups.find((g) => g.slug === "pedidos")?.n ?? 0;
  const bills = p.groups.find((g) => g.slug === "projetos")?.n ?? 0;
  const inTen = total ? Math.round((requests / total) * 10) : 0;
  const peak = p.monthly.reduce<(typeof p.monthly)[number] | undefined>((a, b) => (!a || b.total > a.total ? b : a), undefined);
  const [peakYear, peakMonth] = peak ? peak.month.split("-") : ["", ""];
  const topic1 = p.requestTopics[0];
  const memberFunnel = p.funnel.find((f) => f.author === "vereadores");
  const fExe = p.funnel.find((f) => f.author === "executivo");
  const cityHall = p.recipients.find((x) => x.slug === "prefeitura")?.n ?? 0;
  const totalRecipients = p.recipients.reduce((a, x) => a + x.n, 0);
  const allPairs = p.pairs.length;
  const nMembers = d.members.length;
  const possible = (nMembers * (nMembers - 1)) / 2;
  const singleAuthor = d.proposals.filter((r) => r.memberAuthors.length === 1).length;
  const enactedShare = memberFunnel ? percent(memberFunnel.enacted, memberFunnel.submitted) : 0;

  return (
    <>
      <section className="hero" aria-labelledby="page-title">
        <h1 id="page-title">O que os vereadores de {SITE.city} apresentam na Câmara</h1>
        <p className="lede">
          Procure um assunto, como iluminação ou buraco na rua, ou escolha um vereador. Cada resultado mostra o pedido e leva ao documento
          oficial. Dados desde {monthYear(d.scope.start)}, atualizados em {formatCollectionDate(d.run.collectedAt)}.
        </p>

        <SearchBox />

        <p>
          <Link href="/comecar">{START.link}</Link>
        </p>

        <nav aria-label="Assuntos mais pedidos">
          <ul className="shortcuts">
            {p.requestTopics.slice(0, 6).map((t) => (
              <li key={t.slug}>
                <Link className="chip" href={listUrl("/proposicoes", t.filter)}>
                  {t.name} <span className="count">{n(t.n)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="kpi-grid">
          <Link href="/proposicoes" className="kpi-card">
            <span className="kpi-num">{n(total)}</span>
            <span className="kpi-label">Proposições apresentadas</span>
          </Link>
          <Link href={listUrl("/proposicoes", { group: "projetos" })} className="kpi-card">
            <span className="kpi-num">{n(bills)}</span>
            <span className="kpi-label">Projetos de lei e de outras normas</span>
          </Link>
          <Link href="/normas" className="kpi-card">
            <span className="kpi-num">{n(d.measures.length)}</span>
            <span className="kpi-label">Leis e normas publicadas</span>
          </Link>
        </div>
      </section>

      <section className="section" aria-labelledby="t-members">
        <div className="section-head">
          <h2 id="t-members">Os {nMembers} vereadores em exercício</h2>
          <Link href="/comparar">Comparar vereadores</Link>
        </div>
        <ul className="gallery">
          {d.members.map((v, i) => (
            <li key={v.slug}>
              <MemberPortrait v={v} priority={i < 6} />
            </li>
          ))}
        </ul>
        <p className="small soft space-top">Em ordem alfabética, sem ranking. Retratos oficiais publicados pela Câmara Municipal.</p>
      </section>

      <section className="band section" aria-labelledby="t-neighborhoods">
        <div>
          <div className="section-head">
            <h2 id="t-neighborhoods">Bairros mais citados</h2>
            <Link href="/bairros">Ver bairros e distritos</Link>
          </div>
          <p className="lede section-lede">Cada proposição conta uma vez por bairro citado. Entram só os nomes conferidos no OpenStreetMap. O distrito de Moreira César aparece logo abaixo, à parte.</p>
          <DerivedLabel>Leitura automática do texto da ementa</DerivedLabel>
          <DistrictSummary />
          <BarChart
            title="Bairros mais citados"
            twoColumns
            items={p.neighborhoods.filter((b) => b.validated && !b.slug.startsWith("distrito-")).slice(0, 8).map((b) => ({ key: b.slug, name: b.name, n: b.n, href: `/bairros/${b.slug}` }))}
          />
        </div>
      </section>

      <section className="section" aria-labelledby="t-overview">
        <div className="section-head">
          <h2 id="t-overview">Panorama da Câmara</h2>
          <Link href="/como-funciona">Como funciona</Link>
        </div>
        <p className="lede section-lede wide">Todo número abre a lista exata dos documentos oficiais que ele soma.</p>

        <article className="story" aria-labelledby="h-requests">
          <h3 id="h-requests">{inTen} em cada 10 proposições são pedidos à Prefeitura, a órgãos públicos ou a concessionárias</h3>
          <p className="lede">
            São {n(requests)} de {n(total)}. Indicações e requerimentos pedem serviços ou informações. Projetos propõem regras para a cidade e somam {n(bills)} registros.{" "}
            <Link href="/como-funciona#tipos">Entenda cada tipo</Link>.
          </p>
          <Proportion
            parts={p.groups.map((g) => ({ slug: g.slug as "pedidos", name: g.name, n: g.n }))}
            href={(slug) => listUrl("/proposicoes", { group: slug })}
          />
        </article>

        {peak && (
          <article className="story" aria-labelledby="h-pace">
            <h3 id="h-pace">Proposições mês a mês</h3>
            <p className="lede">
              O mês com mais documentos publicados foi {monthName(Number(peakMonth), true)} de {peakYear}, com {n(peak.total)}. Escolha uma
              coluna para ver os documentos daquele mês.
            </p>
            <ColumnChart
              data={p.monthly}
              stacked
              title="Proposições publicadas por mês"
              annotations={peakNotes(batches)}
              href={(month) => listUrl("/proposicoes", { pub: month })}
            />
            {batches.length > 0 && (
              <>
                <h4>{PEAKS.title} (*)</h4>
                <ul className="gap-list">
                  {batches.map((k) => (
                    <li key={k.month}>
                      <Link href={listUrl("/proposicoes", { pub: k.month })}>{peakLine(k)}</Link>
                    </li>
                  ))}
                </ul>
                <p className="small soft">
                  {PEAKS.rule(batches[0]?.usual ?? 0)} {PEAKS.date}
                </p>
              </>
            )}
          </article>
        )}

        <div className="two-columns">
          <article className="story" aria-labelledby="h-topics">
            <DerivedLabel>Leitura automática do texto</DerivedLabel>
            <h3 id="h-topics">Assuntos mais pedidos</h3>
            {topic1 && (
              <p className="lede">
                {topic1.name} aparece em {n(topic1.n)} de {n(p.requests.length)} pedidos ({percent(topic1.n, p.requests.length)}%). Um documento pode tratar
                de mais de um assunto. <Link href="/metodologia#temas">Como os assuntos são definidos</Link>.
              </p>
            )}
            <BarChart
              title="Pedidos por assunto"
              visible={6}
              items={p.requestTopics.map((t) => ({ key: t.slug, name: t.name, n: t.n, href: listUrl("/proposicoes", t.filter) }))}
            />
          </article>

          <article className="story" aria-labelledby="h-recipients">
            <DerivedLabel>Leitura automática do destinatário</DerivedLabel>
            <h3 id="h-recipients">A quem os pedidos se dirigem</h3>
            <p className="lede">
              {n(cityHall)} de {n(totalRecipients)} pedidos ({percent(cityHall, totalRecipients)}%) vão para a Prefeitura. Os demais seguem para concessionárias, órgãos estaduais
              e a Mesa Diretora. <Link href="/metodologia#destinos">Como o destinatário é identificado</Link>.
            </p>
            <BarChart
              title="Pedidos por destinatário"
              items={p.recipients.map((x) => ({ key: x.slug, name: x.name, n: x.n, href: listUrl("/proposicoes", x.filter) }))}
            />
          </article>
        </div>

        <div className="two-columns">
          <article className="story" aria-labelledby="h-laws">
            <DerivedLabel>Vínculo pelo número do projeto citado na norma</DerivedLabel>
            <h3 id="h-laws">Projetos que viraram lei</h3>
            <p className="lede">
              Quando a ementa de uma lei informa o número do projeto de origem, o portal liga os dois registros.{" "}
              <Link href="/normas">Ver leis e normas</Link>.
            </p>
            {memberFunnel && (
              <div className="funnel">
                <div className="funnel-row">
                  <div className="labels">
                    <span>Projetos de lei de vereadores</span>
                    <span>
                      <Link href={listUrl("/proposicoes", memberFunnel.enactedFilter)}>{n(memberFunnel.enacted)}</Link> de{" "}
                      <Link href={listUrl("/proposicoes", memberFunnel.submittedFilter)}>{n(memberFunnel.submitted)}</Link>
                    </span>
                  </div>
                  <div className="funnel-bar" aria-hidden="true">
                    <span style={{ width: `${Math.max(1, enactedShare)}%` }} />
                  </div>
                  <p className="small soft">citados como origem de uma norma publicada ({n(memberFunnel?.enacted ?? 0)} de {n(memberFunnel?.submitted ?? 0)}, {enactedShare}%)</p>
                </div>
              </div>
            )}
            <p className="small soft space-top">
              A conta não vale para os{" "}
              {fExe ? (
                <Link href={listUrl("/proposicoes", fExe.submittedFilter)}>{n(fExe.submitted)} projetos da Prefeitura</Link>
              ) : (
                "projetos da Prefeitura"
              )}
              , porque as leis de iniciativa do Executivo em geral não citam o projeto de origem. Projetos ainda em tramitação continuam no
              total.
            </p>
          </article>

          <article className="story" aria-labelledby="h-network">
            <h3 id="h-network">Quem assina junto</h3>
            <p className="lede">
              {n(singleAuthor)} de {n(total)} proposições ({percent(singleAuthor, total)}%) têm um só autor. Entre as demais,{" "}
              {allPairs === possible ? "todos os pares possíveis de vereadores" : `${allPairs} dos ${possible} pares possíveis de vereadores`}{" "}
              já assinaram ao menos um documento juntos.
            </p>
            <NetworkChart nodes={d.members.map((v) => ({ slug: v.slug, name: v.name, photo: v.photo }))} pairs={p.pairs} />
          </article>
        </div>

        <p className="note space-top-lg">
          <strong>Antes de comparar:</strong> quantidade de documentos não mede a qualidade do mandato. Um projeto de lei exige pareceres e
          votação em plenário, enquanto um pedido de manutenção pode ser repetido várias vezes. Por isso o portal não faz ranking nem dá nota
          a vereadores.
        </p>
      </section>
      <Source d={d} />
    </>
  );
}
