import type { Metadata } from "next";
import { DATA, DataContent } from "@/lib/content/pages/data";
import { dataset } from "@/lib/data/load";

export const metadata: Metadata = { ...DATA, alternates: { canonical: "/dados" } };

export default function Data() {
  return <DataContent data={dataset()} />;
}
