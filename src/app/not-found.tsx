import type { Metadata } from "next";
import { NOT_FOUND, NotFoundContent } from "@/lib/content/pages/system";

export const metadata: Metadata = {
  ...NOT_FOUND,
  robots: { index: false },
};

export default function NotFound() {
  return <NotFoundContent />;
}
