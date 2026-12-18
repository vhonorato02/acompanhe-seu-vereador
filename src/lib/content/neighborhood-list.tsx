import Link from "next/link";

export const NEIGHBORHOOD_LIST = {
  search: "Procurar bairro ou distrito",
  placeholder: "Buscar bairro ou distrito",
  order: "Ordenar",
  byCount: "Mais citados",
  alphabetical: "A a Z",
  count: (total: number) => (total === 1 ? "local" : "locais"),
  unchecked: (total: number) => `Nomes não conferidos (${total})`,
  uncheckedNote: "Trechos lidos como bairro que não constam no OpenStreetMap: erro de grafia, localidade sem registro ou palavra que não é lugar. Ficam fora da lista principal.",
} as const;

export function NoNeighborhood({ query, min }: { query: string; min: number }) {
  return (
    <p className="note space-top">
      Nenhum local com esse nome aparece em pelo menos {min} proposições. Tente a{" "}
      <Link href={`/proposicoes?q=${encodeURIComponent(query.trim())}`}>busca no texto</Link>.
    </p>
  );
}
