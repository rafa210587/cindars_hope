# Rede de relações entre moradores

Mapa gerado a partir de [relacoes-moradores.js](../../../prototipo/relacoes-moradores.js), que é a fonte. Ao mudar a rede, gere de novo este mapa. Laços são dirigidos: a primeira coluna diz o que essa pessoa sente pela segunda. Força de −3 a +3.

Uso no jogo: quando uma escolha muda a amizade de alguém em 3 pontos ou mais, quem tem laço de força 2 ou mais com essa pessoa sente metade da mudança (família e amor sempre; os demais laços só se já conhecem o jogador), proporcional à força. Rivais sentem o inverso. Os valores de cada morador reagem aos temas da escolha. Nenhum ajuste passa de ±3 por escolha.

## Família

| De | Para | Força | Nota |
|---|---|---|---|
| Hund | Gurd | +3 | Irmãos Carvalho-Torto. “Tem troco?” |
| Gurd | Hund | +3 | Treina escondido para não ter de buscá-lo debaixo da terra outra vez. |
| Gruta | Pip | +3 | Criou o menino depois de prometer a Nela que o buscaria. |
| Pip | Gruta | +2 | A casa dele é a taverna. Ainda não sabe da última noite. |

## Amizade

| De | Para | Força | Nota |
|---|---|---|---|
| Pip | Hund | +2 | O guarda que sempre tem troco. |
| Orlan | Pip | +2 | Abre o escaninho vazio antes que ele precise pedir. |
| Mirela | Pip | +2 | Costurou vinte nomes no forro da manga dele. |
| Nimble | Pip | +2 | Serra a mesma tábua da casa dele todo inverno. |
| Sylveth | Pip | +2 | Monta envelopes de sementes mistas a pedido dele. |
| Yael | Pip | +2 | Deixa o prato atrás da cortina. |
| Liora | Gruta | +3 | Seis jantares no fiado. Sete ingressos na primeira fila. |
| Gruta | Liora | +3 | Caldo pela terceira canção repetida. |
| Liora | Thalindra | +2 | Confiou a ela o compasso rasgado. |
| Orlan | Gruta | +2 | Brigam por reservas; ela acaba cozinhando na hospedaria. |
| Gruta | Orlan | +2 | Sócio de balcão e de briga. |
| Mara | Corvus | +2 | Ajudou-a a procurar o nome da mãe. |
| Maelor | Corvus | +1 | Duas xícaras na sacristia; tentam completar a oração. |
| Yael | Maelor | +2 | A primeira a perguntar o que ele pede a Nyx. |
| Maelor | Yael | +2 | Leva uma noite inteira para responder a ela. |
| Renko | Mella | +3 | O “freguês miserável” que paga a fornada seguinte. |
| Mirela | Liora | +1 | Fitas para o palco. |
| Eiran | Hund | +1 | “Encosta a orelha aqui. Até a cabra ouviu.” |
| Savra | Alaric | +1 | “Dá a ordem, Alaric.” |
| Ancião | Corvus | +1 | Votaram juntos na Câmara. |
| Tibbet | Ancião | +1 | Discutem o que vai em cima da pedra. |

## Amor

| De | Para | Força | Nota |
|---|---|---|---|
| Mara | Tovin | +3 | Dormem em casas separadas uma vez, e redigem juntos. |
| Tovin | Mara | +3 | Põe o próprio nome para protegê-la. |

## Mentoria

| De | Para | Força | Nota |
|---|---|---|---|
| Tibbet | Corvus | +3 | O padre que lhe deu chave e banquinho torto. |
| Corvus | Tibbet | +2 | Viu a imagem de Nyx e trocou as telhas. |

## Ofício

