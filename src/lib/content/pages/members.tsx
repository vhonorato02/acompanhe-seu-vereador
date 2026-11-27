import Image from "next/image";
import Link from "next/link";
import { Source } from "@/lib/content/source";
import { Sparkline } from "@/components/charts/Charts";
import { byMonth, byTopic } from "@/lib/data/analysis";
import { panorama } from "@/lib/data/dashboard";
import { filterRecords } from "@/lib/data/query";
import { plural } from "@/lib/format";
import { SITE } from "@/lib/site";

export const MEMBERS = {
  title: "Vereadores",
  description: `Os vereadores em exercício na ${SITE.councilName} e o que cada um apresentou, com link para cada documento oficial.`,
} as const;

export function MembersContent() {
  const p = panorama();
  const { d } = p;
  return (
    <>
      <div className="prose">
        <h1>Vereadores em exercício</h1>
        <p className="soft">
          {d.scope.description}, em ordem alfabética e sem ranking. O gráfico ao lado de cada nome mostra quantas proposições a pessoa
          publicou por mês, na escala do próprio mandato. <Link href="/comparar">Comparar vereadores</Link>.
        </p>
      </div>
      <ul className="member-cards section">
        {d.members.map((v) => {
          const theirs = filterRecords(d.proposals, { author: v.slug });
          const topic = byTopic(filterRecords(theirs, { group: "pedidos" }), { author: v.slug, group: "pedidos" })[0];
          return (
            <li key={v.slug}>
              <Link href={`/vereadores/${v.slug}`} className="member-card">
                <span className="photo">{v.photo && <Image src={v.photo} alt="" width={136} height={136} />}</span>
                <span>
                  <span className="name">{v.name}</span>
                  <span className="meta">
                    {" "}
                    {v.party}
                    {v.role && v.role !== "Vereador" ? `, ${v.role.toLowerCase()}` : ""}. {plural(theirs.length, "proposição", "proposições")}
                    {topic ? `; assunto mais pedido: ${topic.name.toLowerCase()}` : ""}
                  </span>
                  <Sparkline values={byMonth(theirs, p.monthList).map((m) => m.total)} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <Source d={d} />
    </>
  );
}
