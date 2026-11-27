# 0001. Identidade institucional e tratamento igual

## Contexto

O portal publica números sobre agentes eleitos. O leitor precisa saber quem o
publica, de onde vêm os registros e que nenhum vereador é favorecido.

## Decisão

- O projeto se chama **Acompanhe seu Vereador**.
- É publicado pelo **Observatório Social do Brasil – Pindamonhangaba**,
  integrante da rede Observatório Social do Brasil. Razão social, CNPJ,
  endereço, contato, licenças e links da rede ficam no objeto `SITE` de
  `src/lib/site.ts` (os textos, em `src/lib/content/institution.ts`), e toda
  página, arquivo e cabeçalho de requisição os lê dali.
- A Câmara Municipal de Pindamonhangaba é citada como fonte de todo registro
  legislativo, e cada registro leva à sua página oficial.
- Todo vereador tem o mesmo perfil, as mesmas métricas e o mesmo tratamento de
  foto (ver
  [../reference/interface-principles.md](../reference/interface-principles.md)).

## Consequências

- Mudar os dados do mantenedor é alterar `src/lib/content/institution.ts`.
- O portal não tem personalização por vereador, destaque nem conteúdo
  patrocinado.
- Uma cópia para outra cidade precisa alterar esses dois arquivos antes de
  publicar.
