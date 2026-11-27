import type { Metadata } from "next";
import { RecordListPage } from "@/components/RecordListPage";
import { PROPOSALS, ProposalsIntro } from "@/lib/content/pages/records";
import { dataset } from "@/lib/data/load";

export const metadata: Metadata = {
  title: PROPOSALS.title,
  description: PROPOSALS.description,
  alternates: { canonical: "/proposicoes" },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Proposals({ searchParams }: Props) {
  const d = dataset();
  return (
    <RecordListPage
      d={d}
      base="/proposicoes"
      title={PROPOSALS.heading}
      records={d.proposals}
      group="proposal"
      searchParams={await searchParams}
      intro={<ProposalsIntro />}
    />
  );
}
