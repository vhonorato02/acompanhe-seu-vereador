# Operação

Este documento é o roteiro de operação do portal em produção. Cobre como os
dados são atualizados, como o frescor é monitorado, como conferir uma
publicação, o que fazer quando algo falha e como reverter. O coletor de que ele
depende está descrito em [collector.md](collector.md).

Produção:

| Item         | Valor                                                            |
| ------------ | ---------------------------------------------------------------- |
| Site         | <https://acompanhe-seu-vereador.vercel.app>                      |
| Saúde        | <https://acompanhe-seu-vereador.vercel.app/api/health>           |
| Manifesto    | <https://acompanhe-seu-vereador.vercel.app/dados/manifesto.json> |
| Hospedagem   | Um projeto da Vercel, branch de produção `main`.                 |
| Agendador    | GitHub Actions neste repositório.                                |

## Segredos

| Nome                     | Onde                                       | Finalidade                                       |
| ------------------------ | ------------------------------------------ | ------------------------------------------------ |
| `CAMARA_API_TOKEN`       | Vercel, ambiente Production                | Chave da API da Câmara usada pelo coletor.       |
| `VERCEL_DEPLOY_HOOK_URL` | Segredo de repositório do GitHub Actions   | Opcional. Permite ao agendador iniciar um build diretamente. |

Os dois valores são credenciais. Quem tem a URL do deploy hook pode iniciar um
build de produção. Nenhum dos dois pode aparecer no repositório, numa issue,
num trecho de log ou numa conversa. O workflow `quality-gates` procura chaves
da Câmara e chaves privadas nos arquivos versionados a cada push.

## Workflows

| Workflow                              | Gatilho                                          | Finalidade                                  |
| ------------------------------------- | ------------------------------------------------ | ------------------------------------------- |
| `.github/workflows/refresh-data.yml`  | A cada 3 horas, no minuto 17 (00:17, 03:17… UTC); disparo manual | Inicia um build de produção quando os dados vencem. |
| `.github/workflows/data-watch.yml`    | 01:43, 09:43 e 17:43 UTC; disparo manual         | Confere os dados publicados; abre ou fecha uma issue. |
| `.github/workflows/quality-gates.yml` | Push em `main` ou `release/**`; pull requests para `main`; disparo manual | Lint, tipos, testes, build, ponta a ponta. |

Todas as actions de terceiros estão fixadas num SHA de commit.

O repositório é privado, então os minutos do GitHub Actions entram na cota
mensal da conta. O consumo esperado é de cerca de 1.000 a 1.500 minutos por
mês: 240 execuções curtas do `decide`, duas atualizações por dia de até 33
minutos de espera cada, 90 execuções do `data-watch` e o `quality-gates` de
cada push. Se a cota apertar, reduza a espera do `trigger` antes de espaçar o
agendamento.

### Atualização agendada

O `refresh-data` tem dois jobs.

**`decide`** determina se uma atualização está vencida:

1. Um disparo manual está sempre vencido.
2. Nos demais casos, lê `execucao.coletadoEm` do manifesto publicado e o
   horário de início do job `trigger` mais recente entre as últimas 12
   execuções.
3. A atualização vence quando a coleta publicada tem pelo menos 11 horas **e**
   o último `trigger` começou há pelo menos 3 horas. A segunda condição evita
   uma enxurrada de builds enquanto a API da Câmara está falhando.
4. Se o manifesto não puder ser lido, só o tempo desde o último `trigger` é
   considerado, e a execução imprime um aviso.

**`trigger`** inicia o build e espera o resultado:

1. Registra o `coletadoEm` atual.
2. Se `VERCEL_DEPLOY_HOOK_URL` existe, envia um `POST` para o hook. Caso
   contrário, grava o horário UTC atual em `.github/scheduled-refresh`, faz o
   commit em `main` como `chore(data): scheduled refresh <horário>` e o push,
   com até três tentativas usando `git pull --rebase`. O push faz a Vercel
   construir o `main`. O `quality-gates` ignora pushes que só alteram esse
   arquivo.
3. Consulta o manifesto a cada 3 minutos, 11 vezes. O job tem sucesso quando
   `coletadoEm` muda e imprime os novos totais. Depois de 33 minutos sem
   mudança, falha com uma anotação de erro. Nesse caso o build falhou ou ainda
   está rodando, e a Vercel continua servindo a publicação anterior.

O job tem limite de 40 minutos, e o workflow nunca roda duas atualizações ao
mesmo tempo (`concurrency: refresh-data`).

