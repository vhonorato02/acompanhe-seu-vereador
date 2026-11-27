"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Feed } from "./Item";
import { Icon } from "./Icon";
import { MemberPortrait } from "./MemberPortrait";
import { n } from "@/lib/format";
import type { LegislativeRecord, CouncilMember } from "@/lib/data/types";

interface SearchResponse {
  q: string;
  total: number;
  items: LegislativeRecord[];
  members: CouncilMember[];
  authors: CouncilMember[];
  measures: number;
}

export function SearchBox({ initial = "", live = true, label = "Buscar proposições, vereadores ou bairros" }: {
  initial?: string;
  live?: boolean;
  label?: string;
}) {
  const [q, setQ] = useState(initial);
  const [res, setRes] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const id = useId();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ctrl = useRef<AbortController | null>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const typed = field.current?.value ?? "";
    if (typed && typed !== initial) setQ(typed);
  }, [initial]);

  useEffect(() => {
    if (!live) return;
    if (timer.current) clearTimeout(timer.current);
    ctrl.current?.abort();
    ctrl.current = null;
    setLoading(false);
    setError(false);
    const term = q.trim();
    if (term.length < 2) {
      setRes(null);
      return;
    }
    timer.current = setTimeout(async () => {
      ctrl.current?.abort();
      const c = new AbortController();
      ctrl.current = c;
      setLoading(true);
      try {
        const r = await fetch(`/api/busca?q=${encodeURIComponent(term)}`, { signal: c.signal });
        if (!r.ok) throw new Error(String(r.status));
        const response = (await r.json()) as SearchResponse;
        if (c.signal.aborted) return;
        setRes(response);
        setError(false);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError(true);
      } finally {
        if (ctrl.current === c) setLoading(false);
      }
    }, 220);
    return () => {
      if (timer.current) clearTimeout(timer.current);
      ctrl.current?.abort();
    };
  }, [q, live]);

  const term = q.trim();
  return (
    <div className="busca">
      <form action="/buscar" method="get" role="search">
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <div className="busca-campo">
          <Icon name="search" />
          <input
            ref={field}
            id={id}
            name="q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar bairro, tema ou número"
            autoComplete="off"
            enterKeyHint="search"
            maxLength={120}
          />
          <button type="submit">Buscar</button>
        </div>
      </form>

      {live && term.length >= 2 && (
        <div className={`resultados-vivos${loading ? " carregando" : ""}`} aria-live="polite">
          {loading && <p className="soft" role="status">Buscando…</p>}
          {error && (
            <p className="soft" role="alert">
              A busca não respondeu. Toque em Buscar para tentar de novo ou abra a página de proposições.
            </p>
          )}
          {res && res.q === term && (
            <>
              {res.members.length > 0 && (
                <ul className="trilho" style={{ marginBottom: "0.5rem" }}>
                  {res.members.map((v) => (
                    <li key={v.slug}>
                      <MemberPortrait v={v} />
                    </li>
                  ))}
                </ul>
              )}
              <div className="resumo">
                <p>
                  <strong>{n(res.total)}</strong> {res.total === 1 ? "proposição encontrada" : "proposições encontradas"}
                  {res.measures > 0 && (
                    <>
                      {" "}e <Link href={`/normas?q=${encodeURIComponent(term)}`}>{n(res.measures)} {res.measures === 1 ? "lei" : "leis e normas"}</Link>
                    </>
                  )}
                </p>
                {res.total > res.items.length && (
                  <Link href={`/buscar?q=${encodeURIComponent(term)}`}>Ver todas</Link>
                )}
              </div>
              {res.items.length > 0 ? (
                <Feed items={res.items} members={res.authors} />
              ) : (
                <p className="soft">
                  Nada encontrado para “{term}”. Tente uma palavra simples da ementa (como “asfalto” ou “saúde”), o nome de um bairro ou
                  o número com ano (ex.: 2398/2026).
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
