import { shortDate, monthYear, n } from "@/lib/format";
import type { Peak } from "@/lib/data/peaks";

const daysOf = (p: Peak) => p.days.map((x) => `${n(x.n)} em ${shortDate(x.day)}`).join(" e ");

export const peakLine = (p: Peak) => `${monthYear(p.month)}: ${daysOf(p)}. O mês todo teve ${n(p.total)} documentos.`;

export const peakNotes = (list: readonly Peak[]): Record<string, string> =>
  Object.fromEntries(list.map((p) => [p.month, `publicação em lote, ${daysOf(p)}`]));

export const PEAKS = {
  title: "Meses com publicação em lote",
  rule: (usual: number) =>
    `O dia mais cheio de um mês comum tem cerca de ${n(usual)} documentos. Marcamos o mês quando um único dia passa de uma vez e meia esse número.`,
  date: "A data é a da publicação no sistema da Câmara, e pode ser posterior à apresentação do documento. A fonte não explica o motivo do acúmulo.",
  marker: "marca os meses com publicação em lote. A altura da coluna reflete quando a Câmara publicou, não quando o documento foi apresentado.",
};

export function batchYears(list: readonly Peak[]): Record<number, string> {
  const years: Record<number, string> = {};
  for (const p of list) {
    const year = Number(p.month.slice(0, 4));
    years[year] = `Em ${monthYear(p.month)} a Câmara publicou documentos em lote (${daysOf(p)}, somando todos os autores). A coluna mostra quando foi publicado, não quando foi apresentado.`;
  }
  return years;
}
