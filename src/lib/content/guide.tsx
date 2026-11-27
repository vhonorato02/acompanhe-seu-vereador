import Link from "next/link";
import { SITE } from "@/lib/site";

export function CouncilGuide() {
  return (
    <>
      <h2 id="papel">O que faz um vereador e o que cabe à Prefeitura</h2>
      <p>
        Exemplo em {SITE.city}: o vereador pede o conserto de uma rua; quem faz a obra é a Prefeitura. No portal você encontra o pedido e o
        link para o documento oficial.
      </p>
      <div className="frame-pair">
        <section className="frame-card" aria-labelledby="q-council">
          <h3 id="q-council">Câmara Municipal (Vereadores)</h3>
          <ul>
            <li>
              <strong>Faz as leis.</strong> Apresenta projetos de lei e vota as leis municipais, inclusive o orçamento da cidade.
            </li>
            <li>
              <strong>Fiscaliza.</strong> Analisa como a Prefeitura está gastando o dinheiro público, solicitando documentos e questionando as
              obras, os contratos e as contratações. Também analisa e julga as contas e despesas do Executivo.
            </li>
            <li>
              <strong>Leva pedidos da população.</strong> Por exemplo, pede à Prefeitura a troca de uma lâmpada na rua.
            </li>
          </ul>
        </section>
        <section className="frame-card" aria-labelledby="q-executive">
          <h3 id="q-executive">Prefeitura (Prefeito e Secretarias)</h3>
          <ul>
            <li>
              <strong>Executa obras e serviços:</strong> pavimentação, iluminação, limpeza, postos de saúde e escolas municipais.
            </li>
            <li>
              <strong>Administra o dinheiro público:</strong> arrecada tributos, contrata fornecedores e decide a ordem dos gastos aprovados.
            </li>
            <li>
              <strong>Propõe certas leis com exclusividade:</strong> só o prefeito pode propor leis sobre cargos, salários de servidores e organização da
              Prefeitura.
            </li>
          </ul>
        </section>
      </div>

      <h2 id="dicionario">Glossário</h2>
      <p>O significado das palavras que aparecem nas listas e fichas do portal.</p>
      <div className="accordions">
        <details className="accordion" open>
          <summary>Proposição e ementa</summary>
          <div className="accordion-body">
            <p>
              <strong>Proposição</strong> é qualquer documento escrito apresentado na Câmara para pedir algo, como um requerimento, uma
              indicação ou um projeto de lei.
            </p>
            <p>
              <strong>Ementa</strong> é o resumo que aparece logo no começo do documento. Por exemplo:{" "}
              <em>“Solicita operação tapa-buraco no bairro Araretama”</em>.
            </p>
          </div>
        </details>
        <details className="accordion">
          <summary>Coautoria, tramitação, sanção, veto e norma</summary>
          <div className="accordion-body">
            <p>
              <strong>Coautoria:</strong> quando dois ou mais vereadores assinam a mesma proposição. Ela aparece no perfil de cada um, mas conta
              uma vez só no total da cidade.
            </p>
            <p>
              <strong>Tramitação:</strong> o caminho do projeto pelas comissões até a votação em plenário.
            </p>
            <p>
              <strong>Sanção e veto:</strong> depois de aprovado, o projeto de lei vai ao prefeito. Ele pode sancionar (aprovar) ou vetar
              (recusar), no todo ou em parte. Se houver veto, a Câmara vota de novo.
            </p>
            <p>
              <strong>Norma:</strong> lei, decreto legislativo ou resolução já publicados.
            </p>
          </div>
        </details>
        <details className="accordion">
          <summary>API de dados abertos</summary>
          <div className="accordion-body">
            <p>
              <strong>API</strong> é o canal pelo qual a Câmara entrega seus registros públicos diretamente a programas de computador. O
              portal se atualiza por essa API oficial, sem digitação manual. Veja a <Link href="/metodologia">Metodologia</Link> e os{" "}
              <Link href="/dados">Dados abertos</Link>.
            </p>
          </div>
        </details>
      </div>
    </>
  );
}
