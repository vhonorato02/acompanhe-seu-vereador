import type { Metadata } from "next";
import { GAPS, GapsContent } from "@/lib/content/gaps";
import { panorama } from "@/lib/data/dashboard";

export const metadata: Metadata = { ...GAPS, alternates: { canonical: "/lacunas" } };

export default function Gaps() {
  return <GapsContent requests={panorama().requests} />;
}
