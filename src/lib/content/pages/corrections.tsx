import Link from "next/link";
import { Contact } from "@/components/Contact";
import { Toc } from "@/components/Toc";
import { displayHost } from "@/lib/format";
import { REPORT_ERROR_URL, SITE } from "@/lib/site";

const CORRECTION_ISSUES = `${SITE.repository}/issues?q=label%3Acorre%C3%A7%C3%A3o`;

export const CORRECTIONS = {
  title: "Correções",
  description: `Como apontar um erro nos dados, pedir revisão de uma classificação automática, trocar um retrato oficial ou exercer direitos da LGPD no ${SITE.name}.`,
} as const;

const SECTIONS = [
  { id: "tipos", label: "1. O que pode ser apontado" },
  { id: "como-avisar", label: "2. Canais" },
  { id: "modelo", label: "3. O que enviar" },
  { id: "depois", label: "4. Como o pedido é tratado" },
] as const;

export function CorrectionsContent() {
  return (
    <div className="prose">
      <h1>Apontar erro ou pedir revisão</h1>
      <p className="lede">
        Encontrou um bairro errado, uma foto desatualizada ou uma contagem que não confere? Veja como avisar o Observatório. Pedidos que
        envolvem dados pessoais vão sempre por e-mail. A resposta vem em até {SITE.responseDeadline}.
      </p>

      <Toc items={SECTIONS} />

      <h2 id="tipos">1. O que pode ser apontado</h2>
      <ul>
        <li>
          <strong>Leitura automática do portal:</strong> pedido no assunto errado, bairro repetido com grafias diferentes, projeto
          sancionado ainda sem vínculo com a lei correspondente ou retrato oficial desatualizado.
        </li>
        <li>
          <strong>Erro no registro original da Câmara:</strong> data, autoria ou ementa publicada com erro na fonte oficial.
        </li>
        <li>
          <strong>Privacidade (LGPD):</strong> omissão de ementa que exponha um cidadão comum em situação sensível de saúde ou
          vulnerabilidade (<Link href="/privacidade#direitos">Política de privacidade</Link>). Nesses casos, use somente o e-mail, para que
          os dados não fiquem públicos.
        </li>
      </ul>

      <h2 id="como-avisar">2. Canais</h2>
      <div className="frame-pair">
        <section className="frame-card" aria-labelledby="c-email">
          <h3 id="c-email">E-mail (qualquer assunto)</h3>
          <p>
            Indicado para moradores, gabinetes e pedidos formais de privacidade: <Contact subject="Erro ou revisão no portal" />.
          </p>
          <p className="small soft">Não exige conta em nenhuma plataforma, e o atendimento é reservado.</p>
        </section>
        <section className="frame-card" aria-labelledby="c-github">
          <h3 id="c-github">Chamado público no GitHub (questões técnicas)</h3>
          <p>
            <a href={REPORT_ERROR_URL}>Abra um chamado no repositório</a> para relatar falhas de código, de layout ou nas regras de leitura
            automática.
          </p>
          <p className="small soft">Exige conta gratuita no GitHub, e a mensagem fica pública para qualquer pessoa conferir.</p>
        </section>
      </div>

      <h2 id="modelo">3. O que enviar</h2>
      <ul>
        <li>o endereço da página onde a informação aparece;</li>
        <li>uma descrição objetiva do que está errado;</li>
        <li>o link do documento no site da Câmara, quando houver.</li>
      </ul>
      <div className="example">
        <p>
          <strong>Exemplo:</strong>{" "}
          <em>
            “Na página /bairros/andrade, documentos do Residencial Andrade aparecem separados por causa de uma grafia diferente. Link do
            documento na Câmara: {displayHost(SITE.council.site)}/…”
          </em>
        </p>
      </div>

      <h2 id="depois">4. Como o pedido é tratado</h2>
      <ol className="steps">
        <li>
          <strong>Conferência e resposta em até {SITE.responseDeadline}.</strong> A equipe compara o pedido com a fonte oficial da Câmara e
          responde pelo mesmo canal.
        </li>
        <li>
          <strong>Erro do portal.</strong> A regra é corrigida, ganha um teste automatizado para que o erro não volte e entra na atualização
          seguinte.
        </li>
        <li>
          <strong>Erro na base da Câmara.</strong> Por fidelidade à fonte, o Observatório não altera documentos oficiais por conta própria:
          encaminha o apontamento à Câmara e registra a ocorrência. Em pedidos de LGPD, também explica como pedir o ajuste na origem.
        </li>
        <li>
          <strong>Registro público.</strong> Ajustes técnicos e de método ficam documentados nos{" "}
          <a href={CORRECTION_ISSUES}>chamados de correção no GitHub</a> e na <Link href="/metodologia">Metodologia</Link>, sem identificar
          quem pediu omissão de dados.
        </li>
      </ol>
    </div>
  );
}
