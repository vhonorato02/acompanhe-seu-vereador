import Link from "next/link";
import { Contact } from "@/components/Contact";
import { Toc } from "@/components/Toc";
import { WITHHELD_SUMMARY } from "@/lib/content/omissions";
import { longDate } from "@/lib/format";
import { SITE } from "@/lib/site";

export const PRIVACY = {
  title: "Política de privacidade",
  description: `Como o ${SITE.name} trata dados pessoais, o que fica no seu aparelho e como exercer os direitos previstos na LGPD (Lei nº 13.709/2018).`,
} as const;

const SECTIONS = [
  { id: "controlador", label: "1. Controlador e canal do titular" },
  { id: "visitantes", label: "2. O que acontece durante a navegação" },
  { id: "publicados", label: "3. Dados públicos exibidos" },
  { id: "direitos", label: "4. Direitos do titular" },
  { id: "seguranca", label: "5. Segurança da informação" },
  { id: "mudancas", label: "6. Alterações nesta política" },
] as const;

export function PrivacyContent() {
  return (
    <div className="prose">
      <h1>Política de privacidade</h1>
      <p className="lede">
        Quais dados aparecem no portal, o que fica salvo no seu aparelho e como pedir a revisão de uma informação pessoal.
      </p>

      <div className="example">
        <p>
          <strong>Em resumo:</strong> o portal não usa cookies, rastreadores, contas de usuário nem histórico de buscas. Os atos exibidos vêm
          de registros públicos oficiais da Câmara. Quando uma ementa expõe dado pessoal sensível de um cidadão comum, o resumo é ocultado, e
          pedidos de revisão são respondidos em até <strong>{SITE.responseDeadline}</strong> pelo endereço <Contact subject="Privacidade" />.
        </p>
      </div>

      <p className="note">
        Vigente desde {longDate(SITE.policiesEffectiveDate)}. Complementa a{" "}
        <a href={SITE.osb.privacy}>política de privacidade institucional do {SITE.organization}</a>.
      </p>

      <Toc items={SECTIONS} />

      <h2 id="controlador">1. Controlador e canal do titular</h2>
      <p>
        Para os fins da LGPD, o <strong>controlador</strong> (art. 5º, VI) é o <strong>{SITE.legalName}</strong>, associação civil sem fins
        lucrativos e apartidária, CNPJ {SITE.cnpj}, com sede na {SITE.address}.
      </p>
      <p>
        O canal de comunicação com titulares de dados, inclusive para os fins do art. 41 da LGPD, é{" "}
        <Contact subject="LGPD - pedido de titular" />. O pedido é gratuito e não exige cadastro.
      </p>

      <h2 id="visitantes">2. O que acontece durante a navegação</h2>
      <ul>
        <li>
          <strong>Sem cadastro, cookies ou rastreadores.</strong> Não há contas, anúncios, pixels de redes sociais nem serviços externos de
          estatística de acesso.
        </li>
        <li>
          <strong>Preferência de aparência.</strong> Por padrão, o tema acompanha a configuração do seu aparelho. Se você escolher{" "}
          <em>Claro</em> ou <em>Escuro</em> no menu <strong>Aparência</strong>, só essa escolha (<code>light</code> ou <code>dark</code>)
          fica guardada no <code>localStorage</code> do navegador. Ela não é enviada ao servidor, não identifica você e é apagada quando você
          volta para <em>Automático</em>.
        </li>
        <li>
          <strong>Buscas sem histórico.</strong> O que você digita na busca é usado apenas para responder àquela consulta e não é gravado.
        </li>
        <li>
          <strong>Leitura sem internet.</strong> O navegador guarda no próprio aparelho uma cópia das páginas abertas (até 60), com estilos,
          ícones e fotos, para que possam ser lidas sem conexão. Essas cópias não são enviadas a ninguém e são apagadas quando você limpa os
          dados do site no navegador. O que você digita na busca não é guardado.
        </li>
        <li>
          <strong>Registros técnicos da hospedagem.</strong> A Vercel Inc., operadora da infraestrutura, registra automaticamente dados
          técnicos de cada acesso (endereço IP, data, página e navegador) para segurança e defesa contra ataques, conforme a política de
          privacidade dela. Esses dados podem ser processados fora do Brasil. O Observatório não usa esses registros para identificar
          visitantes.
        </li>
        <li>
          <strong>Links externos.</strong> Ao abrir documentos da Câmara ou páginas de terceiros, valem as políticas desses sites.
        </li>
      </ul>

      <h2 id="publicados">3. Dados públicos exibidos</h2>
      <p>
        O portal reproduz somente registros públicos da <a href={SITE.council.openData}>API de Dados Abertos</a> da {SITE.councilName}:
      </p>
      <ul>
        <li>
          <strong>Vereadores em exercício:</strong> nome parlamentar, partido, função na Mesa Diretora, retrato oficial e documentos do
          mandato.
        </li>
        <li>
          <strong>Proposições e normas:</strong> tipo, número, ano, data de publicação, autoria, ementa oficial e link para a fonte, sem cópia
          integral de anexos ou processos.
        </li>
      </ul>
      <div className="example">
        <p>
          <strong>Bases legais.</strong> O tratamento se apoia em dados tornados públicos pelo Legislativo, com respeito à boa-fé e ao
          interesse público (LGPD, art. 7º, §§ 3º, 4º e 7º), na Lei de Acesso à Informação (Lei nº 12.527/2011) e no legítimo interesse de
          controle social (art. 7º, IX).
        </p>
        <p>
          <strong>Sem perfilamento (art. 20) e com proteção de dados sensíveis e de crianças e adolescentes (arts. 5º, II, 11 e 14).</strong>{" "}
          A leitura automática de assunto, bairro e destinatário usa apenas o texto dos atos públicos, sem cruzar cadastros nem avaliar o
          comportamento de pessoas. Diante de uma exposição indevida, o Observatório pode ocultar o resumo no portal e nos arquivos abertos.
          Se encontrar um caso, envie o link pelo canal privado acima.
        </p>
      </div>
      <p>
        Os mesmos registros estão em <Link href="/dados">Dados abertos</Link>. Alterações ou remoções feitas pela Câmara aparecem aqui na
        coleta seguinte.
      </p>

      <h2 id="direitos">4. Direitos do titular (art. 18 da LGPD)</h2>
      <p>
        Para confirmar se há dados seus, pedir correção (<Link href="/correcoes">Correções</Link>) ou solicitar a omissão de uma ementa nos
        casos previstos em lei, escreva gratuitamente para <Contact subject="LGPD - pedido de titular" /> e informe a página ou o número do
        ato. Podemos pedir uma verificação simples de identidade para evitar pedidos indevidos de terceiros. A resposta vem em até{" "}
        <strong>{SITE.responseDeadline}</strong>.
      </p>
      <p>
        Quando a omissão é aceita, continuam visíveis o tipo, o número, a data, a autoria e o link da Câmara, e as contagens do mandato não
        mudam. A ementa é substituída, no portal e nos arquivos CSV e JSON, pela nota: <em>“{WITHHELD_SUMMARY}”</em>. Atos de agentes
        públicos no exercício do mandato continuam públicos.
      </p>
      <p>
        <strong>Alcance da omissão.</strong> Ela vale apenas para a cópia mantida pelo Observatório; mudanças no registro original devem ser
        pedidas à Câmara. Se discordar do atendimento, você pode recorrer à{" "}
        <a href={SITE.anpd}>Autoridade Nacional de Proteção de Dados (ANPD)</a>.
      </p>

      <h2 id="seguranca">5. Segurança da informação</h2>
      <p>
        Todo o tráfego usa <strong>HTTPS</strong> com cabeçalhos de proteção, e o portal não armazena senhas nem cadastros. O código é
        coberto por testes automatizados. Relatos de vulnerabilidade são recebidos de forma reservada pelo endereço{" "}
        <Contact subject="Vulnerabilidade de segurança" />.
      </p>

      <h2 id="mudancas">6. Alterações nesta política</h2>
      <p>
        Uma nova versão desta política passa a valer na data de vigência indicada no topo da página. Consulte também os{" "}
        <Link href="/termos">Termos de uso</Link>.
      </p>
    </div>
  );
}
