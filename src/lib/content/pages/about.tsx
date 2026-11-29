import Link from "next/link";
import { Contact } from "@/components/Contact";
import { Toc } from "@/components/Toc";
import { displayHost } from "@/lib/format";
import { SITE } from "@/lib/site";

export const ABOUT = {
  title: "Sobre",
  description: `Quem mantém o ${SITE.name}, para que ele serve, os princípios editoriais do projeto e como instalá-lo no celular.`,
} as const;

const SECTIONS = [
  { id: "quem", label: "Quem mantém e por quê" },
  { id: "principios", label: "Princípios editoriais" },
  { id: "nao-e-camara", label: "Independência" },
  { id: "instalar", label: "Instalar no celular" },
  { id: "privacidade", label: "Privacidade e aparência" },
  { id: "creditos", label: "Fontes, marca e código" },
] as const;

export function AboutContent() {
  return (
    <div className="prose">
      <h1>Sobre o {SITE.name}</h1>
      <p className="lede">
        O {SITE.name} é um serviço gratuito do <strong>{SITE.organization}</strong>. Ele organiza o que os vereadores apresentam na{" "}
        {SITE.councilName} e leva cada resultado ao documento oficial correspondente.
      </p>

      <Toc items={SECTIONS} />

      <h2 id="quem">Quem mantém e por quê</h2>
      <p>
        O {SITE.organization} (CNPJ {SITE.cnpj}) é uma associação civil sem fins lucrativos e apartidária, integrante do{" "}
        <a href={SITE.osb.network}>Sistema Observatório Social do Brasil</a>. Sua missão é: “{SITE.mission}” As demais ações da entidade
        estão em <a href={SITE.osb.site}>{displayHost(SITE.osb.site)}</a>.
      </p>
      <p>
        O portal lê a API pública da Câmara automaticamente, {SITE.refreshCadence}, e ajuda a responder perguntas como:
      </p>
      <ul>
        <li>
          o que foi pedido para o meu bairro? (<Link href="/bairros">Bairros</Link>)
        </li>
        <li>
          quais projetos de cada vereador viraram lei? (<Link href="/vereadores">Vereadores</Link>)
        </li>
        <li>
          como dois ou três vereadores se comparam na mesma escala? (<Link href="/comparar">Comparar</Link>)
        </li>
        <li>
          onde baixar os dados completos para pesquisa? (<Link href="/dados">Dados abertos</Link>)
        </li>
      </ul>

      <h2 id="principios">Princípios editoriais</h2>
      <ol className="steps">
        <li>
          <strong>Apartidarismo.</strong> Os vereadores aparecem sempre em ordem alfabética, sem ranking, nota ou cor de partido.
        </li>
        <li>
          <strong>Números verificáveis.</strong> Todo total leva à lista exata dos documentos que o compõem.
        </li>
        <li>
          <strong>Contexto antes da comparação.</strong> Quantidade de documentos não mede qualidade nem produtividade de um mandato.
        </li>
        <li>
          <strong>Fonte separada de leitura automática.</strong> O que a Câmara publica fica separado do que o portal deduz pelo texto, e
          a leitura automática é sempre sinalizada.
        </li>
        <li>
          <strong>Limites declarados.</strong> O que a fonte oficial não fornece, como votos nominais e presença em plenário, é dito com
          clareza em <Link href="/como-funciona">Como funciona</Link>.
        </li>
        <li>
          <strong>Direito à revisão.</strong> Qualquer pessoa pode apontar um erro ou pedir proteção de dado pessoal em{" "}
          <Link href="/correcoes">Correções</Link>, com resposta em até {SITE.responseDeadline}.
        </li>
      </ol>

      <h2 id="nao-e-camara">Independência</h2>
      <p>
        Este não é o site oficial da {SITE.councilName}, e a Câmara não revisa nem aprova o que é publicado aqui. Os processos completos e
        o texto com validade jurídica estão em <a href={SITE.council.site}>{displayHost(SITE.council.site)}</a>.
      </p>

      <h2 id="instalar">Instalar no celular</h2>
      <p>
        O portal funciona como aplicativo (PWA) e pode ser adicionado à tela inicial sem passar por loja de aplicativos:
      </p>
      <div className="frame-pair">
        <section className="frame-card" aria-labelledby="pwa-android">
          <h3 id="pwa-android">Android (Chrome ou Edge)</h3>
          <p>
            Abra <strong>Mais</strong>, no menu do portal, ou o menu do navegador, e toque em <strong>Instalar aplicativo</strong> ou{" "}
            <strong>Adicionar à tela inicial</strong>.
          </p>
        </section>
        <section className="frame-card" aria-labelledby="pwa-iphone">
          <h3 id="pwa-iphone">iPhone (Safari)</h3>
          <p>
            Toque em <strong>Compartilhar</strong>, na barra do Safari, e depois em <strong>Adicionar à Tela de Início</strong>.
          </p>
        </section>
      </div>
      <p className="small soft">
        As páginas que você abre ficam salvas no aparelho para leitura sem internet. Sem conexão, cada cópia aparece com o aviso da data e
        da hora em que foi salva, para que nenhum número antigo pareça atual.
      </p>

      <h2 id="privacidade">Privacidade e aparência</h2>
      <p>
        O portal não cria contas, não usa cookies e não guarda o que você pesquisa. No menu <strong>Aparência</strong>, você escolhe entre{" "}
        <strong>Automático</strong>, <strong>Claro</strong> e <strong>Escuro</strong>. Os detalhes estão na{" "}
        <Link href="/privacidade">Política de privacidade</Link>, nos <Link href="/termos">Termos de uso</Link> e na{" "}
        <Link href="/metodologia">Metodologia</Link>.
      </p>

      <h2 id="creditos">Fontes, marca e código</h2>
      <ul>
        <li>
          <strong>Dados legislativos:</strong> <a href={SITE.council.openData}>API de Dados Abertos</a> da {SITE.councilName}.
        </li>
        <li>
          <strong>Retratos:</strong> fotografias oficiais publicadas pela Câmara, exibidas nas cores originais e no mesmo recorte circular
          para todos os vereadores.
        </li>
        <li>
          <strong>Identidade visual:</strong> marca e paleta do {SITE.organization}.
        </li>
        <li>
          <strong>Tipografia:</strong> a fonte do próprio sistema do aparelho, sem baixar fontes de terceiros.
        </li>
        <li>
          <strong>Código-fonte:</strong> licença {SITE.codeLicense}; dados organizados pelo portal: licença{" "}
          <a href={SITE.dataLicense.url}>{SITE.dataLicense.name}</a>. O acesso ao repositório é concedido pelo Observatório a quem pedir pelo endereço{" "}
          <Contact subject="Acesso ao código-fonte" />.
        </li>
      </ul>
    </div>
  );
}
