import Link from "next/link";
import type { MonthlyCount } from "@/lib/data/analysis";
import { GROUPS } from "@/lib/content/categories";
import { CHART } from "@/lib/content/charts";
import type { RecordGroup } from "@/lib/data/extraction";
import { n, monthName } from "@/lib/format";

export const GROUP_COLOR: Record<RecordGroup, string> = {
  pedidos: "var(--g1)",
  projetos: "var(--g2)",
  homenagens: "var(--g3)",
  camara: "var(--g4)",
};

function pct(part: number, whole: number) {
  return whole === 0 ? 0 : (part / whole) * 100;
}

function monthLabel(month: string, long = false) {
  const [year = "", m = ""] = month.split("-");
  const name = monthName(Number(m), long);
  return long ? CHART.monthOf(name, year) : name;
}

export function ColumnChart({
  data,
  stacked = false,
  href,
  title,
  annotations = {},
  height = 160,
  maxScale,
}: {
  data: MonthlyCount[];
  stacked?: boolean;
  href?: (month: string) => string;
  title: string;
  annotations?: Record<string, string>;
  height?: number;
  maxScale?: number;
}) {
  const max = maxScale ?? Math.max(1, ...data.map((d) => d.total));
  const annotated = data.some((d) => annotations[d.month]);
  return (
    <figure className="chart">
      <div className="columns" style={{ height }} role="list" aria-label={title}>
        {data.map((d) => {
          const note = annotations[d.month];
          const label = `${monthLabel(d.month, true)}: ${n(d.total)} ${CHART.proposals(d.total)}${note ? `, ${note}` : ""}`;
          const content = (
            <>
              <span className="col-stack" style={{ height: `${pct(d.total, max)}%` }}>
                {stacked
                  ? GROUPS.map((g) =>
                      d.byGroup[g.slug] > 0 ? (
                        <span key={g.slug} className="seg" style={{ flexGrow: d.byGroup[g.slug], background: GROUP_COLOR[g.slug] }} />
                      ) : null,
                    )
                  : <span className="seg" style={{ flexGrow: 1, background: "var(--g1)" }} />}
              </span>
              {note && <span className="col-note" aria-hidden="true">{CHART.batchMark}</span>}
              <span className="tooltip" aria-hidden="true">
                <strong>{n(d.total)}</strong> {CHART.in} {monthLabel(d.month, true)}
              </span>
            </>
          );
          return href && d.total > 0 ? (
            <Link key={d.month} href={href(d.month)} className="col" role="listitem" aria-label={label}>
              {content}
            </Link>
          ) : (
            <span key={d.month} className="col" role="listitem" aria-label={label}>
              {content}
            </span>
          );
        })}
      </div>
      <div className="col-axis" aria-hidden="true">
        {data.map((d) => {
          const m = Number(d.month.slice(5, 7));
          return <span key={d.month}>{m === 1 ? d.month.slice(0, 4) : m % 3 === 1 ? monthName(m) : ""}</span>;
        })}
      </div>
      {stacked && <Legend />}
      <DataTable
        title={title}
        columns={[CHART.month, CHART.total, ...(stacked ? GROUPS.map((g) => g.name) : []), ...(annotated ? [CHART.remark] : [])]}
        rows={data.map((d) => [
          monthLabel(d.month, true),
          d.total,
          ...(stacked ? GROUPS.map((g) => d.byGroup[g.slug]) : []),
          ...(annotated ? [annotations[d.month] ?? ""] : []),
        ])}
      />
    </figure>
  );
}

export function Legend() {
  return (
    <ul className="legend">
      {GROUPS.map((g) => (
        <li key={g.slug}>
          <span className="swatch" style={{ background: GROUP_COLOR[g.slug] }} aria-hidden="true" />
          {g.name}
        </li>
      ))}
    </ul>
  );
}

