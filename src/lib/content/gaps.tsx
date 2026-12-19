import Link from "next/link";
import { countBy, listUrl } from "@/lib/data/query";
import { repeatedRequests } from "@/lib/data/repeated";
import { TOPICS, topic as topicBySlug } from "@/lib/content/topics";
import { RECIPIENTS } from "@/lib/content/categories";
import { n, plural } from "@/lib/format";
import type { CouncilMember, LegislativeRecord } from "@/lib/data/types";

export const GAPS = {
  title: "O que não dá para saber",
  description: "Informações sobre o mandato que os dados coletados por este site não trazem.",
};

export const GAP_LIST = [
  { name: "Como cada vereador votou", detail: "Os dados coletados não trazem o voto nominal." },
  { name: "Presença nas sessões", detail: "Os dados coletados não trazem lista de presença." },
  { name: "Execução de emendas", detail: "Aparece o documento da emenda. Não aparece se o dinheiro foi empenhado ou pago." },
  { name: "Custo de gabinete", detail: "Os dados coletados não trazem salários, assessores nem despesas." },
  { name: "Resposta da Prefeitura", detail: "Aparece o pedido. Não aparece a resposta." },
  { name: "Tempo de mandato", detail: "Os dados coletados não trazem posse, licença nem suplência com data. Por isso o site não publica média por vereador." },
  { name: "Papel na coautoria", detail: "Aparece quem assinou. Não aparece quem propôs e quem apoiou." },
  { name: "Obra ou serviço feito", detail: "Os dados coletados não dizem se o pedido foi atendido." },
] as const;

export function MemberGaps({ name, records }: { name: string; records: readonly LegislativeRecord[] }) {
  const requests = countBy(records, { group: "pedidos" });
  return (
    <section className="story" aria-labelledby="t-gaps">
      <h2 id="t-gaps">{GAPS.title} sobre {name}</h2>
      <p className="lede">
        {plural(requests, "pedido aparece", "pedidos aparecem")} aqui sem resposta nem execução. Também faltam voto, presença, pagamento de emendas e
        custo de gabinete. <Link href="/lacunas">Ver todas as lacunas</Link>.
      </p>
    </section>
  );
}

export function RepeatedRequests({ records, author }: { records: readonly LegislativeRecord[]; author?: string }) {
  const items = repeatedRequests(records, author ? { author } : {}, author ? 6 : 10);
  if (items.length === 0) return null;
  return (
    <section className="story" aria-labelledby="t-repeated">
      <h2 id="t-repeated">Pedidos que se repetem</h2>
      <p className="lede">Mesmo assunto, mesmo bairro e mesmo destinatário. Repetir pode indicar problema sem solução, mas os dados não confirmam isso.</p>
      <ul className="gap-list">
        {items.map((item) => (
          <li key={`${item.topic}-${item.place}-${item.recipient}`}>
            <Link href={listUrl("/proposicoes", item.filter)}>
              {topicBySlug(item.topic)?.name} {item.place.startsWith("Distrito") ? "no" : "em"} {item.place}: {plural(item.n, "pedido", "pedidos")}. Destinatário:{" "}
              {RECIPIENTS.find((r) => r.slug === item.recipient)?.name ?? "outros"}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const GAP_COLUMNS = [
  { label: "Pedidos sem resposta", filter: { group: "pedidos" } },
  { label: "Emendas impositivas gerais sem pagamento", filter: { type: "Emenda-Impositiva-Individual--Geral-" } },
  { label: "Emendas impositivas de saúde sem pagamento", filter: { type: "Emenda-Impositiva-Individual--Saude-" } },
] as const;

function GapsByMember({ records, members }: { records: readonly LegislativeRecord[]; members: readonly CouncilMember[] }) {
  return (
    <section className="section" aria-labelledby="t-by-member">
      <h2 id="t-by-member">Por vereador</h2>
      <p className="lede">
        Quantos documentos de cada um aparecem aqui sem o desfecho nos dados. Ordem alfabética. O número mede o que a fonte não publica, não o
        trabalho de ninguém.
      </p>
      <div className="table-scroll" role="region" aria-labelledby="t-by-member" tabIndex={0}>
        <table className="quality-table">
          <thead>
            <tr>
              <th scope="col">Vereador</th>
              {GAP_COLUMNS.map((c) => (
                <th key={c.label} scope="col">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...members]
              .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
              .map((v) => (
                <tr key={v.slug}>
                  <th scope="row">
                    <Link href={`/vereadores/${v.slug}`}>{v.name}</Link>
                  </th>
                  {GAP_COLUMNS.map((c) => {
                    const filter = { author: v.slug, ...c.filter };
                    const count = countBy(records, filter);
                    return <td key={c.label}>{count > 0 ? <Link href={listUrl("/proposicoes", filter)}>{n(count)}</Link> : 0}</td>;
                  })}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <p className="small soft">
        Voto, presença, custo de gabinete e tempo de exercício do mandato (licença, suplência) faltam para todos. Documento assinado por mais de
        uma pessoa conta para cada uma.
      </p>
    </section>
  );
}

export function GapsContent({ records, members }: { records: readonly LegislativeRecord[]; members: readonly CouncilMember[] }) {
  const topics = TOPICS.map((t) => ({ slug: t.slug, name: t.name, n: countBy(records, { group: "pedidos", topic: t.slug }) }))
    .filter((t) => t.n > 0)
    .sort((a, b) => b.n - a.n);
  return (
    <>
      <h1>{GAPS.title}</h1>
      <p className="lede">{GAPS.description} Onde falta informação, o site diz que falta e não faz estimativa.</p>
      <ul className="gap-list section">
        {GAP_LIST.map((g) => (
          <li key={g.name}>
            <strong>{g.name}.</strong> {g.detail}
          </li>
        ))}
      </ul>
      <section className="section" aria-labelledby="t-by-topic">
        <h2 id="t-by-topic">Pedidos sem resposta nos dados, por assunto</h2>
        <ul className="gap-list">
          {topics.map((t) => (
            <li key={t.slug}>
              <Link href={listUrl("/proposicoes", { group: "pedidos", topic: t.slug })}>
                {t.name}: {n(t.n)}
              </Link>
            </li>
          ))}
        </ul>
        <p className="small soft">Um pedido pode tratar de mais de um assunto e contar em mais de uma linha.</p>
      </section>
      <GapsByMember records={records} members={members} />
      <RepeatedRequests records={records} />
    </>
  );
}
