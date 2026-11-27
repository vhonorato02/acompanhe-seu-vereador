import type { Metadata } from "next";
import { COMPARE, COMPARE_MAX, CompareContent } from "@/lib/content/pages/compare";
import { panorama } from "@/lib/data/dashboard";

export const metadata: Metadata = {
  ...COMPARE,
  alternates: { canonical: "/comparar" },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Compare({ searchParams }: Props) {
  const sp = await searchParams;
  const valid = new Set(panorama().d.members.map((v) => v.slug));
  const selected = [...new Set(([] as string[]).concat(sp.v ?? []).filter((s) => valid.has(s)))].slice(0, COMPARE_MAX);
  return <CompareContent selected={selected} />;
}
