import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MemberContent, memberMetadata } from "@/lib/content/pages/member";
import { dataset } from "@/lib/data/load";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return dataset().members.map((v) => ({ slug: v.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = dataset();
  const v = d.members.find((x) => x.slug === slug);
  return v ? memberMetadata(v, d.scope.start) : {};
}

export default async function MemberPage({ params }: Props) {
  const { slug } = await params;
  const v = dataset().members.find((x) => x.slug === slug);
  if (!v) notFound();
  return <MemberContent member={v} />;
}
