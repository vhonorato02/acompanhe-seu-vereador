import type { Metadata } from "next";
import { TERMS, TermsContent } from "@/lib/content/pages/terms";

export const metadata: Metadata = { ...TERMS, alternates: { canonical: "/termos" } };

export default function Terms() {
  return <TermsContent />;
}
