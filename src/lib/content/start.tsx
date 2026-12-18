import Link from "next/link";
import { listUrl } from "@/lib/data/query";
import type { CouncilMember } from "@/lib/data/types";

export const START = {
  title: "Começar por uma pergunta",
  description: "Uma pergunta por tela para achar o que um vereador apresentou.",
  link: "Prefere uma pergunta por vez? Comece aqui",
};

export function StartContent({ members, selected }: { members: readonly CouncilMember[]; selected: CouncilMember | undefined }) {
  if (!selected) {
    return (
      <>
        <p className="small soft">Passo 1 de 2</p>
        <h1>Sobre qual vereador?</h1>
        <ul className="choice-list">
          {members.map((v) => (
            <li key={v.slug}>
              <Link href={`/comecar?v=${v.slug}`}>{v.name}</Link>
            </li>
          ))}
        </ul>
      </>
    );
  }
  const choices = [
    { href: listUrl("/proposicoes", { author: selected.slug, group: "pedidos" }), label: "Pedidos de serviços e informações" },
    { href: listUrl("/proposicoes", { author: selected.slug, group: "projetos" }), label: "Projetos e emendas" },
    { href: listUrl("/proposicoes", { author: selected.slug, group: "homenagens" }), label: "Homenagens" },
    { href: `/vereadores/${selected.slug}`, label: "Resumo do perfil" },
  ];
  return (
    <>
      <p className="small soft">Passo 2 de 2. Escolhido: {selected.name}</p>
      <h1>O que você quer ver?</h1>
      <ul className="choice-list">
        {choices.map((c) => (
          <li key={c.label}>
            <Link href={c.href}>{c.label}</Link>
          </li>
        ))}
      </ul>
      <p>
        <Link href="/comecar">Voltar e trocar o vereador</Link>
      </p>
    </>
  );
}
