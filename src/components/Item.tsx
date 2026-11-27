import Link from "next/link";
import { Icon } from "./Icon";
import { Avatar } from "./MemberPortrait";
import { MEMBER_ALIASES } from "@/lib/content/aliases";
import { displayLabel, recordTitle } from "@/lib/content/types";
import { UI } from "@/lib/content/ui";
import { normalizeText } from "@/lib/data/derive";
import { shortDate } from "@/lib/format";
import type { LegislativeRecord, CouncilMember } from "@/lib/data/types";

export function Item({ r, bySlug }: { r: LegislativeRecord; bySlug: ReadonlyMap<string, CouncilMember> }) {
  const members = r.memberAuthors.map((s) => bySlug.get(s)).filter((v): v is CouncilMember => v !== undefined);

  const known = new Set(members.flatMap((v) => [v.name, ...(MEMBER_ALIASES[v.slug] ?? [])].map(normalizeText)));
  const others = r.authors.filter((a) => !known.has(normalizeText(a)));
  return (
    <article className="item">
      <div className="item-header">
        <a className="item-name" href={r.link}>
          {recordTitle(r.type, r.number, r.year, r.title)}
          <Icon name="external" size={14} />
        </a>
        <time className="item-date" dateTime={r.publishedAt.replace(" ", "T")}>
          {shortDate(r.publishedAt)}
        </time>
      </div>
      <p className="item-summary">{r.summary ? displayLabel(r.summary) : <span className="soft">{UI.noSummary}</span>}</p>
      <div className="item-footer">
        {members.length > 0 && (
          <span className="avatars">
            {members.slice(0, 4).map((v) => (
              <Avatar key={v.slug} v={v} />
            ))}
          </span>
        )}
        <span>
          {members.map((v, i) => (
            <span key={v.slug}>
              {i > 0 && (i === members.length - 1 && others.length === 0 ? UI.and : ", ")}
              <Link href={`/vereadores/${v.slug}`}>{v.name}</Link>
            </span>
          ))}
          {others.length > 0 && (
            <span>
              {members.length > 0 && (others.length === 1 ? UI.and : ", ")}
              {others.join(", ")}
            </span>
          )}
        </span>
      </div>
    </article>
  );
}

export function Feed({ items, members }: { items: readonly LegislativeRecord[]; members: readonly CouncilMember[] }) {
  const bySlug = new Map(members.map((v) => [v.slug, v]));
  return (
    <ul className="feed">
      {items.map((r) => (
        <li key={`${r.type}-${r.id}`}>
          <Item r={r} bySlug={bySlug} />
        </li>
      ))}
    </ul>
  );
}
