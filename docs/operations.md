# Operação

O endereço público é https://acompanhe-seu-vereador.vercel.app. A Vercel encaminha as requisições para a origem definida em `vercel.json`. O Caddy da VPS entrega as páginas, os arquivos públicos e as rotas de API do serviço vereador.

## Destino e validação

As variáveis de repositório `DEPLOY_HOST` e `VPS_SITE_URL` identificam o SSH e a origem HTTPS. Use `ssh.<domínio da VPS>` e `https://vereador.<domínio da VPS>` sem barra final. Confira o DNS, o certificado, a chave da porta 22322 e o destino de `vercel.json` antes de trocar essas variáveis.

Toda publicação na main, inclusive a coleta agendada, exige a aprovação automática de `quality-gates.yml`. O build publica uma imagem com tag única. Outro runner, sem checkout e com acesso de leitura ao registro, envia a tag pelo comando SSH restrito. A etapa final verifica a revisão e a presença de proposições na origem.

## Segredos

O coletor recebe CAMARA_API_TOKEN de um segredo do repositório durante o build de produção no GitHub Actions. A imagem contém o conjunto de dados validado. Para publicar, o workflow usa o token temporário do GitHub para o registro de imagens, DEPLOY_SSH_KEY para o comando restrito de implantação e DEPLOY_KNOWN_HOSTS para verificar a identidade do servidor.

## Atualização agendada

O workflow refresh-data consulta a data do manifesto a cada três horas. Quando a coleta atinge 11 horas e o intervalo de nova tentativa permite, ele chama publish-portal. Esse workflow também aceita disparo manual e executa em push para main. As publicações se alternam na mesma fila de concorrência.

O runner instala as versões do lockfile, restaura o cache de coleta quando disponível, coleta os dados oficiais e gera o servidor standalone. Na ausência de cache válido, o coletor faz uma leitura integral. A imagem no GHCR recebe uma tag com revisão, execução e tentativa. A VPS baixa a imagem, inicia o serviço e verifica a saúde. O workflow consulta a origem e confere a revisão e a presença de proposições.

## Conferência de uma publicação

1. Abra /api/health no endereço público e na origem. Compare sha, collectedAt e proposals.
2. Compare a data e o total de proposições com /dados/manifesto.json. Uma publicação de produção deve usar dados oficiais.
3. Abra o perfil de um vereador, clique em uma contagem e confira o documento da Câmara.
4. Verifique busca, download de CSV e abertura do portal em um telefone. O monitor data-watch confere o frescor do manifesto independentemente do deploy.

## Atualização sob demanda

Execute gh workflow run publish-portal.yml --ref main no clone. Consulte o resultado no GitHub Actions. Registre a tag da imagem, a revisão publicada e a data da coleta. Um comando de disparo aceito confirma apenas o início do processo.

## Quando uma atualização falha

Confira as etapas de instalação, coleta, compilação, registro e implantação no log da execução. O token da Câmara pertence ao ambiente de build. Evite registrar URLs autenticadas. Em caso de bloqueio municipal, confirme a disponibilidade da fonte antes de repetir. Uma falha na coleta ou compilação interrompe a criação da imagem.

## Reversão

Na VPS, consulte sudo site versoes vereador. Use o comando de rollback da plataforma para restaurar a versão anterior. Valide a revisão e os totais nos dois endereços. Corrija ou reverta o commit no repositório antes da publicação seguinte.

## Troca da chave da API da Câmara

Troque a cada 12 meses e sempre que houver suspeita de vazamento. O segredo atual foi gravado em 30/11/2026. A credencial é usada somente durante a coleta.

1. Obtenha a chave nova na API da Câmara e mantenha a antiga ativa.
2. Execute `gh secret set CAMARA_API_TOKEN` e cole o valor quando o comando pedir. Não passe o valor como argumento, nem em arquivo, issue ou chat.
3. Execute `gh workflow run refresh-data.yml --ref main`. Confira o run verde e a data nova em `execucao.coletadoEm` no manifesto.
4. Revogue a chave antiga só depois disso e atualize a data acima. Se a coleta falhar, o site segue com a última publicação.

