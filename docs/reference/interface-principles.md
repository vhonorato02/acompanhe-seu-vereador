# Princípios de interface

Estas regras valem para toda página do portal. Uma mudança que quebre uma
delas precisa antes de um registro de decisão em
[../decisions/](../decisions/README.md).

## Jornadas

O portal foi construído em torno de três perguntas que o morador traz:

1. **Achar um pedido do bairro.** "Quem pediu o conserto da rua do meu
   quarteirão?" A busca, as páginas de bairro e as listas respondem.
2. **Acompanhar um vereador.** "O que meu vereador protocolou este ano?" O
   perfil do vereador responde.
3. **Conferir uma afirmação.** "É verdade que esse vereador fez 300
   indicações?" Todo número leva à lista que ele conta, e todo registro leva à
   página oficial da Câmara.

Busca, perfis e bairros são entradas diferentes para os mesmos registros.
Abrir a lista por trás de uma contagem mantém o período e os filtros que
produziram a contagem, então a lista tem a mesma quantidade de itens que o
número.

O teste editorial de qualquer página: quem abre uma indicação de conserto de
rua precisa conseguir dizer quem pediu, o que foi pedido e onde conferir o
registro oficial. Saber se o conserto foi feito exige outra evidência, e a
página não pode sugerir o contrário.

## Tratamento igual dos vereadores

- Todo vereador tem o mesmo layout de perfil, as mesmas métricas e uma foto
  com o mesmo tratamento. As fotos oficiais aparecem nas cores originais.
- Comparações entre vereadores usam a mesma escala, o mesmo período e os
  mesmos tipos de documento.
- A ordem padrão é alfabética. Nenhuma página ordena vereadores por volume sem
  dizer o que está sendo contado.
- Partido e cargo na Mesa são os atuais e aparecem identificados como tal.

## Redação

- Distinguir **pedido** (indicação, requerimento), **projeto** e **norma
  aprovada** (lei, resolução, decreto). Um pedido registra que alguém pediu;
  não é um resultado.
- Volume não é qualidade. Páginas que mostram contagens dizem isso.
- Informação derivada (tema, bairro, destinatário) aparece identificada como
  derivada do texto da ementa, com link para as regras em `/metodologia`.
- O texto da interface é em português do Brasil, simples e sem jargão.
  Exemplos locais usam lugares e situações de Pindamonhangaba.

## Gráficos e números

- Cada gráfico informa unidade, período e denominador.
- Cada gráfico tem uma alternativa em texto ou tabela com os mesmos valores,
  acessível pelo teclado.
- Cada barra ou ponto que representa uma contagem leva à lista por trás dele.
- A atribuição da fonte fica junto ao registro ou ao número, e não só no
  rodapé.

## Links e compartilhamento

- O estado da busca e dos filtros fica na URL, então um link compartilhado
  reproduz a mesma lista.
- Parâmetros de URL inválidos são descartados; nunca viram página de erro.
- Toda página tem título, descrição, URL canônica e imagem de
  compartilhamento próprios, que identificam o projeto e o município.

## Acessibilidade

A meta é o nível AA da WCAG 2.2. A suíte de ponta a ponta
(`e2e/quality.spec.ts`) roda o axe nas rotas principais nos temas claro e
escuro e confere o link de pular para o conteúdo, a ordem dos títulos, o zoom
de 200% e o menu de tema. Antes de uma versão que mexa na interface, confira
também à mão:

- a ordem do teclado e o foco visível no desktop e numa tela de 360 px;
- o menu do aplicativo: abrir, fechar com `Esc` e as opções de tema (Claro,
  Escuro, Automático);
- os estados de carregamento, vazio, erro e offline com leitor de tela;
- nomes longos de vereadores e ementas longas;
- os dois esquemas de cores e a folha de estilo de impressão.

## Privacidade desde a concepção

- Sem conta, sem cadastro, sem notificação push.
- Ementas que expõem moradores particulares são omitidas (ver
  [../data-format.md](../data-format.md#ementas-omitidas)).
