# Esquivar ou repetir a rota quando o grupo fecha a passagem

O arqueiro entrou no andar 85 com três poções. Depois de consumir a terceira, marcou a escada no mapa. O jogo foi salvo ao detectar menos de seis pixels de deslocamento em 1,8 s na rota. Foram usadas seis cópias desse instante, com a mesma posição, inimigos, PV, equipamentos e vigor. O bloqueio ocorreu a 1456 px da escada, com 90 PV e 10 hostis visíveis a até 180 px.

O controle repetiu a rota no mapa. A outra política pressionou uma direção e Espaço quando a esquiva estava disponível, depois retomou a mesma rota. A direção favoreceu espaço livre para pousar e avanço para a escada. As duas políticas voltaram a agir após novo bloqueio. Cada distância abaixo mede o deslocamento durante a ação de esquiva, excluindo a caminhada.

| Ensaio | Resultado | Segundos | PV do primeiro comando → fim | Restante até a escada (px) | Direção e deslocamento de cada esquiva | Vigor gasto nas esquivas |
|---|---|---:|---:|---:|---|---:|
| cerco-rota-longe-1 | KO | 4,2 | 90 → 0 | 1456 | — | 0 |
| cerco-rota-longe-2 | KO | 4,5 | 90 → 0 | 1456 | — | 0 |
| cerco-rota-longe-3 | KO | 4,2 | 90 → 0 | 1454 | — | 0 |
| cerco-esquiva-longe-1 | KO | 10,8 | 90 → 0 | 865 | sul 54,0 px | 6 |
| cerco-esquiva-longe-2 | KO | 15,7 | 90 → 0 | 455 | sul 54,0 px | 6 |
| cerco-esquiva-longe-3 | KO | 14,1 | 90 → 0 | 458 | sul 54,0 px, oeste 54,0 px | 12 |

As três repetições por política usam o mesmo cerco. Ao abrir a cena os ataques em andamento podem atingir o arqueiro antes do primeiro comando. A tabela registra os PV já observados nesse instante. O resultado descreve o efeito do comando nessa formação, sem estimar uma probabilidade geral de fuga.

Chegaram à superfície e reentraram no andar 0/3 com a rota sozinha e 0/3 com esquiva no bloqueio. As tentativas encerradas por KO estão identificadas na tabela.
