import Link from "next/link";

export const NEIGHBORHOOD_LIST = {
  search: "Procurar bairro",
  placeholder: "Digite o nome do seu bairro",
  order: "Ordenar",
  byCount: "Mais citados",
  alphabetical: "A a Z",
  count: (total: number) => (total === 1 ? "bairro" : "bairros"),
} as const;

export function NoNeighborhood({ query, min }: { query: string; min: number }) {
  return (
    <p className="note space-top">
      Nenhum bairro com esse nome aparece em pelo menos {min} proposições. Tente a{" "}
      <Link href={`/proposicoes?q=${encodeURIComponent(query.trim())}`}>busca no texto</Link>.
    </p>
  );
}