### Monitoramento de frescor

O `data-watch` confere a publicação três vezes por dia:

1. Baixa o manifesto, com uma nova tentativa depois de 2 minutos.
2. Aponta um problema quando a coleta tem mais de 26 horas (a entrada
   `max_age_hours` de um disparo manual substitui esse valor; `0` sempre
   aponta problema, o que serve para testar o caminho do alerta).
3. Lê `/api/health` e aponta um problema se `ok` não for `true` ou se
   `collectedAt` for diferente do `coletadoEm` do manifesto. A diferença
   significa que páginas e arquivos vêm de publicações distintas.
4. Cada item de `execucao.avisos` é apontado como problema.

Quando há qualquer problema, abre uma issue com o título
`Dados publicados desatualizados ou com aviso` e o rótulo `stale-data`, ou
comenta na que já está aberta. Quando todas as checagens passam, fecha essa
issue. A issue é o alerta: acompanhe as issues do repositório para recebê-lo.

## Conferência de uma publicação

Depois de toda publicação em produção, seja de mudança de código ou de
atualização de dados:

1. Leia `/api/health`. Anote `sha`, `version` e `collectedAt`. O `sha` precisa
   ser o commit esperado.
2. Leia `/dados/manifesto.json`. `execucao.coletadoEm` precisa ser igual a
   `collectedAt`, e `execucao.modo` precisa ser `incremental` ou `completo`,
   nunca `amostra`.