`gh secret list` mostra nomes e datas, sem os valores.

## Auditorias

Dois scripts conferem os dados publicados de forma independente do código do
próprio site. Nenhum deles altera arquivos fora de `.tmp-audit/`.

### `npm run audit:production`

Baixa `manifesto.json`, `proposicoes.json`, `normas.json`, `vereadores.json` e
`tipos.json` de `SITE.url/dados` para `.tmp-audit/production-data/`. Os
downloads ficam em cache: apague esse diretório para auditar uma publicação
mais nova. Em seguida confere que:

- os totais do manifesto são iguais ao tamanho dos arquivos;
- os números da página inicial (contagens por grupo, o mês mais movimentado, o
  funil de projeto a lei para vereadores e para o Executivo, pares de
  coautoria), recalculados por uma implementação independente, são iguais aos
  calculados pelo portal;
- em 30 janelas de filtro pseudoaleatórias (semente fixa, para que as
  execuções se repitam), uma contagem independente, a função de contagem do
  portal e a função de lista do portal concordam;
- em 30 registros sorteados, o link está no domínio da Câmara, número e ano são
  lidos de novo com os mesmos valores, e o identificador é igual ao do link;
- a amostra gravada é lida sem erro;
- todo par (`tipo`, `id`) é único.

Imprime `[audit] OK: ...` e termina com código 0, ou imprime cada divergência,
depois `[audit] FAILED with <n> mismatch(es)`, e termina com código 1. Um
relatório completo é gravado em `.tmp-audit/production-audit.json`.

### `npm run audit:heuristics [origem]`

Revisa as regras textuais. `origem` é uma URL ou um diretório local com os
arquivos públicos; o padrão é `SITE.url/dados`. Imprime um relatório em
Markdown com:

- o número de registros por tema e até 15 requerimentos sem tema;
- nomes de bairro com uma ou duas menções (grafias candidatas a acrescentar em
  `src/lib/content/neighborhoods.ts`) e os com três ou mais;
- os destinatários encontrados;
- ementas não omitidas que casam com padrões de dados pessoais: CPF, endereço
  de e-mail, número de telefone ou menção a paciente identificado, prontuário
  ou doença.

