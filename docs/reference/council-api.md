# API de dados abertos da Câmara

Referência da API que o coletor lê: o serviço de dados abertos da Câmara
Municipal de Pindamonhangaba. Registra aquilo de que o portal depende e o que
a API não oferece. O comportamento do próprio coletor está em
[../collector.md](../collector.md).

Páginas oficiais:

- Site da Câmara: <https://www.pindamonhangaba.sp.leg.br/>
- Página de dados abertos: <https://www.pindamonhangaba.sp.leg.br/dadosabertos>

## Termos de uso

Os termos declarados pela Câmara, publicados em todo manifesto em
`fonte.termos`:

> Acesso livre para qualquer finalidade, respeitada a legislação. A Câmara
> responde pelas informações até o momento do acesso; depois da extração, a
> responsabilidade pelo uso é de quem usa.

Por isso o portal publica os registros como estão, atribui sua autoria à
Câmara, liga cada registro à sua página oficial e responde pelo que deriva
deles (contagens, temas, bairros).

## Chave de acesso

Toda requisição leva um token de cidadão emitido pela Câmara. O GitHub Actions fornece a chave ao coletor pelo segredo
`CAMARA_API_TOKEN` durante a publicação (ver [../operations.md](../operations.md#segredos)).

Uma chave inválida costuma aparecer como corpo de resposta vazio, e não como
erro HTTP. O coletor trata corpo vazio como recusa do tipo `empty`.

## Formato da requisição

```
GET https://www.pindamonhangaba.sp.leg.br/jsonweb/web-aplicativo.php?keysoft=<chave>&call=<call>[&type=<contract>&pagina=<n>]
```

A chave viaja na query string. Toda URL de requisição copiada a contém.

| `call`              | Parâmetros                 | Retorno                                                 |
| ------------------- | -------------------------- | ------------------------------------------------------- |
| `vereadores`        | nenhum                     | Vereadores em exercício.                                |
| `proposicoes_tipos` | nenhum                     | Tipos de proposição.                                    |
| `legislacoes_tipos` | nenhum                     | Tipos de legislação.                                    |
| `proposicoes`       | `type`, `pagina` (desde 1) | Uma página de proposições do tipo, mais novas primeiro. |
| `legislacoes`       | `type`, `pagina` (desde 1) | Uma página de legislação do tipo, mais novas primeiro.  |

Uma página além da última é um array vazio.

## Campos da resposta

Campos que o portal lê. Qualquer outro campo é registrado como aviso e
ignorado (ver `unknownKeys` em `src/lib/council/schema.ts`).

**Vereador** (`vereadores`):

| Campo     | Conteúdo                              |
| --------- | ------------------------------------- |
| `nome`    | Nome parlamentar.                     |
| `partido` | Partido atual.                        |
| `funcao`  | Cargo atual na Mesa; pode vir vazio.  |
| `imagem`  | URL da foto.                          |
| `link`    | Página do vereador no site da Câmara. |

**Tipo** (`proposicoes_tipos`, `legislacoes_tipos`):

| Campo      | Conteúdo                                            |
| ---------- | --------------------------------------------------- |
| `contract` | Identificador passado em `type`, como `Indicacoes`. |
| `titulo`   | Nome legível.                                       |
| `link`     | Lista do tipo no site da Câmara.                    |

**Registro** (`proposicoes`, `legislacoes`):

| Campo     | Conteúdo                                                     |
| --------- | ------------------------------------------------------------ |
| `data`    | Data de publicação, `AAAA-MM-DD hh:mm:ss`, sem fuso horário. |
| `titulo`  | Título oficial, normalmente `TIPO Nº N/AAAA`.                |
| `ementa`  | Ementa oficial. Pode conter entidades HTML.                  |
| `autoria` | Autores, separados por `;`.                                  |
| `link`    | Página do registro. O número final é o identificador.        |

## O que a API não oferece

- Votações, chamadas nominais e presença.
- Pareceres de comissões.
- A fase atual de um projeto ou sua tramitação completa.
- A resposta do Executivo a uma indicação.
- O partido ou o cargo que o vereador tinha quando o registro foi
  protocolado: `partido` e `funcao` descrevem o vereador hoje.

Perguntas que dependem de qualquer um desses itens precisam ser respondidas
com os documentos da própria Câmara.

## Comportamentos conhecidos

- **Verificação anti-robô.** O servidor da Câmara pode responder com uma
  página intitulada `Bot Verification` (uma tela intermediária de reCAPTCHA)
  em vez do conteúdo pedido. Em 2026-11-26, a própria página de dados abertos
  devolveu essa tela a um cliente de linha de comando. A verificação costuma
  sair depois de alguns minutos sem tráfego. O coletor nunca tenta resolvê-la:
  ele se identifica no `User-Agent`, espera 90 segundos e depois 240 segundos
  antes da segunda e da terceira tentativas e dobra o intervalo entre
  requisições (até 8,8 segundos) pelo resto da execução. Se a terceira
  tentativa também for barrada, ele para com a recusa do tipo `blocked` e a
  publicação anterior continua no ar.
- **Data de publicação e ano do título diferentes.** Um registro intitulado
  `.../2024` pode ser publicado em 2025. O escopo do portal inclui os dois
  casos (ver [../data-format.md](../data-format.md#como-interpretar-os-dados)).
- **Títulos fora do padrão.** Alguns títulos não têm `nº N/AAAA`; seus
  `numero` e `ano` são `null`. Eles entram em todo total e lista, e o filtro
  de ano usa o ano da data de publicação; a página de metodologia informa
  quantos são.
- **Correções.** Um registro pode mudar ou sumir depois de publicado. A
  janela incremental e a coleta completa a cada 30 dias existem por isso.

## Profundidade histórica

Um inventário feito em outubro de 2026 encontrou registros de décadas atrás. O
inventário dos projetos de lei ordinária foi interrompido antes de chegar ao
registro mais antigo. O escopo do portal começa em 2025-01-01, a legislatura
atual.

| Tipo                                  | Registros na API | Ano mais antigo          |
| ------------------------------------- | ---------------: | ------------------------ |
| Emendas                               |            3.824 | 1950                     |
| Indicações                            |           42.076 | 1999                     |
| Indicações de Projetos de Lei         |              457 | 2009                     |
| Moções                                |            8.460 | 2000                     |
| Projetos de Decreto Legislativo       |              385 | 1971                     |
| Projetos de Lei Complementar          |              146 | 1998                     |
| Projetos de Lei de Iniciativa Popular |                4 | 1974 (o último, de 1996) |
| Projetos de Lei Ordinária             |            8.939 | não alcançado            |
