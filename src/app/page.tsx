import type { Metadata } from "next";
import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
import { Source } from "@/components/Source";
import { BarChart, ColumnChart, Proportion } from "@/components/charts/Charts";
import { NetworkChart } from "@/components/charts/NetworkChart";
import { Icon } from "@/components/Icon";
import { MemberPortrait } from "@/components/MemberPortrait";
import { percent } from "@/lib/data/analysis";
import { panorama } from "@/lib/data/dashboard";
import { listUrl } from "@/lib/data/query";
import { SITE } from "@/lib/site";
import { formatCollectionDate, n, monthName } from "@/lib/format";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Start() {
  const p = panorama();
  const { d } = p;
  const total = d.proposals.length;
  const requests = p.groups.find((g) => g.slug === "pedidos")?.n ?? 0;
  const bills = p.groups.find((g) => g.slug === "projetos")?.n ?? 0;
  const inTen = Math.round((requests / total) * 10);
  const peak = p.monthly.reduce(
    (a, b) => (b.total > a.total ? b : a),
    p.monthly[0] ?? { month: "", total: 0, byGroup: { requests: 0, bills: 0, honors: 0, council: 0 } },
  );
  const [peakYear, peakMonth] = peak.month.split("-");
  const topic1 = p.requestTopics[0];
  const memberFunnel = p.funnel.find((f) => f.author === "vereadores");
  const fExe = p.funnel.find((f) => f.author === "executivo");
  const cityHall = p.recipients.find((x) => x.slug === "prefeitura")?.n ?? 0;
  const totalRecipients = p.recipients.reduce((a, x) => a + x.n, 0);
  const allPairs = p.pairs.length;
  const possible = (d.members.length * (d.members.length - 1)) / 2;
  const nMembers = d.members.length;
  const singleAuthor = d.proposals.filter((r) => r.memberAuthors.length === 1).length;

  return (
    <>
      <section className="hero" aria-labelledby="page-title">
        <h1 id="page-title">Acompanhe o que os vereadores apresentam na Câmara</h1>
        <p className="lede">
          Busque um assunto, como iluminação, ou escolha um vereador. Abra um resultado para ler o pedido e consultar o documento da Câmara.
          A consulta cobre o período desde janeiro de 2025. Última atualização em {formatCollectionDate(d.run.collectedAt)}.
        </p>

        <SearchBox />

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
            <span className="kpi-label">Proposições registradas</span>
          </Link>
          <Link href={listUrl("/proposicoes", { group: "projetos" })} className="kpi-card">
            <span className="kpi-num">{n(bills)}</span>
            <span className="kpi-label">Projetos e propostas normativas</span>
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
          <Link href="/comparar">Comparar</Link>
        </div>
        <ul className="gallery">
          {d.members.map((v, i) => (
            <li key={v.slug}>
              <MemberPortrait v={v} priority={i < 6} />
            </li>
          ))}
        </ul>
        <p className="small soft" style={{ marginTop: "1rem" }}>
          Ordem alfabética, sem classificação por desempenho. Retratos oficiais da Câmara Municipal.
        </p>
      </section>

      <section className="band section" aria-labelledby="t-neighborhoods">
        <div>
          <div className="section-head">
            <h2 id="t-neighborhoods">Pedidos por bairro</h2>
            <Link href="/bairros">Todos os {n(p.neighborhoods.length)}</Link>
          </div>
          <p className="lede" style={{ marginTop: "-0.35rem", marginBottom: "0.85rem" }}>
            Localidades identificadas automaticamente nas ementas (os resumos oficiais) das proposições desta legislatura.
          </p>
          <span className="derived-label">
            <Icon name="info" size={14} /> Classificação automática pelo texto da ementa
          </span>
          <BarChart
            title="Bairros mais citados"
            twoColumns
            items={p.neighborhoods.slice(0, 8).map((b) => ({ key: b.slug, name: b.name, n: b.n, href: `/bairros/${b.slug}` }))}
          />
        </div>
      </section>

      <section className="section" aria-labelledby="t-overview">
        <div className="section-head">
          <h2 id="t-overview">Visão geral da Câmara</h2>
          <Link href="/como-funciona">Como funciona</Link>
        </div>
        <p className="lede" style={{ marginTop: "-0.35rem", marginBottom: "1.25rem" }}>
          Cada número abaixo abre exatamente a lista dos documentos oficiais contabilizados.
        </p>

        <article className="story" aria-labelledby="h-requests">
          <h3 id="h-requests">{inTen} em cada 10 proposições são pedidos ao Executivo ou a concessionárias</h3>
          <p className="lede">
            Indicações e requerimentos tratam de solicitações operacionais e pedidos de informação; projetos de lei propõem regras para o
            município e somam {n(bills)} registros. <Link href="/como-funciona#tipos">Entenda cada tipo</Link>.
          </p>
          <Proportion
            parts={p.groups.map((g) => ({ slug: g.slug as "pedidos", name: g.name, n: g.n }))}
            href={(slug) => listUrl("/proposicoes", { group: slug })}
          />
        </article>

        <article className="story" aria-labelledby="h-pace">
          <h3 id="h-pace">Produção mês a mês</h3>
          <p className="lede">
            O mês com maior volume publicado foi {monthName(Number(peakMonth), true)} de {peakYear}, com {n(peak.total)} documentos. Selecione uma
            coluna para consultar os itens do período.
          </p>
          <ColumnChart
            data={p.monthly}
            stacked
            title="Proposições publicadas por mês"
            href={(month) => listUrl("/proposicoes", { pub: month })}
          />
        </article>

        <div className="two-columns">
          <article className="story" aria-labelledby="h-topics">
            <span className="derived-label">
              <Icon name="info" size={14} /> Classificação automática pelo texto
            </span>
            <h3 id="h-topics">Assuntos mais frequentes nos pedidos</h3>
            {topic1 && (
              <p className="lede">
                {topic1.name} aparece em {percent(topic1.n, p.requests.length)}% dos {n(p.requests.length)} pedidos. Um mesmo documento pode
                tratar de mais de um assunto. <Link href="/metodologia#temas">Critérios de classificação</Link>.
              </p>
            )}
            <BarChart
              title="Pedidos por assunto"
              visible={6}
              items={p.requestTopics.map((t) => ({
                key: t.slug,
                name: t.name,
                n: t.n,
                href: listUrl("/proposicoes", t.filter),
              }))}
            />
          </article>

          <article className="story" aria-labelledby="h-recipients">
            <span className="derived-label">
              <Icon name="info" size={14} /> Classificação automática pelo vocativo
            </span>
            <h3 id="h-recipients">Destinatários dos pedidos</h3>
            <p className="lede">
              {percent(cityHall, totalRecipients)}% dos pedidos são endereçados à Prefeitura; os demais seguem para concessionárias,
              autarquias estaduais e Mesa Diretora. <Link href="/metodologia#destinos">Ver regra aplicada</Link>.
            </p>
            <BarChart
              title="Pedidos por destinatário"
              items={p.recipients.map((x) => ({ key: x.slug, name: x.name, n: x.n, href: listUrl("/proposicoes", x.filter) }))}
            />
          </article>
        </div>

        <div className="two-columns">
          <article className="story" aria-labelledby="h-laws">
            <span className="derived-label">
              <Icon name="info" size={14} /> Vínculo pelo número do projeto citado na norma
            </span>
            <h3 id="h-laws">Projetos vinculados a leis publicadas</h3>
            <p className="lede">
              Quando a ementa de uma norma informa o número do projeto de origem, o portal associa os dois registros.{" "}
              <Link href="/normas">Consultar leis e normas</Link>.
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
                    <span style={{ width: `${Math.max(1, percent(memberFunnel.enacted, memberFunnel.submitted))}%` }} />
                  </div>
                  <p className="small soft">citados expressamente como origem de norma publicada ({percent(memberFunnel.enacted, memberFunnel.submitted)}%)</p>
                </div>
              </div>
            )}
            <p className="small soft" style={{ marginTop: "1rem" }}>
              O cálculo não se aplica diretamente aos{" "}
              {fExe ? (
                <Link href={listUrl("/proposicoes", fExe.submittedFilter)}>{n(fExe.submitted)} projetos do Poder Executivo</Link>
              ) : (
                "projetos do Poder Executivo"
              )}
              , pois leis municipais de autoria da Prefeitura em regra não citam o projeto original, e propostas em tramitação permanecem no
              denominador.
            </p>
          </article>

          <article className="story" aria-labelledby="h-network">
            <h3 id="h-network">Coautoria entre vereadores</h3>
            <p className="lede">
              {percent(singleAuthor, total)}% das proposições têm autoria individual. Nos demais casos,{" "}
              {allPairs === possible ? "todos os pares possíveis" : `${allPairs} dos ${possible} pares possíveis`} já assinaram ao menos
              um documento em conjunto.
            </p>
            <NetworkChart nodes={d.members.map((v) => ({ slug: v.slug, name: v.name, photo: v.photo }))} pairs={p.pairs} />
          </article>
        </div>

        <p className="note" style={{ marginTop: "1.25rem" }}>
          <strong>Contexto metodológico:</strong> volume de registros não mede qualidade legislativa. Projetos de lei demandam pareceres e
          votação em plenário, enquanto pedidos operacionais podem ser reiterados diversas vezes. Não elaboramos rankings ou notas
          individuais.
        </p>
      </section>
      <Source d={d} />
    </>
  );
}
