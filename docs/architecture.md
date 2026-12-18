# Arquitetura

Este documento descreve como o portal é construído e servido: o modelo de dados
do build, a renderização, a superfície HTTP, os cabeçalhos de segurança, o
service worker e a organização do front-end. O coletor está descrito em
[collector.md](collector.md).

## Visão geral

O portal é uma aplicação Next.js somente leitura. Na VPS, o processo de inicialização grava e relê a coleta no PostgreSQL antes de abrir a porta. Não há escrita pelo visitante. Todo o conteúdo vem de um único arquivo,
`data/generated/dataset.json`, que o coletor grava antes do `next build`. Por
isso, páginas, downloads e respostas de API de uma mesma publicação sempre
descrevem a mesma execução da coleta.

```
prebuild   scripts/collect.ts      -> data/generated/dataset.json
                                    -> public/dados/*  public/fotos/*
build      next build              -> páginas estáticas + funções de servidor
runtime    VPS                     -> serve páginas, arquivos e /api/*
```

## Acesso aos dados em execução

`src/lib/data/load.ts` lê `data/generated/dataset.json` uma vez por processo de
servidor e mantém o valor interpretado em memória. O módulo importa
`server-only`, então não pode ser empacotado no código do navegador.

Os pacotes de servidor do Next.js só contêm os arquivos que o Next.js consegue
rastrear a partir do código. O dataset é lido com `readFileSync` num caminho
calculado, que o rastreamento não enxerga, por isso o `next.config.ts` o inclui
explicitamente:

```ts
outputFileTracingIncludes: { "/**": ["./data/generated/**"] }
```

Remover essa entrada faz toda página renderizada no servidor falhar em produção,
embora continue funcionando localmente.

## Renderização

| Rota                       | Renderização                                                          |
| -------------------------- | --------------------------------------------------------------------- |
| `/`                        | Estática, gerada a partir do dataset.                                 |
| `/vereadores/[slug]`       | Estática. `generateStaticParams` lista todos os vereadores em exercício. |
| `/bairros/[slug]`          | Estática. `generateStaticParams` lista todos os bairros com dados.    |
| `/proposicoes`, `/normas`  | Renderizadas no servidor a cada pedido. Os filtros vêm da query string. |
| `/buscar`, `/comparar`     | Renderizadas no servidor a cada pedido.                               |
| Páginas editoriais         | Estáticas (`/sobre`, `/metodologia`, `/como-funciona`, `/dados`, ...). |
| `/citar.txt`               | Route handler estático (`dynamic = "force-static"`).                  |
| `/api/health`, `/api/busca`| Route handlers, nunca em cache.                                       |

Os filtros das listas ficam na URL. Uma contagem num perfil ou num gráfico leva
à lista com os mesmos filtros, de modo que o número e a lista saem da mesma
função (`src/lib/data/query.ts`). `tests/count-matches-list.test.ts` confere
essa propriedade para destinatários, coautoria e projetos que viraram lei.

## Módulos de dados

| Módulo                         | Responsabilidade                                                                  |
| ------------------------------ | --------------------------------------------------------------------------------- |
| `src/lib/data/types.ts`        | Definições de dataset, registro, vereador e tipo.                                 |
| `src/lib/data/derive.ts`       | Normalização de texto, slugs, leitura de número e ano, autoria, omissões.         |
| `src/lib/data/extraction.ts`   | Extração de bairro, destinatário, grupo do registro e projeto de origem.          |
| `src/lib/data/topics.ts`       | Regras de tema e sua aplicação.                                                   |
| `src/lib/data/enrichment.ts`   | `deriveFields`: todos os campos derivados de um registro.                         |
| `src/lib/data/analysis.ts`     | Agregações por mês, grupo, tema, bairro, destinatário; coautoria.                 |
| `src/lib/data/query.ts`        | Leitura dos filtros e a lista filtrada que sustenta cada contagem.                |
| `src/lib/data/search.ts`       | Índice de busca e ordenação das sugestões.                                        |
| `src/lib/data/profile.ts`      | Números do perfil de cada vereador.                                               |
| `src/lib/data/dashboard.ts`    | Números da página inicial.                                                        |
| `src/lib/data/csv.ts`          | Serialização CSV usada nas exportações.                                           |
| `src/lib/content/*`            | Tabelas editoriais e textos: apelidos, variantes de bairro, omissões, glossário, tipos. |
| `src/lib/seo/jsonld.ts`        | Dados estruturados das páginas.                                                   |
| `src/lib/site.ts`              | Objeto `SITE`: identidade do site e do mantenedor, licenças e versão. Único ponto de leitura para nomes e contatos. |

