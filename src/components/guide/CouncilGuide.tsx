import Link from "next/link";
import { SITE } from "@/lib/site";

export function CouncilGuide() {
  return (
    <>
      <h2 id="papel">O que faz um vereador e o que cabe à Prefeitura</h2>
      <p>
        Um exemplo em {SITE.city}: um vereador pode pedir o reparo de uma rua e acompanhar a resposta. A Prefeitura organiza a obra. No portal, você encontra o pedido e o link para conferir o documento original.
      </p>
      <div className="quadro-duplo">
        <section className="quadro-card" aria-labelledby="q-camara">
          <h3 id="q-camara">Câmara Municipal (Vereadores)</h3>
          <ul>
            <li><strong>Propõe e vota leis.</strong> Os vereadores apresentam projetos de lei, discutem as propostas e votam. Também votam o orçamento da cidade.</li>
            <li><strong>Fiscaliza os gastos da Prefeitura.</strong> Os vereadores pedem documentos, acompanham obras e analisam contratos e contratações. A Câmara também julga as contas do prefeito.</li>
            <li><strong>Encaminha pedidos dos moradores.</strong> Por exemplo, um vereador pode pedir que a Prefeitura troque uma lâmpada na rua.</li>
          </ul>
        </section>
        <section className="quadro-card" aria-labelledby="q-prefeitura">
          <h3 id="q-prefeitura">Prefeitura (Prefeito e Secretarias)</h3>
          <ul>
            <li><strong>Executa obras e serviços:</strong> gerencia as equipes de pavimentação, iluminação, limpeza, postos de saúde e escolas municipais.</li>
            <li><strong>Administra o orçamento:</strong> arrecada tributos, contrata fornecedores e define a ordem de execução das despesas aprovadas.</li>
            <li><strong>Tem iniciativa exclusiva em cargos e despesas:</strong> somente o prefeito propõe leis sobre remuneração de servidores e estrutura administrativa.</li>
          </ul>
        </section>
      </div>

      <h2 id="dicionario">Glossário de termos legislativos e técnicos</h2>
      <p>Definições objetivas para termos jurídicos e de tecnologia exibidos nas listas e fichas do portal:</p>
      <div className="acordeoes">
        <details className="acordeao" open>
          <summary>Proposição e ementa</summary>
          <div className="acordeao-corpo">
            <p>
              <strong>Proposição</strong> é uma proposta apresentada oficialmente à Câmara. Pode ser um pedido de informação, uma sugestão de obra ou um projeto de lei.
            </p>
            <p>
              <strong>Ementa</strong> é o resumo que aparece no início do documento. Ele diz do que o texto trata. Por exemplo:{" "}
              <em>“Solicita operação tapa-buraco no bairro Araretama”</em>.
            </p>
          </div>
        </details>
        <details className="acordeao">
          <summary>Coautoria, tramitação, sanção, veto e norma</summary>
          <div className="acordeao-corpo">
            <p>
              <strong>Coautoria:</strong> dois ou mais vereadores assinam a mesma proposta. Ela aparece no perfil de cada um e conta uma vez no total da cidade.
            </p>
            <p>
              <strong>Tramitação:</strong> percurso do projeto pelas comissões técnicas até a votação em plenário.
            </p>
            <p>
              <strong>Sanção e veto:</strong> ao aprovar um projeto de lei, a Câmara o envia ao prefeito, que pode sancioná-lo (dar sua aprovação)
              ou vetá-lo no todo ou em parte, devolvendo a matéria para nova decisão do plenário.
            </p>
            <p>
              <strong>Norma:</strong> texto legal já publicado e em vigor (lei ordinária, lei complementar, decreto legislativo ou resolução).
            </p>
          </div>
        </details>
        <details className="acordeao">
          <summary>API de Dados Abertos</summary>
          <div className="acordeao-corpo">
            <p>
              <strong>API</strong> (Interface de Programação de Aplicações) é o canal eletrônico mantido pela própria Câmara Municipal para
              entregar os registros públicos em formato estruturado diretamente a programas de computador, sem transcrição manual de páginas. É
              a partir dessa API oficial que o portal atualiza sua base de dados. Saiba mais em <Link href="/metodologia">Metodologia</Link> ou
              acesse os arquivos em <Link href="/dados">Dados abertos</Link>.
            </p>
          </div>
        </details>
      </div>

    </>
  );
}
