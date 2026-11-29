# 0006. Leitura offline das páginas visitadas, com aviso de cópia salva

Este registro substitui [0004](0004-offline-fallback.md).

## Contexto

Moradores consultam o portal no celular, muitas vezes com sinal fraco ou pacote
de dados limitado. Com o registro 0004, qualquer queda de conexão trocava a
página que a pessoa acabou de ler por um aviso, mesmo quando o aparelho já
tinha recebido aquele conteúdo minutos antes. O risco que motivou o 0004, um
número antigo apresentado como atual, continua real e precisa de outra
resposta além de não guardar nada.

## Decisão

- O service worker (`public/sw.js`, registrado só em produção) guarda uma
  cópia de cada página aberta com sucesso, marcada com o horário em que foi
  salva, além dos arquivos estáticos que essa página usa.
- Na instalação, o início, a lista de vereadores, a lista de bairros e o
  "Como funciona" são salvos de antemão.
- Navegações vão sempre primeiro à rede com `cache: "no-store"`. A cópia só é
  usada quando a rede falha, e apenas para o mesmo endereço, com os mesmos
  parâmetros de busca. Sem cópia, a página offline lista as páginas salvas.
- Toda página exibida sem conexão mostra o aviso "Sem conexão" e, quando é
  uma cópia salva, a data e a hora em que foi salva.
- Arquivos de dados (`/dados/*`) e respostas de API (`/api/*`) nunca são
  guardados pelo service worker.
- O aparelho guarda no máximo 60 páginas; as mais antigas saem primeiro.

## Consequências

- Sem conexão, o leitor continua lendo o que já abriu, sempre com a data da
  cópia à vista, e nunca vê uma cópia de outro endereço.
- As cópias ficam só no aparelho, não são enviadas a ninguém e são apagadas
  junto com os dados do site no navegador. A política de privacidade descreve
  isso.
- `e2e/pwa.spec.ts` confere esse comportamento. Mudar o que o worker guarda
  exige mudar esse teste e um novo registro.
- Mudar `VERSION` em `public/sw.js` descarta os caches antigos na ativação.
