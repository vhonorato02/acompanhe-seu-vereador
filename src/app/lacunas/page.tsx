import type { Metadata } from "next";
import { GAPS, GapsContent } from "@/lib/content/gaps";
import { panorama } from "@/lib/data/dashboard";

export const metadata: Metadata = { ...GAPS, alternates: { canonical: "/lacunas" } };

export default function Gaps() {
  const { d } = panorama();
  return <GapsContent records={d.proposals} members={d.members} />;
}
