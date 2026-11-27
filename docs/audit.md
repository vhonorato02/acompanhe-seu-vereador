# Auditoria: pendências e plano de ação

Este documento lista os riscos em aberto do portal, cada um com evidência, a
decisão de que depende e os passos que o encerram. Qualquer mantenedor pode
executá-lo. Os itens seguem a ordem de impacto para o leitor. Uma pendência sai
deste documento quando é encerrada; a regra que a encerrou fica documentada
onde se aplica.

Refaça as checagens de [Como conferir as pendências](#como-conferir-as-pendências)
antes de agir sobre um número: os valores abaixo descrevem o dataset coletado em
26/11/2026 e mudam a cada coleta.

## A1. Dados pessoais em ementas publicadas

**Constatação.** `npm run audit:heuristics` lista as ementas que não estão
omitidas, mas casam com padrões de dados pessoais. No dataset de 26/11/2026,
o relatório aponta 14 ementas com número de telefone.

**Risco.** A ementa é reproduzida como a Câmara a publica. Republicar o
telefone de uma pessoa física é tratamento de dado pessoal pela LGPD
(Lei nº 13.709/2018) e exige base legal e avaliação de necessidade.

**Decisão necessária.** Editorial, da coordenação do Observatório: para cada
ocorrência, se o número pertence a um órgão público (nada a fazer) ou a uma
pessoa física (omitir).

**Passos.**

1. Rode `npm run audit:heuristics > .tmp-audit/heuristics.md`.
2. Revise com a coordenação cada ocorrência de telefone, e-mail, CPF e saúde.
3. Para cada ementa a omitir, acrescente uma entrada em
   `src/lib/content/omissions.ts`, como descrito em
   [data-format.md](data-format.md#ementas-omitidas).
4. Rode `npm test` (`tests/withholdings.test.ts`) e publique.
5. Rode as heurísticas de novo e confirme que os registros omitidos não
   aparecem mais.

## Como conferir as pendências

```sh
npm ci
npm run lint && npm run typecheck && npm test
npm run audit:production
npm run audit:heuristics
git add -A && npm run verify:tree
```

`audit:production` deve imprimir `[audit] OK`. `audit:heuristics` imprime um
relatório para leitura humana; ver [operations.md](operations.md#auditorias).
