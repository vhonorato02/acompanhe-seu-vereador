import type { Metadata } from "next";
import Link from "next/link";
import { Source } from "@/lib/content/source";
import { BarChart, ColumnChart } from "@/components/charts/Charts";
import { DerivedLabel } from "@/components/DerivedLabel";
import { Feed } from "@/components/Item";
import { JsonLd } from "@/components/JsonLd";
import { NeighborhoodList } from "@/components/NeighborhoodList";
import { MIN_NEIGHBORHOOD, byMonth, byTopic, percent } from "@/lib/data/analysis";
import { panorama } from "@/lib/data/dashboard";
import { countBy, filterRecords, listUrl, sortRecords } from "@/lib/data/query";
import { monthYear, n, plural } from "@/lib/format";
import { breadcrumbLd } from "@/lib/seo/jsonld";
import { SITE } from "@/lib/site";

type Neighborhood = ReturnType<typeof panorama>["neighborhoods"][number];

export const NEIGHBORHOODS = {
  title: "Bairros",
  description: `Locais citados nas proposições de ${SITE.city}, com link para cada documento oficial.`,
} as const;

export function neighborhoodMetadata(b: Neighborhood, start: string): Metadata {
  return {
    title: b.name,
    description: `Proposições de ${SITE.city} que mencionam ${b.name}: ${plural(b.n, "proposição cita", "proposições citam")} a localidade desde ${monthYear(start)}.`,
  };
}

export function NeighborhoodsContent() {
  const p = panorama();
  return (
    <>
      <div className="prose">
        <h1>Bairros e distritos</h1>
        <p className="soft">
          Cada proposição conta uma vez por local citado desde {monthYear(p.d.scope.start)}. Um documento pode mencionar
          vários locais. A contagem não mede obras nem investimentos.
        </p>
        <p>
          <DerivedLabel>
            {`A Câmara não organiza os documentos por bairro: o portal procura os nomes no texto da ementa. Só aparecem locais citados em pelo menos ${MIN_NEIGHBORHOOD} proposições.`}
          </DerivedLabel>
        </p>
      </div>
      {p.neighborhoods.filter((b) => b.slug.startsWith("distrito-")).map((b) => (
        <aside key={b.slug} className="district-note" aria-label={b.name}>
          <h2><Link href={"/bairros/" + b.slug}>{b.name}<strong>{plural(b.n, "proposição", "proposições")}</strong></Link></h2>
          <p>O distrito reúne vários bairros. Uma ementa que cita apenas um bairro não entra no total do distrito. Uma cópia enviada à subprefeitura, por si só, também não entra.</p>
          <Link href="/metodologia#bairros">Como a contagem funciona</Link>
        </aside>
      ))}
      <h2>Bairros e localidades</h2>
      <NeighborhoodList neighborhoods={p.neighborhoods.map((b) => ({ slug: b.slug, name: b.name, n: b.n, validated: b.validated }))} min={MIN_NEIGHBORHOOD} />
      <Source d={p.d} />
    </>
  );
}

export function NeighborhoodContent({ neighborhood: b }: { neighborhood: Neighborhood }) {
  const p = panorama();
  const { d } = p;
  const slug = b.slug;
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
      <Link href="/bairros" className="back">
        Bairros
      </Link>
      <div className="prose">
        <h1>{b.name}</h1>
        <p className="lede">
          Citado em <Link href={listUrl("/proposicoes", { neighborhood: slug })}>{plural(b.n, "proposição", "proposições")}</Link> desde{" "}
          {monthYear(d.scope.start)}
          {topic1 ? `. O assunto mais frequente é ${topic1.name.toLowerCase()} : ${n(topic1.n)} de ${n(b.n)} (${percent(topic1.n, b.n)}%)` : ""}.
        </p>
        <DerivedLabel>
          {slug.startsWith("distrito-")
            ? "Distrito citado na ementa, sem somar os bairros"
            : b.validated
              ? "Bairro identificado no texto da ementa e conferido no OpenStreetMap"
              : "Nome identificado no texto da ementa e não conferido no OpenStreetMap: pode não ser um bairro"}
        </DerivedLabel>
      </div>

      <div className="section">
        <div className="two-columns">
          <article className="story" aria-labelledby="h-topics">
            <h2 id="h-topics">Assuntos</h2>
            <p className="lede">Um pedido pode ter mais de um assunto quando trata de frentes diferentes, como asfalto e iluminação.</p>
            <BarChart
              title={`Assuntos em ${b.name}`}
              items={topics.map((t) => ({ key: t.slug, name: t.name, n: t.n, href: listUrl("/proposicoes", t.filter) }))}
            />
          </article>
          <article className="story" aria-labelledby="h-who">
            <h2 id="h-who">Quem pediu</h2>
            <p className="lede">
              Em ordem alfabética. Quando dois ou mais vereadores assinam a mesma proposição, ela conta para cada um deles.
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
        <article className="story space-top" aria-labelledby="h-pace">
          <h2 id="h-pace">Ao longo do tempo</h2>
          <p className="lede">Proposições que citam {b.name}, por mês de publicação.</p>
          <ColumnChart
            data={byMonth(items, p.monthList)}
            stacked
            height={120}
            title={`Proposições sobre ${b.name} por mês`}
            href={(month) => listUrl("/proposicoes", { neighborhood: slug, pub: month })}
          />
        </article>
      </div>

      <section className="section" aria-labelledby="t-recent">
        <div className="section-head">
          <h2 id="t-recent">Mais recentes</h2>
          <Link href={listUrl("/proposicoes", { neighborhood: slug })}>
            {items.length === 1 ? "Ver a proposição" : `Ver as ${n(items.length)}`}
          </Link>
        </div>
        <Feed items={recent.slice(0, 8)} members={d.members} mark={b.name} />
      </section>
      <Source d={d} />
    </>
  );
}
