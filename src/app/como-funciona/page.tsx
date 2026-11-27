import { CouncilGuide } from "@/components/guide/CouncilGuide";
import type { Metadata } from "next";
import Link from "next/link";
import { GLOSSARY } from "@/lib/content/glossary";
import { dataset } from "@/lib/data/load";
import { listUrl } from "@/lib/data/query";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Como funciona",
  description: "Competências dos vereadores e da Prefeitura em Pindamonhangaba, glossário de termos legislativos e técnicos e tipos de proposição.",
  alternates: { canonical: "/como-funciona" },
};

export default function GuidePage() {
  const d = dataset();
  const exists = new Set(d.types.map((t) => t.contract));
  return (
    <div className="prosa">
      <h1>Como funciona a Câmara e este portal</h1>
      <p className="lede">
        Quem pede o conserto de uma rua? Quem faz a obra? Veja o papel de cada órgão e aprenda a ler os documentos da Câmara.
      </p>

      <nav className="sumario" aria-label="Nesta página">
        <p className="sumario-titulo">Nesta página</p>
        <ul>
          <li><a href="#papel">Câmara e Prefeitura</a></li>
          <li><a href="#dicionario">Glossário (inclui API e ementa)</a></li>
          <li><a href="#tipos">Tipos de proposição</a></li>
          <li><a href="#caminho">Por que predominam os pedidos</a></li>
          <li><a href="#limites">Dados ainda ausentes na fonte</a></li>
        </ul>
      </nav>

      <CouncilGuide />

      <h2 id="tipos">Tipos de proposição desta legislatura</h2>
      <div className="nota">
        <p>
          As sínteses abaixo facilitam a leitura cidadã. As atribuições formais seguem o Regimento Interno da Câmara Municipal e a Lei Orgânica
          de {SITE.city}.
        </p>
      </div>
      <div className="acordeoes">
        {GLOSSARY.filter((g) => exists.has(g.contract)).map((g, idx) => (
          <details key={g.contract} id={g.contract} className="acordeao" open={idx < 2}>
            <summary>{`${d.types.find((t) => t.contract === g.contract)?.title ?? g.contract}: ${g.short}`}</summary>
            <div className="acordeao-corpo">
              <p>{g.explanation}</p>
              <p>
                <Link href={listUrl("/proposicoes", { type: g.contract })}>Abrir proposições deste tipo</Link>
              </p>
            </div>
          </details>
        ))}
      </div>

      <h2 id="caminho">Por que predominam requerimentos e indicações</h2>
      <div className="exemplo">
        <p>
          Pedidos rotineiros de manutenção urbana e solicitações de informação ocorrem diariamente e acumulam grande volume estatístico. Já
          projetos de lei demandam estudo técnico, análise orçamentária e deliberação em plenário. Por essa razão, quantidade absoluta de
          proposições não mede relevância nem qualidade parlamentar.
        </p>
      </div>

      <h2 id="limites">Dados ainda ausentes na fonte oficial</h2>
      <p>
        Quando uma informação não é fornecida pela API de Dados Abertos da Câmara, o portal aponta a lacuna em vez de substituí-la por
        estimativas:
      </p>
      <ul>
        <li>
          <strong>Votos nominais individuais:</strong> a API legislativa não publica como cada vereador votou em cada sessão.
        </li>
        <li>
          <strong>Frequência em plenário:</strong> listas de presença aparecem apenas nas atas em PDF do site oficial da Câmara, fora dos
          dados estruturados.
        </li>
        <li>
          <strong>Situação atual da tramitação:</strong> pareceres recentes e despacho em comissões devem ser conferidos diretamente no link
          oficial que acompanha cada registro.
        </li>
      </ul>

      <p>
        Veja as regras detalhadas de contagem em <Link href="/metodologia">Metodologia</Link> ou explore a{" "}
        <Link href="/proposicoes">lista completa de proposições</Link>.
      </p>
    </div>
  );
}
