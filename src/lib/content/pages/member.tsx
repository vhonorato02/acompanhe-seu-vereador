import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { PageActions } from "@/components/PageActions";
import { Source } from "@/lib/content/source";
import { BarChart } from "@/components/charts/Charts";
import { DerivedLabel } from "@/components/DerivedLabel";
import { JsonLd } from "@/components/JsonLd";
import { Feed } from "@/components/Item";
import { MemberDashboard } from "@/components/MemberDashboard";
import { Avatar } from "@/components/MemberPortrait";
import { GLOSSARY } from "@/lib/content/glossary";
import { SHORT_LABELS } from "@/lib/content/types";
import { percent, percent1 } from "@/lib/data/analysis";
import { memberOverview, panorama } from "@/lib/data/dashboard";
import { yearRanges } from "@/lib/data/profile";
import { listUrl, sortRecords } from "@/lib/data/query";
import type { CouncilMember } from "@/lib/data/types";
import { monthYear, n, plural } from "@/lib/format";
import { breadcrumbLd, memberLd } from "@/lib/seo/jsonld";
import { SITE } from "@/lib/site";

const word = (x: number, one: string, many: string) => (x === 1 ? one : many);

const VISIBLE_LAWS = 3;

export function memberMetadata(v: CouncilMember, start: string): Metadata {
  const description = `O que ${v.name} (${v.party}) apresentou na ${SITE.councilName} desde ${monthYear(start)}: pedidos, projetos, assuntos e bairros, com link para cada documento oficial.`;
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
      images: v.photo ? [{ url: v.photo, alt: `Retrato oficial de ${v.name}, publicado pela Câmara Municipal` }] : ["/opengraph-image"],
    },
  };
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^\p{Lu}/u.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

