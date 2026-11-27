import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import type { CouncilMember } from "@/lib/data/types";

export function MemberPortrait({ v, priority = false }: { v: CouncilMember; priority?: boolean }) {
  const role = v.role && v.role !== "Vereador" ? v.role : null;
  return (
    <Link href={`/vereadores/${v.slug}`} className="portrait">
      <ViewTransition name={`foto-${v.slug}`}>
        <div className="portrait-photo">
          {v.photo ? (
            <Image src={v.photo} alt="" fill sizes="(min-width: 52rem) 8rem, 30vw" priority={priority} />
          ) : null}
        </div>
      </ViewTransition>
      <div className="portrait-name">{v.name}</div>
      <div className="portrait-party">
        {v.party}
        {role ? `, ${role.toLowerCase()}` : ""}
      </div>
    </Link>
  );
}

export function Avatar({ v, size = 28 }: { v: Pick<CouncilMember, "name" | "photo">; size?: number }) {
  if (!v.photo) {
    const initials = v.name
      .split(/\s+/)
      .filter((p) => /^\p{Lu}/u.test(p))
      .slice(0, 2)
      .map((p) => p[0])
      .join("");
    return (
      <span className="avatar" style={{ width: size, height: size, display: "inline-grid", placeItems: "center", fontSize: size * 0.36, fontWeight: 750 }} aria-hidden="true">
        {initials}
      </span>
    );
  }
  return <Image className="avatar" src={v.photo} alt="" width={size} height={size} style={{ width: size, height: size }} />;
}
