import type { Metadata } from "next";
import { HOW_IT_WORKS, HowItWorksContent } from "@/lib/content/pages/how-it-works";
import { dataset } from "@/lib/data/load";

export const metadata: Metadata = { ...HOW_IT_WORKS, alternates: { canonical: "/como-funciona" } };

export default function HowItWorks() {
  return <HowItWorksContent types={dataset().types} />;
}
