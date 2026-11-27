export const SEARCH = {
  label: "Buscar proposições, vereadores ou bairros",
  placeholder: "Buscar bairro, tema ou número",
  submit: "Buscar",
  loading: "Buscando…",
  failed: "A busca não respondeu. Toque em Buscar para tentar de novo ou abra a página de proposições.",
  found: (total: number) => (total === 1 ? "proposição encontrada" : "proposições encontradas"),
  and: " e ",
  measures: (total: number) => (total === 1 ? "lei" : "leis e normas"),
  all: "Ver todas",
} as const;

export function NothingFound({ term }: { term: string }) {
  return (
    <p className="soft">
      Nada encontrado para “{term}”. Tente uma palavra simples da ementa (como “asfalto” ou “saúde”), o nome de um bairro ou o número
      com ano (ex.: 2398/2026).
    </p>
  );
}
