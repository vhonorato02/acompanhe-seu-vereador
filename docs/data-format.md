# Formato dos dados

O portal publica os dados de todas as páginas como arquivos abertos em
`/dados/`. Este documento é o contrato desses arquivos. Os nomes de campo são em
português porque os arquivos se destinam a moradores, jornalistas e
pesquisadores no Brasil. Eles são estáveis: uma chave, nome de arquivo ou URL
nunca é renomeado ou removido sem uma nova versão principal do portal.

Todos os arquivos de uma publicação vêm da mesma execução da coleta, descrita
em `/dados/manifesto.json`. Confira `execucao.coletadoEm` antes de citar um
número.

## Arquivos

| Caminho                   | Formato | Conteúdo                                       |
| ------------------------- | ------- | ---------------------------------------------- |
| `/dados/manifesto.json`   | JSON    | Fonte, escopo, execução da coleta e totais.    |
| `/dados/proposicoes.json` | JSON    | Proposições, das mais novas para as mais antigas. |
| `/dados/proposicoes.csv`  | CSV     | Proposições, mesma ordem, menos colunas.       |
| `/dados/normas.json`      | JSON    | Normas promulgadas, das mais novas para as mais antigas. |
| `/dados/normas.csv`       | CSV     | Normas promulgadas, mesma ordem, menos colunas. |
| `/dados/vereadores.json`  | JSON    | Vereadores em exercício, em ordem alfabética.  |
| `/dados/tipos.json`       | JSON    | Tipos de documento coletados.                  |

Os arquivos JSON são UTF-8. O manifesto é indentado; os demais arquivos JSON
não.

## Manifesto

```json
{
  "fonte": {
    "nome": "API de Dados Abertos da Câmara Municipal de Pindamonhangaba",
    "url": "https://www.pindamonhangaba.sp.leg.br/dadosabertos",
    "termos": "..."
  },
  "escopo": { "inicio": "2025-01-01", "descricao": "Legislatura 2025–2028" },
  "execucao": {
    "coletadoEm": "2026-01-01T12:00:00.000Z",
    "modo": "incremental",
    "requisicoes": 0,
    "duracaoMs": 0,
    "avisos": []
  },
  "totais": { "proposicoes": 0, "normas": 0, "vereadores": 0 }
}
```

