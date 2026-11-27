import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NeighborhoodContent, neighborhoodMetadata } from "@/lib/content/pages/neighborhoods";
import { panorama } from "@/lib/data/dashboard";

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => panorama().neighborhoods.find((x) => x.slug === slug);

export function generateStaticParams() {
  return panorama().neighborhoods.map((b) => ({ slug: b.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = find((await params).slug);
  return b ? { ...neighborhoodMetadata(b, panorama().d.scope.start), alternates: { canonical: `/bairros/${b.slug}` } } : {};
}

export default async function NeighborhoodPage({ params }: Props) {
  const b = find((await params).slug);
  if (!b) notFound();
  return <NeighborhoodContent neighborhood={b} />;
}
