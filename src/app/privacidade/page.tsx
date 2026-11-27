import type { Metadata } from "next";
import { PRIVACY, PrivacyContent } from "@/lib/content/pages/privacy";

export const metadata: Metadata = { ...PRIVACY, alternates: { canonical: "/privacidade" } };

export default function Privacy() {
  return <PrivacyContent />;
}
