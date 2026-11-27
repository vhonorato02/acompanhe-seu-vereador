import Link from "next/link";
import { SITE } from "@/lib/site";

export const PROPOSALS = {
  title: "Proposições",
  heading: "Buscar proposições",
  description: `Requerimentos, indicações, moções, emendas e projetos apresentados na ${SITE.councilName}, com link para cada documento oficial.`,
} as const;

export const MEASURES = {
  title: "Leis e normas",
  heading: "Leis e normas",
  description: `Leis, resoluções e decretos legislativos publicados pela ${SITE.councilName} nesta legislatura.`,
} as const;

export function ProposalsIntro() {
  return (
    <p className="soft">
      Busque por palavra, bairro, número com ano (por exemplo, 2398/2026) ou sigla do tipo (<code>req</code> para requerimento,{" "}
      <code>pl</code> para projeto de lei, <code>moção</code>). A lista inclui também os projetos da Prefeitura e das comissões.{" "}
      <Link href="/como-funciona#tipos">Entenda cada tipo</Link>.
    </p>
  );
}

export function MeasuresIntro({ since }: { since: string }) {
  return (
    <p className="soft">
      Leis ordinárias, leis complementares, resoluções e decretos legislativos publicados desde {since}. Quando a ementa cita o projeto de
      origem (por exemplo, “Projeto de Lei nº 148/2026”), a norma aparece também no perfil de quem assinou o projeto.{" "}
      <Link href="/metodologia#leis">Como o vínculo é feito</Link>.
    </p>
  );
}
