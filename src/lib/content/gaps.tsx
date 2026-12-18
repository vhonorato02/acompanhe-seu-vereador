import Link from "next/link";
import { countBy, listUrl } from "@/lib/data/query";
import { repeatedRequests } from "@/lib/data/repeated";
import { TOPICS, topic as topicBySlug } from "@/lib/content/topics";
import { RECIPIENTS } from "@/lib/content/categories";
import { n, plural } from "@/lib/format";
import type { LegislativeRecord } from "@/lib/data/types";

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

export function RepeatedRequests({ records, author }: { records: readonly LegislativeRecord[]; author: string }) {
  const items = repeatedRequests(records, { author });
  if (items.length === 0) return null;
  return (
    <section className="story" aria-labelledby="t-repeated">
      <h2 id="t-repeated">Pedidos que se repetem</h2>
      <p className="lede">Mesmo assunto, mesmo bairro e mesmo destinatário. Repetir pode indicar problema sem solução, mas os dados não confirmam isso.</p>
      <ul className="gap-list">
        {items.map((item) => (
          <li key={`${item.topic}-${item.place}-${item.recipient}`}>
            <Link href={listUrl("/proposicoes", item.filter)}>
              {topicBySlug(item.topic)?.name} em {item.place}, para {RECIPIENTS.find((r) => r.slug === item.recipient)?.name ?? "outros"}:{" "}
              {plural(item.n, "pedido", "pedidos")}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function GapsContent({ requests }: { requests: readonly LegislativeRecord[] }) {
  const topics = TOPICS.map((t) => ({ slug: t.slug, name: t.name, n: countBy(requests, { group: "pedidos", topic: t.slug }) }))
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
        <p className="small soft">Os números por vereador aparecem no perfil de cada um.</p>
      </section>
    </>
  );
}
