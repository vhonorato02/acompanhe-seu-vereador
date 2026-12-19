# Histórico de versões

Este arquivo registra as mudanças de cada versão do Acompanhe seu Vereador. O
projeto segue o [Versionamento Semântico](https://semver.org/lang/pt-BR/): a
versão principal muda quando um nome de campo, arquivo ou URL pública dos
dados abertos muda (ver [docs/data-format.md](docs/data-format.md)).

## 1.0.0-rc.7 (2026-12-19)

### Correções de dados

- Regras de assunto 2026-12-19: nome de lugar, secretaria ou ponto de referência deixa de definir o assunto do pedido. Na validação, os pedidos sem nenhum erro de assunto passaram de 137 para 162 em 200 (68,5% para 81%).
- A cobertura caiu de 14.724 para 14.341 dos 16.518 pedidos. A revocação piorou em iluminação, água e assistência social. Os números por assunto estão em [docs/classificacao.md](docs/classificacao.md).
- Natureza das leis refeita, com homenagem, tributo, patrimônio e utilidade pública à parte. As leis sem natureza identificada caíram de 153 para 11.
- O cartão diz a ausência certa para cada tipo: pedido, sugestão de projeto, moção, emenda e emenda impositiva.
- Meses fora do padrão agora são os que têm um dia com mais de 1,5 vez o dia mais cheio de um mês comum. A observação acompanha o gráfico e a tabela.
- Pedidos repetidos contam todos os bairros e assuntos da ementa, e não só o primeiro.

### Novidades

- Moreira César aparece na capa e no perfil, com rótulo de distrito, contagem, denominador, trecho de um documento e caminho para a lista. Continua fora da comparação de bairros, com o motivo à vista.
- A metodologia publica precisão, revocação e erro por assunto, com denominador, e separa cobertura de precisão. Traz exemplos de acerto indevido e de falta.
- Conjunto dourado com 885 pedidos rotulados e teste que impede a regra de piorar.
- /lacunas mostra, por vereador, quantos documentos estão sem desfecho, com link para a lista. Inclui tempo de mandato e papel na coautoria.
- O manifesto ganha `hash.conteudo`, que só muda quando um documento muda, e `licenca`.

### Ajustes

- O perfil demorava até 5 segundos para abrir. O servidor refazia os 11 perfis ao mesmo tempo, porque a capa os carrega antes do clique. As páginas agora são geradas uma vez por publicação. O prazo do cache público não mudou: 300 segundos.
- O total bruto do perfil virou uma linha de texto que avisa que a soma não mede o mandato. Percentuais de assunto mostram o denominador.
- O cartão mostra a data de publicação com rótulo e a data da coleta. O texto compartilhado leva data, desfecho e fonte.
- Emendas impositivas e tipos raros ganham nome legível. Siglas e nomes próprios ficam corretos nas ementas em maiúsculas.
- Movimento reduzido desliga a transição da gaveta de filtros. O link da prova do distrito ganha sublinhado.

### Verificação e reversão

- Verifique com npm audit, npm run lint, npm run typecheck, npm test, npm run build, npm run test:e2e e npm run audit:production. No ar, confira versão e sha em /api/health e `versoes.regras` 2026-12-19 no manifesto.
- Para reverter, restaure a imagem anterior na VPS e reverta o commit desta versão. A tabela do PostgreSQL permanece intacta.

## 1.0.0-rc.6 (2026-12-18)

### Correções de dados (ccf241a)

- O perfil nomeia cada unidade: projetos que viraram lei e leis que citam projetos deixam de parecer o mesmo número (45 e 48). Há teste automático.
- A lista de leis mostra cada norma uma vez e trata o substitutivo como relação. Homenagens saem dos assuntos de pedidos e as emendas impositivas ganham grupo próprio.
- Bairros são conferidos com um gazetteer do OpenStreetMap, e o cartão mostra o trecho que motivou a classificação. Nomes de rua, bairro e secretaria não definem mais o assunto.
- O manifesto informa versão do coletor, versão das regras, hash, contagem por tipo, ementas omitidas e diferenças para a coleta anterior.
- O cartão traz desfecho ou ausência nomeada, fonte e compartilhamento com contexto.

### Novidades (aadd15b)

- Página /lacunas com o que os dados coletados não informam, e entrada guiada em /comecar, com uma pergunta por tela.
- Leis separadas por natureza, pedidos repetidos agrupados, meses fora do padrão anotados e percentuais com denominador.
- A metodologia publica a amostragem manual da classificação.
- O conteúdo ganha altura mínima, e o rodapé deixa de se deslocar durante o carregamento (CLS de 0,100 para 0,000).

### Ajustes após a publicação

- data-watch e refresh-data seguem o redirecionamento do endereço público até a VPS. Sem isso, o alerta abria uma issue falsa (#14).
- A auditoria de produção reconhece as emendas impositivas como projetos e leis que citam "Projeto de Lei Ordinária". As comparações não mudaram.

### Verificação e reversão

- Verifique com npm audit, npm run lint, npm run typecheck, npm test, npm run build, npm run test:e2e e npm run audit:production. No ar, confira versão e sha em /api/health e os campos novos em /dados/manifesto.json.
- Para reverter, restaure a imagem anterior na VPS e reverta os commits desta versão. A tabela do PostgreSQL permanece intacta.

## 1.0.0-rc.5 (2026-12-18)

- 12e152d atualiza Next.js, TypeScript, Playwright, tipos e tsx. O lint usa a árvore do Babel para preservar as regras com TypeScript 7. A leitura em produção fica restrita ao caminho conhecido da cópia do PostgreSQL.
- 7c0fe36 separa o distrito dos gráficos de bairros na capa e nos perfis. A pesquisa de locais encontra ambos. O extrator reconhece distrito sem a preposição, normaliza pontuação e evita juntar texto posterior ao nome. Uma ementa corrigida renova a classificação.
- O coletor verifica mais uma página após a primeira inteiramente antiga. A nova chave de cache inicia uma leitura integral e preserva a chave anterior.
- Verifique com npm ci, npm outdated, npm audit, npm run lint, npm run typecheck, npm test, npm run build e npm run audit:production. Em produção, confira o modo no manifesto e compare os filtros com as contagens em /bairros.
- Para reverter, restaure a imagem anterior na VPS e reverta 7c0fe36 e 12e152d nessa ordem. O banco permanece intacto.

## 1.0.0-rc.4 (2026-12-18)

### Persistência na VPS (0cd6f71)

- Docker e scripts/start-portal.mjs gravam e releem cada coleta no PostgreSQL. O SHA-256 deve coincidir com o arquivo da publicação. Isso preserva o histórico mesmo após a troca de imagem.
- A publicação verifica o armazenamento em /api/health. As páginas passam a revalidar em 300 segundos. O modo offline foi preservado.
- Para verificar e reverter sem perder o histórico, siga [Operação](docs/operations.md#persistência-e-recuperação).

### Correção de segurança e atualização

- Amplia a área de toque dos links do glossário e remove a animação de abertura que interferia na auditoria de acessibilidade.

- Atualiza a dependência transitiva semver de 7.8.5 para 7.8.6 no lockfile, corrigindo GHSA-rfgr-cjwv-66j6, que interrompia o audit e impedia o refresh.
- Verificação: `npm ci`, `npm audit --audit-level=moderate` e o workflow refresh-data; confirme também `execucao.coletadoEm` no manifesto público.
- Reversão: reverta o commit desta versão. A versão anterior volta a falhar no audit enquanto o advisory estiver ativo.

## 1.0.0-rc.3 (2026-11-29)

### Novidades

- Leitura sem internet: as páginas abertas ficam salvas no aparelho e
  continuam disponíveis sem conexão, sempre com um aviso da data e da hora da
  cópia. O início, os vereadores, os bairros e o "Como funciona" já ficam
  salvos na instalação.
- Sem conexão, uma página ainda não aberta mostra a lista das páginas salvas
  neste aparelho.
- O aplicativo instalado ganhou capturas de tela na instalação, descrições nos
  atalhos, abertura na janela já aberta e rotação livre da tela.

### Documentação

- O registro de decisão 0006 substitui o 0004 e explica a leitura offline.
- A política de privacidade e a página Sobre descrevem as cópias salvas no
  aparelho.

## 1.0.0-rc.2 (2026-11-29)

### Correções

- A atualização agendada voltava a ser adiada a cada execução depois que o
  repositório passou a ser privado, porque o workflow não tinha permissão para
  consultar as execuções anteriores. A permissão foi concedida e respostas de
  erro da API do GitHub não são mais lidas como horário da última atualização.

## 1.0.0-rc.1 (2026-11-27)

Primeira versão candidata.

### Portal

- Perfis de todos os vereadores em exercício, com o mesmo layout, as mesmas
  métricas e retratos oficiais nas cores originais.
- Busca de proposições e normas por texto, tipo, vereador, bairro, assunto e
  período, com o estado dos filtros na URL.
- Páginas de bairro, comparação entre vereadores e funil de projeto a lei.
- Toda contagem leva à lista que a produz, e todo registro leva à página
  oficial da Câmara.
- Páginas de metodologia, privacidade, termos de uso e correções.
- Aplicação web instalável, com funcionamento offline das páginas visitadas.
- Temas claro, escuro e automático; meta de acessibilidade WCAG 2.2 AA.

### Dados

- Coleta incremental a cada build de produção, com coleta completa pelo menos
  a cada 30 dias e salvaguardas contra totais implausíveis, mudança de esquema
  e dados de amostra em produção.
- Tratamento da verificação anti-robô do servidor da Câmara, com pausas e
  recusa controlada.
- Dados abertos em CSV e JSON sob a licença CC BY 4.0, com manifesto, dicionário
  de campos e guia de citação.
- Omissão de ementas que expõem dados pessoais sensíveis de particulares.

### Operação e segurança

- Atualização agendada a cada 3 horas quando os dados vencem e monitoramento
  de frescor três vezes por dia.
- Cabeçalhos de segurança (CSP, HSTS), validação estrita de entrada, limite de
  requisições em `/api/busca` e registro de erros sem dados pessoais.
- Integração contínua com lint, tipos, testes unitários, build e testes de
  ponta a ponta com axe.

