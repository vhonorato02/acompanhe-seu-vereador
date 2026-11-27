import Link from "next/link";
import { Source } from "@/components/Source";
import { Icon } from "@/components/Icon";
import { Feed } from "@/components/Item";
import { Avatar } from "@/components/MemberPortrait";
import { SHORT_LABELS } from "@/lib/content/types";
import { context, byNeighborhood } from "@/lib/data/analysis";
import { RECIPIENTS, GROUPS } from "@/lib/data/extraction";
import { topic as topicBySlug } from "@/lib/data/topics";
import { searchRecords } from "@/lib/data/search";
import { countBy, listUrl, readFilters, paginate, filterParams, type Filters } from "@/lib/data/query";
import type { Dataset, LegislativeRecord } from "@/lib/data/types";
import { n, monthName } from "@/lib/format";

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
  const types = d.types.filter((t) => t.group === group);
  const f = readFilters(searchParams, new Set(types.map((t) => t.contract)), new Set(d.members.map((v) => v.slug)));
  const { page, ...filter } = f;
  const ctx = context(d);

  const result = searchRecords(records, filter.q ?? "", { ...filter, q: undefined }, ctx);
  const pageResult = paginate(result, page, PAGE_SIZE);
  const years = [...new Set(records.map((r) => r.year).filter((a): a is number => a !== null))].sort((a, b) => b - a);
  const author = d.members.find((v) => v.slug === filter.author);
  const neighborhoodName = filter.neighborhood ? neighborhoodNameOf(records, filter.neighborhood) : undefined;
  const untyped: Filters = { ...filter, type: undefined };
  const countByType = (type?: string) =>
    filter.q ? searchRecords(records, filter.q, { ...untyped, q: undefined, type }, ctx).length : countBy(records, { ...untyped, type }, ctx);
  const typesWithCount = types.map((t) => ({ t, c: countByType(t.contract) })).filter((x) => x.c > 0 || x.t.contract === filter.type);
  const coauthorName = filter.coauthor ? (d.members.find((v) => v.slug === filter.coauthor)?.name ?? filter.coauthor) : undefined;
  const groupName = filter.group ? (GROUPS.find((g) => g.slug === filter.group)?.name ?? filter.group) : undefined;
  const originName =
    filter.origin === "executivo"
      ? "Autoria do Poder Executivo"
      : filter.origin
        ? "Com vereador em exercício entre os autores"
        : undefined;
  const pubName = filter.pub ? `Publicadas em ${monthName(Number(filter.pub.slice(5, 7)), true)} de ${filter.pub.slice(0, 4)}` : undefined;

  return (
    <>
      <div className="prose">
        <h1>{title}</h1>
        {intro}
      </div>

      <form action={base} method="get" role="search" className="search">
        <label htmlFor="q" className="sr-only">
          Buscar
        </label>
        <div className="search-field">
          <Icon name="search" />
          <input id="q" name="q" type="search" defaultValue={filter.q ?? ""} placeholder="Buscar bairro, tema ou número" autoComplete="off" enterKeyHint="search" maxLength={120} />
          <HiddenFields filter={filter} except={["q"]} />
          <button type="submit">Buscar</button>
        </div>
      </form>

      <nav className="filter-bar" aria-label="Filtrar por tipo" style={{ marginTop: "1rem" }}>
        <Link className="chip" href={listUrl(base, { ...untyped })} aria-current={!filter.type ? "true" : undefined}>
          Todos <span className="count">{n(countByType(undefined))}</span>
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

      <div className="tags" style={{ marginTop: "0.25rem" }}>
        {author && (
          <Link className="chip active" href={listUrl(base, { ...filter, author: undefined })} aria-label={`Remover filtro: ${author.name}`}>
            <Avatar v={author} size={22} /> {author.name} <span aria-hidden="true">✕</span>
          </Link>
        )}
        {filter.year && (
          <Link className="chip active" href={listUrl(base, { ...filter, year: undefined, month: undefined })} aria-label={`Remover filtro: ${filter.year}`}>
            {filter.year} <span aria-hidden="true">✕</span>
          </Link>
        )}
        {filter.month && (
          <Link className="chip active" href={listUrl(base, { ...filter, month: undefined })} aria-label={`Remover filtro: ${monthName(filter.month, true)}`}>
            {monthName(filter.month, true)} <span aria-hidden="true">✕</span>
          </Link>
        )}
        {filter.coauthor && coauthorName && (
          <Link className="chip active" href={listUrl(base, { ...filter, coauthor: undefined })} aria-label={`Remover filtro: junto com ${coauthorName}`}>
            junto com {coauthorName} <span aria-hidden="true">✕</span>
          </Link>
        )}
        {filter.topic && (
          <Link className="chip active" href={listUrl(base, { ...filter, topic: undefined })} aria-label={`Remover filtro: Assunto: ${topicBySlug(filter.topic)?.name ?? filter.topic}`}>
            Assunto: {topicBySlug(filter.topic)?.name ?? filter.topic} <span aria-hidden="true">✕</span>
          </Link>
        )}
        {filter.neighborhood && (
          <Link className="chip active" href={listUrl(base, { ...filter, neighborhood: undefined })} aria-label={`Remover filtro: Bairro: ${neighborhoodName ?? filter.neighborhood}`}>
            Bairro: {neighborhoodName ?? filter.neighborhood} <span aria-hidden="true">✕</span>
          </Link>
        )}
        {filter.group && groupName && (
          <Link className="chip active" href={listUrl(base, { ...filter, group: undefined })} aria-label={`Remover filtro: ${groupName}`}>
            {groupName} <span aria-hidden="true">✕</span>
          </Link>
        )}
        {filter.recipient && (
          <Link className="chip active" href={listUrl(base, { ...filter, recipient: undefined })} aria-label={`Remover filtro: Pedido a: ${recipientName(filter.recipient)}`}>
            Pedido a: {recipientName(filter.recipient)} <span aria-hidden="true">✕</span>
          </Link>
        )}
        {filter.joint && (
          <Link className="chip active" href={listUrl(base, { ...filter, joint: undefined })} aria-label="Remover filtro: Assinadas por mais de um vereador">
            Assinadas por mais de um vereador <span aria-hidden="true">✕</span>
          </Link>
        )}
        {originName && (
          <Link className="chip active" href={listUrl(base, { ...filter, origin: undefined })} aria-label={`Remover filtro: ${originName}`}>
            {originName} <span aria-hidden="true">✕</span>
          </Link>
        )}
        {filter.law && (
          <Link className="chip active" href={listUrl(base, { ...filter, law: undefined })} aria-label="Remover filtro: Citados como origem de uma lei">
            Citados como origem de uma lei <span aria-hidden="true">✕</span>
          </Link>
        )}
        {pubName && (
          <Link className="chip active" href={listUrl(base, { ...filter, pub: undefined })} aria-label={`Remover filtro: ${pubName}`}>
            {pubName} <span aria-hidden="true">✕</span>
          </Link>
        )}
      </div>

      <details className="more-filters">
        <summary>
          <Icon name="filter" size={18} /> Mais filtros
        </summary>
        <form className="filter-form" action={base} method="get">
          <HiddenFields filter={filter} except={group === "proposal" ? ["ano", "autor"] : ["ano"]} />
          <div>
            <label htmlFor="ano">Ano do número</label>
            <select id="ano" name="ano" defaultValue={filter.year ? String(filter.year) : ""}>
              <option value="">Todos</option>
              {years.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          {group === "proposal" && (
            <div>
              <label htmlFor="autor">Vereador</label>
              <select id="autor" name="autor" defaultValue={filter.author ?? ""}>
                <option value="">Todos</option>
                {d.members.map((v) => (
                  <option key={v.slug} value={v.slug}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <button type="submit">Aplicar</button>
          </div>
        </form>
      </details>

      <p className="result-count" aria-live="polite">
        <strong>{n(pageResult.total)}</strong> {pageResult.total === 1 ? "resultado" : "resultados"}
        {Object.values(filter).some((x) => x !== undefined) && (
          <>
            {" "}
            <Link href={base} className="small">
              Limpar filtros
            </Link>
          </>
        )}
      </p>

      {pageResult.items.length > 0 ? (
        <Feed items={pageResult.items} members={d.members} />
      ) : (
        <p className="note">
          Nada encontrado com esses filtros. Tente outra palavra, tire um filtro ou procure pelo número com ano, como 2398/2026.
        </p>
      )}

      {pageResult.totalPages > 1 && (
        <nav className="pagination" aria-label="Paginação">
          {pageResult.page > 1 ? (
            <Link className="button secondary" href={listUrl(base, filter, pageResult.page - 1)}>
              Anteriores
            </Link>
          ) : (
            <span />
          )}
          <span className="small soft">
            Página {pageResult.page} de {pageResult.totalPages}
          </span>
          {pageResult.page < pageResult.totalPages ? (
            <Link className="button" href={listUrl(base, filter, pageResult.page + 1)}>
              Mais resultados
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
  return RECIPIENTS.find((x) => x.slug === slug)?.name ?? (slug === "outros" ? "outros destinatários" : slug);
}

function neighborhoodNameOf(records: readonly LegislativeRecord[], slug: string): string | undefined {
  return byNeighborhood(records, {}, 1).find((b) => b.slug === slug)?.name;
}
