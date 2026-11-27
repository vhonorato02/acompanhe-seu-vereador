# Data format

The portal publishes the data behind every page as open files under
`/dados/`. This document is the contract for those files. Field names are
Portuguese because the files are meant for residents, journalists and
researchers in Brazil. They are stable: a key, file name or URL is never
renamed or removed without a new major version of the portal.

All files of one deployment come from the same collection run, described by
`/dados/manifesto.json`. Check `execucao.coletadoEm` before quoting a number.

## Files

| Path                      | Format | Content                                      |
| ------------------------- | ------ | -------------------------------------------- |
| `/dados/manifesto.json`   | JSON   | Source, scope, collection run and totals.    |
| `/dados/proposicoes.json` | JSON   | Proposals, newest first.                     |
| `/dados/proposicoes.csv`  | CSV    | Proposals, same order, fewer columns.        |
| `/dados/normas.json`      | JSON   | Enacted measures, newest first.              |
| `/dados/normas.csv`       | CSV    | Enacted measures, same order, fewer columns. |
| `/dados/vereadores.json`  | JSON   | Sitting council members, alphabetical.       |
| `/dados/tipos.json`       | JSON   | Document types collected.                    |

JSON files are UTF-8. The manifest is indented; the other JSON files are not.

## Manifest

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

| Field                    | Type      | Meaning                                                              |
| ------------------------ | --------- | -------------------------------------------------------------------- |
| `fonte.nome`, `fonte.url`| string    | The data source.                                                     |
| `fonte.termos`           | string    | Terms of use of the source, as stated by the council.                |
| `escopo.inicio`          | date      | Records published from this date, or titled with this year or later. |
| `escopo.descricao`       | string    | Human description of the scope.                                      |
| `execucao.coletadoEm`    | ISO 8601  | End of the collection, UTC.                                          |
| `execucao.modo`          | string    | `completo`, `incremental` or `amostra`. `amostra` is test data.      |
| `execucao.requisicoes`   | integer   | API requests made by the run.                                        |
| `execucao.duracaoMs`     | integer   | Duration of the run.                                                 |
| `execucao.avisos`        | string[]  | Warnings of the run. See [collector.md](collector.md#warnings).      |
| `totais.*`               | integer   | Length of `proposicoes.json`, `normas.json` and `vereadores.json`.   |

A manifest with `"modo": "amostra"` does not describe real council activity.

## Records

`proposicoes.json` and `normas.json` are arrays of records:

| Field               | Type            | Meaning                                                                          |
| ------------------- | --------------- | -------------------------------------------------------------------------------- |
| `id`                | string          | Council identifier, the number at the end of `link`. Unique within a `tipo`.     |
| `tipo`              | string          | Type contract, as in `tipos.json` (for example `Requerimentos`).                 |
| `titulo`            | string          | Official title, for example `REQUERIMENTO N.º 2490/2026`.                        |
| `numero`            | integer or null | Number parsed from the title. `null` when the title has no `nº N/AAAA` pattern.  |
| `ano`               | integer or null | Year parsed from the title. May differ from the year of `data`. The site's year filter uses `ano`, or the year of `data` when `ano` is `null`. |
| `ementa`            | string          | Official summary. HTML entities decoded, line breaks normalised to `\n`.         |
| `autoria`           | string          | Authorship as published, names separated by `;`.                                 |
| `autores`           | string[]        | `autoria` split into names.                                                      |
| `autoresVereadores` | string[]        | Slugs of sitting members among the authors.                                      |
| `data`              | string          | Publication date and time as given by the council, `YYYY-MM-DD hh:mm:ss`, no time zone. |
| `link`              | URL             | The record on the council's website. Always on `pindamonhangaba.sp.leg.br`.      |

Records in `normas.json` have one more field:

| Field                   | Type     | Meaning                                                                    |
| ----------------------- | -------- | -------------------------------------------------------------------------- |
| `autoriaCitadaNaEmenta` | string[] | Slugs of sitting members named after "de autoria do vereador ..." in the summary. |

Laws are often authored formally by the council's board or the mayor while
the summary names the member who proposed the bill. `autoriaCitadaNaEmenta`
captures that mention; `autoresVereadores` keeps the formal authorship.

Order: by `data` descending, then `tipo`, then `id` descending.

The pair (`tipo`, `id`) identifies a record. Use it, not the title, to join
files or to refer to a record in a correction request.

## Council members

| Field        | Type          | Meaning                                                           |
| ------------ | ------------- | ----------------------------------------------------------------- |
| `slug`       | string        | Identifier used in URLs: `/vereadores/<slug>`.                    |
| `nome`       | string        | Parliamentary name as published by the council.                  |
| `partido`    | string        | Current party, as published today.                                |
| `funcao`     | string        | Current role on the board, if any.                                |
| `foto`       | string or null| Path of the portrait copy in the portal, or `null` if rejected.   |
| `fotoOrigem` | URL           | Portrait address at the council.                                  |
| `link`       | URL           | Member page at the council.                                       |

Party and role describe the member today. They do not say what they were when
a given record was filed.

## Types

| Field      | Type   | Meaning                                                 |
| ---------- | ------ | ------------------------------------------------------- |
| `contract` | string | Type identifier used by the API and by `tipo`.          |
| `titulo`   | string | Human name of the type.                                 |
| `grupo`    | string | `proposicao` or `norma`.                                |

## CSV

The two CSV files are meant to open correctly in spreadsheet software used in
Brazil:

- UTF-8 with a byte-order mark;
- `;` as separator and CRLF line endings;
- fields containing `"`, `;` or a line break are quoted, with `"` doubled;
- a text field whose first visible character is `=`, `+`, `-` or `@` gets a
  leading `'`, so spreadsheets do not run it as a formula.

Columns:

| Column            | JSON field |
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

Empty cells stand for `null`. Lists (`autores`, `autoresVereadores`,
`autoriaCitadaNaEmenta`) are only in the JSON files.

## Withheld summaries

Some council summaries name private residents together with sensitive
information, such as health conditions. When a record like that is identified,
the portal replaces its `ementa`, in pages and files alike, with:

> Ementa omitida neste portal para proteção de dados pessoais (LGPD). O
> documento oficial continua disponível no site da Câmara.

Every other field, including `link`, is kept, so the record still counts and
the official document can still be reached. The list lives in
`src/lib/content/omissions.ts`, with the date and an internal reference for
each entry, and is covered by `tests/withholdings.test.ts`. Requests to withhold
a summary go through the corrections page of the portal (`/correcoes`).

The portal does not change the council's records. Withholding a summary here
does not remove it from the council's website.

## Interpreting the data

- **Scope.** Records published from 2025-01-01, or whose title carries the
  year 2025 or later. Earlier records exist at the source but are not
  collected.
- **What is absent.** The API does not publish votes, attendance, committee
  opinions or the stage of a bill. None of those can be derived from these
  files.
- **Co-authorship.** A record with several authors appears in each author's
  profile and counts once in the city total. Summing profile totals gives more
  than the city total.
- **Volume is not quality.** The number of requests a member files says
  nothing about their merit. Compare the same period and the same types.
- **Neighbourhoods and topics** shown on the site are derived from the text of
  the summary by fixed rules listed on `/metodologia`. A match means the name
  of the neighbourhood appears in the summary; it does not mean the request
  was only about that place.
- **Corrections at the source.** The council may edit or remove records. A
  record removed at the source disappears at the next full collection, at most
  30 days later.

## Citation

`/citar.txt` gives a ready-made citation with the totals and the collection
time of the deployment. Always cite the collection time together with any
number.
