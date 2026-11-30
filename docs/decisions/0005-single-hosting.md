# Hospedagem e persistência

A VPS executa uma imagem que contém o aplicativo e os dados da mesma coleta. O endereço público da Vercel encaminha as consultas à origem. O GitHub Actions agenda a coleta, publica a imagem e verifica a revisão em execução.

As consultas leem o conjunto publicado. A operação recupera o serviço selecionando uma imagem conhecida. O monitor de frescor verifica o manifesto e a saúde fora do processo de coleta. O procedimento está no [manual de operação](../operations.md).
