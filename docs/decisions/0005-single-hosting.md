# 0005. Hospedagem única sem banco de dados

## Contexto

O portal é somente leitura. Cada serviço adicional (banco de dados,
armazenamento de objetos, agendador externo, login administrativo) traz
credenciais, backups e modos de falha para uma equipe voluntária pequena.

## Decisão

- Um único projeto na Vercel serve o site e os arquivos de dados abertos. O
  GitHub Actions cuida do agendamento e do monitoramento.
- O conjunto de dados é gerado no build e publicado junto com o deploy. Não há
  banco de dados, armazenamento de objetos nem interface administrativa.
- A chave da API da Câmara existe só no ambiente de produção da Vercel.

## Consequências

- Um build que falha deixa a publicação anterior no ar. Reverter é promover
  uma publicação anterior (ver
  [../operations.md](../operations.md#reversão)).
- O conteúdo editorial (apelidos, ementas omitidas, nomes de bairros) muda por
  commits revisados no Git.
- A decisão é revista se o portal precisar aceitar escritas, se uma coleta não
  couber mais num build ou se os termos do plano de hospedagem mudarem.
  Confira os limites atuais do plano antes de depender deles.
