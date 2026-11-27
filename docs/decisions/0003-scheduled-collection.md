# 0003. Coleta agendada no build

## Contexto

A API da Câmara é lenta (o cliente espera pelo menos um segundo entre
requisições), pode ser bloqueada por uma verificação anti-robô e exige uma
chave que não pode chegar ao navegador. O leitor precisa de dados recentes e,
acima de tudo, corretos.

## Decisão

- Os dados são coletados durante o build de produção, e não a cada requisição
  (ver [../collector.md](../collector.md)).
- Um workflow agendado inicia um build quando a coleta publicada tem pelo
  menos 11 horas, e nunca com intervalo menor que 3 horas.
- Um monitor separado alerta quando a coleta publicada tem mais de 26 horas ou
  traz avisos (ver [../operations.md](../operations.md)).
- Um build que não consegue coletar um conjunto completo e conferido falha.

## Consequências

- Páginas e arquivos descrevem sempre uma única coleta, identificada por
  `execucao.coletadoEm`.
- O site nunca é mais atual que o último build bem-sucedido.
- Uma indisponibilidade da Câmara atrasa a atualização, mas nunca esvazia o
  site.
