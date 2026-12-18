# Auditoria territorial de 18/12/2026

A publicação 7c0fe36 leu a API em modo completo, em 437 requisições, sem avisos às 15:39:53.835 UTC. Escopo desde janeiro de 2025. Foram 18.821 chaves distintas por tipo e ID, 433 normas e 11 vereadores. O snapshot anterior das 15:07:44.143 UTC tem 18.822 proposições e 431 normas. Ambos continuam no PostgreSQL com SHA-256 conferido.

A moção 320/2026 (ID 156375) não reapareceu na coleta completa. Não há evidência suficiente para atribuir a causa à Câmara ou ao coletor. Não cita nenhum dos dois locais. Todas as ementas das chaves comuns permaneceram iguais. A conferência das páginas individuais ficou limitada por verificação humana na Câmara.

## Resultados reproduzíveis

Baixe /dados/proposicoes.json e confira a data em /dados/manifesto.json. Para cada ementa, aplique normalizeText e conte uma vez por registro que contenha o nome. Para reproduzir o filtro, aplique neighborhoodsOf e compare o slug de cada resultado com araretama ou distrito-de-moreira-cesar. Compare a mesma entrada em b0e962f e 7c0fe36.

| Local | Texto livre | Classificação anterior | Classificação nova |
| --- | ---: | ---: | ---: |
| Araretama | 1.346 | 959 | 961 |
| Moreira César | 1.269 | 588 | 598 |

As colunas são alternativas e não devem ser somadas. A busca livre inclui destinatários. Entre os registros com o nome fora do filtro, 184 e 386 respectivamente também contêm a palavra subprefeitura ou uma variante. Isso não prova que a subprefeitura é a única razão da menção.

Exemplos recuperados incluem os IDs 156761 e 152078 com “distrito Moreira César” e 154787 e 143794 com texto adicional após Araretama. O filtro reconhece locais explícitos. Não há cálculo de cobertura geográfica. A [Prefeitura](https://pindamonhangaba.sp.gov.br/cidade/historia) descreve diversas localidades no distrito. Somar bairros sem limites oficiais e sem deduplicar documentos distorceria o resultado.

## Validação

A página, o detalhe e o filtro coincidiram para os dois locais em 360 e 1440 pixels. A auditoria de produção passou nas 30 janelas e 30 amostras. O primeiro smoke público passou em 27 de 28 jornadas. A navegação do perfil para as proposições no Android passou em três repetições isoladas. O conjunto local de desktop e Android passou em 134 testes.
