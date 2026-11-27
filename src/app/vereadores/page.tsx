import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Source } from "@/components/Source";
import { Sparkline } from "@/components/charts/Charts";
import { byMonth, byTopic } from "@/lib/data/analysis";
import { panorama } from "@/lib/data/dashboard";
import { filterRecords } from "@/lib/data/query";
import { n } from "@/lib/format";

export const metadata: Metadata = {
  title: "Vereadores",
  description: "Os vereadores em exercício na Câmara Municipal de Pindamonhangaba na legislatura 2025–2028 e suas proposições apresentadas.",
  alternates: { canonical: "/vereadores" },
};

export default function Members() {
  const p = panorama();
  const { d } = p;
  return (
    <>
      <div className="prosa">
        <h1>Vereadores em exercício</h1>
        <p className="soft">
          Legislatura 2025–2028, listagem alfabética e sem ranking. As colunas ao lado de cada nome mostram a frequência mensal de
          publicações do mandato na própria escala. <Link href="/comparar">Comparar vereadores</Link>.
        </p>
      </div>
      <ul className="cartoes-vereador section">
        {d.members.map((v) => {
          const theirs = filterRecords(d.proposals, { author: v.slug });
          const topic = byTopic(filterRecords(theirs, { group: "pedidos" }), { author: v.slug, group: "pedidos" })[0];
          return (
            <li key={v.slug}>
              <Link href={`/vereadores/${v.slug}`} className="cartao-v">
                <span className="foto">{v.photo && <Image src={v.photo} alt="" width={136} height={136} />}</span>
                <span>
                  <span className="nome">{v.name}</span>
                  <span className="meta">
                    {" "}
                    {v.party}
                    {v.role && v.role !== "Vereador" ? `, ${v.role.toLowerCase()}` : ""}. {n(theirs.length)}{" "}
                    {theirs.length === 1 ? "proposição" : "proposições"}
                    {topic ? `, com foco em ${topic.name.toLowerCase()}` : ""}
                  </span>
                  <Sparkline values={byMonth(theirs, p.listaMeses).map((m) => m.total)} />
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
