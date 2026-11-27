import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Source } from "@/components/Source";
import { BarChart, ColumnChart } from "@/components/charts/Charts";
import { Icon } from "@/components/Icon";
import { Feed } from "@/components/Item";
import { JsonLd } from "@/components/JsonLd";
import { percent, byMonth, byTopic } from "@/lib/data/analysis";
import { panorama } from "@/lib/data/dashboard";
import { countBy, filterRecords, listUrl, sortRecords } from "@/lib/data/query";
import { n } from "@/lib/format";
import { breadcrumbLd } from "@/lib/seo/jsonld";

export function generateStaticParams() {
  return panorama().neighborhoods.map((b) => ({ slug: b.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const b = panorama().neighborhoods.find((x) => x.slug === slug);
  return b
    ? {
        title: b.name,
        description: `O que os vereadores de Pindamonhangaba pediram para ${b.name}: ${b.n} proposições citam o bairro desde 2025.`,
        alternates: { canonical: `/bairros/${b.slug}` },
      }
    : {};
}

export default async function NeighborhoodPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = panorama();
  const { d } = p;
  const b = p.neighborhoods.find((x) => x.slug === slug);
  if (!b) notFound();
  const items = filterRecords(d.proposals, { neighborhood: slug });
  const topics = byTopic(items, { neighborhood: slug });
  const topic1 = topics[0];
  const byMember = d.members
    .map((v) => ({ v, c: countBy(d.proposals, { neighborhood: slug, author: v.slug }) }))
    .filter((y) => y.c > 0);
  const recent = sortRecords(items);

  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Início", url: "/" },
          { name: "Bairros", url: "/bairros" },
          { name: b.name, url: `/bairros/${b.slug}` },
        ])}
      />
      <div className="prosa">
        <p className="soft">
          <Link href="/bairros">Bairros</Link>
        </p>
        <h1>
          {b.name}
        </h1>
        <p className="lede">
          Citado em{" "}
          <Link href={listUrl("/proposicoes", { neighborhood: slug })}>
            {n(b.n)} {b.n === 1 ? "proposição" : "proposições"}
          </Link>{" "}
          desde 2025
          {topic1 ? `, sobretudo sobre ${topic1.name.toLowerCase()} (${percent(topic1.n, b.n)}%)` : ""}.
        </p>
        <span className="rotulo-derivado">
          <Icon name="info" size={14} /> Bairro identificado no texto da ementa
        </span>
      </div>

      <div className="section">
        <div className="duas-colunas">
          <article className="historia" aria-labelledby="h-temas">
            <h2 id="h-temas">Assuntos</h2>
            <p className="lede">Um pedido pode receber mais de um assunto quando trata de frentes distintas, como pavimentação e iluminação.</p>
            <BarChart
              title={`Assuntos em ${b.name}`}
              items={topics.map((t) => ({ key: t.slug, name: t.name, n: t.n, href: listUrl("/proposicoes", t.filter) }))}
            />
          </article>
          <article className="historia" aria-labelledby="h-quem">
            <h2 id="h-quem">Quem pediu</h2>
            <p className="lede">
              Em ordem alfabética. Quando dois ou mais vereadores assinam juntos a mesma proposição, ela conta no total de cada autor.
            </p>
            <BarChart
              title={`Vereadores que citaram ${b.name}`}
              items={byMember.map(({ v, c }) => ({
                key: v.slug,
                name: v.name,
                n: c,
                href: listUrl("/proposicoes", { neighborhood: slug, author: v.slug }),
              }))}
            />
          </article>
        </div>
        <article className="historia" aria-labelledby="h-ritmo" style={{ marginTop: "1rem" }}>
          <h2 id="h-ritmo">Ao longo do tempo</h2>
          <p className="lede">Proposições que citam {b.name}, por mês de publicação.</p>
          <ColumnChart
            data={byMonth(items, p.listaMeses)}
            stacked
            height={120}
            title={`Proposições sobre ${b.name} por mês`}
            href={(month) => listUrl("/proposicoes", { neighborhood: slug, pub: month })}
          />
        </article>
      </div>

      <section className="section" aria-labelledby="t-recentes">
        <div className="section-head">
          <h2 id="t-recentes">Mais recentes</h2>
          <Link href={listUrl("/proposicoes", { neighborhood: slug })}>Ver as {n(items.length)}</Link>
        </div>
        <Feed items={recent.slice(0, 8)} members={d.members} />
      </section>
      <Source d={d} />
    </>
  );
}
