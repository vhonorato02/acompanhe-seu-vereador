# 0004. Página offline sem dados em cache

Este registro substitui a parte de [0002](0002-installable-portal.md) que
deixava de fora um service worker.

## Contexto

Um portal instalado que mostra um erro do navegador quando a conexão cai
parece quebrado. Um service worker que guarda páginas ou dados em cache, por
outro lado, poderia mostrar um número antigo como se fosse atual.

## Decisão

- O service worker (`public/sw.js`, registrado só em produção) guarda em cache
  a página offline, os ícones, o emblema e os arquivos estáticos do build.
- Navegações vão sempre à rede com `cache: "no-store"`. Quando a rede falha, a
  página offline é exibida.
- Arquivos de dados, respostas de API e conteúdo de páginas nunca são
  guardados pelo service worker.

## Consequências

- Sem conexão, o leitor vê um aviso claro, nunca dados desatualizados.
- `e2e/pwa.spec.ts` confere esse comportamento. Mudar o que o worker guarda
  exige mudar esse teste e este registro.
- Mudar `VERSION` em `public/sw.js` descarta os caches antigos na ativação.
