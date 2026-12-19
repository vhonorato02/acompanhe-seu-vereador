# Handoff — recuperação do refresh

1. Causa confirmada: GHSA-rfgr-cjwv-66j6, semver 7.8.5 transitivo via next > sharp, audit moderado bloqueou quality.
2. Commit 3d17758 na main: semver 7.8.6, versão 1.0.0-rc.4 e changelog. Audit, lint, typecheck, 162 testes e build com amostra passaram localmente.
3. Pendente: acompanhar run 50315056835; conferir coleta real, deploy e manifesto público avançado; investigar falhas, testar desktop/mobile, documentar e testar regressão. Não considerar concluído antes disso.

Atualização 18/12: commit 4c642d2 corrige área de toque e remove transição; teste de regressão e axe mobile passaram. Commit badaabc documenta operação. Run 50316181433 passou quality e publish, deploy aguarda comando SSH; manifesto ainda 2026-12-15T12:08:24.705Z. Acompanhar resultado e confirmar manifesto, integridade e smoke depois do deploy.
Deploy 50316181433 concluiu; manifesto 2026-12-18T14:37:00.559Z, health sha 4c642d23ab42, auditoria de produção 18822 proposições/431 normas/11 vereadores e 30 amostras passou. Smoke Playwright público: 8/10 passaram; o teste da classe accordion-list-link falha nos dois dispositivos, embora curl receba HTML com a classe. Causa ainda não esclarecida; investigar antes de declarar QA concluído. Deploy anterior pode estar sendo servido a algumas requisições.
18/12: reprodução confirma cache CDN antigo: navegador recebe x-vercel-cache HIT, age 445 e HTML sem accordion-list-link; origin/curl sem compressão entrega HTML novo. Origem envia s-maxage=31536000. Preparado vercel.json com x-vercel-enable-rewrite-caching=0 conforme documentação Vercel; não validado em produção. Comando vercel deploy --prod --yes bloqueado por PreToolUse (regra de deploy de sites Anglo aplicada a este domínio externo), apesar da autorização do usuário nesta missão. Não contornar o bloqueio; liberar no hook e publicar, depois repetir QA público e verificar cache.
18/12: usuário pediu preservar dados anteriores em falha. Run 50319486973 cancelado antes de publish/deploy; commit 101aeef reverte redução de cache. Origem confirmada com s-maxage=31536000, health segue sha 4c642d23ab42. SW reutiliza página salva quando fetch lança erro de rede, mas não para HTTP 500; validar cenários e desenhar política antes de alterar cache. Removida proposta não publicada de desligar cache do gateway.
Pedido 18/12: migrar dados para banco persistente da VPS, preservando última coleta em falhas. Inventário: PostgreSQL 17 compartilhado existente; não existe banco vereador. Site usa dataset.json imutável incluído na imagem; builds fazem coleta e só implantam se validar. Migração requer banco/usuário dedicado, backups, transações de versão e ativação atômica, leitura em runtime, exports, integração do refresh e testes de falha; não executado. Não remover cache offline nem afetar bancos existentes.
18/12 PostgreSQL na VPS ativo com duas coletas, backup pg_dump e recusa de hash inválido verificados. Commit 0cd6f71 na main. Aguardando publicação 50321285259 e smoke.
18/12 fechado. 1.0.0-rc.4 main 0cd6f71 + docs b0e962f. Run 50321285259 verde. VPS e domínio storage postgres 15:07:44.143Z, três snapshots, 18822 proposições, 431 normas, 11 vereadores. Auditoria 30/30, Playwright público 26/26 desktop e Android. Cópia isolada da rede após boot respondeu 200 em home, busca, manifesto e health. Reinício exige PostgreSQL. Backup inicial validado por catálogo. Cache offline mantido.
18/12: 1 auditar coleta, classificação e apresentação Ar​​aretama e Moreira César. 2 UI/UX. 3 dependências. 4 smoke e QA.
18/12 rc.5 12e152d e 7c0fe36. 164 testes e 134 E2E locais. Base 15:07 UTC com 18822 chaves únicas. Antes/depois por slug Araretama 959/961 e Moreira César 588/598. Verificação humana nas páginas da Câmara, sem contorno. Aguardando run 50325704026.
18/12 12:39 BRT coleta completa 437 requisições, 18821 chaves, 433 normas, 11 vereadores. PostgreSQL hash OK nas duas versões. Moção 156375 ausente sem motivo confirmado. QA 360/1440 lista e detalhe conferidos. Smoke público 27/28, repetição isolada 3/3 e suíte final 28/28. VPS e domínio 7c0fe3671e17. Docs 5d4b4e5. DeepSeek revisou paginação.

