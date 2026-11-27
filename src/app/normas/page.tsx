import type { Metadata } from "next";
import Link from "next/link";
import { RecordListPage } from "@/components/RecordListPage";
import { dataset } from "@/lib/data/load";

export const metadata: Metadata = {
  title: "Leis e normas",
  description: "Leis, resoluções e decretos legislativos publicados pela Câmara de Pindamonhangaba nesta legislatura.",
  alternates: { canonical: "/normas" },
};

export default async function Measures({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const d = dataset();
  return (
    <RecordListPage
      d={d}
      base="/normas"
      title="Leis e normas"
      records={d.measures}
      group="measure"
      searchParams={await searchParams}
      intro={
        <p className="soft">
          Leis ordinárias, leis complementares, resoluções e decretos legislativos publicados desde 2025. Quando a ementa menciona o projeto
          de origem (como “Projeto de Lei nº 148/2026”), o vínculo aparece também no perfil parlamentar de seus autores.{" "}
          <Link href="/metodologia#leis">Critério de vínculo</Link>.
        </p>
      }
    />
  );
}