| De | Para | Força | Nota |
|---|---|---|---|
| Sael | Pip | +1 | Entrega a ele os tubos de argila que a maré solta. |
| Renko | Yael | +1 | Jura não conhecer os caminhos das mercadorias dela. |
| Dagna | Brumdar | +2 | Contam juntos os martelos que racham na mesma galeria. |
| Brumdar | Dagna | +2 | Marca os martelos para descobrir onde racham. |
| Mirela | Hess | +2 | Ensina a ele que Liora canta em pé. |
| Hess | Mirela | +2 | Duas fivelas a pedido dela. |
| Nimble | Orlan | +1 | Mede o quarto seis de novo. |
| Ozzra | Sael | +1 | Recebeu a tábua de marés para olhar a hora, não a água. |
| Alaric | Hund | +2 | Guarda e ronda. |
| Hund | Zrix | +1 | Escolta das caravanas. |
| Thalindra | Mara | +1 | Arquivo e cartório. |

## Dívida

| De | Para | Força | Nota |
|---|---|---|---|
| Hund | Pip | +2 | Sobreviveu a Bento e não consegue explicar ao menino. |
| Alaric | Pip | +2 | Assinou a patente de mensageiro sem autorização. |
| Sael | Maelor | +2 | Guarda as cartas que voltaram fechadas. |
| Mella | Yael | -2 | A gravação do espirro tocou numa feira. |
| Gurd | Yael | -1 | A ponte de Hund virou teatro de bonecos. |
| Dagna | Pip | +1 | Trocou de turno com Bento na semana do desabamento. |

## Rivalidade

| De | Para | Força | Nota |
|---|---|---|---|
| Savra | Corvus | -1 | Recebeu de volta o relatório com o diagnóstico alterado. |
| Mella | Renko | -1 | Acha que ele cobra até o último cobre. |
| Zrix | Alaric | -1 | O mapa tem uma estrada apagada de propósito. |
| Sylveth | Tibbet | -1 | O concurso de flores e o tamanho do vaso. |

## Segredo

| De | Para | Força | Nota |
|---|---|---|---|
| Gruta | Pip | -1 | Esconde a assinatura no último envelope. |
| Thalindra | Liora | +2 | Recompôs a música que prometeu destruir. |
| Corvus | Tibbet | +1 | Sabe da lua negra desde a goteira. |
| Ozzra | Corvus | -1 | Tirou um cristal do incensário sem licença. |

## Valores

Temas aos quais cada morador reage quando uma escolha os carrega.

| Morador | Aprova | Desaprova |
|---|---|---|
| Tibbet | guardar segredo (+2), misericórdia (+1) | expor segredo (-2) |
| Corvus | expor segredo (+1), discrição (+1) | verdade pública (-2) |
| Mara | verdade pública (+2) | discrição (-1) |
| Tovin | verdade pública (+1), discrição (+1) |  |
| Savra | verdade pública (+1), misericórdia (+1) |  |
| Yael | guardar segredo (+1) | verdade pública (-1) |
| Gruta | misericórdia (+2) | cobrança (-1) |
| Renko | cobrança (+1), misericórdia (+1) |  |
| Alaric | coragem (+2), verdade pública (+1) |  |
| Hund | coragem (+1), guardar segredo (+1) |  |
| Mella | misericórdia (+1), discrição (+1) |  |
| Liora | coragem (+1) | expor segredo (-1) |
| Thalindra | guardar segredo (+1) | verdade pública (-1) |
| Maelor | discrição (+2) |  |
| Pip | coragem (+1), verdade pública (+1) |  |
| Ancião | discrição (+1) | verdade pública (-1) |
| Sael | discrição (+1) |  |

## Para decisões futuras da lore

- Moradores com mais laços são pontos de propagação: uma escolha que os afeta mexe com muita gente.
- Laços assimétricos são ganchos de cena: Renko gosta de Mella, que o acha avarento; Corvus protege Tibbet, que teme ser descoberto.
- Laços de segredo indicam quem pode revelar o quê, e para quem.
- Sethra, Dário, Lina, Bento, Nela e Iria ainda não são moradores no jogo. Quando entrarem, os laços deles devem ser acrescentados ao módulo.
