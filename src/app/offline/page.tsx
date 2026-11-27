import type { Metadata } from "next";
import { OFFLINE, OfflineContent } from "@/lib/content/pages/system";

export const metadata: Metadata = {
  ...OFFLINE,
  robots: { index: false },
};

export default function Offline() {
  return <OfflineContent />;
}
