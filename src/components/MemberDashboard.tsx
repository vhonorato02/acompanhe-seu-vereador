"use client";

import Link from "next/link";
import { useState } from "react";
import { listUrl } from "@/lib/data/query";
import type { YearRange } from "@/lib/data/profile";
import { MEMBER_DASHBOARD } from "@/lib/content/member-dashboard";
import { n, monthName } from "@/lib/format";

export function MemberDashboard({
  slug,
  name,
  windows,
  labels,
  explanations,
  batches = {},
}: {
  slug: string;
  name: string;
  windows: YearRange[];
  labels: Record<string, string>;
  explanations: Record<string, string>;
  batches?: Record<number, string>;
}) {
  const years = windows.filter((r) => r.year !== null);
  const [selected, setSelected] = useState<number | null>(years.at(-1)?.year ?? null);
  const current = windows.find((r) => r.year === selected) ?? windows[windows.length - 1];
  if (!current) return null;
  const f = selected === null ? { author: slug } : { author: slug, year: selected };
  const maxType = Math.max(1, ...current.byType.map((t) => t.n));
  const maxMonth = Math.max(1, ...current.byMonth);

  return (
    <section aria-labelledby="dashboard-title">
      <h2 id="dashboard-title" className="space-bottom">
        {MEMBER_DASHBOARD.title}
      </h2>
      <div className="segmented" role="group" aria-label={MEMBER_DASHBOARD.period}>
        {years.map((r) => (
          <button key={r.year} type="button" aria-pressed={selected === r.year} onClick={() => setSelected(r.year)}>
            {r.year}
          </button>
        ))}
        <button type="button" aria-pressed={selected === null} onClick={() => setSelected(null)}>
          {MEMBER_DASHBOARD.all}
        </button>
      </div>

      <div className="panel-grid">
        <div className="panel">
        <p className="total-line">
          <Link href={listUrl("/proposicoes", f)}>{n(current.total)}</Link> {MEMBER_DASHBOARD.total(current.total, selected)}
        </p>

        {selected === null && (
          <p className="small soft space-top-sm">{MEMBER_DASHBOARD.pickYear}</p>
        )}
        {selected !== null && (
          <>
            <div className="months" role="list" aria-label={MEMBER_DASHBOARD.byMonth(selected)}>
              {current.byMonth.map((c, i) => {
                const month = i + 1;
                const height = `${Math.round((c / maxMonth) * 100)}%`;
                const label = MEMBER_DASHBOARD.month(monthName(month, true), n(c), c);
                return c > 0 ? (
                  <Link key={month} role="listitem" className="month" href={listUrl("/proposicoes", { ...f, month })} aria-label={label}>
                    <span className="bar" style={{ height }} />
                  </Link>
                ) : (
                  <span key={month} role="listitem" className="month empty" aria-label={label}>
                    <span className="bar" style={{ height: "3px" }} />
                  </span>
                );
              })}
            </div>
            <div className="month-labels" aria-hidden="true">
              {current.byMonth.map((_, i) => (
                <span key={i}>{monthName(i + 1).slice(0, 1).toUpperCase()}</span>
              ))}
            </div>
            <p className="small soft space-top-xs">{MEMBER_DASHBOARD.monthHint}</p>
            {batches[selected] && <p className="small soft">{batches[selected]}</p>}
          </>
        )}
      </div>

      <div className="panel">
        <h3>{MEMBER_DASHBOARD.byType}</h3>
        <ul className="composition">
          {current.byType.map((t) => (
            <li key={t.type}>
              <Link href={listUrl("/proposicoes", { ...f, type: t.type })}>
                <span className="label">
                  {labels[t.type] ?? t.type}
                  {explanations[t.type] && <small>{explanations[t.type]}</small>}
                </span>
                <span className="num">{n(t.n)}</span>
                <span className="trail" aria-hidden="true">
                  <span style={{ width: `${Math.max(2, Math.round((t.n / maxType) * 100))}%` }} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {current.byType.length === 0 && <p className="soft">{MEMBER_DASHBOARD.empty}</p>}
      </div>
      </div>
    </section>
  );
}
