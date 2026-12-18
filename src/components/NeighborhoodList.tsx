"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "./Icon";
import { NEIGHBORHOOD_LIST, NoNeighborhood } from "@/lib/content/neighborhood-list";
import { n } from "@/lib/format";
import { QUERY_MAX_LENGTH } from "@/lib/data/limits";

function norm(s: string) {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function NeighborhoodList({ neighborhoods, min }: { neighborhoods: ReadonlyArray<{ slug: string; name: string; n: number; validated?: boolean }>; min: number }) {
  const [q, setQ] = useState("");
  const [order, setOrder] = useState<"citacoes" | "az">("citacoes");

  const list = useMemo(() => {
    const t = norm(q.trim());
    const f = t ? neighborhoods.filter((b) => norm(b.name).includes(t)) : neighborhoods.filter((b) => !b.slug.startsWith("distrito-"));
    return order === "az" ? [...f].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")) : f;
  }, [q, order, neighborhoods]);

  const checked = list.filter((b) => b.validated || b.slug.startsWith("distrito-"));
  const unchecked = list.filter((b) => !checked.includes(b));
  const max = Math.max(1, ...checked.map((b) => b.n));
  return (
    <>
      <div className="search">
        <label htmlFor="neighborhood-filter" className="sr-only">
          {NEIGHBORHOOD_LIST.search}
        </label>
        <div className="search-field">
          <Icon name="search" />
          <input id="neighborhood-filter" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={NEIGHBORHOOD_LIST.placeholder} autoComplete="off" maxLength={QUERY_MAX_LENGTH} />
        </div>
      </div>
      <div className="tags" role="group" aria-label={NEIGHBORHOOD_LIST.order}>
        <button type="button" className="chip" aria-pressed={order === "citacoes"} onClick={() => setOrder("citacoes")}>
          {NEIGHBORHOOD_LIST.byCount}
        </button>
        <button type="button" className="chip" aria-pressed={order === "az"} onClick={() => setOrder("az")}>
          {NEIGHBORHOOD_LIST.alphabetical}
        </button>
      </div>
      <p className="result-count" aria-live="polite">
        <strong>{n(list.length)}</strong> {NEIGHBORHOOD_LIST.count(list.length)}
      </p>
      <ul className="bars">
        {checked.map((b) => (
          <li key={b.slug}>
            <Link href={`/bairros/${b.slug}`}>
              <span className="b-name">{b.name}</span>
              <span className="b-num">{n(b.n)}</span>
              <span className="b-track" aria-hidden="true">
                <span className="b-value" style={{ width: `${Math.max(1, (b.n / max) * 100)}%` }} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {unchecked.length > 0 && (
        <details className="more-bars">
          <summary>{NEIGHBORHOOD_LIST.unchecked(unchecked.length)}</summary>
          <p className="small soft">{NEIGHBORHOOD_LIST.uncheckedNote}</p>
          <ul>
            {unchecked.map((b) => (
              <li key={b.slug}>
                <Link href={`/bairros/${b.slug}`}>
                  {b.name}: {n(b.n)}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
      {list.length === 0 && <NoNeighborhood query={q} min={min} />}
    </>
  );
}