Todo campo derivado é produzido por regras determinísticas sobre a ementa
oficial. Com o mesmo dataset, o site gera a mesma saída. As regras são cobertas
por `tests/topics.test.ts`, `tests/neighborhoods.test.ts`,
`tests/derive.test.ts` e `tests/analysis.test.ts`.

Bairros com menos de `MIN_NEIGHBORHOOD` (3) registros não aparecem sozinhos na
lista, para não apresentar menções isoladas, talvez mal interpretadas, como um
padrão.

## Superfície HTTP

### `/api/health`

Responde, com `Cache-Control: no-store`:

```json
{ "ok": true, "version": "1.0.0-rc.3", "sha": "<12 caracteres>", "collectedAt": "<ISO 8601>", "proposals": 0 }
```

`sha` é `VERCEL_GIT_COMMIT_SHA`, ou `GIT_COMMIT_SHA`, ou `local`, cortado em 12
caracteres. `collectedAt` é igual a `execucao.coletadoEm` no manifesto da mesma
publicação. O monitoramento compara os dois.

### `/api/busca?q=`

Devolve sugestões de busca para um termo de 2 a 120 caracteres, com
`Cache-Control: private, no-store`. A query string é validada por um esquema
estrito: um `q` com mais de 120 caracteres ou qualquer outro parâmetro recebe
`400` e `{"error":"invalid_query"}`. Um termo com menos de 2 caracteres devolve
resultado vazio. Cada endereço de cliente pode fazer 120 requisições por minuto
por instância da função; as seguintes recebem `429` com `Retry-After`. Toda
resposta traz `RateLimit-Limit`, `RateLimit-Remaining` e `RateLimit-Reset`. O
handler não registra nem guarda termos ou endereços.

### `/citar.txt`

Guia em texto simples para citar o portal, com os totais e o horário da coleta
da publicação.

### Robôs

`robots.ts` bloqueia `/api/` e `/buscar`. Toda resposta de `/api/*` também traz
`X-Robots-Tag: noindex, nofollow`.

## Cabeçalhos de segurança

O `next.config.ts` define, em toda resposta:

| Cabeçalho                    | Valor                                              |
| ---------------------------- | -------------------------------------------------- |
| `X-Content-Type-Options`     | `nosniff`                                          |
| `Referrer-Policy`            | `strict-origin-when-cross-origin`                  |
| `X-Frame-Options`            | `DENY`                                             |
| `Permissions-Policy`         | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()` |
| `X-Permitted-Cross-Domain-Policies` | `none`                                      |
| `Strict-Transport-Security`  | `max-age=63072000; includeSubDomains`              |
| `Cross-Origin-Opener-Policy` | `same-origin`                                      |

Nos builds de produção é acrescentada uma Content Security Policy:

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self';
frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none';
worker-src 'self'
```

A política não permite nenhuma origem de terceiros. O site não carrega fontes,
scripts, analytics nem imagens externas; as fotos dos vereadores são copiadas
para a publicação pelo coletor. `'unsafe-inline'` é necessário para o script
de tema embutido, que evita o piscar do esquema de cores errado, e para os
scripts que o Next.js embute. Uma política com nonce tornaria toda página
dinâmica; como o portal não renderiza marcação enviada por usuários, o build
estático foi mantido. O cabeçalho `X-Powered-By` está desativado.

## Registro de erros

`src/instrumentation.ts` implementa `onRequestError`. Todo erro de servidor não
tratado vai para o log de execução como uma linha JSON com `event`
`request_failed`, o método, o caminho sem query string, a rota, o identificador
de requisição da Vercel, o digest, o nome e a mensagem do erro. O cliente recebe
a página de erro genérica do Next.js, nunca um stack trace. Bloqueios por limite
de requisições são registrados uma vez por cliente e janela como `rate_limited`,
sem o endereço.

## Service worker

`public/sw.js` só é registrado em produção, por
`src/components/RegisterServiceWorker.tsx`. É servido com
`Cache-Control: no-cache`, para que o navegador procure uma versão nova a cada
carregamento.

