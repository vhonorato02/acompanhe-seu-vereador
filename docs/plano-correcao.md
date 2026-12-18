# Plano de correção (18/12/2026)

Arquivo de retomada: qualquer agente ou provedor continua daqui. Marque a etapa com data e prova ao concluir.

## Auditoria complementar (dados publicados, coleta de 2026-12-18T15:39:53Z, sem recoletar)

| Achado | Causa |
|---|---|
| Perfil mostra 45 e 48 (Ana Paula Goffi) | 45 = projetos de lei ordinária com lei; 48 = leis que citam qualquer tipo de projeto. Unidades sem nome |
| Lei repetida na lista | A Câmara publica a mesma norma com dois ids (ex.: Lei 7134/2026: 150953 e 150089) |
| Homenagem como assunto de pedido | 320 pedidos com tema homenagens (pedir sessão solene, placa de denominação) |
| 203 emendas impositivas em "Funcionamento da Câmara" | Tipo ausente de `GROUPS` |
| Bairros com lixo ("Types", "Rola", "Vista", "Res") | Extrator sem conferência geográfica |
| "Campinas" | É o bairro das Campinas (consta no OpenStreetMap), falta mostrar o trecho |
| Picos 11/2025 e 11/2026 sem explicação | 391 documentos em 06/11/2025; emendas ao orçamento |
| "preposição" | Zero ocorrência em dados e código. Item fechado |

## Etapas

| # | Etapa | Depende | Aceite | Prova |
|---|---|---|---|---|
| 1 | Dados: normas deduplicadas, substitutivo como relação, grupos das emendas, homenagens fora de pedidos | - | Cada norma aparece uma vez; contagem do perfil = lista aberta | testes vitest |
| 2 | Bairros: gazetteer versionado, validado/não validado, trecho no cartão | - | Ranking visual só com validado | testes + auditoria |
| 3 | Manifesto: versão do coletor e das regras, hash, contagem por tipo, mascarados, diff | 1 | `manifesto.json` com os campos | teste + manifesto no ar |
| 4 | Perfil e Bloco 2: total rebaixado, sem média da Câmara, coautoria com papel, tipos separados, natureza das leis, anomalias anotadas, datas rotuladas, denominadores | 1,2 | Perfil sem total bruto na manchete | e2e + captura |
| 5 | Bloco 3: desfecho no cartão, pedidos repetidos agrupados, página de lacunas, precisão por amostragem, proveniência e compartilhamento | 1,4 | Ausência nomeada onde a fonte não publica | e2e |
| 6 | Operação: backup e restauração testados, alerta banco×manifesto e idade, rotação de token, licença, LGPD | 3 | Restauração confere hash | log do teste |
| 7 | Acessibilidade e celular fraco medidos | 4,5 | axe sem violação; teclado, zoom, movimento reduzido; métricas registradas | e2e/quality |
| 8 | Versão, changelog, lint, typecheck, testes, build real, push, deploy, smoke, QA, handoff | todas | `/api/health` com o sha novo | saída dos comandos |

## Limites
Sem gasto, sem segredo exposto, sem dado inventado, sem apagar dado, sem desligar teste. Política de cache não muda.

## Andamento

- 18/12: etapas 1, 2 e 3 feitas (dados, bairros, manifesto com versão, hash, contagem por tipo, mascarados e diferenças; conferência banco x manifesto). Etapa 5: desfecho, fonte, assunto curto e compartilhar no cartão feitos. typecheck, lint e 171 testes passando.
- 18/12: etapas 4 e 5 concluídas (aadd15b). Etapa 6: backup e restauração conferidos por hash e auditoria de dados pessoais (docs/operations.md). Etapa 7: axe, teclado, zoom e movimento reduzido no e2e; desempenho registrado em docs/operations.md.
- Etapa 8: versão 1.0.0-rc.6; publicação e conferência no ar registradas no HANDOFF.md.
