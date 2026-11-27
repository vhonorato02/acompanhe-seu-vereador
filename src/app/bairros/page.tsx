import type { Metadata } from "next";
import { NEIGHBORHOODS, NeighborhoodsContent } from "@/lib/content/pages/neighborhoods";

export const metadata: Metadata = {
  ...NEIGHBORHOODS,
  alternates: { canonical: "/bairros" },
};

export default function Neighborhoods() {
  return <NeighborhoodsContent />;
}
