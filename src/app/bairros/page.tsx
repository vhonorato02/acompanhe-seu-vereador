import type { Metadata } from "next";
import { Source } from "@/components/Source";
import { Icon } from "@/components/Icon";
import { NeighborhoodList } from "@/components/NeighborhoodList";
import { MIN_NEIGHBORHOOD } from "@/lib/data/analysis";
import { panorama } from "@/lib/data/dashboard";

export const metadata: Metadata = {
  title: "Bairros",
  description: "O que os vereadores de Pindamonhangaba pediram para cada bairro.",
  alternates: { canonical: "/bairros" },
};

export default function Neighborhoods() {
  const p = panorama();
  return (
    <>
      <div className="prosa">
        <h1>O que pediram para o seu bairro</h1>
        <p className="soft">
          Bairros identificados automaticamente no texto das proposições apresentadas desde 2025. Selecione um bairro para consultar
          os assuntos frequentes, a autoria dos pedidos e os documentos oficiais relacionados.
        </p>
        <p>
          <span className="rotulo-derivado">
            <Icon name="info" size={14} /> A Câmara não classifica por bairro: o sistema identifica menções no texto. Listamos apenas
            bairros com pelo menos {MIN_NEIGHBORHOOD} ocorrências.
          </span>
        </p>
      </div>
      <NeighborhoodList neighborhoods={p.neighborhoods.map((b) => ({ slug: b.slug, name: b.name, n: b.n }))} />
      <Source d={p.d} />
    </>
  );
}
