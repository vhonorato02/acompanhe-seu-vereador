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

export function NeighborhoodList({ neighborhoods, min }: { neighborhoods: ReadonlyArray<{ slug: string; name: string; n: number }>; min: number }) {
  const [q, setQ] = useState("");
  const [order, setOrder] = useState<"citacoes" | "az">("citacoes");

  const list = useMemo(() => {
    const t = norm(q.trim());
    const f = t ? neighborhoods.filter((b) => norm(b.name).includes(t)) : neighborhoods.filter((b) => !b.slug.startsWith("distrito-"));
    return order === "az" ? [...f].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")) : f;
  }, [q, order, neighborhoods]);

  const max = Math.max(1, ...list.map((b) => b.n));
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
        {list.map((b) => (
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
      {list.length === 0 && <NoNeighborhood query={q} min={min} />}
    </>
  );
}
