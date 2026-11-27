import type { Metadata } from "next";
import Link from "next/link";
import { Contact } from "@/components/Contact";
import { longDate } from "@/lib/format";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Termos de uso",
  description: `Condições de uso do ${SITE.name}, reutilização de dados abertos, exibição de retratos oficiais e neutralidade eleitoral.`,
  alternates: { canonical: "/termos" },
};

export default function Terms() {
  return (
    <div className="prose">
      <h1>Termos de uso</h1>
      <p className="lede">
        Você pode usar o portal gratuitamente para acompanhar a Câmara e pesquisar documentos. Para conferir o texto que tem valor oficial, abra o link da Câmara em cada registro.
      </p>

      <div className="example">
        <p>
          <strong>Condição central de uso:</strong> links, gráficos e arquivos abertos podem ser consultados, compartilhados e reutilizados para
          pesquisa e jornalismo desde que a fonte oficial e a data da coleta sejam preservadas, sem adulteração estatística e sem vinculação da
          marca do Observatório a campanhas eleitorais. Antes de afirmações formais, confira sempre o link oficial na Câmara.
        </p>
      </div>

      <p className="note">Vigentes desde {longDate(SITE.policiesEffectiveDate)}. O acesso contínuo ao portal implica ciência destas condições.</p>

      <nav className="toc" aria-label="Nesta página">
        <p className="toc-title">Nesta página</p>
        <ul>
          <li><a href="#quem">1. Identificação do mantenedor</a></li>
          <li><a href="#escopo">2. Natureza do serviço</a></li>
          <li><a href="#responsabilidade">3. Responsabilidade e conferência na fonte</a></li>
          <li><a href="#reuso">4. Reutilização dos dados</a></li>
          <li><a href="#terceiros">5. Retratos, marcas e código</a></li>
          <li><a href="#eleitoral">6. Neutralidade eleitoral</a></li>
          <li><a href="#correcoes">7. Correções e contestações</a></li>
          <li><a href="#foro">8. Legislação e foro</a></li>
        </ul>
      </nav>

      <h2 id="quem">1. Quem mantém o portal</h2>
      <p>
        O serviço é operado pelo <strong>{SITE.legalName}</strong>, associação civil sem fins lucrativos e apartidária, CNPJ {SITE.cnpj}, com
        sede na {SITE.address}. Comunicações formais devem ser encaminhadas para <Contact subject="Termos de uso" />.
      </p>

      <h2 id="escopo">2. Natureza do serviço</h2>
      <ul>
        <li>
          <strong>Independência perante o Legislativo:</strong> a Câmara Municipal de {SITE.city} não coordena nem chancela o conteúdo aqui
          publicado. Os atos completos e tramitações vigentes constam em{" "}
          <a href="https://www.pindamonhangaba.sp.leg.br">pindamonhangaba.sp.leg.br</a>.
        </li>
        <li>
          <strong>Sem ranking nem juízo de valor:</strong> os painéis exibem volumes documentais para orientar pesquisas temáticas, sem atribuição
          de notas, rankings ou recomendações de voto.
        </li>
        <li>
          <strong>Classificações automatizadas:</strong> categorias de assunto, bairro, destinatário e vínculo projeto-lei derivam de regras
          abertas (<Link href="/metodologia">Metodologia</Link>) sobre dados da API de Dados Abertos e trazem aviso visual em toda a interface.
        </li>
        <li>
          <strong>Atualização periódica:</strong> a coleta automática roda cerca de duas vezes por dia, e cada página informa a data e a hora
          da última coleta. Entre uma coleta e outra, a Câmara pode ter publicado documentos que ainda não aparecem aqui.
        </li>
        <li>
          <strong>Gratuidade:</strong> o portal é gratuito, não exige cadastro e não tem anúncios nem patrocínio de agentes políticos.
        </li>
      </ul>

      <h2 id="responsabilidade">3. Responsabilidade e conferência na fonte</h2>
      <p>
        Cada coleta passa por verificações automáticas antes de ser publicada; se falhar, o portal continua exibindo a última coleta válida.
        Ainda assim, o serviço é oferecido no estado em que se encontra, sem garantia de funcionamento ininterrupto nem de ausência de erros,
        inclusive erros já presentes na fonte oficial.
      </p>
      <p>
        Para reportagens, petições ou pronunciamentos públicos, o usuário deve verificar o documento original no link oficial da Câmara. O
        Observatório não responde por decisões ou conclusões tomadas sem essa conferência, por interpretações de terceiros, por
        indisponibilidade da API da Câmara nem pelo conteúdo de páginas externas.
      </p>
      <p>
        As classificações automáticas (assunto, bairro, destinatário e vínculo entre projeto e lei) são indícios de leitura do texto, não
        afirmações do Observatório sobre a conduta de qualquer pessoa.
      </p>

      <h2 id="reuso">4. Reutilização dos dados abertos</h2>
      <div className="frame-pair">
        <section className="frame-card" aria-labelledby="r-allowed">
          <h3 id="r-allowed">Usos autorizados</h3>
          <ul>
            <li>Baixar os conjuntos em CSV e JSON em <Link href="/dados">Dados abertos</Link> para pesquisa, jornalismo, educação ou projetos cívicos.</li>
            <li>Citar origem e data da coleta: <em>“Câmara Municipal de {SITE.city}, organizado por {SITE.name} ({SITE.organization})”</em>.</li>
            <li>Auditar scripts e regras de contagem no repositório público do projeto.</li>
          </ul>
        </section>
        <section className="frame-card" aria-labelledby="r-forbidden">
          <h3 id="r-forbidden">Condutas vedadas</h3>
          <ul>
            <li>Adulterar valores ou publicar recortes manipulados atribuindo-os ao Observatório Social.</li>
            <li>Realizar raspagem massiva sobre páginas HTML em vez de consumir diretamente os arquivos de <Link href="/dados">Dados abertos</Link>.</li>
            <li>Explorar nomes de particulares citados em ementas em desacordo com a <Link href="/privacidade">LGPD</Link>.</li>
          </ul>
        </section>
      </div>

      <h2 id="terceiros">5. Retratos oficiais, marcas e código-fonte</h2>
      <ul>
        <li>
          <strong>Documentos e retratos oficiais:</strong> pertencem à Câmara Municipal de {SITE.city}. As fotografias oficiais são exibidas em
          suas cores originais e no mesmo enquadramento circular uniforme para identificação cívica equânime dos vereadores em exercício;
          qualquer gabinete pode requerer a atualização da foto oficial ou substituição por iniciais neutras junto ao Observatório.
        </li>
        <li>
          <strong>Marcas institucionais:</strong> nome, emblema e logotipo pertencem ao Observatório Social do Brasil e à unidade de {SITE.city},
          sendo proibido utilizá-los para sugerir endosso ou parceria inexistente.
        </li>
        <li>
          <strong>Código-fonte:</strong> licenciado sob termos MIT em{" "}
          <a href={SITE.repository}>{SITE.repository.replace("https://", "")}</a>, sem extensão às marcas institucionais.
        </li>
      </ul>

      <h2 id="eleitoral">6. Neutralidade cívica e período eleitoral (Lei nº 9.504/1997)</h2>
      <p>
        Os perfis têm a mesma estrutura e os vereadores aparecem em ordem alfabética. A quantidade de documentos descreve a atividade
        registrada; não mede desempenho nem qualidade do mandato. O Observatório não apoia candidatos nem partidos. Quem reproduz os dados deve
        preservar o contexto, indicar a fonte e não sugerir apoio do Observatório a candidatura, partido ou mandato.
      </p>

      <h2 id="correcoes">7. Correções e contestações</h2>
      <p>
        Vereadores, gabinetes, titulares de dados e qualquer cidadão podem apontar erros ou contestar uma informação em{" "}
        <Link href="/correcoes">Correções</Link> ou pelo endereço <Contact subject="Contestação" />. Cada pedido é analisado e respondido em
        até 15 dias corridos. Quando o erro vem da fonte oficial, o pedido deve ser feito também à Câmara.
      </p>

      <h2 id="foro">8. Revisões, lei aplicável e foro</h2>
      <p>
        Alterações nestes termos entram em vigor mediante publicação atualizada nesta rota com nova data de vigência. Aplica-se a legislação
        brasileira, elegendo-se o foro da Comarca de Pindamonhangaba-SP, ressalvado o foro de domicílio do usuário quando assegurado por lei.
      </p>
    </div>
  );
}
