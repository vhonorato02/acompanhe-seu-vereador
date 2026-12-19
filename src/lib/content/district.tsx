import Link from "next/link";
import { percent } from "@/lib/data/analysis";
import { panorama } from "@/lib/data/dashboard";
import { splitMention } from "@/lib/data/mention";
import { countBy, filterRecords, listUrl, sortRecords } from "@/lib/data/query";
import { n, plural } from "@/lib/format";

const CONTEXT = 110;

function districts() {
  return panorama().neighborhoods.filter((b) => b.slug.startsWith("distrito-"));
}

export function DistrictSummary() {
  const { d } = panorama();
  const total = d.proposals.length;

  return districts().map((b) => {
    const records = sortRecords(filterRecords(d.proposals, { neighborhood: b.slug }));
    const proof = records.map((record) => ({ record, parts: splitMention(record.summary, b.name) })).find((x) => x.parts.length === 3);
    const [before = "", mention = "", after = ""] = proof?.parts ?? [];
    const list = listUrl("/proposicoes", { neighborhood: b.slug });

    return (
      <aside key={b.slug} className="district-note" aria-labelledby={`h-${b.slug}`}>
        <p className="district-tag">Distrito, contado à parte dos bairros</p>
        <h3 id={`h-${b.slug}`}>{b.name}</h3>
        <p>
          <Link href={list} className="district-count">
            {plural(b.n, "proposição", "proposições")}
          </Link>{" "}
          de {n(total)} apresentadas ({percent(b.n, total)}%) citam o distrito na ementa. O distrito reúne vários bairros: por isso fica fora da
          lista de bairros, e um documento que cita só um bairro de lá não entra nesta conta.
        </p>
        {proof && (
          <figure className="district-proof">
            <blockquote>
              {before.length > CONTEXT ? "…" : ""}
              {before.slice(-CONTEXT)}
              <mark>{mention}</mark>
              {after.slice(0, CONTEXT)}
              {after.length > CONTEXT ? "…" : ""}
            </blockquote>
            <figcaption>
              Trecho que fez este documento entrar na conta: <a href={proof.record.link}>{proof.record.title}</a>
            </figcaption>
          </figure>
        )}
        <p className="district-links">
          <Link href={list}>Ver os {n(b.n)} documentos</Link>
          <Link href={`/bairros/${b.slug}`}>Página do distrito</Link>
          <Link href="/metodologia#bairros">Como a contagem funciona</Link>
        </p>
      </aside>
    );
  });
}

export function DistrictLine({ author }: { author: string }) {
  const { d } = panorama();

  return districts().map((b) => {
    const filter = { neighborhood: b.slug, author };

    return (
      <p key={b.slug} className="small district-line">
        {b.name}, contado à parte dos bairros:{" "}
        <Link href={listUrl("/proposicoes", filter)}>{plural(countBy(d.proposals, filter), "proposição", "proposições")}</Link>.
      </p>
    );
  });
}