## Handoff final (18/12/2026, missão "corrigir tudo", 1.0.0-rc.6)

Plano e auditoria: docs/plano-correcao.md. Mudanças: CHANGELOG.md. Operação: docs/operations.md.

**Causas corrigidas:** unidades sem nome no perfil (45 × 48); norma publicada com dois ids; homenagem lida como assunto de pedido; emendas impositivas fora de grupo; bairro sem conferência geográfica; rodapé deslocando no carregamento; curl dos workflows sem seguir o 308 (issue #14, falso alerta, fechada).

**Commits na main:** ccf241a, aadd15b, 8886f0f, d4ed7d8.

**Deploy:** runs 50363368331 (rc.6) e 50366248802 (d4ed7d8), quality, publish e deploy verdes. Imagem d4ed7d8a6bed-50366248802-1, healthy.

**Dado no ar:** coleta 2026-12-18T19:08:09.029Z, 18821 proposições, 433 normas, 11 vereadores, sem avisos. digest 1c67e8208531d2dcf29820575f3dac285d082868d005773d9572c818bfbaffab igual em /api/health, manifesto e última linha do PostgreSQL.

**Provas:** 177 testes vitest; E2E no site no ar 297/297 (desktop e mobile); lint, typecheck e build com dado real; npm audit sem vulnerabilidades; audit:production OK; data-watch verde; restauração de backup conferida por hash (4 coletas); LGPD por heurística: 0 CPF, 0 e-mail, 0 paciente, 14 telefones (5 conferidos, número público de placa).

**Delegação:** nenhuma; tudo no modelo principal.

**Riscos restantes**
- Desempenho: uma única medição de laboratório; TBT acima de 200 ms na maioria das páginas (/proposicoes 515 ms).
- Classificação: amostra conferida por assistente de IA, não por pessoa; assunto 47/60 (78%), bairros 31/31 com 3 omitidos.
- Backup fora da VPS depende de RESTIC_REPOSITORY_OFFSITE; não conferido nesta missão.
- Moção 156375 sumiu de uma coleta anterior, sem motivo confirmado.

**Depende de fonte que não publica:** voto, presença, execução e pagamento de emenda, custo de gabinete, resposta da Prefeitura e se o pedido foi atendido. Aparecem como lacuna em /lacunas.

**Fora do commit:** .gitignore tem alteração local anterior a esta missão.

## Pedido de 18/12 à noite (rc.7): "deixa a catalogação dos dados mais impecável , a apresentação dos dados mais clara"

1. Ajuste finito: amostra de classificação maior, estratificada, com precisão, revocação e erro por categoria; conjunto dourado.
2. Ajuste finito: Moreira César visível na home como distrito, fora do ranking de bairros.
3. Bloco 1, correção objetiva: 45 × 48, leis duplicadas, homenagens, bairros, meses anômalos, preposições, pipeline, manifesto, denominador, precisão publicada, cartão.
4. Bloco 2, tese: manchete do perfil, média da Câmara, bairro, coautoria, tipos separados, leis por natureza, entrada para TEA, TDAH e celular fraco.
5. Bloco 3, fonte e lacuna: desfecho no cartão, pedidos repetidos, lacunas por vereador e tema, página de lacunas.
6. Engenharia: idempotência, identidade, versões, diff, backup e restauração, formato aberto, licença, observabilidade, idade, token, LGPD, borda, desempenho, acessibilidade.
7. Entrega: testes, build com dado real, main, changelog, deploy, manifesto, banco, QA e handoff. Conferência mecânica delegada a subagente barato.
