import { SITE } from "@/lib/site";

export function Contact({ subject }: { subject: string }) {
  return <a href={`mailto:${SITE.contactEmail}?subject=${encodeURIComponent(subject)}`}>{SITE.contactEmail}</a>;
}
