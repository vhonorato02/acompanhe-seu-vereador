"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Feed } from "./Item";
import { Icon } from "./Icon";
import { MemberPortrait } from "./MemberPortrait";
import { NothingFound, SEARCH } from "@/lib/content/search";
import { n } from "@/lib/format";
import type { SearchResponse } from "@/lib/data/search";
import { QUERY_MAX_LENGTH } from "@/lib/data/limits";

export function SearchBox({ initial = "", live = true, label = SEARCH.label }: {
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
    <div className="search">
      <form action="/buscar" method="get" role="search">
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <div className="search-field">
          <Icon name="search" />
          <input
            ref={field}
            id={id}
            name="q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={SEARCH.placeholder}
            autoComplete="off"
            enterKeyHint="search"
            maxLength={QUERY_MAX_LENGTH}
          />
          <button type="submit">{SEARCH.submit}</button>
        </div>
      </form>

      {live && term.length >= 2 && (
        <div className={`live-results${loading ? " loading" : ""}`} aria-live="polite">
          {loading && <p className="soft" role="status">{SEARCH.loading}</p>}
          {error && (
            <p className="soft" role="alert">
              {SEARCH.failed}
            </p>
          )}
          {res && res.q === term && (
            <>
              {res.members.length > 0 && (
                <ul className="rail rail-compact">
                  {res.members.map((v) => (
                    <li key={v.slug}>
                      <MemberPortrait v={v} />
                    </li>
                  ))}
                </ul>
              )}
              <div className="summary">
                <p>
                  <strong>{n(res.total)}</strong> {SEARCH.found(res.total)}
                  {res.measures > 0 && (
                    <>
                      {SEARCH.and}
                      <Link href={`/normas?q=${encodeURIComponent(term)}`}>
                        {n(res.measures)} {SEARCH.measures(res.measures)}
                      </Link>
                    </>
                  )}
                </p>
                {res.total > res.items.length && (
                  <Link href={`/buscar?q=${encodeURIComponent(term)}`}>{SEARCH.all}</Link>
                )}
              </div>
              {res.items.length > 0 ? (
                <Feed items={res.items} members={res.authors} />
              ) : (
                <NothingFound term={term} />
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
