import { readFileSync } from "node:fs";
import { readPublicRecord, type PublicRecord } from "../src/lib/collection/exports";

const TYPES: Record<string, string> = {
  Moç: "Mocoes",
  Emd: "Emendas",
  Ind: "Indicacoes",
  PLO: "Projetos-de-Lei-Ordinaria",
  PR: "Projetos-de-Resolucao",
  Req: "Requerimentos",
  PDL: "Projetos-de-Decreto-Legislativo",
};

const NAMES: Record<string, string> = {
  "Ana Paula Goffi": "ana-paula-goffi",
  "Carlos Moura - Magrão": "carlos-moura-magrao",
  "Felipe César Filho - FC": "felipinho-cesar",
  "Gari Abençoado": "gari-abencoado",
  "Gilson Nagrin": "gilson-nagrin",
  "Marco Mayor": "marco-mayor",
  Norbertinho: "norberto-moraes",
  "Professor Everton": "professor-everton",
  "Professor Felipe Guimarães": "professor-felipe-guimaraes",
  "Renato Cebola": "renato-cebola",
  "Rogério Ramos": "rogerio-ramos",
};

const PBI_SUM: Record<number, Record<string, number>> = {
  2025: { Moç: 437, Emd: 624, Ind: 4499, PLO: 347, PR: 54, Req: 3146, PDL: 38 },
  2026: { Moç: 226, Emd: 68, Ind: 3773, PLO: 182, PR: 16, Req: 1964, PDL: 13 },
};

const records = (JSON.parse(readFileSync(process.argv[2] ?? "public/dados/proposicoes.json", "utf8")) as PublicRecord[]).map(readPublicRecord);
const slugs = new Set(Object.values(NAMES));
const rows: string[] = ["| Ano | Tipo | Power BI (soma por vereador) | API: soma por vereador | API: documentos distintos |", "|---|---|---:|---:|---:|"];
for (const year of [2025, 2026]) {
  for (const [sig, type] of Object.entries(TYPES)) {
    const selected = records.filter(
      (r) => r.type === type && r.year === year && (year === 2025 || r.publishedAt.slice(0, 10) <= "2026-08-24"),
    );
    const sum = selected.reduce((acc, r) => acc + r.memberAuthors.filter((s) => slugs.has(s)).length, 0);
    const distinct = selected.filter((r) => r.memberAuthors.some((s) => slugs.has(s))).length;
    rows.push(`| ${year}${year === 2026 ? " (até 24/08)" : ""} | ${sig} | ${PBI_SUM[year]?.[sig] ?? "—"} | ${sum} | ${distinct} |`);
  }
}
console.log(rows.join("\n"));
