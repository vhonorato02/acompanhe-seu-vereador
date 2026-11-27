# Guia do Observatório

Este guia é para voluntários e equipe do Observatório Social do Brasil –
Pindamonhangaba que usam o portal para atender moradores, preparar
publicações ou conferir números. Ele não exige conhecimento técnico.

## 1. Responder a um morador

Exemplo: "Quem pediu iluminação para a minha rua?"

1. Na página inicial, digite o nome da rua ou do bairro na busca.
2. Abra o resultado mais próximo e leia o resumo (a ementa).
3. Clique no link para o documento oficial da Câmara.
4. Anote tipo, número, ano e data do documento, e a data em que você
   consultou.

Um pedido (indicação ou requerimento) registra que alguém solicitou o serviço.
Ele não prova que o serviço foi feito. Para saber se foi executado, consulte a
resposta da Prefeitura ou peça evidência ao morador.

## 2. Ler os números

- **Proposição** é qualquer documento apresentado à Câmara: pedido de
  informação, indicação de obra, moção, projeto de lei.
- **Ementa** é o resumo que abre o documento.
- **Coautoria**: quando dois ou mais vereadores assinam o mesmo documento,
  ele aparece no perfil de cada um e conta uma vez no total da cidade.
- **Norma** é o que foi aprovado e publicado: lei, resolução, decreto
  legislativo.

Para comparar vereadores, use o mesmo período e os mesmos tipos de documento,
e diga o que foi contado. Quantidade de documentos não mede a qualidade do
mandato. Para dizer como um vereador votou, use o registro de votação da
Câmara; o portal não publica votações.

Tema, bairro e destinatário são identificados por regras fixas aplicadas ao
texto da ementa. As regras estão na página **Metodologia** do portal. Se a
ementa não cita o bairro, o documento não aparece no bairro.

## 3. Conferir uma divergência

1. Clique no número para abrir a lista que o produz.
2. Confira o período, os filtros e a autoria (inclusive coautores).
3. Para refazer a conta em planilha, baixe o CSV em **Dados abertos**.
4. Anote a data da coleta, que aparece na página inicial e no arquivo
   `manifesto.json`.
5. Se o portal divergir da ficha da Câmara, registre a diferença pelo
   formulário "Erro nos dados" no GitHub, com os dois links.

Informação pessoal (telefone, endereço de morador, nome de pessoa que não é
agente público) nunca vai em chamado público. Escreva para
pindamonhangaba@osbrasil.org.br com o link do registro.

## 4. Verificar se os dados estão atualizados

A página inicial mostra a data e a hora da última coleta. Os dados são
coletados automaticamente, em geral duas vezes por dia. Se a data tiver mais de um dia,
avise a equipe técnica; o procedimento está em
[operations.md](operations.md).

## 5. Citar o portal

Cite o documento oficial da Câmara como fonte primária e o portal como
ferramenta de consulta, com a data de acesso. O endereço `/citar.txt` traz um
modelo pronto com os totais atuais.

## Documentos para a equipe técnica

- [Operação, falhas e reversão](operations.md)
- [Formato dos dados abertos](data-format.md)
- [API da Câmara](reference/council-api.md)
- [Decisões do projeto](decisions/README.md)
- [Política de segurança](../.github/SECURITY.md)
