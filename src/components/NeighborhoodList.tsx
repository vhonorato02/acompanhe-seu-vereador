"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "./Icon";
import { n } from "@/lib/format";

function norm(s: string) {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function NeighborhoodList({ neighborhoods }: { neighborhoods: Array<{ slug: string; name: string; n: number }> }) {
  const [q, setQ] = useState("");
  const [order, setOrder] = useState<"citacoes" | "az">("citacoes");
  const max = Math.max(1, ...neighborhoods.map((b) => b.n));
  const list = useMemo(() => {
    const t = norm(q.trim());
    const f = t ? neighborhoods.filter((b) => norm(b.name).includes(t)) : neighborhoods;
    return order === "az" ? [...f].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")) : f;
  }, [q, order, neighborhoods]);

  return (
    <>
      <div className="search">
        <label htmlFor="neighborhood-filter" className="sr-only">
          Procurar bairro
        </label>
        <div className="search-field">
          <Icon name="search" />
          <input id="neighborhood-filter" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Digite o nome do seu bairro" autoComplete="off" maxLength={120} />
        </div>
      </div>
      <div className="tags" role="group" aria-label="Ordenar">
        <button type="button" className="chip" aria-pressed={order === "citacoes"} onClick={() => setOrder("citacoes")}>
          Mais citados
        </button>
        <button type="button" className="chip" aria-pressed={order === "az"} onClick={() => setOrder("az")}>
          A a Z
        </button>
      </div>
      <p className="soft small" aria-live="polite" style={{ margin: "1rem 0 0.75rem" }}>
        {n(list.length)} {list.length === 1 ? "bairro" : "bairros"}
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
      {list.length === 0 && (
        <p className="note" style={{ marginTop: "1rem" }}>
          Nenhum bairro com esse nome aparece pelo menos três vezes. Tente a <Link href={`/proposicoes?q=${encodeURIComponent(q.trim())}`}>busca no texto</Link>.
        </p>
      )}
    </>
  );
}
