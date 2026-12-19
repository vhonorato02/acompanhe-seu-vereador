import Link from "next/link";
import { Icon } from "./Icon";
import { Avatar } from "./MemberPortrait";
import { ShareRecord } from "./ShareRecord";
import { CARD } from "@/lib/content/card";
import { MEMBER_ALIASES } from "@/lib/content/aliases";
import { displayLabel, recordTitle } from "@/lib/content/types";
import { UI } from "@/lib/content/ui";
import { normalizeText } from "@/lib/data/derive";
import { splitMention } from "@/lib/data/mention";
import { collectionDay, shortDate } from "@/lib/format";
import type { EnactedMeasure, LegislativeRecord, CouncilMember } from "@/lib/data/types";

export function Item({ r, bySlug, mark }: { r: LegislativeRecord; bySlug: ReadonlyMap<string, CouncilMember>; mark?: string }) {
  const members = r.memberAuthors.map((s) => bySlug.get(s)).filter((v): v is CouncilMember => v !== undefined);

  const known = new Set(members.flatMap((v) => [v.name, ...(MEMBER_ALIASES[v.slug] ?? [])].map(normalizeText)));
  const others = r.authors.filter((a) => !known.has(normalizeText(a)));
  const title = recordTitle(r.type, r.number, r.year, r.title);
  const summary = r.summary ? displayLabel(r.summary) : UI.noSummary;
  const also = (r as Partial<EnactedMeasure>).alsoPublished ?? [];
  const source = CARD.provenance(r.id, r.card && collectionDay(r.card.collectedAt));
  const outcome = r.card?.law ? `${r.card.outcome}: ${r.card.law.title}.` : r.card?.outcome;
  return (
    <article className="item">
      <div className="item-header">
        <a className="item-name" href={r.link}>
          {title}
          <Icon name="external" size={14} />
        </a>
        <time className="item-date" dateTime={r.publishedAt.replace(" ", "T")}>
          {CARD.published} {shortDate(r.publishedAt)}
        </time>
      </div>
      {r.card?.subject && <p className="item-subject">{r.card.subject}</p>}
      <p className="item-summary">
        {r.summary ? (
          splitMention(summary, mark).map((part, k) => (k % 2 ? <mark key={k}>{part}</mark> : part))
        ) : (
          <span className="soft">{UI.noSummary}</span>
        )}
      </p>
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
      {r.card && (
        <p className="item-outcome">
          {r.card.law ? (
            <>
              {r.card.outcome}: <a href={r.card.law.link}>{r.card.law.title}</a>
            </>
          ) : (
            r.card.outcome
          )}
          {r.card.relation && ` ${r.card.relation}`}
        </p>
      )}
      <p className="item-provenance">
        <span>{source}</span>
        {also.map((a) => (
          <a key={a.id} href={a.link}>
            {CARD.alsoPublished}
          </a>
        ))}
        <ShareRecord title={title} text={CARD.share(summary, shortDate(r.publishedAt), outcome, source)} url={r.link} />
      </p>
    </article>
  );
}

export function Feed({ items, members, mark }: { items: readonly LegislativeRecord[]; members: readonly CouncilMember[]; mark?: string }) {
  const bySlug = new Map(members.map((v) => [v.slug, v]));
  return (
    <ul className="feed">
      {items.map((r) => (
        <li key={`${r.type}-${r.id}`}>
          <Item r={r} bySlug={bySlug} mark={mark} />
        </li>
      ))}
    </ul>
  );
}
