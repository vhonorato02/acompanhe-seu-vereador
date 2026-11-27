import type { Metadata } from "next";
import { CORRECTIONS, CorrectionsContent } from "@/lib/content/pages/corrections";

export const metadata: Metadata = { ...CORRECTIONS, alternates: { canonical: "/correcoes" } };

export default function Corrections() {
  return <CorrectionsContent />;
}
