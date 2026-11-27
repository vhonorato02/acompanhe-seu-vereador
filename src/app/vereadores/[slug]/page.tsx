import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { PageActions } from "@/components/PageActions";
import { Source } from "@/components/Source";
import { BarChart } from "@/components/charts/Charts";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { Feed } from "@/components/Item";
import { MemberDashboard } from "@/components/MemberDashboard";
import { Avatar } from "@/components/MemberPortrait";
import { GLOSSARY } from "@/lib/content/glossary";
import { SHORT_LABELS } from "@/lib/content/types";
import { percent, percent1 } from "@/lib/data/analysis";
import { dataset } from "@/lib/data/load";
import { panorama, memberOverview } from "@/lib/data/dashboard";
import { yearRanges } from "@/lib/data/profile";
import { listUrl, sortRecords } from "@/lib/data/query";
import { n } from "@/lib/format";
import { breadcrumbLd, memberLd } from "@/lib/seo/jsonld";
import { SITE } from "@/lib/site";

export function generateStaticParams() {
  return dataset().members.map((v) => ({ slug: v.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const v = dataset().members.find((x) => x.slug === slug);
  if (!v) return {};
  const description = `O que ${v.name} (${v.party}) apresentou na Câmara de Pindamonhangaba desde 2025: pedidos, projetos, assuntos e bairros, com link para cada documento oficial.`;
  return {
    title: v.name,
    description,
    alternates: { canonical: `/vereadores/${v.slug}` },
    openGraph: {
      title: `${v.name} · ${SITE.name}`,
      description,
      url: `/vereadores/${v.slug}`,
      siteName: SITE.name,
      locale: "pt_BR",
      type: "profile",
      images: v.photo ? [{ url: v.photo, alt: `Foto oficial de ${v.name} (Câmara Municipal)` }] : ["/opengraph-image"],
    },
  };
}

const VISIBLE_LAWS = 3;

export default async function MemberPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = panorama();
  const { d } = p;
  const v = d.members.find((x) => x.slug === slug);
  if (!v) notFound();
  const x = memberOverview(v.slug);
  const role = v.role && v.role !== "Vereador" ? v.role : null;
  const explanations = Object.fromEntries(GLOSSARY.map((g) => [g.contract, g.short]));
  const requestsPct = percent(x.groups.find((g) => g.slug === "pedidos")?.n ?? 0, x.deles.length);
  const topic1 = x.temas[0];
  const neighborhood1 = x.neighborhoods[0];
  const laws = sortRecords(x.viraram.filter((y) => y.law.type.startsWith("Leis")).map((y) => y.law));
  const partners = p.pairs.filter((q) => q.a === v.slug || q.b === v.slug).sort((a, b) => b.n - a.n);
  const partner = partners[0];
  const nameOf = (s: string) => d.members.find((y) => y.slug === s)?.name ?? s;

  return (
    <>
      <JsonLd
        data={[
          memberLd(v),
          breadcrumbLd([
            { name: "Início", url: "/" },
            { name: "Vereadores", url: "/vereadores" },
            { name: v.name, url: `/vereadores/${v.slug}` },
          ]),
        ]}
      />
      <Link href="/vereadores" className="voltar">
        Vereadores
      </Link>
      <header className="perfil-hero">
        <ViewTransition name={`foto-${v.slug}`}>
          {v.photo ? (
            <div className="perfil-foto">
              <Image src={v.photo} alt={`Foto oficial de ${v.name}`} width={288} height={288} priority sizes="(min-width: 46rem) 9rem, 5.5rem" />
            </div>
          ) : (
            <div className="perfil-foto sem-foto" aria-hidden="true">
              {v.name
                .split(/\s+/)
                .filter((p) => /^\p{Lu}/u.test(p))
                .slice(0, 2)
                .map((p) => p[0])
                .join("")}
            </div>
          )}
        </ViewTransition>
        <div>
          <h1 className="perfil-nome">{v.name}</h1>
          <p className="perfil-meta">
            {v.party}
            {role ? `, ${role.toLowerCase()}` : ""}. Mandato 2025–2028.
          </p>
          <p className="perfil-links">
            <a href={v.link.replace(/#.*$/, "")}>Perfil no site oficial</a>
            <Link href={`/comparar?v=${v.slug}`}>Comparar</Link>
            <PageActions title={`${v.name} · ${SITE.name}`} text={`Atuação parlamentar de ${v.name} (${v.party}) em Pindamonhangaba.`} />
          </p>
        </div>
      </header>

      <section aria-labelledby="t-resumo" style={{ marginTop: "2rem" }}>
        <h2 id="t-resumo" className="sr-only">
          Em resumo
        </h2>
        <ul className="fatos">
          <li className="fato">
            <strong>
              <Link href={listUrl("/proposicoes", { author: v.slug })}>{n(x.deles.length)}</Link>
            </strong>
            <span>
              {x.deles.length === 1 ? "proposição" : "proposições"} desde 2025, {requestsPct}%{" "}
              {x.deles.length === 1 ? "pedido" : "delas pedidos"}
            </span>
          </li>
          <li className="fato">
            <strong>
              <Link href={listUrl("/proposicoes", { author: v.slug, type: "Projetos-de-Lei-Ordinaria" })}>{n(x.projetos.length)}</Link>
            </strong>
            <span>
              {x.projetos.length === 1 ? "projeto de lei" : "projetos de lei"} com autoria ou coautoria;{" "}
              <Link href={listUrl("/proposicoes", x.filtroProjetosLei)}>{n(x.nProjetosLei)}</Link>{" "}
              {x.nProjetosLei === 1 ? "já citado" : "já citados"} como origem de uma lei
            </span>
          </li>
          <li className="fato">
            <strong>
              <Link href={listUrl("/proposicoes", { author: v.slug, joint: true })}>{n(x.coautoria)}</Link>
            </strong>
            <span>
              assinadas junto com outro vereador ({percent(x.coautoria, x.deles.length)}% do total)
              {partner ? `, com mais frequência ${nameOf(partner.a === v.slug ? partner.b : partner.a)}` : ""}
            </span>
          </li>
        </ul>
        {role === "Presidente" && (
          <p className="nota" style={{ marginTop: "1rem" }}>
            Na presidência da Câmara, conduz as sessões plenárias, organiza a pauta e assina atos institucionais da Mesa Diretora. Considere
            essas funções regimentais ao comparar contagens individuais.
          </p>
        )}
      </section>

      <div className="section">
        <MemberDashboard slug={v.slug} name={v.name} windows={yearRanges(d.proposals, v.slug)} labels={SHORT_LABELS} explanations={explanations} />
      </div>

      <div className="duas-colunas section">
        <article className="historia" aria-labelledby="h-temas">
          <span className="rotulo-derivado">
            <Icon name="info" size={14} /> Classificação automática pelo texto
          </span>
          <h2 id="h-temas">Do que tratam os pedidos</h2>
          {topic1 ? (
            <p className="lede">
              {topic1.name} aparece em {percent(topic1.n, x.pedidos.length)}% dos pedidos analisados. A linha vertical marca a proporção média
              da Câmara para contextualizar o perfil sem criar ranking.
            </p>
          ) : (
            <p className="lede">Nenhum pedido classificado no período.</p>
          )}
          <BarChart
            title="Pedidos por assunto, em porcentagem"
            unit="%"
            visible={6}
            max={Math.max(10, ...x.temas.map((t) => percent(t.n, x.pedidos.length)), ...[...x.refTema.values()].map(Math.round))}
            reference
            referenceLabel="Proporção na Câmara inteira"
            items={x.temas.map((t) => ({
              key: t.slug,
              name: t.name,
              n: percent1(t.n, x.pedidos.length),
              note: `${n(t.n)} pedidos`,
              ref: Math.round(x.refTema.get(t.slug) ?? 0),
              href: listUrl("/proposicoes", t.filter),
            }))}
          />
        </article>

        <article className="historia" aria-labelledby="h-bairros">
          <span className="rotulo-derivado">
            <Icon name="info" size={14} /> Bairros citados no texto
          </span>
          <h2 id="h-bairros">Bairros mais citados</h2>
          <p className="lede">{neighborhood1 ? `${neighborhood1.name} aparece em ${n(neighborhood1.n)} proposições.` : "Nenhum bairro citado com frequência."}</p>
          <BarChart
            title="Bairros mais citados"
            visible={6}
            items={x.neighborhoods.slice(0, 12).map((b) => ({ key: b.slug, name: b.name, n: b.n, href: listUrl("/proposicoes", b.filter) }))}
          />
        </article>
      </div>

      <div className="duas-colunas">
        <article className="historia" aria-labelledby="h-rede">
          <h2 id="h-rede">Com quem assina junto</h2>
          <p className="lede">
            Parlamentares que dividiram autoria com {v.name}. Selecione qualquer linha para abrir os documentos em comum.
          </p>
          {partners.length > 0 ? (
            <ul className="parceiros">
              {partners.slice(0, 5).map((q) => {
                const other = q.a === v.slug ? q.b : q.a;
                const ov = d.members.find((y) => y.slug === other);
                return (
                  <li key={other}>
                    <Link href={listUrl("/proposicoes", { author: v.slug, coauthor: other })}>
                      {ov ? <Avatar v={ov} size={32} /> : <span />}
                      <span className="p-nome">{nameOf(other)}</span>
                      <span className="p-num">{n(q.n)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="soft">Nenhuma proposição assinada em conjunto.</p>
          )}
        </article>

        <article className="historia" aria-labelledby="t-leis">
          <span className="rotulo-derivado">
            <Icon name="info" size={14} /> Ligação feita pelo número do projeto citado na lei
          </span>
          <h2 id="t-leis">Projetos que viraram lei</h2>
          <p className="lede">
            {laws.length > 0
              ? `${n(laws.length)} ${laws.length === 1 ? "lei desta legislatura cita" : "leis desta legislatura citam"} na ementa um projeto com autoria ou coautoria de ${v.name}.`
              : `Nenhuma lei desta legislatura cita um projeto de ${v.name} até a última atualização.`}
          </p>
          {laws.length > 0 && (
            <div style={{ marginTop: "1rem" }}>
              <Feed items={laws.slice(0, VISIBLE_LAWS)} members={d.members} />
              {laws.length > VISIBLE_LAWS && (
                <details className="mais-barras">
                  <summary>Mostrar as outras {n(laws.length - VISIBLE_LAWS)}</summary>
                  <Feed items={laws.slice(VISIBLE_LAWS)} members={d.members} />
                </details>
              )}
            </div>
          )}
        </article>
      </div>

      <section className="historia" aria-labelledby="t-recentes">
        <div className="section-head">
          <h2 id="t-recentes">Mais recentes</h2>
          {x.deles.length > 0 && <Link href={listUrl("/proposicoes", { author: v.slug })}>Ver as {n(x.deles.length)}</Link>}
        </div>
        <Feed items={sortRecords(x.deles).slice(0, 5)} members={d.members} />
      </section>
      <p className="small soft" style={{ marginTop: "1rem" }}>
        {v.photo ? "Retrato oficial: Câmara Municipal de Pindamonhangaba." : "Foto oficial indisponível nesta coleta."}
      </p>
      <Source d={d} />
    </>
  );
}
