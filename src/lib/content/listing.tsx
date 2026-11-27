import { monthName } from "../format";
import { SEARCH } from "./search";

export const LISTING = {
  search: SEARCH.submit,
  searchPlaceholder: SEARCH.placeholder,
  byType: "Filtrar por tipo",
  all: "Todos",
  removeFilter: (label: string) => `Remover filtro: ${label}`,
  coauthor: (name: string) => `junto com ${name}`,
  topic: (name: string) => `Assunto: ${name}`,
  neighborhood: (name: string) => `Bairro: ${name}`,
  recipient: (name: string) => `Pedido a: ${name}`,
  otherRecipients: "outros destinatários",
  joint: "Assinadas por mais de um vereador",
  executive: "Autoria do Poder Executivo",
  memberAuthored: "Com vereador em exercício entre os autores",
  law: "Citados como origem de uma lei",
  published: (month: string) => `Publicadas em ${monthName(Number(month.slice(5, 7)), true)} de ${month.slice(0, 4)}`,
  moreFilters: "Mais filtros",
  year: "Ano do número",
  member: "Vereador",
  apply: "Aplicar",
  results: (total: number) => (total === 1 ? "resultado" : "resultados"),
  clear: "Limpar filtros",
  pagination: "Paginação",
  previous: "Anteriores",
  next: "Mais resultados",
  page: (page: number, pages: number) => `Página ${page} de ${pages}`,
} as const;

export function EmptyResults() {
  return (
    <p className="note">
      Nada encontrado com esses filtros. Tente outra palavra, tire um filtro ou procure pelo número com ano, como 2398/2026.
    </p>
  );
}
