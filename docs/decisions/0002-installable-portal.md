# 0002. Portal instalável sem contas

## Contexto

Muitos moradores usam o portal no celular. Um aplicativo de loja exigiria
contas nas lojas e publicações separadas. Contas no portal significariam
guardar dados pessoais dos leitores.

## Decisão

- O portal é uma aplicação web com manifesto (`src/app/manifest.ts`): exibição
  independente, ícones de tela inicial, incluindo um ícone adaptável, e
  atalhos.
- Não há cadastro, login nem notificação push.

## Consequências

- A instalação é opcional; todo recurso funciona numa aba comum do navegador.
- O portal não guarda dados de conta dos leitores.
- Acompanhar um vereador significa voltar ao perfil; não há alertas.
