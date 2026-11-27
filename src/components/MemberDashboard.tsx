"use client";

import Link from "next/link";
import { useState } from "react";
import { listUrl } from "@/lib/data/query";
import type { YearRange } from "@/lib/data/profile";
import { n, monthName } from "@/lib/format";

export function MemberDashboard({
  slug,
  name,
  windows,
  labels,
  explanations,
}: {
  slug: string;
  name: string;
  windows: YearRange[];
  labels: Record<string, string>;
  explanations: Record<string, string>;
}) {
  const years = windows.filter((r) => r.year !== null);
  const [selected, setSelected] = useState<number | null>(years.at(-1)?.year ?? null);
  const current = windows.find((r) => r.year === selected) ?? windows[windows.length - 1];
  if (!current) return null;
  const f = selected === null ? { author: slug } : { author: slug, year: selected };
  const maxType = Math.max(1, ...current.byType.map((t) => t.n));
  const maxMonth = Math.max(1, ...current.byMonth);

  return (
    <section aria-labelledby="painel-titulo">
      <h2 id="painel-titulo" style={{ marginBottom: "1rem" }}>
        Ano a ano
      </h2>
      <div className="segmentos" role="group" aria-label="Período">
        {years.map((r) => (
          <button key={r.year} type="button" aria-pressed={selected === r.year} onClick={() => setSelected(r.year)}>
            {r.year}
          </button>
        ))}
        <button type="button" aria-pressed={selected === null} onClick={() => setSelected(null)}>
          Tudo
        </button>
      </div>

      <div className="painel-grade">
      <div className="painel">
        <div className="total-grande">
          <Link href={listUrl("/proposicoes", f)}>{n(current.total)}</Link>
          <span className="soft">
            {current.total === 1 ? "proposição" : "proposições"}
            {selected === null ? " na legislatura" : ` em ${selected}`}, com autoria ou coautoria
          </span>
        </div>

        {selected === null && (
          <p className="small soft" style={{ marginTop: "0.75rem" }}>
            Selecione um ano acima para acompanhar a frequência mês a mês.
          </p>
        )}
        {selected !== null && (
          <>
            <div className="meses" role="list" aria-label={`Por mês de publicação em ${selected}`}>
              {current.byMonth.map((c, i) => {
                const month = i + 1;
                const height = `${Math.round((c / maxMonth) * 100)}%`;
                const label = `${monthName(month, true)}: ${n(c)} ${c === 1 ? "proposição" : "proposições"}`;
                return c > 0 ? (
                  <Link key={month} role="listitem" className="mes" href={listUrl("/proposicoes", { ...f, month })} aria-label={label}>
                    <span className="barra" style={{ height: height }} />
                  </Link>
                ) : (
                  <span key={month} role="listitem" className="mes vazio" aria-label={label}>
                    <span className="barra" style={{ height: "3px" }} />
                  </span>
                );
              })}
            </div>
            <div className="rotulos-meses" aria-hidden="true">
              {current.byMonth.map((_, i) => (
                <span key={i}>{monthName(i + 1).slice(0, 1).toUpperCase()}</span>
              ))}
            </div>
            <p className="small soft" style={{ marginTop: "0.5rem" }}>
              Por mês de publicação na Câmara. Selecione uma coluna para abrir os registros.
            </p>
          </>
        )}
      </div>

      <div className="painel">
        <h3>Por tipo</h3>
        <ul className="composicao">
          {current.byType.map((t) => (
            <li key={t.type}>
              <Link href={listUrl("/proposicoes", { ...f, type: t.type })}>
                <span className="rotulo">
                  {labels[t.type] ?? t.type}
                  {explanations[t.type] && <small>{explanations[t.type]}</small>}
                </span>
                <span className="num">{n(t.n)}</span>
                <span className="trilha" aria-hidden="true">
                  <span style={{ width: `${Math.max(2, Math.round((t.n / maxType) * 100))}%` }} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {current.byType.length === 0 && <p className="soft">Nenhuma proposição neste período.</p>}
      </div>
      </div>
    </section>
  );
}
