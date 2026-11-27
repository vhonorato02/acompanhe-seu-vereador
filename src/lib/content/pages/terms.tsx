import Link from "next/link";
import { Contact } from "@/components/Contact";
import { Toc } from "@/components/Toc";
import { displayHost, longDate } from "@/lib/format";
import { SITE } from "@/lib/site";

export const TERMS = {
  title: "Termos de uso",
  description: `Condições de uso do ${SITE.name}: natureza do serviço, reutilização dos dados abertos, retratos oficiais, neutralidade eleitoral e foro.`,
} as const;

const SECTIONS = [
  { id: "quem", label: "1. Quem mantém o portal" },
  { id: "escopo", label: "2. Natureza do serviço" },
  { id: "responsabilidade", label: "3. Responsabilidade e conferência na fonte" },
  { id: "reuso", label: "4. Reutilização dos dados abertos" },
  { id: "terceiros", label: "5. Retratos, marcas e código" },
  { id: "eleitoral", label: "6. Neutralidade eleitoral" },
  { id: "correcoes", label: "7. Correções e contestações" },
  { id: "foro", label: "8. Revisões, lei aplicável e foro" },
] as const;

export function TermsContent() {
  return (
    <div className="prose">
      <h1>Termos de uso</h1>
      <p className="lede">
        O portal é gratuito e serve para acompanhar a Câmara e pesquisar seus documentos. O texto com valor oficial está sempre no link da
        Câmara indicado em cada registro.
      </p>

      <div className="example">
        <p>
          <strong>Em resumo:</strong> você pode consultar, compartilhar e reutilizar links, gráficos e arquivos para pesquisa, jornalismo,
          educação e controle social, desde que preserve a fonte oficial e a data da coleta, não altere os números e não associe a marca do
          Observatório a campanhas eleitorais. Antes de qualquer afirmação formal, confira o documento original na Câmara.
        </p>
      </div>

      <p className="note">
        Vigentes desde {longDate(SITE.policiesEffectiveDate)}. Ao continuar usando o portal, você declara estar ciente destas condições.
      </p>

      <Toc items={SECTIONS} />

      <h2 id="quem">1. Quem mantém o portal</h2>
      <p>
        O serviço é mantido pelo <strong>{SITE.legalName}</strong>, associação civil sem fins lucrativos e apartidária, CNPJ {SITE.cnpj},
        com sede na {SITE.address}. Comunicações formais devem ser enviadas para <Contact subject="Termos de uso" />.
      </p>

      <h2 id="escopo">2. Natureza do serviço</h2>
      <ul>
        <li>
          <strong>Independência em relação à Câmara.</strong> A {SITE.councilName} não coordena nem chancela o conteúdo publicado aqui. Os
          atos completos e a tramitação oficial estão em <a href={SITE.council.site}>{displayHost(SITE.council.site)}</a>.
        </li>
        <li>
          <strong>Sem ranking nem juízo de valor.</strong> Os painéis mostram quantidades de documentos para orientar a pesquisa. Não há
          notas, classificações entre vereadores nem recomendação de voto.
        </li>
        <li>
          <strong>Leitura automática sinalizada.</strong> Assunto, bairro, destinatário e vínculo entre projeto e lei são deduzidos por
          regras públicas (<Link href="/metodologia">Metodologia</Link>) aplicadas aos dados oficiais, e cada um traz aviso visual em toda a
          interface.
        </li>
        <li>
          <strong>Atualização periódica.</strong> A coleta automática roda {SITE.refreshCadence}, e cada página informa a data e a hora da
          última coleta. Entre uma coleta e outra, a Câmara pode ter publicado documentos que ainda não aparecem aqui.
        </li>
        <li>
          <strong>Gratuidade.</strong> O portal não cobra, não exige cadastro, não exibe anúncios e não recebe patrocínio de agentes
          políticos.
        </li>
      </ul>

      <h2 id="responsabilidade">3. Responsabilidade e conferência na fonte</h2>
      <p>
        Cada coleta passa por verificações automáticas antes de ser publicada. Se alguma falhar, o portal continua exibindo a última coleta
        válida. Ainda assim, o serviço é oferecido no estado em que se encontra, sem garantia de funcionamento ininterrupto nem de ausência
        de erros, inclusive erros que já existam na fonte oficial.
      </p>
      <p>
        Para reportagens, petições ou pronunciamentos públicos, confira o documento original no link oficial da Câmara. O Observatório não
        responde por decisões ou conclusões tomadas sem essa conferência, por interpretações de terceiros, pela indisponibilidade da API da
        Câmara nem pelo conteúdo de páginas externas.
      </p>
      <p>
        As classificações automáticas são indícios extraídos do texto. Elas não constituem afirmação do Observatório sobre a conduta de
        qualquer pessoa.
      </p>

      <h2 id="reuso">4. Reutilização dos dados abertos</h2>
      <p>
        Os registros legislativos são informação pública da {SITE.councilName}, que permite o acesso livre para qualquer finalidade,
        respeitada a legislação. A organização desses registros feita pelo Observatório (seleção, contagens, arquivos CSV e JSON, gráficos e
        textos explicativos) é licenciada sob a <a href={SITE.dataLicense.url}>{SITE.dataLicense.title}</a> ({SITE.dataLicense.name}):
        qualquer pessoa pode copiar, adaptar e redistribuir esse material, inclusive para fins comerciais, desde que dê o crédito indicado
        abaixo e informe se fez alterações.
      </p>
      <div className="frame-pair">
        <section className="frame-card" aria-labelledby="r-allowed">
          <h3 id="r-allowed">Pode</h3>
          <ul>
            <li>
              Baixar os arquivos CSV e JSON em <Link href="/dados">Dados abertos</Link> para pesquisa, jornalismo, educação ou projetos
              cívicos.
            </li>
            <li>
              Citar a origem e a data da coleta: <em>“{SITE.councilName}, organizado por {SITE.name} ({SITE.organization})”</em>.
            </li>
            <li>
              Conferir as regras de contagem na <Link href="/metodologia">Metodologia</Link> e pedir acesso ao código-fonte para auditá-lo.
            </li>
          </ul>
        </section>
        <section className="frame-card" aria-labelledby="r-forbidden">
          <h3 id="r-forbidden">Não pode</h3>
          <ul>
            <li>Alterar números ou publicar recortes manipulados atribuindo-os ao Observatório.</li>
            <li>
              Fazer raspagem em massa das páginas em vez de usar os arquivos de <Link href="/dados">Dados abertos</Link>.
            </li>
            <li>
              Explorar nomes de particulares citados em ementas em desacordo com a <Link href="/privacidade">LGPD</Link>.
            </li>
          </ul>
        </section>
      </div>

      <h2 id="terceiros">5. Retratos, marcas e código</h2>
      <ul>
        <li>
          <strong>Documentos e retratos oficiais</strong> pertencem à {SITE.councilName}. As fotografias são exibidas nas cores originais e
          no mesmo recorte circular para todos os vereadores em exercício, para que cada um seja identificado da mesma forma. Qualquer
          gabinete pode pedir ao Observatório a atualização da foto oficial ou a troca por iniciais neutras.
        </li>
        <li>
          <strong>Nome, emblema e logotipo</strong> pertencem ao Observatório Social do Brasil e à unidade de {SITE.city}. É proibido
          usá-los para sugerir endosso ou parceria que não exista.
        </li>
        <li>
          <strong>Código-fonte</strong> licenciado sob a licença {SITE.codeLicense}; o acesso ao repositório é concedido a quem pedir pelo endereço{" "}
          <Contact subject="Acesso ao código-fonte" />. A licença não se estende às marcas institucionais nem aos documentos e retratos
          da Câmara.
        </li>
      </ul>

      <h2 id="eleitoral">6. Neutralidade eleitoral (Lei nº 9.504/1997)</h2>
      <p>
        Todos os perfis têm a mesma estrutura, e os vereadores aparecem em ordem alfabética. A quantidade de documentos descreve a atividade
        registrada; não mede desempenho nem qualidade do mandato. O Observatório não apoia candidatos nem partidos. Quem reproduzir os dados
        deve preservar o contexto, indicar a fonte e não sugerir apoio do Observatório a candidatura, partido ou mandato.
      </p>

      <h2 id="correcoes">7. Correções e contestações</h2>
      <p>
        Vereadores, gabinetes, titulares de dados e qualquer cidadão podem apontar erros ou contestar informações em{" "}
        <Link href="/correcoes">Correções</Link> ou pelo endereço <Contact subject="Contestação" />. Cada pedido é analisado e respondido em
        até {SITE.responseDeadline}. Quando o erro vem da fonte oficial, o pedido também deve ser feito à Câmara.
      </p>

      <h2 id="foro">8. Revisões, lei aplicável e foro</h2>
      <p>
        Alterações nestes termos passam a valer quando publicadas nesta página com nova data de vigência. Aplica-se a legislação brasileira,
        e fica eleito o foro da {SITE.forum}, ressalvado o foro do domicílio do usuário quando a lei o assegurar.
      </p>
    </div>
  );
}