Toda ocorrência de dado pessoal exige uma decisão humana: omitir ou não a
ementa (ver [data-format.md](data-format.md#ementas-omitidas)) é uma escolha
editorial do Observatório, e não do script.

## Falha no dependency audit

Execute `npm ci` e `npm audit --audit-level=moderate`. Consulte o advisory e `npm explain <pacote>` para identificar o caminho da dependência. Atualize o lockfile para uma versão corrigida compatível, execute novamente o audit e os testes e registre a decisão no changelog. Não desative o audit. Em dezembro de 2026, GHSA-rfgr-cjwv-66j6 afetou semver 7.8.5, transitivo via next e sharp; a versão 7.8.6 corrige o advisory. Se não houver correção compatível, registre impacto e mitigação antes de decidir.

Para forçar uma atualização, use `gh workflow run refresh-data.yml --ref main`. Consulte o run, incluindo quality, publish e deploy. Compare `execucao.coletadoEm` no manifesto público antes e depois; sucesso do workflow sozinho não garante que os dados avançaram. Verifique os totais e a integridade com `npm run audit:production` após garantir que o cache desse comando corresponde à publicação atual.

## Cache das páginas

As páginas estáticas são geradas uma vez por publicação e não são refeitas durante as visitas. `next.config.ts` envia `s-maxage=300, stale-while-revalidate=60` ao cache do Caddy, então uma publicação nova aparece para todos em cerca de cinco minutos.

Até a rc.6, o Next.js refazia cada página a cada 300 segundos. Abrir a capa depois de uma pausa refazia os 11 perfis juntos. Em 19/12/2026, dez perfis pedidos ao mesmo tempo no ar levaram de 0,8 s a 5,0 s.

## Persistência e recuperação

1. Na VPS, provisione o banco e o papel vereador na rede privada. Aplique como administrador `psql -v ON_ERROR_STOP=1 -d vereador -f scripts/001-collections.sql`. Injete DATABASE_URL somente no serviço. Não exponha a porta do PostgreSQL.
2. Dispare `gh workflow run publish-portal.yml --ref main`. O coletor pode reconstruir tudo sem o cache incremental. Se a Câmara falhar e a validação não passar, a versão em serviço continua disponível.
3. Na inicialização, a imagem inclui o conjunto validado. O processo insere a coleta em transação, relê a linha pela data e compara o SHA-256. Uma divergência impede a inicialização. A cópia de leitura em /tmp é recriada a cada início. Páginas pré-renderizadas e downloads pertencem à mesma imagem. A instância ativa continua atendendo sem consultar a Câmara ou o banco a cada visita. Reiniciar a versão nova exige banco disponível.
4. Confira `SELECT collected_at, digest FROM public.collections ORDER BY collected_at DESC LIMIT 3;` e compare a data da versão ativa com execucao.coletadoEm em /dados/manifesto.json. Confira storage em /api/health e execute `npm run audit:production`. A existência de uma linha não comprova promoção.
5. Antes de manutenção, guarde `pg_dump -Fc vereador` em arquivo restrito e valide com `pg_restore -l`. Para recuperação, restaure em banco separado e confira os hashes. Para reverter, volte à imagem anterior pelo procedimento acima. Mantenha a tabela e os backups. A imagem anterior à migração lê seu próprio arquivo e dispensa conexão.

### Backup e restauração testados

O timer `platform-backup` da VPS roda diariamente: `pg_dump` de cada banco do PostgreSQL compartilhado, papéis e snapshot restic (7 diários, 4 semanais, 6 mensais). A mesma rotina envia o snapshot para o repositório externo e, uma vez por semana, confere a integridade dos dois.

Teste de 18/12/2026: `pg_dump -Fc vereador`, restauração em um contêiner `postgres:17-alpine` descartável e sem rede, e comparação de data, `digest` e SHA-256 recalculado do conteúdo. As 4 coletas restauradas ficaram idênticas à origem. O arquivo do teste está em `~/backups/vereador/` do usuário de operação, com permissão 600. Repita o teste após mudar o esquema ou a versão do PostgreSQL.

Teste de 19/12/2026, a partir da cópia fora da VPS: o `vereador.dump` das 03:17 foi lido do repositório externo (10.006.123 bytes, idêntico ao arquivo local) e restaurado em outro contêiner descartável e sem rede. As 6 coletas conferem em data, `digest` e SHA-256 recalculado do conteúdo.

## Auditoria amostral de dados pessoais

Rode `npm run audit:heuristics` e leia cada ocorrência. Em 18/12/2026: nenhum CPF, e-mail ou paciente nomeado; 14 ementas com telefone, e as 5 conferidas citam o mesmo número impresso em placas de "proibido jogar lixo", sem ligação com morador.

## Desempenho em celular fraco

Medição de 18/12/2026, build local com o conjunto real, emulação de Galaxy S9+ com CPU 6 vezes mais lenta, 1,6 Mbit/s e 150 ms de latência, sem service worker. É uma execução única de laboratório; repita antes de comparar.

| Página | LCP | CLS | TBT | Transferido |
|---|---|---|---|---|
| / | 2,4 s | 0 | 317 ms | 253 KB |
| /comecar | 2,6 s | 0 | 351 ms | 312 KB |
| /lacunas | 1,2 s | 0 | 248 ms | 289 KB |
| /vereadores/marco-mayor | 1,3 s | 0 | 146 ms | 332 KB |
| /bairros/araretama | 1,9 s | 0 | 324 ms | 242 KB |
| /proposicoes | 1,4 s | 0 | 515 ms | 245 KB |

O LCP ficou em até 2,6 s. O TBT passa de 200 ms na maioria das páginas e é o ponto a melhorar.
