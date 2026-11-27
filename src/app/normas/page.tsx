import type { Metadata } from "next";
import { RecordListPage } from "@/components/RecordListPage";
import { MEASURES, MeasuresIntro } from "@/lib/content/pages/records";
import { dataset } from "@/lib/data/load";
import { monthYear } from "@/lib/format";

export const metadata: Metadata = {
  title: MEASURES.title,
  description: MEASURES.description,
  alternates: { canonical: "/normas" },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Measures({ searchParams }: Props) {
  const d = dataset();
  return (
    <RecordListPage
      d={d}
      base="/normas"
      title={MEASURES.heading}
      records={d.measures}
      group="measure"
      searchParams={await searchParams}
      intro={<MeasuresIntro since={monthYear(d.scope.start)} />}
    />
  );
}
