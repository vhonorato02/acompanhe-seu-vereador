import type { Metadata } from "next";
import { HomeContent } from "@/lib/content/pages/home";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return <HomeContent />;
}
