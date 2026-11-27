import type { Metadata } from "next";
import { ABOUT, AboutContent } from "@/lib/content/pages/about";

export const metadata: Metadata = { ...ABOUT, alternates: { canonical: "/sobre" } };

export default function About() {
  return <AboutContent />;
}