| Campo                     | Tipo      | Significado                                                              |
| ------------------------- | --------- | ------------------------------------------------------------------------ |
| `fonte.nome`, `fonte.url` | string    | A fonte dos dados.                                                       |
| `fonte.termos`            | string    | Termos de uso da fonte, como declarados pela Câmara.                     |
| `escopo.inicio`           | data      | Registros publicados a partir desta data, ou com este ano ou posterior no título. |
| `escopo.descricao`        | string    | Descrição do escopo para leitura humana.                                 |
| `execucao.coletadoEm`     | ISO 8601  | Fim da coleta, em UTC.                                                   |
| `execucao.modo`           | string    | `completo`, `incremental` ou `amostra`. `amostra` é dado de teste.       |
| `execucao.requisicoes`    | inteiro   | Requisições à API feitas pela execução.                                  |
| `execucao.duracaoMs`      | inteiro   | Duração da execução.                                                     |
| `execucao.avisos`         | string[]  | Avisos da execução. Ver [collector.md](collector.md#avisos).             |
| `totais.*`                | inteiro   | Tamanho de `proposicoes.json`, `normas.json` e `vereadores.json`.        |
| `versoes.coletor`         | string    | Versão do portal que fez a coleta.                                       |
| `versoes.regras`          | data      | Versão das regras de classificação.                                      |
| `hash.algoritmo`, `hash.conjunto` | string | SHA-256 do conjunto coletado. Deve coincidir com `digest` em `/api/health` e com a linha gravada no banco. Muda a cada coleta, porque inclui a data da execução. |
| `hash.conteudo`           | string    | SHA-256 só dos registros, em ordem fixa. Igual entre duas coletas quando nenhum documento mudou. |
| `licenca.nome`, `licenca.url` | string | Licença dos dados organizados pelo portal.                              |
| `porTipo`                 | objeto    | Quantidade de proposições e normas por `tipo`.                           |
| `mascarados.ementasOmitidas` | inteiro | Ementas omitidas por proteção de dados.                                |
| `diferencas`              | objeto ou null | Comparação com a publicação anterior: `anterior`, `novos`, `removidos`, `alterados` e `chavesRemovidas` (até 50). `null` sem publicação anterior. |

Um manifesto com `"modo": "amostra"` não descreve a atividade real da Câmara.

## Registros

`proposicoes.json` e `normas.json` são listas de registros:

| Campo               | Tipo               | Significado                                                                     |
| ------------------- | ------------------ | ------------------------------------------------------------------------------- |
| `id`                | string             | Identificador da Câmara, o número no fim de `link`. Único dentro de um `tipo`.  |
| `tipo`              | string             | Contrato do tipo, como em `tipos.json` (por exemplo, `Requerimentos`).          |
| `titulo`            | string             | Título oficial, por exemplo `REQUERIMENTO N.º 2490/2026`.                       |
| `numero`            | inteiro ou null    | Número lido do título. `null` quando o título não segue o padrão `nº N/AAAA`.   |
| `ano`               | inteiro ou null    | Ano lido do título. Pode diferir do ano de `data`. O filtro de ano do site usa `ano`, ou o ano de `data` quando `ano` é `null`. |
| `ementa`            | string             | Ementa oficial. Entidades HTML decodificadas, quebras de linha normalizadas para `\n`. |
| `autoria`           | string             | Autoria como publicada, com os nomes separados por `;`.                         |
| `autores`           | string[]           | `autoria` separada em nomes.                                                    |
| `autoresVereadores` | string[]           | Slugs dos vereadores em exercício entre os autores.                             |
| `data`              | string             | Data e hora de publicação informadas pela Câmara, `AAAA-MM-DD hh:mm:ss`, sem fuso horário. |
| `link`              | URL                | O registro no site da Câmara. Sempre em `pindamonhangaba.sp.leg.br`.            |

Os registros de `normas.json` têm um campo a mais:

| Campo                   | Tipo     | Significado                                                                  |
| ----------------------- | -------- | ---------------------------------------------------------------------------- |
| `autoriaCitadaNaEmenta` | string[] | Slugs dos vereadores em exercício citados depois de "de autoria do vereador ..." na ementa. |

Muitas leis têm como autora formal a Mesa da Câmara ou o prefeito, enquanto a
ementa cita o vereador que propôs o projeto. `autoriaCitadaNaEmenta` registra
essa menção; `autoresVereadores` mantém a autoria formal.

Ordem: por `data` decrescente, depois `tipo`, depois `id` decrescente.

O par (`tipo`, `id`) identifica um registro. Use-o, e não o título, para cruzar
arquivos ou para citar um registro num pedido de correção.

## Vereadores

| Campo        | Tipo           | Significado                                                       |
| ------------ | -------------- | ----------------------------------------------------------------- |
| `slug`       | string         | Identificador usado nas URLs: `/vereadores/<slug>`.               |
| `nome`       | string         | Nome parlamentar como publicado pela Câmara.                      |
| `partido`    | string         | Partido atual, como publicado hoje.                               |
| `funcao`     | string         | Cargo atual na Mesa, se houver.                                   |
| `foto`       | string ou null | Caminho da cópia da foto no portal, ou `null` se foi recusada.    |
| `fotoOrigem` | URL            | Endereço da foto na Câmara.                                       |
| `link`       | URL            | Página do vereador na Câmara.                                     |

Partido e cargo descrevem o vereador hoje. Não dizem qual era o partido ou o
cargo quando um registro foi protocolado.

## Tipos

| Campo      | Tipo   | Significado                                             |
| ---------- | ------ | ------------------------------------------------------- |
| `contract` | string | Identificador do tipo usado pela API e por `tipo`.      |
| `titulo`   | string | Nome do tipo para leitura humana.                       |
| `grupo`    | string | `proposicao` ou `norma`.                                |

## CSV

Os dois arquivos CSV foram feitos para abrir corretamente nas planilhas usadas
no Brasil:

- UTF-8 com marca de ordem de bytes (BOM);
- `;` como separador e fim de linha CRLF;
- campos com `"`, `;` ou quebra de linha vão entre aspas, com `"` duplicado;
- um campo de texto cujo primeiro caractere visível é `=`, `+`, `-` ou `@`
  recebe um `'` no início, para que a planilha não o execute como fórmula.

Colunas:

| Coluna            | Campo JSON |
| ----------------- | ---------- |
| `id`              | `id`       |
| `tipo`            | `tipo`     |
| `titulo`          | `titulo`   |
| `numero`          | `numero`   |
| `ano`             | `ano`      |
| `data_publicacao` | `data`     |
| `autoria`         | `autoria`  |
| `ementa`          | `ementa`   |
| `link_oficial`    | `link`     |

Células vazias representam `null`. As listas (`autores`, `autoresVereadores`,
`autoriaCitadaNaEmenta`) só existem nos arquivos JSON.

## Ementas omitidas

Algumas ementas da Câmara citam moradores pelo nome junto com informações
sensíveis, como condições de saúde. Quando um registro assim é identificado, o
portal substitui a `ementa`, nas páginas e nos arquivos, por:

> Ementa omitida neste portal para proteção de dados pessoais (LGPD). O
> documento oficial continua disponível no site da Câmara.

Todos os outros campos, inclusive `link`, são mantidos: o registro continua
contando e o documento oficial continua acessível. A lista fica em
`src/lib/content/omissions.ts`, com a data e uma referência interna de cada
entrada, e é coberta por `tests/withholdings.test.ts`. Pedidos de omissão são
feitos pela página de correções do portal (`/correcoes`).

O portal não altera os registros da Câmara. Omitir uma ementa aqui não a remove
do site da Câmara.

## Como interpretar os dados

- **Escopo.** Registros publicados a partir de 01/01/2025, ou cujo título traz
  o ano de 2025 ou posterior. Registros anteriores existem na fonte, mas não
  são coletados.
- **O que não existe.** A API não publica votações, presença, pareceres de
  comissão nem a tramitação de um projeto. Nada disso pode ser deduzido destes
  arquivos.
- **Coautoria.** Um registro com vários autores aparece no perfil de cada autor
  e conta uma vez no total da cidade. A soma dos totais dos perfis é maior que
  o total da cidade.
- **Volume não é qualidade.** A quantidade de requerimentos de um vereador não
  diz nada sobre o mérito dele. Compare o mesmo período e os mesmos tipos.
- **Bairros e temas** exibidos no site são derivados do texto da ementa por
  regras fixas, listadas em `/metodologia`. Uma correspondência significa que o
  nome do bairro aparece na ementa; não significa que o pedido tratava só
  daquele lugar.
- **Correções na fonte.** A Câmara pode editar ou remover registros. Um
  registro removido na fonte desaparece na próxima coleta completa, no máximo
  30 dias depois.

## Citação

`/citar.txt` traz uma citação pronta, com os totais e o horário da coleta da
publicação. Sempre cite o horário da coleta junto com qualquer número.

## Licença dos dados

Os arquivos de `/dados/` estão sob a licença
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt-br). A
atribuição é "Câmara Municipal de Pindamonhangaba, organizado por Acompanhe
seu Vereador (Observatório Social do Brasil – Pindamonhangaba)", com a data da
coleta e a indicação de alterações, se houver. Os registros em si continuam
sob os termos da Câmara (`fonte.termos`). O JSON-LD do tipo `Dataset` em
`/dados` declara a mesma licença.
