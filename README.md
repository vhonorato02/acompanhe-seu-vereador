# Acompanhe seu Vereador

O Acompanhe seu Vereador é um guia público e apartidário da atividade
legislativa da Câmara Municipal de Pindamonhangaba (SP). É mantido pelo
Observatório Social do Brasil – Pindamonhangaba, integrante da rede
Observatório Social do Brasil.

O portal responde a três perguntas de qualquer morador:

1. O que um vereador protocolou, e quando?
2. O que foi pedido para um bairro?
3. Onde está o documento oficial por trás de cada número?

Toda contagem do site leva à lista de documentos que a produz, e todo documento
aponta para o registro oficial no site da Câmara. A interface e a documentação
são escritas em português do Brasil. Código-fonte, identificadores e mensagens
de commit são escritos em inglês.

- Portal público: <https://acompanhe-seu-vereador.vercel.app>
- Mantenedor: <https://pindamonhangaba.sistemaosb.com.br>
- Carta de identidade da rede: <https://www.osbrasil.org.br/carta-de-identidade/>

## Sumário

- [Requisitos](#requisitos)
- [Início rápido](#início-rápido)
- [Configuração](#configuração)
- [Comandos](#comandos)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Fluxo dos dados](#fluxo-dos-dados)
- [Interfaces públicas](#interfaces-públicas)
- [Verificação](#verificação)
- [Publicação e reversão](#publicação-e-reversão)
- [Documentação](#documentação)
- [Licença](#licença)

## Requisitos

| Ferramenta | Versão                    | Observações                                   |
| ---------- | ------------------------- | --------------------------------------------- |
| Node.js    | 26.x (ver `.nvmrc`)       | Exigida pelo campo `engines` do package.json. |
| npm        | a que acompanha o Node    | Instale somente com `npm ci`.                 |
| Git        | qualquer versão recente   | `verify:tree` lê `git ls-files`.              |

Não há banco de dados, armazenamento de objetos nem contêiner. Os dados vêm da
API de dados abertos da Câmara e são gravados em arquivos simples durante o
build.

## Início rápido

```sh
git clone https://github.com/vhonorato02/acompanhe-seu-vereador.git
cd acompanhe-seu-vereador
npm ci
npm run collect
npm run dev
```

Abra o endereço indicado pelo Next.js (normalmente <http://localhost:3000>).

Sem `CAMARA_API_TOKEN`, o coletor carrega a amostra gravada em
`fixtures/camara-amostra.json`. O site passa a exibir uma amostra pequena e
claramente identificada, e o manifesto informa `"modo": "amostra"`. Um build com
amostra nunca deve ser publicado. Em produção, o coletor se recusa a rodar sem
chave.

Para trabalhar com dados reais, peça à Câmara uma chave de acesso cidadão (ver
[docs/reference/council-api.md](docs/reference/council-api.md)) e exporte-a no
terminal que executa o coletor. O coletor é um script Node.js simples e não lê
arquivos `.env`:

```sh
read -rs CAMARA_API_TOKEN    # cole a chave; ela não aparece na tela nem fica no histórico
export CAMARA_API_TOKEN
npm run collect
```

O `.env.example` lista a única variável de que uma coleta local precisa.

## Configuração

Toda a configuração vem de variáveis de ambiente. Nenhum segredo fica no
repositório.

| Variável                 | Usada por         | Significado                                                                                         |
| ------------------------ | ----------------- | --------------------------------------------------------------------------------------------------- |
| `CAMARA_API_TOKEN`       | coletor           | Chave da API da Câmara. Ausente: dados de amostra (só desenvolvimento). Obrigatória com `VERCEL_ENV=production`. |
| `COLLECT_FULL`           | coletor           | `1` força uma coleta completa em vez da incremental.                                                |
| `VERCEL_ENV`             | coletor           | Definida pela Vercel. `production` ativa as salvaguardas descritas na documentação do coletor.      |
| `VERCEL_GIT_COMMIT_SHA`  | `/api/health`     | Definida pela Vercel. Informada como a revisão publicada.                                           |
| `E2E_URL`                | Playwright        | Roda os testes de ponta a ponta contra um endereço publicado em vez de um servidor local.           |
| `VERCEL_DEPLOY_HOOK_URL` | CI `refresh-data` | Segredo do GitHub Actions. Quando existe, a atualização agendada chama esse hook.                   |

A identidade do site (nome, mantenedor, contato, CNPJ, endereço, links e
licenças) é lida só do objeto `SITE` de `src/lib/site.ts`, que reúne os textos
de `src/lib/content/institution.ts`.

## Comandos

| Comando                     | O que faz                                                                                     |
| --------------------------- | --------------------------------------------------------------------------------------------- |
| `npm run collect`           | Coleta os dados e grava `data/generated/` e `public/dados/`.                                  |
| `npm run dev`               | Inicia o servidor de desenvolvimento.                                                         |
| `npm run build`             | Roda `collect` (como `prebuild`) e depois `next build`.                                       |
| `npm start`                 | Serve um build de produção.                                                                   |
| `npm run lint`              | Regras do projeto: sem comentários, sem `any`, sem `catch` vazio, versão sincronizada.        |
| `npm run typecheck`         | `tsc --noEmit` em modo estrito.                                                               |
| `npm test`                  | Testes unitários, de contrato e de integração do coletor (Vitest).                            |
| `npm run test:e2e`          | Testes de ponta a ponta, acessibilidade e SEO (Playwright e axe).                             |
| `npm run e2e:server`        | Serve o build na porta 3100 para os testes de ponta a ponta.                                  |
| `npm run audit:production`  | Baixa os dados publicados e confere a consistência interna.                                   |
| `npm run audit:heuristics`  | Revisa a classificação dos textos e padrões de dados pessoais nos dados publicados.           |
| `npm run verify:tree`       | Confere os arquivos versionados: UTF-8, JSON válido, cabeçalhos PNG e links relativos em Markdown. |

## Estrutura do repositório

```
.github/            workflows de CI, modelo de issue, política de segurança
data/generated/     dataset.json produzido pelo coletor (não versionado)
docs/               documentação técnica, decisões e referências
e2e/                especificações do Playwright
fixtures/           amostra gravada da API, usada sem chave
public/             arquivos estáticos; public/dados e public/fotos são gerados
scripts/            pontos de entrada de linha de comando (coleta, lint, auditorias)
src/app/            rotas, páginas e handlers de API do Next.js
src/components/     componentes React
src/lib/council/    cliente da API, esquemas de resposta, checagem de origem e fotos
src/lib/collection/ pipeline de coleta, gravação em área temporária e exportações públicas
src/lib/content/    tabelas editoriais e textos da interface: apelidos, bairros, omissões, tipos
src/lib/data/       normalização, filtros, busca e estatísticas
src/lib/seo/        dados estruturados (JSON-LD)
src/styles/         CSS dividido por responsabilidade
tests/              suítes do Vitest
```

## Fluxo dos dados

```
API de dados abertos da Câmara
        │  HTTPS, uma requisição por segundo, validada com zod
        ▼
scripts/collect.ts ── src/lib/collection/collect.ts
        │  normaliza, aplica omissões, confere plausibilidade,
        │  grava tudo numa área temporária
        ▼
data/generated/dataset.json   public/dados/*.json|csv   public/fotos/*
        │  publicados juntos, ou nada é publicado
        ▼
next build ── páginas estáticas e renderizadas no servidor leem o dataset
        ▼
Publicação na Vercel (páginas, downloads e API na mesma revisão)
```

A coleta roda dentro de todo build de produção. Se qualquer verificação falhar,
o build falha e a Vercel continua servindo a publicação anterior. Dado antigo e
correto vale mais que dado novo e quebrado. O pipeline completo está descrito
em [docs/collector.md](docs/collector.md).

Toda classificação do site (tema, bairro, destinatário, a ligação entre um
projeto e a lei que ele virou) usa regras textuais determinísticas mantidas em
`src/lib/content/` e `src/lib/data/`. As regras aparecem na página pública de
metodologia e são cobertas por testes. Nenhum modelo estatístico ou generativo
é usado.

## Interfaces públicas

| Caminho                   | Conteúdo                                                          |
| ------------------------- | ----------------------------------------------------------------- |
| `/dados/manifesto.json`   | Fonte, escopo, execução da coleta e totais.                       |
| `/dados/proposicoes.json` | Proposições (JSON). Versão CSV: `/dados/proposicoes.csv`.         |
| `/dados/normas.json`      | Normas promulgadas (JSON). Versão CSV: `/dados/normas.csv`.       |
| `/dados/vereadores.json`  | Vereadores em exercício.                                          |
| `/dados/tipos.json`       | Tipos de documento coletados.                                     |
| `/api/health`             | `{ ok, version, sha, collectedAt, proposals }`, nunca em cache.   |
| `/api/busca?q=`           | Sugestões de busca, de 2 a 120 caracteres, nunca em cache.        |
| `/citar.txt`              | Guia de citação em texto simples com os totais atuais.            |

Os nomes de campo dos arquivos públicos são em português e formam um contrato
estável, documentado em [docs/data-format.md](docs/data-format.md).
Identificadores internos podem mudar; chaves públicas, nomes de arquivo e URLs
não mudam sem uma nova versão principal.

## Verificação

Rode as mesmas verificações da integração contínua antes de cada push:

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npx playwright test --project=desktop-chromium --project=android-412
```

Os projetos de outros navegadores (`desktop-firefox`, `iphone-webkit`) rodam os
testes marcados com `@cross`. Instale esses navegadores com
`npx playwright install firefox webkit`. Para testar uma instância publicada:

```sh
E2E_URL=https://acompanhe-seu-vereador.vercel.app npx playwright test --project=desktop-chromium
```

Depois de uma publicação em produção, rode `npm run audit:production`. O comando
deve terminar com `OK` e deixa um relatório em `.tmp-audit/production-audit.json`.

## Publicação e reversão

A produção é um projeto da Vercel ligado ao branch `main`. Um push no `main`,
uma chamada ao deploy hook ou a atualização agendada iniciam um build, e esse
build coleta dados novos. Os procedimentos de operação (atualização agendada,
monitoramento de frescor, resposta a incidentes, reversão, troca de chave)
estão em [docs/operations.md](docs/operations.md).

## Documentação

| Documento                                                    | Público                         |
| ------------------------------------------------------------ | ------------------------------- |
| [docs/README.md](docs/README.md)                             | Índice de todos os documentos   |
| [docs/architecture.md](docs/architecture.md)                 | Desenvolvedores                 |
| [docs/collector.md](docs/collector.md)                       | Desenvolvedores e operadores    |
| [docs/data-format.md](docs/data-format.md)                   | Quem usa os dados               |
| [docs/operations.md](docs/operations.md)                     | Operadores                      |
| [docs/development.md](docs/development.md)                   | Colaboradores                   |
| [docs/guia-do-observatorio.md](docs/guia-do-observatorio.md) | Voluntários do Observatório     |
| [.github/SECURITY.md](.github/SECURITY.md)                   | Pesquisadores de segurança      |
| [CHANGELOG.md](CHANGELOG.md)                                 | Histórico de versões            |

## Licença

| Material | Titular | Licença |
| -------- | ------- | ------- |
| Código-fonte, testes e documentação deste repositório | Observatório Social do Brasil – Pindamonhangaba | [MIT](LICENSE) |
| Dados organizados pelo portal (`/dados/*`, contagens, gráficos, textos explicativos) | Observatório Social do Brasil – Pindamonhangaba | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt-br) |
| Registros legislativos, ementas e retratos oficiais | Câmara Municipal de Pindamonhangaba | Termos da Câmara: acesso livre para qualquer finalidade, respeitada a legislação |
| Nome, emblema e logotipo do Observatório Social do Brasil | Observatório Social do Brasil e unidade de Pindamonhangaba | Não licenciados |

A atribuição exigida pela CC BY 4.0 é a mesma dos
[termos de uso](https://acompanhe-seu-vereador.vercel.app/termos#reuso):
"Câmara Municipal de Pindamonhangaba, organizado por Acompanhe seu Vereador
(Observatório Social do Brasil – Pindamonhangaba)", com a data da coleta.
Nenhuma das licenças autoriza usar a marca do Observatório para sugerir
endosso, parceria ou apoio eleitoral.

O repositório é privado. O acesso ao código é concedido pelo Observatório a
quem pedir por <pindamonhangaba@osbrasil.org.br>.
