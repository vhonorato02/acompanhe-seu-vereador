# Council open-data API

This is a reference for the API the collector reads: the Municipal Council of
Pindamonhangaba's open-data service. It records what the portal relies on and
what the API does not provide. The collector's own behaviour is in
[../collector.md](../collector.md).

Official pages:

- Council website: <https://www.pindamonhangaba.sp.leg.br/>
- Open-data page: <https://www.pindamonhangaba.sp.leg.br/dadosabertos>

## Terms of use

The terms stated by the council, as published in every manifest under
`fonte.termos`:

> Acesso livre para qualquer finalidade, respeitada a legislação. A Câmara
> responde pelas informações até o momento do acesso; depois da extração, a
> responsabilidade pelo uso é de quem usa.

The portal therefore publishes the records as they are, attributes them to the
council, links every record to its official page, and is responsible for what
it derives from them (counts, topics, neighbourhoods).

## Access key

Every request carries a citizen key (*token de cidadão*) issued by the
council. The portal's key is stored only as `CAMARA_API_TOKEN` in the Vercel
production environment (see [../operations.md](../operations.md#secrets)).

An invalid key usually shows up as an empty response body rather than an HTTP
error. The collector treats an empty body as the refusal kind `empty`.

## Request format

```
GET https://www.pindamonhangaba.sp.leg.br/jsonweb/web-aplicativo.php?keysoft=<key>&call=<call>[&type=<contract>&pagina=<n>]
```

The key travels in the query string. Any copied request URL contains it.

| `call`              | Parameters               | Returns                                     |
| ------------------- | ------------------------ | ------------------------------------------- |
| `vereadores`        | none                     | Sitting council members.                    |
| `proposicoes_tipos` | none                     | Proposal types.                             |
| `legislacoes_tipos` | none                     | Legislation types.                          |
| `proposicoes`       | `type`, `pagina` (from 1)| One page of proposals of a type, newest first. |
| `legislacoes`       | `type`, `pagina` (from 1)| One page of legislation of a type, newest first. |

A page past the last one is an empty array.

## Response fields

Fields the portal reads. Any other field is reported as a warning and ignored
(see `unknownKeys` in `src/lib/council/schema.ts`).

**Member** (`vereadores`):

| Field     | Content                                  |
| --------- | ---------------------------------------- |
| `nome`    | Parliamentary name.                      |
| `partido` | Current party.                           |
| `funcao`  | Current role on the board, may be empty. |
| `imagem`  | Portrait URL.                            |
| `link`    | Member page on the council's website.   |

**Type** (`proposicoes_tipos`, `legislacoes_tipos`):

| Field      | Content                                         |
| ---------- | ----------------------------------------------- |
| `contract` | Identifier passed as `type`, e.g. `Indicacoes`. |
| `titulo`   | Human name.                                     |
| `link`     | Type listing on the council's website.          |

**Record** (`proposicoes`, `legislacoes`):

| Field     | Content                                                          |
| --------- | ---------------------------------------------------------------- |
| `data`    | Publication date, `YYYY-MM-DD hh:mm:ss`, no time zone.           |
| `titulo`  | Official title, normally `TIPO Nº N/AAAA`.                       |
| `ementa`  | Official summary. May contain HTML entities.                    |
| `autoria` | Authors, separated by `;`.                                       |
| `link`    | Record page. Its final number is the record identifier.          |

## What the API does not provide

- Votes, roll calls and attendance.
- Committee opinions.
- The current stage of a bill or its full procedural history.
- The executive's reply to a request.
- The party or role a member had when a record was filed: `partido` and
  `funcao` describe the member today.

Questions that need any of these must be answered from the council's own
documents.

## Known behaviour

- **Anti-bot challenge.** The council's web server can answer with a page
  titled `Bot Verification` (a reCAPTCHA interstitial) instead of the
  requested content. On 2026-11-26 the open-data page itself returned that
  interstitial to a command-line client. The challenge is usually lifted
  after a few minutes without traffic. The collector never tries to solve
  it: it identifies itself in the `User-Agent`, waits 90 seconds and then
  240 seconds before the second and third attempts, and doubles the interval
  between requests (up to 8.8 seconds) for the rest of the run. If the third
  attempt is also challenged, it stops with the refusal kind `blocked` and
  the previous deployment keeps serving.
- **Publication date and title year differ.** A record titled `.../2024` can
  be published in 2025. The portal's scope includes both cases (see
  [../data-format.md](../data-format.md#interpreting-the-data)).
- **Titles outside the pattern.** Some titles have no `nº N/AAAA`; their
  `numero` and `ano` are `null`. They count in every total and list, and the
  year filter uses the year of their publication date; the methodology page
  states how many there are.
- **Corrections.** A record can change or disappear after publication. The
  incremental window and the full collection every 30 days exist for this
  reason.

## Historical depth

An inventory made in October 2026 found records going back decades. The
inventory of ordinary bills was interrupted before reaching the oldest
record. The portal's scope starts on 2025-01-01, the current legislature.

| Type                                  | Records in the API | Oldest year             |
| ------------------------------------- | -----------------: | ----------------------- |
| Emendas                               |              3,824 | 1950                    |
| Indicações                            |             42,076 | 1999                    |
| Indicações de Projetos de Lei         |                457 | 2009                    |
| Moções                                |              8,460 | 2000                    |
| Projetos de Decreto Legislativo       |                385 | 1971                    |
| Projetos de Lei Complementar          |                146 | 1998                    |
| Projetos de Lei de Iniciativa Popular |                  4 | 1974 (latest from 1996) |
| Projetos de Lei Ordinária             |              8,939 | not reached             |
