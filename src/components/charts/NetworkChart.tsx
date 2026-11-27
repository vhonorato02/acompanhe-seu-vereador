"use client";

import Link from "next/link";
import { useState } from "react";
import { listUrl } from "@/lib/data/query";
import { n } from "@/lib/format";

interface NetworkNode {
  slug: string;
  name: string;
  photo: string | null;
}

export function NetworkChart({ nodes, pairs, initial = null }: { nodes: NetworkNode[]; pairs: Array<{ a: string; b: string; n: number }>; initial?: string | null }) {
  const [selected, setSelected] = useState<string | null>(initial);
  const W = 340;
  const R = 128;
  const c = W / 2;
  const position = new Map(
    nodes.map((v, i) => {
      const ang = (i / nodes.length) * 2 * Math.PI - Math.PI / 2;
      return [v.slug, { x: c + R * Math.cos(ang), y: c + R * Math.sin(ang) }];
    }),
  );
  const max = Math.max(1, ...pairs.map((p) => p.n));
  const selectedPairs = selected ? pairs.filter((p) => p.a === selected || p.b === selected).sort((x, y) => y.n - x.n) : [];
  const name = (s: string) => nodes.find((v) => v.slug === s)?.name ?? s;
  const selectedName = selected ? name(selected) : null;

  return (
    <figure className="chart network">
      <svg viewBox={`0 0 ${W} ${W}`} role="img" aria-label="Rede de coautoria entre os vereadores">
        <defs>
          {nodes.map((v) => (
            <clipPath key={v.slug} id={`clip-${v.slug}`}>
              <circle cx={position.get(v.slug)?.x} cy={position.get(v.slug)?.y} r={selected === v.slug ? 22 : 18} />
            </clipPath>
          ))}
        </defs>
        {pairs.map((p) => {
          const a = position.get(p.a);
          const b = position.get(p.b);
          if (!a || !b) return null;
          const active = selected === null || p.a === selected || p.b === selected;
          return (
            <line
              key={`${p.a}-${p.b}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={selected && active ? "var(--green)" : "var(--rede-linha)"}
              strokeWidth={0.5 + Math.pow(p.n / max, 1.4) * 8}
              strokeLinecap="round"
              opacity={active ? (selected ? 0.95 : 0.12 + 0.75 * Math.pow(p.n / max, 1.2)) : 0.05}
            />
          );
        })}
        {nodes.map((v) => {
          const p = position.get(v.slug);
          if (!p) return null;
          const r = selected === v.slug ? 22 : 18;
          const initials = v.name
            .split(/\s+/)
            .filter((part) => /^\p{Lu}/u.test(part))
            .slice(0, 2)
            .map((part) => part[0])
            .join("");
          return (
            <g key={v.slug} className="network-node" onClick={() => setSelected(selected === v.slug ? null : v.slug)}>
              <title>{v.name}</title>
              <circle cx={p.x} cy={p.y} r={r + 2.5} fill={selected === v.slug ? "var(--green)" : "var(--bg)"} />
              {v.photo ? (
                <image href={`/_next/image?url=${encodeURIComponent(v.photo)}&w=96&q=75`} x={p.x - r} y={p.y - r} width={r * 2} height={r * 2} clipPath={`url(#clip-${v.slug})`} preserveAspectRatio="xMidYMin slice" />
              ) : (
                <>
                  <circle cx={p.x} cy={p.y} r={r} fill="var(--fill-2)" />
                  <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="700" fill="var(--ink)">
                    {initials}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
      <div className="network-buttons" role="group" aria-label="Escolha um vereador">
        {nodes.map((v) => (
          <button key={v.slug} type="button" className="chip" aria-pressed={selected === v.slug} onClick={() => setSelected(selected === v.slug ? null : v.slug)}>
            {v.name}
          </button>
        ))}
        {selected !== null && (
          <button type="button" className="chip" onClick={() => setSelected(null)}>
            Mostrar todos
          </button>
        )}
      </div>
      <div aria-live="polite">
        {selected && selectedName ? (
          <>
            <p className="network-title">
              Com quem <strong>{selectedName}</strong> mais assina junto
            </p>
            <ul className="network-list">
              {selectedPairs.slice(0, 5).map((p) => {
                const other = p.a === selected ? p.b : p.a;
                return (
                  <li key={other}>
                    <Link href={listUrl("/proposicoes", { author: selected, coauthor: other })}>
                      {name(other)}{" "}
                      <span className="soft">
                        {n(p.n)} {p.n === 1 ? "proposição" : "proposições"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="soft small">Toque num rosto ou num nome para ver com quem a pessoa mais assina junto.</p>
        )}
      </div>
    </figure>
  );
}
