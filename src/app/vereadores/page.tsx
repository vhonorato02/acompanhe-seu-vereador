import type { Metadata } from "next";
import { MEMBERS, MembersContent } from "@/lib/content/pages/members";

export const metadata: Metadata = {
  ...MEMBERS,
  alternates: { canonical: "/vereadores" },
};

export default function Members() {
  return <MembersContent />;
}
