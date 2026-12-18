import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Toc } from "@/components/Toc";
import { CSV_COLUMNS } from "@/lib/collection/exports";
import type { Dataset, LegislativeRecord } from "@/lib/data/types";
import { formatCollectionDate, n } from "@/lib/format";
import { datasetLd } from "@/lib/seo/jsonld";
import { SITE } from "@/lib/site";

export const DATA = {
  title: "Dados abertos",
  description: `Download das tabelas em CSV e JSON usadas pelo ${SITE.name}, com dicionário de campos e modelo de citação.`,
} as const;

const SECTIONS = [
  { id: "formatos", label: "Formatos (CSV e JSON)" },
  { id: "baixar", label: "Arquivos para download" },
  { id: "dicionario", label: "Dicionário de campos" },
  { id: "json", label: "Campos exclusivos do JSON" },
  { id: "reuso", label: "Como citar a fonte" },
] as const;

type Field = { name: string; meaning: string; example: (r: LegislativeRecord) => string };

const CSV_FIELDS: Record<(typeof CSV_COLUMNS)[number], Omit<Field, "name">> = {
  id: { meaning: "Identificador único do documento no sistema da Câmara.", example: (r) => r.id },
  tipo: { meaning: "Categoria oficial devolvida pela API, sem acentos.", example: (r) => r.type },
  titulo: { meaning: "Título como publicado pela Câmara, com número e ano.", example: (r) => r.title },
  numero: { meaning: "Número sequencial extraído do título.", example: (r) => (r.number === null ? "" : String(r.number)) },
  ano: { meaning: "Ano extraído do título.", example: (r) => (r.year === null ? "" : String(r.year)) },
  data_publicacao: { meaning: "Data e hora de publicação no horário de Brasília.", example: (r) => r.publishedAt },
  autoria: { meaning: "Autoria como publicada na fonte; coautores separados por “;”.", example: (r) => r.authorship },
  ementa: {
    meaning: "Resumo oficial do documento, ou a nota de privacidade nos casos omitidos pela LGPD.",
    example: (r) => (r.summary.length > 60 ? `${r.summary.slice(0, 60)}…` : r.summary),
  },
  link_oficial: { meaning: "Endereço do documento no site da Câmara.", example: (r) => r.link },
};

const JSON_FIELDS: readonly Field[] = [
  { name: "data", meaning: "Mesmo valor de data_publicacao, no formato AAAA-MM-DD HH:MM:SS.", example: (r) => r.publishedAt },
  { name: "link", meaning: "Mesmo valor de link_oficial.", example: (r) => r.link },
  { name: "autores", meaning: "Lista de autores já separada a partir de autoria.", example: (r) => JSON.stringify(r.authors) },
  {
    name: "autoresVereadores",
    meaning: "Identificadores (slugs) dos vereadores em exercício reconhecidos na autoria.",
    example: (r) => JSON.stringify(r.memberAuthors),
  },
];

const EXTRA_FIELDS = [
  {
    name: "autoriaCitadaNaEmenta",
    file: "normas.json",
    meaning: "Vereadores citados na ementa da norma como autores do projeto de origem.",
  },
  { name: "foto, fotoOrigem", file: "vereadores.json", meaning: "Retrato servido pelo portal e endereço original na Câmara." },
  { name: "grupo", file: "tipos.json", meaning: "Classifica cada tipo como proposição ou norma." },
] as const;

function files(d: Dataset) {
  const publishedMeasures = d.measures.reduce((total, m) => total + 1 + (m.alsoPublished?.length ?? 0), 0);
  return [
    { href: "/dados/proposicoes.csv", name: "Proposições (CSV)", desc: "Requerimentos, indicações, moções e projetos.", count: d.proposals.length },
    { href: "/dados/proposicoes.json", name: "Proposições (JSON)", desc: "Mesmos registros, com autores em lista.", count: d.proposals.length },
    { href: "/dados/normas.csv", name: "Leis e normas (CSV)", desc: "Leis, resoluções e decretos legislativos.", count: publishedMeasures },
    { href: "/dados/normas.json", name: "Leis e normas (JSON)", desc: "Inclui a autoria citada na ementa.", count: publishedMeasures },
    { href: "/dados/vereadores.json", name: "Vereadores em exercício (JSON)", desc: "Nome, partido, função na Mesa e retrato.", count: d.members.length },
    { href: "/dados/tipos.json", name: "Tipos de documento (JSON)", desc: "Nome oficial de cada tipo e seu grupo.", count: d.types.length },
    { href: "/dados/manifesto.json", name: "Manifesto da coleta (JSON)", desc: "Data, modo, avisos e totais da coleta.", count: null },
  ];
}

