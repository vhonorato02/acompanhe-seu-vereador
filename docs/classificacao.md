# Conferência da classificação por assunto

## Critério de revisão (escrito antes da leitura das amostras)

O revisor lê somente a ementa, sem ver o assunto que a regra atribuiu, e marca todos os assuntos do pedido.

1. Marca o assunto quando a ementa pede serviço, obra, informação ou norma sobre ele.
2. Não marca quando a palavra só localiza o pedido: "em frente à escola", "próximo à UBS", "na praça".
3. Nome de rua, bairro, prédio, pessoa ou secretaria não define assunto.
4. Quando o pedido é sobre o próprio equipamento (reformar a escola, iluminar a praça), marca o assunto do equipamento e o do serviço.
5. Água: abastecimento, esgoto, galeria, bueiro, boca de lobo, alagamento, vazamento, nascente canalizada.
6. Trânsito: circulação, sinalização, velocidade, ônibus, estacionamento, ponte e travessia para veículos ou pedestres. Placa de nome de rua ou placa informativa não é trânsito.
7. Ruas: pavimento, buraco, cascalho, nivelamento de via, calçada, guia e sarjeta.
8. Limpeza: roçada, poda, capina, lixo, entulho, árvore, área verde, meio ambiente.
9. Ementa sem nenhum desses assuntos fica sem marcação.

## Amostras

O conjunto dourado tem 885 pedidos da coleta de 2026-12-18T15:39:53Z, em dois grupos sem repetição:

- **Ajuste (520):** usados para descobrir erros e corrigir as regras. Não entram em nenhum número publicado.
- **Validação (365):** sorteados com a semente `validacao-2026-12-19`, sem os pedidos de ajuste. São 200 por sorteio sistemático, com os pedidos ordenados por tipo, semestre e vereador, e mais até 15 por assunto.

Os erros da validação não foram usados para mudar as regras. Quem mudar as regras a partir deles precisa sortear outra validação.

## Resultado (regras 2026-12-19)

Nos 200 ao acaso, **162 (81%)** saíram sem nenhum erro de assunto, com intervalo de 95% entre 75,0% e 85,8%. A regra anterior acertava 137 (68,5%) na mesma amostra.

A precisão usa os 200 ao acaso e os do próprio assunto. A revocação e as duas colunas da regra anterior usam só os 200 ao acaso.

| Assunto | Precisão | Revocação | Precisão anterior | Revocação anterior |
|---|---|---|---|---|
| Ruas e asfalto | 46/53 | 33/34 | 33/49 | 33/34 |
| Iluminação | 22/23 | 8/10 | 9/11 | 9/10 |
| Limpeza e meio ambiente | 66/70 | 52/52 | 51/55 | 51/52 |
| Água, esgoto e drenagem | 23/25 | 10/13 | 11/12 | 11/13 |
| Trânsito e transporte | 40/45 | 27/29 | 26/32 | 26/29 |
| Saúde | 27/32 | 15/18 | 14/19 | 14/18 |
| Educação | 18/26 | 6/7 | 6/16 | 6/7 |
| Esporte, lazer e cultura | 23/38 | 13/14 | 12/21 | 12/14 |
| Assistência social | 12/16 | 1/4 | 3/5 | 3/4 |
| Segurança | 22/25 | 10/10 | 10/18 | 10/10 |
| Animais | 14/16 | 1/1 | 1/1 | 1/1 |

Acerto completo nos 200, por recorte:

- **Tipo:** indicações 102/126, requerimentos 59/73, indicações de projeto de lei 1/1.
- **Semestre:** 2025-1 42/52, 2025-2 29/41, 2026-1 46/55, 2026-2 45/52.
- **Vereador:** Ana Paula Goffi 21/24, Carlos Moura 11/12, Felipinho César 17/19, Gari Abençoado 12/15, Gilson Nagrin 2/4, Marco Mayor 13/14, Norberto Moraes 18/23, Professor Everton 8/10, Professor Felipe Guimarães 20/32, Renato Cebola 29/35, Rogério Ramos 11/12.

O recorte por vereador tem poucos casos. Ele mostra onde a regra lê mal um estilo de redação e não diz nada sobre o trabalho do vereador.

## O que piorou e o que segue fraco

- A cobertura caiu de 14.724 para 14.341 dos 16.518 pedidos, porque nome de lugar deixou de definir assunto.
- A revocação caiu em iluminação (9/10 para 8/10), água (11/13 para 10/13) e assistência social (3/4 para 1/4).
- Educação e esporte ainda recebem muitos pedidos que não são do assunto.
- Assistência social deixa pedidos de fora, e a amostra de revocação tem só 4 casos.

## Como repetir

1. Sorteie: `npx tsx scripts/sample-classification.ts <semente> 200 15 amostra.json <arquivos a excluir>`.
2. Rotule pelo critério acima, sem ver a resposta da regra, e grave em `tests/fixtures/golden-topics.json`.
3. Meça: `npx tsx scripts/evaluate-classification.ts` recalcula a tabela e o arquivo que a metodologia mostra.
4. Rode `npm test`. O teste falha se a regra piorar no grupo de ajuste ou se os números publicados não forem os da regra atual.

## Quem revisa

Um assistente de inteligência artificial. Nenhuma pessoa conferiu as amostras. Os rótulos estão em `tests/fixtures/golden-topics.json` para quem quiser contestar.
