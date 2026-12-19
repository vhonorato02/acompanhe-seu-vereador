import Image from "next/image";
import Link from "next/link";
import { PageActions } from "@/components/PageActions";
import { Source } from "@/lib/content/source";
import { DistrictLine } from "@/lib/content/district";
import { DerivedLabel } from "@/components/DerivedLabel";
import { BarChart, ColumnChart, Proportion } from "@/components/charts/Charts";
import { percent, percent1 } from "@/lib/data/analysis";
import { memberOverview, panorama } from "@/lib/data/dashboard";
import { peaks } from "@/lib/data/peaks";
import { PEAKS, peakNotes } from "@/lib/content/peaks";
import { listUrl } from "@/lib/data/query";
import { monthYear, n } from "@/lib/format";
import { SITE } from "@/lib/site";

export const COMPARE_MAX = 3;

export const COMPARE = {
  title: "Comparar vereadores",
  description: `Veja lado a lado, na mesma escala, o que até ${COMPARE_MAX} vereadores de ${SITE.city} apresentaram na Câmara.`,
} as const;

const word = (x: number, one: string, many: string) => (x === 1 ? one : many);

export function CompareContent({ selected }: { selected: string[] }) {
  const p = panorama();
  const { d } = p;
  const batches = peakNotes(peaks(d.proposals));
  const href = (list: string[]) => (list.length ? `/comparar?${list.map((s) => `v=${s}`).join("&")}` : "/comparar");
  const data = selected.flatMap((slug) => {
    const v = d.members.find((m) => m.slug === slug);
    return v ? [{ v, x: memberOverview(slug) }] : [];
  });
  const maxMonth = Math.max(1, ...data.flatMap((y) => y.x.monthly.map((m) => m.total)));
  const maxTopicPct = Math.max(10, ...data.flatMap((y) => y.x.topics.map((t) => percent(t.n, y.x.requests.length))));
  const since = monthYear(d.scope.start);

  return (
    <>
      <div className="prose">
        <h1>{COMPARE.title}</h1>
        <p className="soft">
          Escolha até {COMPARE_MAX} vereadores para ver os gráficos na mesma escala. Quantidade de documentos não mede a qualidade do
          mandato, e quem preside a Câmara tem atribuições próprias do Regimento Interno.
        </p>
        {data.length >= 2 && (
          <PageActions
            title={`Comparação: ${data.map((item) => item.v.name).join(" x ")}`}
            text={`Comparação, na mesma escala, das proposições apresentadas na ${SITE.councilName}.`}
          />
        )}
      </div>

      <nav className="selector section space-top-lg" aria-label="Escolher vereadores">
        {d.members.map((v) => {
          const active = selected.includes(v.slug);
          const next = active ? selected.filter((s) => s !== v.slug) : [...selected, v.slug].slice(-COMPARE_MAX);
          return (
            <Link key={v.slug} className="chip" href={href(next)} aria-current={active ? "true" : undefined} scroll={false}>
              {v.photo && <Image className="avatar" src={v.photo} alt="" width={24} height={24} />}
              {v.name}
            </Link>
          );
        })}
        {selected.length > 0 && (
          <Link className="chip" href="/comparar" scroll={false}>
            Limpar seleção
          </Link>
        )}
      </nav>

      {data.length === 0 && <p className="note section">Escolha dois ou três nomes acima para começar a comparação.</p>}
      {data.length === 1 && <p className="small soft space-top-sm">Escolha mais um ou dois vereadores para ver lado a lado.</p>}

      {data.length > 0 && (
        <div className="comparison section" style={{ ["--cols" as string]: data.length }}>
          {data.map(({ v, x }) => (
            <article key={v.slug} className="story" aria-labelledby={`compare-${v.slug}`}>
              <h2 className="sr-only" id={`compare-${v.slug}`}>
                {v.name}
              </h2>
              <Link href={`/vereadores/${v.slug}`} className="member-card">
                <span className="photo">{v.photo && <Image src={v.photo} alt="" width={136} height={136} />}</span>
                <span>
                  <span className="name">{v.name}</span>
                  <span className="meta">
                    {" "}
                    {v.party}
                    {v.role && v.role !== "Vereador" ? `, ${v.role.toLowerCase()}` : ""}
                  </span>
                </span>
              </Link>
              <ul className="facts">
                <li className="fact">
                  <strong>
                    <Link href={listUrl("/proposicoes", { author: v.slug, type: "Projetos-de-Lei-Ordinaria" })}>{n(x.bills.length)}</Link>
                  </strong>
                  <span>
                    {word(x.bills.length, "projeto de lei", "projetos de lei")};{" "}
                    <Link href={listUrl("/proposicoes", x.billsFilter)}>{n(x.nBills)}</Link> {word(x.nBills, "já citado", "já citados")} como
                    origem de uma lei
                  </span>
                </li>
              </ul>
              <p className="small soft">
                <Link href={listUrl("/proposicoes", { author: v.slug })}>{n(x.records.length)}</Link>{" "}
                {word(x.records.length, "documento", "documentos")} no total desde {since}. Soma tipos de peso diferente e não mede o mandato.
              </p>
              <h3>Por mês</h3>
              <ColumnChart
                data={x.monthly}
                height={90}
                title={`Proposições de ${v.name} por mês`}
                href={(month) => listUrl("/proposicoes", { author: v.slug, pub: month })}
                maxScale={maxMonth}
                annotations={batches}
              />
              {x.monthly.some((m) => batches[m.month]) && <p className="small soft">* {PEAKS.marker}</p>}
              <h3>Tipos</h3>
              <Proportion parts={x.groups.map((g) => ({ slug: g.slug as "pedidos", name: g.name, n: g.n }))} />
              <DerivedLabel className="before-heading">Leitura automática do texto</DerivedLabel>
              <h3>Assuntos dos pedidos, em porcentagem</h3>
              {x.topics.length > 0 ? (
                <BarChart
                  title={`Assuntos dos pedidos de ${v.name}`}
                  unit="%"
                  max={maxTopicPct}
                  items={x.topics.slice(0, 5).map((t) => ({
                    key: t.slug,
                    name: t.name,
                    n: percent1(t.n, x.requests.length),
                    note: `${n(t.n)} de ${n(x.requests.length)} pedidos`,
                    href: listUrl("/proposicoes", t.filter),
                  }))}
                />
              ) : (
                <p className="small soft">Nenhum pedido com assunto identificado no período.</p>
              )}
              <DerivedLabel className="before-heading">Bairros citados no texto</DerivedLabel>
              <h3>Bairros mais citados</h3>
              <DistrictLine author={v.slug} />
              {x.neighborhoods.length > 0 ? (
                <BarChart
                  title={`Bairros citados por ${v.name}`}
                  items={x.neighborhoods.filter((b) => b.validated && !b.slug.startsWith("distrito-")).slice(0, 5).map((b) => ({ key: b.slug, name: b.name, n: b.n, href: listUrl("/proposicoes", b.filter) }))}
                />
              ) : (
                <p className="small soft">Nenhum bairro citado com frequência.</p>
              )}
            </article>
          ))}
        </div>
      )}
      <Source d={d} />
    </>
  );
}