3. Leia `execucao.avisos`. Uma foto ausente afeta um perfil; um aviso de
   esquema ou de identificador pode afetar contagens. Ver
   [collector.md](collector.md#avisos) para a ação de cada aviso.
4. Rode a auditoria de produção (ver [Auditorias](#auditorias)). Ela precisa
   terminar com `[audit] OK`.
5. Abra o perfil de um vereador, siga uma contagem até a lista e abra um
   registro no site da Câmara. O registro precisa corresponder.

## Atualização sob demanda

1. Abra **Actions → refresh-data → Run workflow** no `main`.
2. Acompanhe o job `trigger`. Ele termina quando o novo manifesto está no ar.
3. Confira a publicação como descrito acima.

Para forçar uma coleta completa em vez da incremental, defina `COLLECT_FULL=1`
no ambiente Production da Vercel, publique de novo, confira o resultado e
remova a variável. Fora isso, uma coleta completa acontece automaticamente pelo
menos a cada 30 dias.

## Quando uma atualização falha

Uma atualização que falha nunca tira dados do site: a publicação anterior
continua no ar. Siga estes passos, em ordem.

1. **Abra o log do build que falhou na Vercel.** Procure a linha
   `[collect] FAILED: <mensagem>`. A mensagem cita a chamada e o tipo de recusa
   (ver [collector.md](collector.md#condições-de-recusa)).
2. **Classifique a falha.**

   | Tipo           | Causa habitual                                | Ação |
   | -------------- | --------------------------------------------- | ---- |
   | `empty`        | Chave ausente, vencida ou revogada.           | Confira `CAMARA_API_TOKEN`; troque-a se necessário. |
   | `blocked`      | Verificação anti-robô no servidor da Câmara, ainda presente depois de duas pausas (90 s e 240 s). | Espere a próxima tentativa agendada, 3 horas depois. Se todas as tentativas de um dia forem bloqueadas, peça ao setor de TI da Câmara que libere o `User-Agent` do coletor (ver [collector.md](collector.md#cliente-da-api)). |
   | `http`, `network` | Servidor da Câmara indisponível.           | Espere. O agendador tenta de novo a cada 3 horas. |
   | `format`       | A API mudou o formato da resposta.            | Compare uma resposta com `src/lib/council/schema.ts` e atualize o esquema num pull request. |
   | `plausibility` | Totais caíram, laço de paginação ou tipo vazio. | Confira o site da Câmara. Se a queda for real, ver [Conferência dos totais](collector.md#conferência-dos-totais). |

3. **Não cole URLs de requisição.** Elas contêm a chave. Cite a mensagem
   `[collect]`.
4. **Confirme a recuperação.** Depois de corrigir a causa, dispare o
   `refresh-data` e confira a publicação. O `data-watch` fecha sua issue na
   próxima execução limpa.

## Reversão

Se uma publicação está errada (dado incorreto, página quebrada):

1. Na Vercel, abra **Deployments**, selecione a última publicação conferida e
   sabidamente correta e escolha **Promote to Production** (ou **Instant
   Rollback**).
2. Confira `/api/health`, o manifesto e um link oficial.
3. Reverta o commit responsável no Git e faça o push. Faça isso antes da
   próxima atualização agendada, que constrói o `main` e publicaria de novo a
   mudança com defeito.
4. Enquanto a causa não for resolvida, o agendador continua iniciando builds a
   partir do `main`. Para pausá-lo, desative o workflow `refresh-data` em
   **Actions** e reative-o depois.

## Troca da chave da API da Câmara

1. Peça uma nova chave à Câmara (ver
   [reference/council-api.md](reference/council-api.md)).
2. Na Vercel, edite `CAMARA_API_TOKEN` no ambiente Production.
3. Publique a produção de novo, ou dispare o `refresh-data`.
4. Confira a publicação. O `execucao.modo` do manifesto não pode ser
   `amostra`, e o `coletadoEm` precisa ser novo.
5. Peça à Câmara que revogue a chave antiga.

## Nova instância

1. Com acesso concedido pelo Observatório, copie o repositório e altere
   `SITE.url` em `src/lib/site.ts` e os campos do mantenedor em
   `src/lib/content/institution.ts`.
2. Crie um projeto na Vercel a partir da cópia, com branch de produção `main`,
   e defina `CAMARA_API_TOKEN` no ambiente Production.
3. Publique. Enquanto `SITE.url` responder `404` para `/dados/manifesto.json`,
   ou servir um manifesto em modo `amostra`, o build trata a execução como
   primeira publicação: registra
   `[collect] No published manifest yet: first publication of this instance, totals check skipped.`
   e publica. Qualquer outra falha ao ler o manifesto interrompe o build (ver
   [Conferência dos totais](collector.md#conferência-dos-totais)). Confirme que
   o manifesto está no ar e que `execucao.modo` não é `amostra`.
4. Opcionalmente, crie um deploy hook da Vercel para o `main` e guarde-o como
   segredo de repositório `VERCEL_DEPLOY_HOOK_URL`.
5. Ative o GitHub Actions e rode `refresh-data` e `data-watch` uma vez
   manualmente.

## Auditorias

Dois scripts conferem os dados publicados de forma independente do código do
próprio site. Nenhum deles altera arquivos fora de `.tmp-audit/`.

### `npm run audit:production`

Baixa `manifesto.json`, `proposicoes.json`, `normas.json`, `vereadores.json` e
`tipos.json` de `SITE.url/dados` para `.tmp-audit/production-data/`. Os
downloads ficam em cache: apague esse diretório para auditar uma publicação
mais nova. Em seguida confere que:

- os totais do manifesto são iguais ao tamanho dos arquivos;
- os números da página inicial (contagens por grupo, o mês mais movimentado, o
  funil de projeto a lei para vereadores e para o Executivo, pares de
  coautoria), recalculados por uma implementação independente, são iguais aos
  calculados pelo portal;
- em 30 janelas de filtro pseudoaleatórias (semente fixa, para que as
  execuções se repitam), uma contagem independente, a função de contagem do
  portal e a função de lista do portal concordam;
- em 30 registros sorteados, o link está no domínio da Câmara, número e ano são
  lidos de novo com os mesmos valores, e o identificador é igual ao do link;
- a amostra gravada é lida sem erro;
- todo par (`tipo`, `id`) é único.

Imprime `[audit] OK: ...` e termina com código 0, ou imprime cada divergência,
depois `[audit] FAILED with <n> mismatch(es)`, e termina com código 1. Um
relatório completo é gravado em `.tmp-audit/production-audit.json`.

### `npm run audit:heuristics [origem]`

Revisa as regras textuais. `origem` é uma URL ou um diretório local com os
arquivos públicos; o padrão é `SITE.url/dados`. Imprime um relatório em
Markdown com:

- o número de registros por tema e até 15 requerimentos sem tema;
- nomes de bairro com uma ou duas menções (grafias candidatas a acrescentar em
  `src/lib/content/neighborhoods.ts`) e os com três ou mais;
- os destinatários encontrados;
- ementas não omitidas que casam com padrões de dados pessoais: CPF, endereço
  de e-mail, número de telefone ou menção a paciente identificado, prontuário
  ou doença.

Toda ocorrência de dado pessoal exige uma decisão humana: omitir ou não a
ementa (ver [data-format.md](data-format.md#ementas-omitidas)) é uma escolha
editorial do Observatório, e não do script.
