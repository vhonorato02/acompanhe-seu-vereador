import type { Metadata } from "next";
import { START, StartContent } from "@/lib/content/start";
import { panorama } from "@/lib/data/dashboard";

export const metadata: Metadata = { title: START.title, description: START.description, alternates: { canonical: "/comecar" } };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Start({ searchParams }: Props) {
  const sp = await searchParams;
  const { members } = panorama().d;
  return <StartContent members={members} selected={members.find((v) => v.slug === sp.v)} />;
}