function FieldTable({ label, rows }: { label: string; rows: readonly { name: string; meaning: string; example: string }[] }) {
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label={label}>
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Campo</th>
            <th scope="col">Significado</th>
            <th scope="col">Exemplo real</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((f) => (
            <tr key={f.name}>
              <th scope="row">
                <code>{f.name}</code>
              </th>
              <td>{f.meaning}</td>
              <td>{f.example ? <code>{f.example}</code> : <span className="soft">vazio</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DataContent({ data: d }: { data: Dataset }) {
  const sample = d.proposals.find((r) => r.memberAuthors.length > 1) ?? d.proposals[0];
  const fill = (fields: readonly Field[]) =>
    fields.map((f) => ({ name: f.name, meaning: f.meaning, example: sample ? f.example(sample) : "" }));
  const csvFields = CSV_COLUMNS.map((name) => ({ name, ...CSV_FIELDS[name] }));

  return (
    <div className="prose">
      <JsonLd data={datasetLd(d)} />
      <h1>Dados abertos</h1>
      <p className="lede">
        Quer conferir um número ou fazer sua própria pesquisa? Baixe as mesmas tabelas que o portal usa: CSV para abrir em planilha, JSON
        para trabalhar em um programa.
      </p>
      <p>
        Coleta publicada em <strong>{formatCollectionDate(d.run.collectedAt)}</strong>
        {d.run.mode === "sample" ? " (amostra reduzida de desenvolvimento)" : ""}.
      </p>

      <Toc items={SECTIONS} />

      <h2 id="formatos">Qual formato escolher</h2>
      <div className="frame-pair">
        <section className="frame-card" aria-labelledby="f-csv">
          <h3 id="f-csv">CSV: Excel, LibreOffice e Google Planilhas</h3>
          <p>
            Colunas separadas por ponto e vírgula (<code>;</code>), em <strong>UTF-8 com BOM</strong>, para que o Excel mostre os acentos
            sem configuração. Textos que começam com <code>=</code>, <code>+</code>, <code>-</code> ou <code>@</code> recebem um apóstrofo
            (<code>&apos;</code>) na frente, para que a planilha não os execute como fórmula.
          </p>
        </section>
        <section className="frame-card" aria-labelledby="f-json">
          <h3 id="f-json">JSON: Python, R e outros programas</h3>
          <p>
            Mantém listas como listas (vários autores, identificadores dos vereadores) e vem acompanhado de um <strong>manifesto</strong>{" "}
            com a data, o modo e os totais da coleta.
          </p>
        </section>
      </div>

      <h2 id="baixar">Arquivos desta coleta</h2>
      <ul className="glossary">
        {files(d).map((a) => (
          <li key={a.href}>
            <h3>
              <a href={a.href} download>
                {a.name}
              </a>
            </h3>
            <p>
              {a.desc}
              {a.count !== null && <span className="soft"> ({n(a.count)} registros)</span>}
            </p>
          </li>
        ))}
      </ul>

      <h2 id="dicionario">Dicionário de campos</h2>
      <p>As colunas abaixo valem para proposicoes.csv e normas.csv. Os exemplos são de um registro real desta coleta.</p>
      <FieldTable label="Colunas dos arquivos CSV" rows={fill(csvFields)} />

      <h2 id="json">Campos exclusivos do JSON</h2>
      <p>
        Nos arquivos JSON, os campos <code>id</code>, <code>tipo</code>, <code>titulo</code>, <code>numero</code>, <code>ano</code>,{" "}
        <code>autoria</code> e <code>ementa</code> têm o mesmo significado. Mudam ou se somam:
      </p>
      <FieldTable label="Campos dos arquivos JSON" rows={fill(JSON_FIELDS)} />
      <ul>
        {EXTRA_FIELDS.map((f) => (
          <li key={f.name}>
            <code>{f.name}</code> (em <code>{f.file}</code>): {f.meaning}
          </li>
        ))}
      </ul>
      <p className="small soft">
        Assunto, bairro e destinatário não entram nos arquivos, para manter separados o dado oficial e a leitura automática. As regras dessa
        leitura estão em <Link href="/metodologia#derivados">Metodologia</Link>.
      </p>

      <h2 id="reuso">Como citar a fonte</h2>
      <p>
        Os arquivos estão sob a licença <a href={SITE.dataLicense.url}>{SITE.dataLicense.name}</a>: podem ser copiados, adaptados e
        redistribuídos para qualquer finalidade, inclusive pesquisa, jornalismo e projetos cívicos. Em trabalhos derivados, cite a fonte e a
        data da coleta e informe se fez alterações:
      </p>
      <div className="example">
        <p>
          <em>
            Fonte: {SITE.councilName} (API de Dados Abertos), organizado por {SITE.name} ({SITE.organization}), coleta de{" "}
            {formatCollectionDate(d.run.collectedAt)}.
          </em>
        </p>
      </div>
      <p className="small soft">
        Ementas que citam cidadãos exigem cuidado redobrado: veja a <Link href="/privacidade">Política de privacidade</Link> e os{" "}
        <Link href="/termos">Termos de uso</Link>.
      </p>
    </div>
  );
}
