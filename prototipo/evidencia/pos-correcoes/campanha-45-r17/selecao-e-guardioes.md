# Seleção de alvos em bando e chegada ao Arquivo do Silêncio

Um toque no inimigo acionava o ataque apenas a até 82 px. A uma distância maior, o personagem iniciava o caminho e continuava sem alvo marcado até chegar. Isso permitia que X atingisse uma criatura mais próxima enquanto o arqueiro tentava escolher outra em pleno alcance.

No Chromium, a partir de cópias do mesmo save, tocamos no mesmo Void Knight com uma segunda criatura mais próxima. Antes da correção, o toque a 261 px deixou o alvo com 123 PV e a seleção vazia. X acertou um Draconic Void Wyrm. Depois, o toque a 290 px selecionou o Knight e reduziu seus PV de 123 para 62, consumindo sete de vigor e uma flecha. Em nova execução a 286 px, o deslocamento da flecha terminou na posição do mesmo inimigo que recebeu o dano. O alcance exibido do arco era 645 px.

O toque agora marca a criatura imediatamente, dispara se a arma íntegra alcança o alvo e mantém a aproximação quando ele está distante. A barra da criatura marcada ganha duas pontas claras. O teste de alcance inclui parede, distância excessiva, criatura morta, selada ou pacífica e arma quebrada. As suítes de aventura e animação passaram em 51 testes.

## Travessias pelo navegador

| Percurso | Primeira perda de PV → queda do guardião | Resultado |
| --- | --- | --- |
| Do save R16 no 100, retirada e compra de provisões | Elder 17,97 s; Vel’Karaum 86,39 s; Cindrathel 13,93 s | 104 abates, nível 57 → 59, 69 poções consumidas. Arquivista liberado com 815 PV. |
| Do save conquistado na chegada ao 101, retorno à ferraria | Vel’Karaum 232,84 s | Arco restaurado de zero a 80; 40 abates, nível 57 → 58, 59 poções consumidas. Cindrathel liberado. |

Na primeira travessia, o arco chegou ao 100 com 19 de durabilidade e quebrou após os 19 disparos. Os golpes leves subsequentes usaram o perfil de punhos da versão registrada. No Arquivo, Vel’Karaum apareceu aos 248,34 s, perdeu PV pela primeira vez aos 363,20 s e caiu aos 449,59 s. O tempo inclui pressão dos bandos e cura. Cindrathel caiu aos 464,09 s. O último rótulo do log bruto chamou esse momento de primeiro duelo; os IDs e os PV confirmam que era o segundo.

Na repetição com visita à ferraria, as 80 utilizações do arco acabaram contra os bandos. A espada de mithril foi equipada aos 157,84 s. Vel’Karaum perdeu PV pela primeira vez aos 192,42 s e caiu aos 425,26 s. Esse percurso mistura arco, espada e habilidades. As duas travessias preservaram o hash do save de origem e terminaram sem exceções de página. Seu tempo é independente da campanha sequencial R17.

Os recibos de seleção e a imagem estão em `selecao/`. Os logs de PV, saves e capturas dos guardiões estão em `travessia/` e `duelo-reparado/`.