| Requisição                                | Estratégia                                                                 |
| ----------------------------------------- | -------------------------------------------------------------------------- |
| Navegação entre páginas                   | Rede primeiro (`no-store`); a resposta é salva com o horário. Sem conexão: a cópia do mesmo endereço ou o `/offline.html`. |
| `/_next/static/*`, `/icones/*`, `/marca/*`, ícones | Cache primeiro, preenchido no primeiro uso e a partir das páginas salvas. |
| `/fotos/*`                                | Cache primeiro, revalidado em segundo plano.                               |
| Dados (`/dados/*`), API e todo o resto    | Não interceptado.                                                          |

Há dois caches: `acompanhe-static-v4` (arquivos estáticos, até 600 itens) e
`acompanhe-pages-v4` (páginas, até 60). Na instalação, o worker pré-armazena a
página offline, os ícones e a marca e salva o início, `/vereadores`, `/bairros`
e `/como-funciona`. Cada página salva leva os cabeçalhos
`x-acompanhe-salvo-em` (ISO 8601) e `x-acompanhe-titulo`, lidos por
`src/components/OfflineNotice.tsx`, que mostra a data da cópia, e pelo
`/offline.html`, que lista as páginas salvas. Na ativação, todo outro cache
cujo nome começa com `acompanhe-` é apagado. Os motivos estão em
[decisions/0006](decisions/0006-offline-reading.md).
`tests/sw-precache.test.ts` confere que todo arquivo pré-armazenado existe.

Altere a constante de versão em `sw.js` sempre que a lista de pré-armazenamento
ou as regras de cache mudarem.

## Front-end

### Componentes

| Componente                   | Função                                                     |
| ---------------------------- | ---------------------------------------------------------- |
| `Navigation`, `AppMenu`      | Cabeçalho, navegação principal e menu no celular.          |
| `SearchBox`                  | Campo de busca com sugestões de `/api/busca`.              |
| `RecordListPage`, `Item`     | Lista filtrada de registros e o cartão de um registro.     |
| `MemberDashboard`, `MemberPortrait` | Números e foto do perfil de cada vereador.          |
| `NeighborhoodList`           | Índice de bairros.                                         |
| `charts/Charts`, `charts/NetworkChart` | Gráficos em SVG, cada um com tabela ou lista equivalente. |
| `guide/CouncilGuide`         | Explicação do papel da Câmara e glossário.                 |
| `Source`, `Contact`, `PageActions` | Atribuição da fonte, bloco de contato, compartilhar e imprimir. |
| `JsonLd`                     | Saída de dados estruturados.                               |
| `Icon`                       | Conjunto de ícones SVG embutidos.                          |

### Estilos

Os estilos são CSS puro. `src/app/globals.css` importa os arquivos de
`src/styles/`, divididos por responsabilidade: `foundation` (tokens, reset,
tipografia), `navigation`, `menu`, `footer`, `home`, `lists`, `records`,
`filters`, `members`, `metrics`, `charts`, `stories`, `articles` e
`preferences`. As cores são propriedades customizadas definidas para os
esquemas claro e escuro. `tests/tokens.test.ts` confere que todo `var(--token)`
usado está definido e que as fotos nunca são dessaturadas por filtro CSS. O
contraste de cores é conferido pelo axe-core nos dois esquemas em
`e2e/quality.spec.ts`.

O tema é lido do `localStorage` (chave `asv-theme`) por um pequeno script
embutido antes da primeira pintura (`src/lib/theme.ts`). O modo automático
remove a chave. A escolha nunca sai do navegador.

### Requisitos de acessibilidade

- Um link para pular ao conteúdo é o primeiro elemento focável de toda página.
- Todo gráfico tem uma alternativa em texto ou tabela com os mesmos valores.
- Todo elemento interativo pode ser alcançado e operado pelo teclado, com
  indicador de foco visível.
- O menu é um `<dialog>` modal nativo e fecha com `Escape`.
- As páginas passam no axe-core com os conjuntos `wcag2a`, `wcag2aa`,
  `wcag21a`, `wcag21aa` e `wcag22aa`, nos esquemas claro e escuro; caso
  contrário, a suíte de ponta a ponta falha.

O conjunto completo de regras de interface está em
[reference/interface-principles.md](reference/interface-principles.md).
