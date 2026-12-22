# Rede de relações entre moradores

[Abrir o atlas narrativo de autoria](atlas-narrativo.html) · Contém spoilers. A [Teia da Fonte](atlas-narrativo.html#trama/sethra/4) mostra a disputa pela passagem. Acompanhe as [pistas dos 28 moradores](atlas-narrativo.html#segredos/yael) e compare os [dilemas propostos](atlas-narrativo.html#dilemas/corvus). O filtro de etapa indica a primeira conexão relevante para autoria. O painel contém revelações posteriores. As demais abas cruzam a rede, os pedidos, os encontros, as quatro histórias de ofício e o calendário da campanha. O atlas lê os catálogos locais sem abrir uma partida. Os resumos de resgate, finais e histórias pessoais são editoriais. Ao mudar a lore, revisar esses resumos em [atlas-narrativo.js](atlas-narrativo.js) e os dados editoriais em [atlas-trama.js](atlas-trama.js).

Para avaliar decisões, abra a [comparação de duas rotas de Eiran](atlas-narrativo.html#comparar/npc_eiran/trace.gait/sell.deal/soltar). A e B usam o mesmo antecedente. O ouro e as variações individuais vêm dos quatro arcos de ofício. A [campanha](atlas-narrativo.html#campanha/4) aproxima os 21 registros de missão dos trechos do enredo. A [simulação do resgate](atlas-narrativo.html#resgate/liora/1/1/seal) permite discutir os riscos e a próxima Vigília sem determinar uma morte ou modificar a partida. A busca aceita palavras sem acento e IDs de pedido.

O grafo usa [Cytoscape.js](https://github.com/cytoscape/cytoscape.js) 3.35.1, distribuição local com [licença MIT](vendor/cytoscape-3.35.1/LICENSE). Arraste os nós, selecione um elo para examinar a pista e exporte a vista como PNG. Não há persistência do posicionamento após trocar de etapa.

[Abrir o mapa interativo e as 28 fichas](../../../prototipo/moradores.html) · [Segredos de Semeio e Brasa](SEGREDOS_SEMEIO_BRASA.md) · [Segredos de Véu e Gelo](SEGREDOS_VEU_GELO.md)

### Quatro histórias entre os pedidos

A rede tem 72 vínculos direcionados. Os novos laços de ofício começam com força 1 em cada sentido. A relação cresce quando a conversa acontece na partida. O mapa público omite os segredos. As cenas abaixo são expansões do protótipo a partir de [ENREDO](ENREDO.md) e das [escolhas pessoais](../../../prototipo/cenas-moradores.js).

| Morador | Antes do Fragmento da Água | Durante a investigação da febre | Consequência de um pedido concluído |
|---|---|---|---|
| Brumdar | Às 8h, Corvus se deita com ele para ouvir a pedra do templo. O segundo cabo ainda fica fora da conversa. | | Na forja às 8h, se Brumdar deu crédito à aprendiz, Mirela abre uma janela no couro para o nome aparecer. Se ele se calou, deixa uma ponta de linha que ele mesmo pode puxar. |
| Eiran | Às 7h, Eiran mostra a Hess que a cabra dá três passos a mais com o arreio. | Às 7h, ajuda Orlan a afastar uma cama da parede da hospedaria. | Às 8h no estábulo, Savra encontra Eiran enchendo a tigela por hábito se o filhote voltou à caverna. Se ficou, tenta escrever o nome que Eiran lhe deu. |
| Hess | Conta os passos da cabra com Eiran e ajusta o arreio. | | Às 8h na estalagem, Liora usa as fivelas de reserva como percussão na rota curta. Na longa, Hess fica para ouvir a quarta música. |
| Tovin | Às 8h em casa, Renko o faz desdobrar o recibo antes de julgar a impressão. A fraude de Juramento Partido ainda não é conhecida. | | Às 19h em casa, Yael traz papel mais largo se ele assinou. Se lacrou o depoimento, ela escolhe um fio para proteger o envelope. |

As consequências usam, respectivamente, sq_brumdar_3, sq_eiran_3, trust_npc_hess_2 e sq_tovin_2. As de Hess podem ocorrer desde o início se a decisão já foi tomada e Liora está presente. As demais exigem ao menos a fase da investigação. Continuam disponíveis nos atos seguintes até acontecerem. Cada horário é uma possibilidade na agenda, sujeita à presença dos dois, aos festivais e ao limite de um encontro por dia.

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
| Brumdar | Corvus | +1 | Ouve o sino de baixo para localizar a vibração. |
| Corvus | Brumdar | +1 | Confia a Brumdar a hora em que a torre pode ficar em silêncio. |
| Brumdar | Mirela | +1 | Pede a Mirela um jeito de proteger o cabo sem tapar a madeira. |
| Mirela | Brumdar | +1 | Deixa ao ferreiro a decisão de onde termina o forro. |
| Eiran | Hess | +1 | Leva a Hess as marcas que o arreio deixou. |
| Hess | Eiran | +1 | Aprende a tirar a medida pelo passo do animal. |
| Eiran | Orlan | +1 | Reconhece na hospedaria o desconforto dos animais junto à parede. |
| Orlan | Eiran | +1 | Aceita testar a sugestão do tratador antes de mudar todos os quartos. |
| Eiran | Savra | +1 | Confia a Savra o que sente depois de cuidar de um bicho ferido. |
| Savra | Eiran | +1 | Pergunta pelo tratador quando acaba o curativo. |
| Hess | Liora | +1 | Ajusta a correia ao modo como Liora canta. |
| Liora | Hess | +1 | Ensina Hess a ouvir a fivela entre dois versos. |
| Tovin | Renko | +1 | Confere com Renko as marcas da cera antes de arquivar os recibos. |
| Renko | Tovin | +1 | Faz Tovin distinguir uma dobra de papel de uma falha no selo. |
| Tovin | Yael | +1 | Respeita os limites do depoimento de Yael. |
| Yael | Tovin | +1 | Cobra de Tovin a proteção que ele prometeu. |
| Sael | Pip | +1 | Entrega a ele os tubos de argila que a maré solta. |
| Renko | Yael | +1 | Jura não conhecer os caminhos das mercadorias dela. |
| Dagna | Brumdar | +2 | Contam juntos os martelos que racham na mesma galeria. |
| Brumdar | Dagna | +2 | Marca os martelos para descobrir onde racham. |
| Mirela | Hess | +2 | Ensina a ele que Liora canta em pé. |
| Hess | Mirela | +2 | Duas fivelas a pedido dela. |
| Nimble | Orlan | +1 | Mede o quarto seis de novo. |
| Ozzra | Sael | +1 | Recebeu a tábua de marés para olhar a hora, não a água. |
| Zrix | Peregrino de Vaalara | +1 | Comparam a ponte do mapa com o leito seco. |
| Thalindra | Yael | +1 | Investiga a origem de uma cópia no mercado noturno. |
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