export function Proportion({
  parts,
  href,
}: {
  parts: Array<{ slug: RecordGroup; name: string; n: number }>;
  href?: (slug: RecordGroup) => string;
}) {
  const total = parts.reduce((a, p) => a + p.n, 0);
  const visible = parts.filter((p) => p.n > 0);
  return (
    <figure className="chart">
      <div className="ratio" aria-hidden="true">
        {visible.map((p) => (
          <span key={p.slug} style={{ flexGrow: p.n, background: GROUP_COLOR[p.slug] }} />
        ))}
      </div>
      <ul className="ratio-labels">
        {visible.map((p) => {
          const body = (
            <>
              <span className="swatch" style={{ background: GROUP_COLOR[p.slug] }} aria-hidden="true" />
              <span className="pr-name">{p.name}</span>
              <span className="pr-num">
                {n(p.n)} <span className="soft">({pct(p.n, total) < 1 ? CHART.lessThanOne : `${Math.round(pct(p.n, total))}%`})</span>
              </span>
            </>
          );
          return <li key={p.slug}>{href ? <Link href={href(p.slug)}>{body}</Link> : body}</li>;
        })}
      </ul>
      <p className="small soft">{CHART.ofTotal(total)}</p>
    </figure>
  );
}

export function BarChart({
  items,
  title,
  max: fixedMax,
  unit = "",
  reference,
  referenceLabel,
  visible,
  twoColumns = false,
}: {
  items: Array<{ key: string; name: string; n: number; href?: string; note?: string; ref?: number }>;
  title: string;
  max?: number;
  unit?: string;
  reference?: boolean;
  referenceLabel?: string;
  visible?: number;
  twoColumns?: boolean;
}) {
  const max = fixedMax ?? Math.max(1, ...items.map((i) => Math.max(i.n, i.ref ?? 0)));
  return (
    <figure className="chart">
      {(() => {
        const line = (i: (typeof items)[number]) => {
          const body = (
            <>
              <span className="b-name">
                {i.name}
                {i.note && <small>{i.note}</small>}
              </span>
              <span className="b-num">
                {n(i.n)}
                {unit}
              </span>
              <span className="b-track" aria-hidden="true">
                <span className="b-value" style={{ width: `${Math.max(1, pct(i.n, max))}%` }} />
                {reference && i.ref !== undefined && <span className="b-ref" style={{ left: `${pct(i.ref, max)}%` }} />}
              </span>
            </>
          );
          return <li key={i.key}>{i.href ? <Link href={i.href}>{body}</Link> : <div>{body}</div>}</li>;
        };
        const k = visible && items.length > visible + 1 ? visible : items.length;
        return (
          <>
            <ul className={twoColumns ? "bars two-up" : "bars"} aria-label={title}>
              {items.slice(0, k).map(line)}
            </ul>
            {k < items.length && (
              <details className="more-bars">
                <summary>{CHART.showMore(items.length - k)}</summary>
                <ul className="bars">{items.slice(k).map(line)}</ul>
              </details>
            )}
          </>
        );
      })()}
      {reference && referenceLabel && (
        <p className="legend-ref small soft">
          <span className="b-ref-swatch" aria-hidden="true" /> {referenceLabel}
        </p>
      )}
    </figure>
  );
}

export function Sparkline({ values, height = 28 }: { values: number[]; height?: number }) {
  const max = Math.max(1, ...values);
  return (
    <span className="sparkline" style={{ height }} aria-hidden="true">
      {values.map((v, i) => (
        <span key={i} style={{ height: `${Math.max(4, pct(v, max))}%` }} />
      ))}
    </span>
  );
}

export function DataTable({ title, columns, rows }: { title: string; columns: string[]; rows: Array<Array<string | number>> }) {
  return (
    <details className="as-table">
      <summary>{CHART.asTable}</summary>
      <div className="table-scroll" tabIndex={0} role="region" aria-label={title}>
        <table className="data-table">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((l, i) => (
              <tr key={i}>
                {l.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{typeof c === "number" ? n(c) : c}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
