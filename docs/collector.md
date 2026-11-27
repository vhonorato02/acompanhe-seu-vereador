# Coletor

O coletor baixa os dados abertos da Câmara, confere tudo e grava todos os
arquivos de que o site precisa. Roda como `npm run collect` e, por meio do
`prebuild`, antes de todo `next build`. Este documento descreve o que ele faz,
na ordem, e cada condição em que ele se recusa a publicar.

Arquivos-fonte:

| Arquivo                             | Papel                                                         |
| ----------------------------------- | ------------------------------------------------------------- |
| `scripts/collect.ts`                | Ponto de entrada de linha de comando: ambiente, cliente, código de saída. |
| `src/lib/collection/collect.ts`     | O pipeline (`collectDataset`).                                |
| `src/lib/collection/scope.ts`       | Período de coleta, tipos de legislação, janelas de atualização. |
| `src/lib/collection/staged-files.ts`| Publicação dos arquivos em bloco: tudo ou nada.               |
| `src/lib/collection/exports.ts`     | Arquivos públicos JSON e CSV.                                 |
| `src/lib/council/client.ts`         | Cliente HTTP da API da Câmara.                                |
| `src/lib/council/schema.ts`         | Esquemas de resposta (zod) e detecção de campos desconhecidos. |
| `src/lib/council/origin.ts`         | Origens permitidas para links e fotos.                        |
| `src/lib/council/photos.ts`         | Download e validação das fotos.                               |

Testes: `tests/collection.test.ts` roda o pipeline inteiro contra respostas
simuladas da API, incluindo cada falha listada abaixo. `tests/client.test.ts`,
`tests/schema.test.ts` e `tests/photo.test.ts` cobrem as camadas inferiores.

## Princípio

Um build ou publica um dataset completo e conferido, ou falha. Quando falha, a
Vercel continua servindo a publicação anterior. Dado com algumas horas de atraso,
mas correto, sempre vale mais que dado novo e incompleto.

## Ambiente

| Variável           | Efeito                                                                     |
| ------------------ | -------------------------------------------------------------------------- |
| `CAMARA_API_TOKEN` | Chave da API. Espaços no início e no fim são removidos. Ausente: modo amostra. |
| `VERCEL_ENV`       | `production` ativa as salvaguardas de produção.                            |
| `COLLECT_FULL`     | `1` força uma coleta completa.                                             |

O coletor não lê arquivos `.env`. Exporte as variáveis no terminal ou defina-as
no projeto da Vercel.

As salvaguardas de produção são:

