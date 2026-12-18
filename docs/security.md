# Segurança

Este documento registra os controles de segurança do portal, a evidência de
cada um e os controles que não se aplicam, com o motivo. Segue o OWASP ASVS
5.0, o OWASP Top 10 2025 e o NIST SP 800-63B. Revise-o sempre que uma mudança
acrescentar uma rota, uma dependência, um segredo, um formulário ou estado
armazenado.

Para relatar uma vulnerabilidade, siga a
[política de segurança](../.github/SECURITY.md).

## Modelo de ameaças

O portal é um site somente leitura, renderizado de forma estática. Não tem
contas, login, formulários que alterem estado nem envio de
arquivos. Seus ativos são:

- a chave da API da Câmara, usada só durante o build;
- a integridade dos dados publicados e de sua ligação com os registros da
  Câmara;
- a disponibilidade do site e de `/api/busca`;
- a privacidade dos moradores que leem e fazem buscas no site.

As ameaças relevantes são vazamento da chave, adulteração de dados ou links,
cross-site scripting por meio de textos da Câmara, abuso do endpoint de busca,
comprometimento da cadeia de dependências e dados desatualizados sem aviso.

## Controles

| Área | Situação | Implementação | Evidência |
| ---- | -------- | ------------- | --------- |
| HTTPS | Imposto | A Vercel serve só HTTPS e redireciona HTTP. `Strict-Transport-Security: max-age=63072000; includeSubDomains`. Todo recurso é da mesma origem, então nenhuma requisição sai por HTTP simples. | `next.config.ts`; `e2e/quality.spec.ts` |
| Cabeçalhos de segurança | Imposto | CSP sem `unsafe-eval`, com `frame-ancestors 'none'` e `object-src 'none'`; `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, `Cross-Origin-Opener-Policy`. Ver [architecture.md](architecture.md#cabeçalhos-de-segurança). | `next.config.ts`; `e2e/quality.spec.ts` |
| Validação de entrada | Imposto | `/api/busca` lê a query com um esquema zod estrito e responde `400` a parâmetros desconhecidos ou a um `q` com mais de 120 caracteres. Os filtros das páginas passam por listas permitidas de tipos, vereadores, slugs e faixas numéricas; valores inválidos são descartados. `/buscar` só repassa chaves de filtro conhecidas, para um caminho relativo. As respostas da Câmara são validadas com zod antes do uso. | `src/app/api/busca/route.ts`, `src/lib/data/query.ts`, `src/lib/council/schema.ts`; `tests/search-route.test.ts`, `tests/query.test.ts`, `tests/schema.test.ts` |
| Codificação de saída | Imposto | O React escapa todo texto. Os únicos blocos de script crus são um script de tema constante e o JSON-LD serializado com `<`, `>`, `&`, U+2028 e U+2029 escapados. Links externos de registros só são aceitos para os hosts HTTPS da Câmara, sem credenciais nem porta. Células CSV que começam com `=`, `+`, `-` ou `@` recebem um `'` no início, contra injeção de fórmula. | `src/lib/seo/jsonld.ts`, `src/lib/council/origin.ts`, `src/lib/data/csv.ts`; `tests/jsonld.test.ts`, `tests/csv.test.ts` |
| Limite de requisições | Imposto por instância | `/api/busca` aceita 120 requisições por minuto por endereço de cliente e responde `429` com `Retry-After` e os cabeçalhos `RateLimit-*`. Os contadores são limitados a 10 000 endereços e ficam na memória do processo Node.js da VPS. O limite se aplica a cada instância. | `src/lib/http/rate-limit.ts`; `tests/rate-limit.test.ts`, `tests/search-route.test.ts` |
| CORS | Fechado | Nenhuma rota define `Access-Control-Allow-Origin`; os navegadores bloqueiam leituras de `/api/*` de outras origens. Os arquivos de dados abertos são estáticos e da mesma origem. | `git grep Access-Control` não encontra nada |
| Segredos | Imposto | O workflow de produção recebe `CAMARA_API_TOKEN` do cofre de segredos do repositório durante a coleta. O coletor nunca imprime URLs de requisição, que carregam a chave, e registra falhas de rede só pelo nome do erro. Arquivos `.env*` são ignorados pelo Git. O `quality-gates` procura chaves da Câmara e chaves privadas nos arquivos versionados a cada push. | `src/lib/council/client.ts`, `.gitignore`, `.github/workflows/quality-gates.yml`; [operations.md](operations.md#segredos) |
| Logs | Imposto | Erros de execução e recusas por limite de requisições são gravados como linhas JSON com nome do evento e identificador de requisição da Vercel, sem query string, endereço ou dado pessoal. | `src/instrumentation.ts`, `src/lib/log.ts`; [architecture.md](architecture.md#registro-de-erros) |
| Tratamento de erros | Imposto | As páginas de erro em produção são genéricas e mostram só um digest; os detalhes ficam no log do servidor, sob esse digest. | `src/instrumentation.ts`, `src/app/not-found.tsx` |
| Privilégio mínimo | Imposto | Os workflows usam `contents: read` por padrão; só o job `trigger` da atualização pode fazer push, e só o `data-watch` pode abrir issues. Actions de terceiros estão fixadas em SHAs de commit. A chave da Câmara é somente leitura. | `.github/workflows/` |
| Dependências | Imposto | Versões exatas e lockfile versionado. `npm audit` não aponta vulnerabilidades. O Dependabot abre atualizações semanais agrupadas para npm e GitHub Actions; cada uma passa pelo `quality-gates`. Versões principais do TypeScript ficam retidas: `scripts/lint.ts` usa a API do compilador, que o TypeScript 7.0 não inclui. | `package-lock.json`, `.github/dependabot.yml` |
| Monitoramento | Imposto | `/api/health` informa versão, commit, horário da coleta e totais. O `data-watch` confere frescor e consistência de forma agendada e abre uma issue em caso de falha. | `src/app/api/health/route.ts`, `.github/workflows/data-watch.yml`; [operations.md](operations.md#monitoramento-de-frescor) |
| Integridade dos dados | Imposto | O coletor recusa totais implausíveis, mudança de esquema e dados de amostra em produção, e grava a saída numa área temporária, de modo que um build que falha nunca substitui a publicação no ar. | [collector.md](collector.md) |
| Privacidade | Imposto | Sem cookies, analytics, requisições a terceiros ou buscas armazenadas. Ementas com dados pessoais sensíveis são omitidas. | [data-format.md](data-format.md#ementas-omitidas); `/privacidade` |
| Reversão | Documentada | Restauração da última imagem conferida na VPS, seguida de um revert no Git. | [operations.md](operations.md#reversão) |

## Controles que não se aplicam

Estes controles não têm objeto neste sistema. Uma mudança que introduza o
objeto precisa introduzir o controle na mesma mudança.

| Controle | Motivo | Exigido se introduzido |
| -------- | ------ | ---------------------- |
| Armazenamento de senhas | Não há contas. | argon2id (19 MiB, t=2, p=1) ou scrypt (N=2^17, r=8, p=1); mínimo de 12 caracteres; checagem contra senhas vazadas; comparação em tempo constante; uma só mensagem de erro para usuário desconhecido e senha errada. |
| Autenticação multifator | Não há contas. | TOTP (RFC 6238) ou WebAuthn para toda conta administrativa, com códigos de recuperação guardados como hash. Sem SMS. |
| Sessões | Não há cookies nem sessões. | Token aleatório de 256 bits guardado como hash; cookie `HttpOnly; Secure; SameSite=Lax; Path=/`; expiração por inatividade de 12 horas e absoluta de 7 dias para administradores; rotação no login; revogação no logout e na troca de senha. |
| CSRF | Nenhuma rota altera estado; todo handler responde só a `GET`. | Cookies `SameSite` e checagem de `Origin` em toda requisição que altere estado. |
| Injeção de SQL | PostgreSQL na rede privada da VPS, com consultas parametrizadas e permissões SELECT e INSERT. | Só consultas parametrizadas; identificadores dinâmicos de uma lista fixa permitida. |
| Migrações | A migração scripts/001-collections.sql é aditiva. Ver reversão em operations.md. Os formatos dos arquivos publicados são versionados com `SITE.version` e documentados em [data-format.md](data-format.md). | Migrações versionadas no repositório, cada uma com etapa de reversão testada; backup antes de aplicar em produção. |
| Criptografia em repouso | Nada sensível é armazenado; todo dado publicado é registro público. | AES-256-GCM por campo para dados sensíveis, com a chave fora do armazenamento de dados. |
| Envio de arquivos | Não existe. | Checagem de tipo pelo conteúdo, limite de tamanho, nomes gerados pelo servidor. |

## Riscos aceitos

| Risco | Motivo | Rever quando |
| ----- | ------ | ------------ |
| A CSP permite scripts embutidos. | O Next.js embute os dados de hidratação e o script de tema; um nonce tornaria toda página dinâmica. Nenhuma marcação enviada por usuários é renderizada. | O site renderizar HTML enviado por usuários, ou o Next.js suportar hashes de scripts embutidos na saída estática. |
| O limite de requisições vale por instância da função. | Não há armazenamento compartilhado provisionado; o endpoint é somente leitura e limitado. | Aparecer abuso nos logs; então, acrescentar uma regra de limite do Vercel Firewall para `/api/busca`. |
| A API da Câmara recebe a chave na query string. | Imposto pela Câmara. | A Câmara aceitar a chave num cabeçalho. |
