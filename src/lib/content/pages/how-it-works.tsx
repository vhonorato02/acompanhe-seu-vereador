import Link from "next/link";
import { CouncilGuide } from "@/lib/content/guide";
import { Toc } from "@/components/Toc";
import { GLOSSARY } from "@/lib/content/glossary";
import { listUrl } from "@/lib/data/query";
import { SITE } from "@/lib/site";

export const HOW_IT_WORKS = {
  title: "Como funciona",
  description: `O papel da Câmara e da Prefeitura de ${SITE.city}, glossário de termos legislativos e técnicos e os tipos de proposição usados pelos vereadores.`,
} as const;

const SECTIONS = [
  { id: "papel", label: "Câmara e Prefeitura" },
  { id: "dicionario", label: "Glossário" },
  { id: "tipos", label: "Tipos de proposição" },
  { id: "caminho", label: "Por que há tantos pedidos" },
  { id: "limites", label: "O que a fonte oficial não traz" },
] as const;

export function HowItWorksContent({ types }: { types: readonly { contract: string; title: string }[] }) {
  const titles = new Map(types.map((t) => [t.contract, t.title]));
  return (
    <div className="prose">
      <h1>Como funcionam a Câmara e este portal</h1>
      <p className="lede">
        Quem pede o conserto de uma rua? Quem executa a obra? Veja o papel de cada órgão e aprenda a ler os documentos da Câmara.
      </p>

      <Toc items={SECTIONS} />

      <CouncilGuide />

      <h2 id="tipos">Tipos de proposição</h2>
      <div className="note">
        <p>
          Os resumos abaixo são uma ajuda de leitura. As atribuições formais estão no Regimento Interno da Câmara e na Lei Orgânica de{" "}
          {SITE.city}.
        </p>
      </div>
      <div className="accordions">
        {GLOSSARY.filter((g) => titles.has(g.contract)).map((g, index) => (
          <details key={g.contract} id={g.contract} className="accordion" open={index < 2}>
            <summary>{`${titles.get(g.contract) ?? g.contract}: ${g.short}`}</summary>
            <div className="accordion-body">
              <p>{g.explanation}</p>
              <p>
                <Link className="accordion-list-link" href={listUrl("/proposicoes", { type: g.contract })}>Ver proposições deste tipo</Link>
              </p>
            </div>
          </details>
        ))}
      </div>

      <h2 id="caminho">Por que há tantos requerimentos e indicações</h2>
      <div className="example">
        <p>
          Pedidos de manutenção urbana e de informação são apresentados quase todos os dias e por isso somam muitos documentos. Um projeto de
          lei exige estudo técnico, análise de impacto no orçamento e votação em plenário. Por isso, a quantidade de proposições não mede a
          relevância nem a qualidade do trabalho de um vereador.
        </p>
      </div>

      <h2 id="limites">O que a fonte oficial não traz</h2>
      <p>
        Quando a API de Dados Abertos da Câmara não fornece uma informação, o portal mostra a lacuna em vez de preenchê-la com estimativas:
      </p>
      <ul>
        <li>
          <strong>Voto de cada vereador:</strong> a API não publica como cada um votou em cada sessão.
        </li>
        <li>
          <strong>Presença em plenário:</strong> as listas de presença estão só nas atas em PDF do site da Câmara, fora dos dados
          estruturados.
        </li>
        <li>
          <strong>Andamento atual:</strong> pareceres recentes e despachos de comissões devem ser conferidos no link oficial de cada
          registro.
        </li>
      </ul>

      <p>
        As regras de contagem estão em <Link href="/metodologia">Metodologia</Link>. Para explorar tudo, abra a{" "}
        <Link href="/proposicoes">lista completa de proposições</Link>.
      </p>
    </div>
  );
}