export function MemberContent({ member: v }: { member: CouncilMember }) {
  const p = panorama();
  const { d } = p;
  const x = memberOverview(v.slug);
  const role = v.role && v.role !== "Vereador" ? v.role : null;
  const explanations = Object.fromEntries(GLOSSARY.map((g) => [g.contract, g.short]));
  const total = x.records.length;
  const requestsPct = percent(x.groups.find((g) => g.slug === "pedidos")?.n ?? 0, total);
  const topic1 = x.topics[0];
  const neighborhoods = x.neighborhoods.filter((b) => !b.slug.startsWith("distrito-"));
  const neighborhood1 = neighborhoods[0];
  const laws = sortRecords(x.enacted.filter((y) => y.law.type.startsWith("Leis")).map((y) => y.law));
  const partners = p.pairs.filter((q) => q.a === v.slug || q.b === v.slug).sort((a, b) => b.n - a.n);
  const partner = partners[0];
  const nameOf = (s: string) => d.members.find((y) => y.slug === s)?.name ?? s;
  const since = monthYear(d.scope.start);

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
      <Link href="/vereadores" className="back">
        Vereadores
      </Link>
      <header className="profile-hero">
        <ViewTransition name={`foto-${v.slug}`}>
          {v.photo ? (
            <div className="profile-photo">
              <Image
                src={v.photo}
                alt={`Retrato oficial de ${v.name}`}
                width={288}
                height={288}
                priority
                sizes="(min-width: 46rem) 9rem, 5.5rem"
              />
            </div>
          ) : (
            <div className="profile-photo no-photo" aria-hidden="true">
              {initials(v.name)}
            </div>
          )}
        </ViewTransition>
        <div>
          <h1 className="profile-name">{v.name}</h1>
          <p className="profile-meta">
            {v.party}
            {role ? `, ${role.toLowerCase()}` : ""}. {d.scope.description}.
          </p>
          <div className="profile-links">
            <a href={v.link.replace(/#.*$/, "")}>Perfil no site da Câmara</a>
            <Link href={`/comparar?v=${v.slug}`}>Comparar com outro vereador</Link>
            <PageActions title={`${v.name} · ${SITE.name}`} text={`O que ${v.name} (${v.party}) apresentou na Câmara de ${SITE.city}.`} />
          </div>
        </div>
      </header>

      <section aria-labelledby="t-summary" className="space-top-xl">
        <h2 id="t-summary" className="sr-only">
          Em resumo
        </h2>
        <ul className="facts">
          <li className="fact">
            <strong>
              <Link href={listUrl("/proposicoes", { author: v.slug })}>{n(total)}</Link>
            </strong>
            <span>
              {word(total, "proposição", "proposições")} desde {since}; {requestsPct}% {total === 1 ? "é pedido" : "são pedidos"}
            </span>
          </li>
          <li className="fact">
            <strong>
              <Link href={listUrl("/proposicoes", { author: v.slug, type: "Projetos-de-Lei-Ordinaria" })}>{n(x.bills.length)}</Link>
            </strong>
            <span>
              {word(x.bills.length, "projeto de lei", "projetos de lei")} como autor ou coautor;{" "}
              <Link href={listUrl("/proposicoes", x.billsFilter)}>{n(x.nBills)}</Link>{" "}
              {x.nBills === 1 ? "já citado" : "já citados"} como origem de uma lei
            </span>
          </li>
          <li className="fact">
            <strong>
              <Link href={listUrl("/proposicoes", { author: v.slug, joint: true })}>{n(x.coauthored)}</Link>
            </strong>
            <span>
              {x.coauthored === 1 ? "assinada" : "assinadas"} com outro vereador ({percent(x.coauthored, total)}% do total)
              {partner ? `; a parceria mais frequente é com ${nameOf(partner.a === v.slug ? partner.b : partner.a)}` : ""}
            </span>
          </li>
        </ul>
        {role === "Presidente" && (
          <p className="note space-top">
            Como presidente da Câmara, conduz as sessões, organiza a pauta e assina atos da Mesa Diretora. Leve essas funções em conta ao
            comparar números individuais.
          </p>
        )}
      </section>

      <div className="section">
        <MemberDashboard slug={v.slug} name={v.name} windows={yearRanges(d.proposals, v.slug)} labels={SHORT_LABELS} explanations={explanations} />
      </div>

      <div className="two-columns section">
        <article className="story" aria-labelledby="h-topics">
          <DerivedLabel>Leitura automática do texto</DerivedLabel>
          <h2 id="h-topics">Do que tratam os pedidos</h2>
          {topic1 ? (
            <p className="lede">
              {topic1.name} aparece em {percent(topic1.n, x.requests.length)}% dos pedidos. A linha vertical mostra a média da Câmara, para
              dar contexto sem criar ranking.
            </p>
          ) : (
            <p className="lede">Nenhum pedido com assunto identificado no período.</p>
          )}
          <BarChart
            title="Pedidos por assunto, em porcentagem"
            unit="%"
            visible={6}
            max={Math.max(10, ...x.topics.map((t) => percent(t.n, x.requests.length)), ...[...x.referenceTopic.values()].map(Math.round))}
            reference
            referenceLabel="Média da Câmara"
            items={x.topics.map((t) => ({
              key: t.slug,
              name: t.name,
              n: percent1(t.n, x.requests.length),
              note: plural(t.n, "pedido", "pedidos"),
              ref: Math.round(x.referenceTopic.get(t.slug) ?? 0),
              href: listUrl("/proposicoes", t.filter),
            }))}
          />
        </article>

        <article className="story" aria-labelledby="h-neighborhoods">
          <DerivedLabel>Bairros citados no texto</DerivedLabel>
          <h2 id="h-neighborhoods">Bairros mais citados</h2>
          <p className="lede">
            {neighborhood1
              ? `${neighborhood1.name} aparece em ${plural(neighborhood1.n, "proposição", "proposições")}.`
              : "Nenhum bairro citado com frequência."}
          </p>
          <BarChart
            title="Bairros mais citados"
            visible={6}
            items={neighborhoods.slice(0, 12).map((b) => ({ key: b.slug, name: b.name, n: b.n, href: listUrl("/proposicoes", b.filter) }))}
          />
        </article>
      </div>

      <div className="two-columns">
        <article className="story" aria-labelledby="h-network">
          <h2 id="h-network">Com quem assina junto</h2>
          <p className="lede">Vereadores que dividiram autoria com {v.name}. Escolha um nome para ver os documentos em comum.</p>
          {partners.length > 0 ? (
            <ul className="partners">
              {partners.slice(0, 5).map((q) => {
                const other = q.a === v.slug ? q.b : q.a;
                const ov = d.members.find((y) => y.slug === other);
                return (
                  <li key={other}>
                    <Link href={listUrl("/proposicoes", { author: v.slug, coauthor: other })}>
                      {ov ? <Avatar v={ov} size={32} /> : <span />}
                      <span className="p-name">{nameOf(other)}</span>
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

        <article className="story" aria-labelledby="t-laws">
          <DerivedLabel>Vínculo pelo número do projeto citado na lei</DerivedLabel>
          <h2 id="t-laws">Projetos que viraram lei</h2>
          <p className="lede">
            {laws.length > 0
              ? `${n(laws.length)} ${laws.length === 1 ? "lei desta legislatura cita" : "leis desta legislatura citam"} na ementa um projeto de autoria ou coautoria de ${v.name}.`
              : `Até a última atualização, nenhuma lei desta legislatura cita um projeto de ${v.name}.`}
          </p>
          {laws.length > 0 && (
            <div className="space-top">
              <Feed items={laws.slice(0, VISIBLE_LAWS)} members={d.members} />
              {laws.length > VISIBLE_LAWS && (
                <details className="more-bars">
                  <summary>Mostrar mais {n(laws.length - VISIBLE_LAWS)}</summary>
                  <Feed items={laws.slice(VISIBLE_LAWS)} members={d.members} />
                </details>
              )}
            </div>
          )}
        </article>
      </div>

      <section className="story" aria-labelledby="t-recent">
        <div className="section-head">
          <h2 id="t-recent">Mais recentes</h2>
          {total > 0 && <Link href={listUrl("/proposicoes", { author: v.slug })}>Ver {total === 1 ? "a proposição" : `as ${n(total)}`}</Link>}
        </div>
        <Feed items={sortRecords(x.records).slice(0, 5)} members={d.members} />
      </section>
      <p className="small soft space-top">
        {v.photo ? `Retrato oficial: ${SITE.councilName}.` : "Retrato oficial indisponível nesta coleta."}
      </p>
      <Source d={d} />
    </>
  );
}
