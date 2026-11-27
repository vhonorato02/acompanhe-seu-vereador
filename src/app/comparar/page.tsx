import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageActions } from "@/components/PageActions";
import { Source } from "@/components/Source";
import { Icon } from "@/components/Icon";
import { BarChart, ColumnChart, Proportion } from "@/components/charts/Charts";
import { percent, percent1 } from "@/lib/data/analysis";
import { panorama, memberOverview } from "@/lib/data/dashboard";
import { listUrl } from "@/lib/data/query";
import { n } from "@/lib/format";

export const metadata: Metadata = {
  title: "Comparar vereadores",
  description: "Compare lado a lado o que até três vereadores de Pindamonhangaba apresentaram, na mesma escala.",
  alternates: { canonical: "/comparar" },
};

const MAX = 3;

export default async function Compare({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const p = panorama();
  const { d } = p;
  const requests = ([] as string[]).concat(sp.v ?? []);
  const valid = new Set(d.members.map((v) => v.slug));
  const selected = [...new Set(requests.filter((s) => valid.has(s)))].slice(0, MAX);
  const href = (list: string[]) => (list.length ? `/comparar?${list.map((s) => `v=${s}`).join("&")}` : "/comparar");
  const data = selected.map((slug) => ({ v: d.members.find((v) => v.slug === slug)!, x: memberOverview(slug) }));
  const maxMonth = Math.max(1, ...data.flatMap((y) => y.x.monthly.map((m) => m.total)));
  const maxTopicPct = Math.max(10, ...data.flatMap((y) => y.x.temas.map((t) => percent(t.n, y.x.pedidos.length))));

  return (
    <>
      <div className="prosa">
        <h1>Comparar vereadores</h1>
        <p className="soft">
          Selecione até {MAX} parlamentares para visualizar os gráficos na mesma escala. O volume de proposições não mede qualidade
          legislativa, e quem preside a Câmara exerce atribuições regimentais próprias.
        </p>
        {selected.length >= 2 && (
          <PageActions
            title={`Comparação: ${data.map((item) => item.v.name).join(" x ")}`}
            text="Comparação na mesma escala de proposições apresentadas na Câmara Municipal de Pindamonhangaba."
          />
        )}
      </div>

      <nav className="seletor section" aria-label="Escolher vereadores" style={{ marginTop: "1.25rem" }}>
        {d.members.map((v) => {
          const active = selected.includes(v.slug);
          const next = active ? selected.filter((s) => s !== v.slug) : [...selected, v.slug].slice(-MAX);
          return (
            <Link key={v.slug} className="chip" href={href(next)} aria-current={active ? "true" : undefined} scroll={false}>
              {v.photo && <Image className="avatar" src={v.photo} alt="" width={24} height={24} style={{ width: 24, height: 24 }} />}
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

      {data.length === 0 && (
        <p className="nota section">Toque em dois ou três nomes acima para iniciar a comparação.</p>
      )}
      {data.length === 1 && (
        <p className="small soft" style={{ marginTop: "0.75rem" }}>
          Selecione mais um ou dois parlamentares acima para visualizar lado a lado.
        </p>
      )}

      {data.length > 0 && (
        <div className="comparacao section" style={{ ["--cols" as string]: data.length }}>
          {data.map(({ v, x }) => (
            <article key={v.slug} className="historia" aria-labelledby={`c-${v.slug}`}>
              <h2 className="sr-only" id={`c-${v.slug}`}>
                {v.name}
              </h2>
              <Link href={`/vereadores/${v.slug}`} className="cartao-v">
                <span className="foto">{v.photo && <Image src={v.photo} alt="" width={136} height={136} />}</span>
                <span>
                  <span className="nome">{v.name}</span>
                  <span className="meta">
                    {" "}
                    {v.party}
                    {v.role && v.role !== "Vereador" ? `, ${v.role.toLowerCase()}` : ""}
                  </span>
                </span>
              </Link>
              <ul className="fatos">
                <li className="fato">
                  <strong>
                    <Link href={listUrl("/proposicoes", { author: v.slug })}>{n(x.deles.length)}</Link>
                  </strong>
                  <span>{x.deles.length === 1 ? "proposição" : "proposições"} desde 2025</span>
                </li>
                <li className="fato">
                  <strong>
                    <Link href={listUrl("/proposicoes", { author: v.slug, type: "Projetos-de-Lei-Ordinaria" })}>{n(x.projetos.length)}</Link>
                  </strong>
                  <span>
                    {x.projetos.length === 1 ? "projeto de lei" : "projetos de lei"};{" "}
                    <Link href={listUrl("/proposicoes", x.filtroProjetosLei)}>{n(x.nProjetosLei)}</Link>{" "}
                    {x.nProjetosLei === 1 ? "já citado" : "já citados"} como origem de uma lei
                  </span>
                </li>
              </ul>
              <h3>Por mês</h3>
              <ColumnChart
                data={x.monthly.map((m) => ({ ...m, total: m.total }))}
                height={90}
                title={`Proposições de ${v.name} por mês`}
                href={(month) => listUrl("/proposicoes", { author: v.slug, pub: month })}
                maxScale={maxMonth}
              />
              <h3>Tipos</h3>
              <Proportion parts={x.groups.map((g) => ({ slug: g.slug as "pedidos", name: g.name, n: g.n }))} />
              <span className="rotulo-derivado" style={{ marginTop: "1.5rem", marginBottom: 0 }}>
                <Icon name="info" size={14} /> Classificação automática pelo texto
              </span>
              <h3 style={{ marginTop: "0.35rem" }}>Assuntos dos pedidos (%)</h3>
              {x.temas.length > 0 ? (
                <BarChart
                  title={`Assuntos de ${v.name}`}
                  unit="%"
                  max={maxTopicPct}
                  items={x.temas.slice(0, 5).map((t) => ({
                    key: t.slug,
                    name: t.name,
                    n: percent1(t.n, x.pedidos.length),
                    href: listUrl("/proposicoes", t.filter),
                  }))}
                />
              ) : (
                <p className="small soft">Nenhum pedido classificado neste período.</p>
              )}
              <span className="rotulo-derivado" style={{ marginTop: "1.5rem", marginBottom: 0 }}>
                <Icon name="info" size={14} /> Classificação automática pelo texto
              </span>
              <h3 style={{ marginTop: "0.35rem" }}>Bairros mais citados</h3>
              {x.neighborhoods.length > 0 ? (
                <BarChart
                  title={`Bairros de ${v.name}`}
                  items={x.neighborhoods.slice(0, 5).map((b) => ({ key: b.slug, name: b.name, n: b.n, href: listUrl("/proposicoes", b.filter) }))}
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
