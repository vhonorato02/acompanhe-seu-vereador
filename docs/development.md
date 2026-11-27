# Desenvolvimento

Este documento explica como alterar o portal com segurança. O
[README](../README.md) cobre a instalação e a lista de comandos; leia-o
primeiro.

## Cópia de trabalho

```sh
node --version     # deve imprimir v26 (ver .nvmrc)
npm ci             # versões exatas do package-lock.json
npm run collect    # dados de amostra quando CAMARA_API_TOKEN não está definida
npm run dev
```

O coletor não lê arquivos `.env`. Uma chave exportada no terminal é a única
forma de coletar dados reais localmente. Builds com amostra se identificam em
todas as páginas e no `manifesto.json` (`"modo": "amostra"`); nunca publique um
deles.

## Regras do projeto

O `npm run lint` impõe regras que um formatador não consegue:

| Regra | Motivo |
| ----- | ------ |
| Sem comentários em fontes `.ts`, `.tsx` e `.mjs`, nos arquivos de configuração da raiz e em `public/sw.js`. | Nomes e testes carregam o significado; explicações ficam em `docs/`. |
| Sem `any` explícito. | Os dados da Câmara são validados com zod e tipados a partir do esquema. |
| Sem bloco `catch` vazio. | Toda falha é tratada, registrada ou relançada. |
| O texto visto pelo leitor fica só em `src/lib/content/`. Fora dele, o lint recusa texto em JSX; os atributos `aria-label`, `aria-description`, `aria-roledescription`, `aria-valuetext`, `title`, `alt`, `placeholder` e `label` com texto literal; as propriedades `label`, `title`, `description`, `heading`, `caption`, `placeholder` e `alt` com texto literal; e qualquer string com letra acentuada. Strings comparadas com `===`, `!==`, `==` ou `!=` são exceção, porque são valores de dados, e não texto de interface. | Um único lugar para revisar e corrigir cada palavra que o leitor vê. Os componentes importam constantes e pequenos componentes de `src/lib/content/`. |
| A versão do `package.json` é igual a `SITE.version` em `src/lib/site.ts`. | `/api/health` e os arquivos de dados informam a mesma versão. |

Convenções de idioma:

- Código, identificadores, mensagens de log e mensagens de commit são em
  inglês.
- O texto da interface e a documentação são em português do Brasil.
- Chaves dos dados públicos, nomes de arquivo e caminhos de URL são em
  português (`proposicoes`, `/dados/manifesto.json`, `/vereadores/[slug]`).
  Eles são um contrato público (ver [data-format.md](data-format.md)) e não
  mudam sem uma nova versão principal.

## Onde fica cada mudança

| Mudança | Local | Teste |
| ------- | ----- | ----- |
| Resposta da API da Câmara | `src/lib/council/schema.ts` | `tests/schema.test.ts`, `tests/client.test.ts` |
| Coleta, checagens, gravação em área temporária | `src/lib/collection/` | `tests/collection.test.ts`, `tests/exports.test.ts` |
| Regras de tema, bairro ou destinatário | `src/lib/content/`, `src/lib/data/derive.ts`, `src/lib/data/extraction.ts` | `tests/topics.test.ts`, `tests/neighborhoods.test.ts`, `tests/derive.test.ts` |
| Ementas omitidas | `src/lib/content/omissions.ts` | `tests/withholdings.test.ts` |
| Filtros, contagens e listas | `src/lib/data/query.ts`, `src/lib/data/analysis.ts` | `tests/query.test.ts`, `tests/count-matches-list.test.ts` |
| Busca | `src/lib/data/search.ts`, `src/app/api/busca/` | `tests/search.test.ts`, `e2e/search-resilience.spec.ts` |
| Páginas e componentes | `src/app/`, `src/components/`, `src/styles/` | `e2e/journeys.spec.ts`, `e2e/quality.spec.ts` |
| Identidade do mantenedor | `src/lib/site.ts` | `tests/jsonld.test.ts` |
| Service worker | `public/sw.js` | `tests/sw-precache.test.ts`, `e2e/pwa.spec.ts` |

Uma mudança numa regra de derivação também precisa atualizar a descrição
pública em `/metodologia`. Uma mudança num campo público precisa atualizar o
[data-format.md](data-format.md).

## Testes

```sh
npm test                 # Vitest, sem rede
npm run typecheck
npm run lint
```

Os testes de ponta a ponta rodam contra um build de produção na porta 3100. A
configuração do Playwright inicia `next start -p 3100` sozinha, a menos que já
haja um servidor ouvindo.

```sh
npm run build
npx playwright install chromium
npm run test:e2e -- --project=desktop-chromium --project=android-412
```

| Projeto | Dispositivo | Escopo |
| ------- | ----------- | ------ |
| `desktop-chromium` | 1440 × 900 | todos os testes |
| `android-412` | Pixel 7 | todos os testes |
| `samsung-360` | Galaxy S9+, 360 × 760 | todos os testes |
| `desktop-firefox` | Firefox de desktop | testes marcados com `@cross` |
| `iphone-webkit` | iPhone 15 | testes marcados com `@cross` |

Defina `E2E_URL` para rodar a suíte contra um endereço publicado. Relatórios,
traces e capturas de tela vão para `e2e-artifacts/`.

## Revisão visual

`scripts/screenshots.mjs` captura páginas com 360, 412 e 1440 px de largura,
nos esquemas claro e escuro, e falha quando uma folha de estilo ou um script
não carrega.

```sh
npm run e2e:server &
node scripts/screenshots.mjs http://localhost:3100 e2e-artifacts/design
node scripts/screenshots.mjs http://localhost:3100 e2e-artifacts/design "/,/sobre,/dados"
```

O terceiro argumento é uma lista de rotas separadas por vírgula; `{first}`
representa o perfil do primeiro vereador. Revise as imagens segundo
[reference/interface-principles.md](reference/interface-principles.md).

## Higiene do repositório

`npm run verify:tree` confere todo arquivo versionado: UTF-8 estrito, JSON
válido, assinatura de PNG, ausência de bytes NUL e links relativos em Markdown
que apontam para arquivos versionados. Ele lê `git ls-files`, então adicione os
arquivos novos com `git add` antes de rodá-lo.

Dados gerados (`data/generated/`, `public/dados/`, `public/fotos/`), saída de
build e artefatos de teste são ignorados pelo Git e não devem ser commitados.

## Antes de abrir um pull request

1. `npm run lint && npm run typecheck && npm test`
2. `npm run build` e os projetos de ponta a ponta acima.
3. `npm run verify:tree` depois de adicionar os arquivos.
4. Se a mudança afeta o que o leitor vê, anexe capturas de tela em 360 px e
   1440 px.
5. Se a mudança é uma decisão duradoura, acrescente um registro em
   [decisions/](decisions/README.md).
