import Link from "next/link";
import { Source } from "@/lib/content/source";
import { Icon } from "@/components/Icon";
import { Feed } from "@/components/Item";
import { Avatar } from "@/components/MemberPortrait";
import { SHORT_LABELS } from "@/lib/content/types";
import { context, byNeighborhood } from "@/lib/data/analysis";
import { GROUPS, RECIPIENTS } from "@/lib/content/categories";
import { topic as topicBySlug } from "@/lib/content/topics";
import { referenceYear } from "@/lib/data/derive";
import { searchRecords } from "@/lib/data/search";
import { countBy, listUrl, readFilters, paginate, filterParams, type Filters } from "@/lib/data/query";
import type { Dataset, LegislativeRecord } from "@/lib/data/types";
import { EmptyResults, LISTING } from "@/lib/content/listing";
import { n, monthName } from "@/lib/format";
import { QUERY_MAX_LENGTH } from "@/lib/data/limits";

const PAGE_SIZE = 30;
type Base = "/proposicoes" | "/normas";

export function RecordListPage({
  d,
  base,
  title,
  records,
  group,
  searchParams,
  intro,
}: {
  d: Dataset;
  base: Base;
  title: string;
  records: readonly LegislativeRecord[];
  group: "proposal" | "measure";
  searchParams: Record<string, string | string[] | undefined>;
  intro: React.ReactNode;
}) {
  const size = (contract: string) => records.filter((r) => r.type === contract).length;
  const types = d.types
    .filter((t) => t.group === group)
    .map((t) => ({ t, total: size(t.contract) }))
    .sort((a, b) => b.total - a.total)
    .map(({ t }) => t);
  const f = readFilters(searchParams, new Set(types.map((t) => t.contract)), new Set(d.members.map((v) => v.slug)));
  const { page, ...filter } = f;
  const ctx = context(d);

  const result = searchRecords(records, filter.q ?? "", { ...filter, q: undefined }, ctx);
  const pageResult = paginate(result, page, PAGE_SIZE);
  const years = [...new Set(records.map(referenceYear))].sort((a, b) => b - a);
  const author = d.members.find((v) => v.slug === filter.author);
  const neighborhoodName = filter.neighborhood ? neighborhoodNameOf(records, filter.neighborhood) : undefined;
  const untyped: Filters = { ...filter, type: undefined };
  const countByType = (type?: string) =>
    filter.q ? searchRecords(records, filter.q, { ...untyped, q: undefined, type }, ctx).length : countBy(records, { ...untyped, type }, ctx);
  const typesWithCount = types.map((t) => ({ t, c: countByType(t.contract) })).filter((x) => x.c > 0 || x.t.contract === filter.type);
  const coauthorName = filter.coauthor ? (d.members.find((v) => v.slug === filter.coauthor)?.name ?? filter.coauthor) : undefined;
  const groupName = filter.group ? (GROUPS.find((g) => g.slug === filter.group)?.name ?? filter.group) : undefined;
  const originName = filter.origin === "executivo" ? LISTING.executive : filter.origin ? LISTING.memberAuthored : undefined;
  const topicName = filter.topic ? (topicBySlug(filter.topic)?.name ?? filter.topic) : undefined;
  const chips = [
    filter.year && { key: "year", label: String(filter.year), href: listUrl(base, { ...filter, year: undefined, month: undefined }) },
    filter.month && { key: "month", label: monthName(filter.month, true), href: listUrl(base, { ...filter, month: undefined }) },
    coauthorName && { key: "coauthor", label: LISTING.coauthor(coauthorName), href: listUrl(base, { ...filter, coauthor: undefined }) },
    topicName && { key: "topic", label: LISTING.topic(topicName), href: listUrl(base, { ...filter, topic: undefined }) },
    filter.neighborhood && {
      key: "neighborhood",
      label: LISTING.neighborhood(neighborhoodName ?? filter.neighborhood),
      href: listUrl(base, { ...filter, neighborhood: undefined }),
    },
    groupName && { key: "group", label: groupName, href: listUrl(base, { ...filter, group: undefined }) },
    filter.recipient && {
      key: "recipient",
      label: LISTING.recipient(recipientName(filter.recipient)),
      href: listUrl(base, { ...filter, recipient: undefined }),
    },
    filter.joint && { key: "joint", label: LISTING.joint, href: listUrl(base, { ...filter, joint: undefined }) },
    originName && { key: "origin", label: originName, href: listUrl(base, { ...filter, origin: undefined }) },
    filter.law && { key: "law", label: LISTING.law, href: listUrl(base, { ...filter, law: undefined }) },
    filter.pub && { key: "pub", label: LISTING.published(filter.pub), href: listUrl(base, { ...filter, pub: undefined }) },
  ].filter((c): c is { key: string; label: string; href: string } => Boolean(c));

  return (
    <>
      <div className="prose">
        <h1>{title}</h1>
        {intro}
      </div>

      <form action={base} method="get" role="search" className="search">
        <label htmlFor="q" className="sr-only">
          {LISTING.search}
        </label>
        <div className="search-field">
          <Icon name="search" />
          <input id="q" name="q" type="search" defaultValue={filter.q ?? ""} placeholder={LISTING.searchPlaceholder} autoComplete="off" enterKeyHint="search" maxLength={QUERY_MAX_LENGTH} />
          <HiddenFields filter={filter} except={["q"]} />
          <button type="submit">{LISTING.search}</button>
        </div>
      </form>

      <nav className="filter-bar space-top" aria-label={LISTING.byType}>
        <Link className="chip" href={listUrl(base, { ...untyped })} aria-current={!filter.type ? "true" : undefined}>
          {LISTING.all} <span className="count">{n(countByType(undefined))}</span>
        </Link>
        {typesWithCount.map(({ t, c }) => (
          <Link
            key={t.contract}
            className="chip"
            href={listUrl(base, { ...untyped, type: t.contract })}
            aria-current={filter.type === t.contract ? "true" : undefined}
          >
            {SHORT_LABELS[t.contract] ?? t.title} <span className="count">{n(c)}</span>
          </Link>
        ))}
      </nav>

      <div className="tags tight">
        {author && (
          <Link className="chip active" href={listUrl(base, { ...filter, author: undefined })} aria-label={LISTING.removeFilter(author.name)}>
            <Avatar v={author} size={22} /> {author.name} <span aria-hidden="true">✕</span>
          </Link>
        )}
        {chips.map((c) => (
          <Link key={c.key} className="chip active" href={c.href} aria-label={LISTING.removeFilter(c.label)}>
            {c.label} <span aria-hidden="true">✕</span>
          </Link>
        ))}
      </div>

      <details className="more-filters">
        <summary>
          <Icon name="filter" size={18} /> {LISTING.moreFilters}
        </summary>
        <form className="filter-form" action={base} method="get">
          <HiddenFields filter={filter} except={group === "proposal" ? ["ano", "autor"] : ["ano"]} />
          <div>
            <label htmlFor="ano">{LISTING.year}</label>
            <select id="ano" name="ano" defaultValue={filter.year ? String(filter.year) : ""}>
              <option value="">{LISTING.all}</option>
              {years.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          {group === "proposal" && (
            <div>
              <label htmlFor="autor">{LISTING.member}</label>
              <select id="autor" name="autor" defaultValue={filter.author ?? ""}>
                <option value="">{LISTING.all}</option>
                {d.members.map((v) => (
                  <option key={v.slug} value={v.slug}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <button type="submit">{LISTING.apply}</button>
          </div>
        </form>
      </details>

      <p className="result-count" aria-live="polite">
        <strong>{n(pageResult.total)}</strong> {LISTING.results(pageResult.total)}
        {Object.values(filter).some((x) => x !== undefined) && (
          <>
            {" "}
            <Link href={base} className="small">
              {LISTING.clear}
            </Link>
          </>
        )}
      </p>

      {pageResult.items.length > 0 ? (
        <Feed items={pageResult.items} members={d.members} />
      ) : (
        <EmptyResults />
      )}

      {pageResult.totalPages > 1 && (
        <nav className="pagination" aria-label={LISTING.pagination}>
          {pageResult.page > 1 ? (
            <Link className="button secondary" href={listUrl(base, filter, pageResult.page - 1)}>
              {LISTING.previous}
            </Link>
          ) : (
            <span />
          )}
          <span className="small soft">{LISTING.page(pageResult.page, pageResult.totalPages)}</span>
          {pageResult.page < pageResult.totalPages ? (
            <Link className="button" href={listUrl(base, filter, pageResult.page + 1)}>
              {LISTING.next}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
      <Source d={d} />
    </>
  );
}

function HiddenFields({ filter, except }: { filter: Filters; except: readonly string[] }) {
  return (
    <>
      {filterParams(filter)
        .filter(([k]) => !except.includes(k))
        .map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
    </>
  );
}

function recipientName(slug: string): string {
  return RECIPIENTS.find((x) => x.slug === slug)?.name ?? (slug === "outros" ? LISTING.otherRecipients : slug);
}

function neighborhoodNameOf(records: readonly LegislativeRecord[], slug: string): string | undefined {
  return byNeighborhood(records, {}, 1).find((b) => b.slug === slug)?.name;
}