1. a falta de chave é erro, e não um recuo para a amostra;
2. os novos totais são comparados com o manifesto publicado em
   `SITE.url/dados/manifesto.json` (ver [Conferência dos totais](#conferência-dos-totais)).

## Código de saída

`npm run collect` termina com código 0 depois de publicar, ou imprime
`[collect] FAILED: <mensagem>` e termina com código 1. Toda linha de progresso
começa com `[collect]`. Avisos aparecem como `[collect] warning: ...` e também
ficam gravados no manifesto.

## Modos

| Modo          | Quando                                                                                       |
| ------------- | -------------------------------------------------------------------------------------------- |
| `amostra`     | Sem chave. Lê `fixtures/camara-amostra.json`. Só desenvolvimento; recusado em produção.      |
| `incremental` | Existe cache válido, a última coleta completa tem menos de 30 dias e `COLLECT_FULL` não é `1`. |
| `completo`    | Nos demais casos.                                                                            |

O campo `execucao.modo` do manifesto informa o modo. Internamente os valores são
`sample`, `incremental` e `full`.

Uma coleta completa lê todas as páginas de todos os tipos, até o início do
escopo. Uma coleta incremental parte dos registros em cache e lê páginas, das
mais novas para as mais antigas, até chegar a registros publicados mais de 45
dias antes do registro mais recente do cache. Essa sobreposição de 45 dias
captura correções que a Câmara faz em registros recentes. Registros apagados
pela Câmara só são percebidos por uma coleta completa, por isso uma delas roda
pelo menos a cada 30 dias.

## Cache

| Caminho                                      | Conteúdo                                              |
| -------------------------------------------- | ----------------------------------------------------- |
| `.next/cache/acompanhe/collection.json`      | Registros brutos dentro do escopo, por tipo, e o horário da última coleta completa. |
| `.next/cache/acompanhe/photos/`              | Fotos baixadas, com nome `<slug>-<hash>.<ext>`.       |

A Vercel restaura `.next/cache` entre builds do mesmo projeto, e é isso que
permite coletas incrementais em produção. O cache tem uma versão de formato
(hoje, 2). Um cache ausente, ilegível ou em formato antigo é ignorado: a
execução vira uma coleta completa e registra um aviso. Apagar o diretório é
sempre seguro.

## Pipeline

### 1. Vereadores

`vereadores` devolve os vereadores em exercício. A resposta precisa obedecer ao
esquema e ter entre 9 e 21 vereadores. Cada um recebe um slug derivado do nome
parlamentar. Dois vereadores com o mesmo slug interrompem a execução.

### 2. Tipos

`proposicoes_tipos` lista os tipos de proposição e `legislacoes_tipos` os tipos
de legislação. Cada lista precisa ser válida e não pode estar vazia. Dos tipos
de legislação, só estes são mantidos:

| Contrato                  | Significado                           |
| ------------------------- | ------------------------------------- |
| `Leis-Ordinarias`         | Leis ordinárias                       |
| `Leis-Complementares`     | Leis complementares                   |
| `Emendas-a-Lei-Organica`  | Emendas à Lei Orgânica                |
| `Resolucoes`              | Resoluções                            |
| `Decretos-Legislativos`   | Decretos legislativos                 |

### 3. Registros

Para cada tipo, o coletor pede `proposicoes` ou `legislacoes` com
`type=<contrato>` e `pagina=1, 2, ...`. Em cada página:

1. A resposta é conferida contra o esquema. Todo registro precisa de data no
   formato `AAAA-MM-DD hh:mm:ss`, título, ementa, autoria e um link no próprio
   domínio da Câmara.
2. O identificador do registro é o número que aparece no link oficial. Um
   registro sem ele é ignorado com aviso.
3. Um registro está no escopo se foi publicado em 01/01/2025 ou depois, ou se o
   ano do título é 2025 ou posterior. Registros fora do escopo são descartados.
4. Quando o mesmo identificador aparece mais de uma vez, vale a última versão
   lida.

A paginação para na primeira página vazia, na primeira página em que todos os
registros são anteriores a 01/01/2025 ou, no modo incremental, na primeira
página em que todos são anteriores ao corte da sobreposição.

### 4. Fotos

Para cada vereador, o endereço da foto informado pela API é validado e baixado:

- o endereço precisa usar `https`, o host `www.pindamonhangaba.sp.leg.br` ou
  `pindamonhangaba.sp.leg.br`, sem porta, sem credenciais e com caminho
  terminado em `.jpg`, `.jpeg`, `.png` ou `.webp`;
- redirecionamentos são recusados e a requisição expira em 15 segundos;
- a resposta precisa ser HTTP 200 com tipo `image/jpeg`, `image/png` ou
  `image/webp`, ter no máximo 5 MiB (conferido no cabeçalho e durante a
  leitura), não estar vazia, e os primeiros bytes precisam corresponder ao
  formato declarado.

Uma foto com menos de 30 dias no cache é reaproveitada. Caso contrário, o
coletor espera 1,1 segundo e a baixa. O arquivo é publicado como
`public/fotos/<slug>.<ext>`.

Uma foto reprovada em qualquer checagem não interrompe a execução. A página do
vereador mostra só o nome, e o manifesto registra o aviso
`Foto de <nome> indisponível na fonte oficial; a página mostra só o nome.`

### 5. Normalização

Os registros brutos viram valores `LegislativeRecord` (proposições) e
`EnactedMeasure` (legislação): número e ano são lidos do título, os autores são
separados e associados aos vereadores em exercício por meio de
`src/lib/content/aliases.ts`, e os registros listados em
`src/lib/content/omissions.ts` têm a ementa substituída (ver
[data-format.md](data-format.md#ementas-omitidas)). Os registros são ordenados
por data de publicação (mais novos primeiro), depois por tipo, depois por
identificador, de modo que duas execuções sobre a mesma fonte produzem os
mesmos registros na mesma ordem.

### 6. Checagens antes de publicar

Ver [Condições de recusa](#condições-de-recusa) e [Avisos](#avisos).

### 7. Publicação

Todo arquivo de saída é gravado primeiro numa área temporária,
`.collection-tmp-<pid>-<horário de início>`, na raiz do repositório:

- `data/generated/dataset.json`;
- `public/dados/` (ver [data-format.md](data-format.md));
- `public/fotos/`;
- o novo cache.

Só depois que todos os arquivos estão gravados eles são movidos para o lugar
definitivo. Qualquer erro antes disso apaga a área temporária e deixa os
arquivos anteriores intactos.

## Conferência dos totais

Em produção, depois da coleta, o coletor baixa o manifesto da publicação que
está no ar (tempo limite de 15 segundos) e compara os totais.

| Manifesto publicado                             | Resultado |
| ----------------------------------------------- | --------- |
| `404`, ou manifesto em modo `amostra`           | Primeira publicação: a conferência é pulada e o log informa isso. |
| Legível, com totais numéricos                   | A execução para se proposições ou normas caíram mais de 10% e o número publicado era maior que 20. |
| Qualquer outro status HTTP, falha de rede, JSON inválido ou totais não numéricos | A execução para com o tipo `plausibility`. |

A conferência não tem chave para desligar. Um fork precisa mudar `SITE.url` em
`src/lib/site.ts`; do contrário, vai se comparar com este portal.

## Condições de recusa

Toda recusa é um `CollectionError` com um tipo. O build falha e nada é
publicado.

| Tipo           | Condição                                                                             |
| -------------- | ------------------------------------------------------------------------------------ |
| `empty`        | Sem chave em produção. Corpo de resposta vazio (em geral, chave inválida).           |
| `blocked`      | A resposta ainda traz uma verificação anti-robô (`Bot Verification` ou `lsrecap`) depois de três tentativas. |
| `http`         | Qualquer status diferente de 200, depois das novas tentativas para 429 e 5xx.        |
| `network`      | Tempo esgotado, falha de DNS ou de conexão depois de três tentativas.                |
| `format`       | Uma resposta não é JSON ou não obedece ao esquema; um link sai do domínio oficial; dois vereadores têm o mesmo slug. |
| `plausibility` | Menos de 9 ou mais de 21 vereadores.                                                 |
| `plausibility` | Uma lista de tipos vazia.                                                            |
| `plausibility` | Primeira página vazia para um tipo que tinha registros no cache.                     |
| `plausibility` | Uma página com 5 ou mais registros sem nenhum identificador novo (laço de paginação). |
| `plausibility` | 1.500 páginas lidas para um mesmo tipo.                                              |
| `plausibility` | Numa coleta completa, um tipo com mais de 20 registros em cache perdeu mais de 10%.  |
| `plausibility` | Nenhuma proposição dentro do escopo.                                                 |
| `plausibility` | A conferência dos totais falha.                                                      |

## Avisos

Avisos não interrompem a execução. Cada um aponta um problema nos dados
publicados e a ação que o resolve. Eles aparecem para os leitores na página de
metodologia (`/metodologia`) e são publicados em `execucao.avisos`. O
monitoramento abre uma issue enquanto o manifesto publicado tiver algum aviso e a
fecha na primeira execução limpa (ver
[operations.md](operations.md#monitoramento-de-frescor)). Os textos ficam em
`COLLECTION_WARNINGS` (`src/lib/content/collection.ts`); avisos repetidos são
publicados uma única vez.

| Chave                  | Condição                                                          | Ação |
| ---------------------- | ----------------------------------------------------------------- | ---- |
| `newFields`            | A API enviou campos que o `schema.ts` não conhece.                | Revise-os e acrescente-os em `src/lib/council/schema.ts`. Até lá, são ignorados. |
| `memberWithoutRecords` | Um vereador em exercício não casou com nenhuma autoria.           | Em geral, um nome parlamentar novo: acrescente a grafia em `src/lib/content/aliases.ts`. |
| `futureDates`          | Registros publicados mais de um dia no futuro.                    | Confira na fonte e comunique à Câmara. |
| `recordWithoutId`      | Um registro não tinha identificador numérico no link e foi ignorado. | Comunique à Câmara. |
| `photoUnavailable`     | Uma foto foi recusada (ver [Fotos](#4-fotos)).                    | Confira o endereço da foto no site da Câmara. |

Condições que não afetam os dados publicados só aparecem no log com o prefixo
`[collect]`: uma execução em modo amostra e um cache ilegível ou em formato
antigo, que transforma a execução numa coleta completa.

## Cliente da API

`CouncilClient` (`src/lib/council/client.ts`):

- envia `GET https://www.pindamonhangaba.sp.leg.br/jsonweb/web-aplicativo.php`
  com `keysoft=<chave>` e `call=<nome>` na query string;
- espera pelo menos 1 segundo entre requisições (1,1 segundo por padrão);
- recusa redirecionamentos e aborta uma requisição depois de 40 segundos;
- faz até três tentativas, repetindo só erros de rede, HTTP 429, HTTP 5xx e
  verificações anti-robô;
- depois de um 429, espera o `Retry-After` (30 segundos se ausente, no máximo
  60); depois de erro de rede ou 5xx, recua 2 e 4 segundos, mais até 0,5
  segundo de variação aleatória;
- depois de uma verificação anti-robô, espera 90 e depois 240 segundos e dobra
  o intervalo entre requisições pelo resto da execução, até 8,8 segundos. A
  verificação nunca é resolvida nem contornada;
- identifica-se com o user agent montado em `src/lib/site.ts` a partir da
  organização, do e-mail de contato e do repositório:
  `AcompanheSeuVereador/<versão> (Observatorio Social do Brasil - Pindamonhangaba; <e-mail de contato>; +<repositório>)`.

A chave viaja na URL, como a API exige. As mensagens de erro citam a chamada e
os parâmetros, mas nunca a URL. Nunca cole em issues ou conversas URLs de
requisição copiadas de um depurador ou proxy: elas contêm a chave.

O número de requisições e a duração de cada execução ficam em
`execucao.requisicoes` e `execucao.duracaoMs`. Por causa do intervalo de 1
segundo, uma execução dura pelo menos cerca de um segundo por requisição.

## Como executar

```sh
npm run collect                  # modo amostra, sem rede
read -rs CAMARA_API_TOKEN && export CAMARA_API_TOKEN
npm run collect                  # incremental ou completa
COLLECT_FULL=1 npm run collect   # coleta completa forçada
```

Depois de uma execução, `public/dados/manifesto.json` mostra o modo, os avisos
e os totais. Para comparar uma execução com o portal publicado, use
`npm run audit:production` (ver [operations.md](operations.md#auditorias)).
