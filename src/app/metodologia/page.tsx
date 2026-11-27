import type { Metadata } from "next";
import { METHODOLOGY, MethodologyContent } from "@/lib/content/pages/methodology";

export const metadata: Metadata = { ...METHODOLOGY, alternates: { canonical: "/metodologia" } };

export default function Methodology() {
  return <MethodologyContent />;
}
