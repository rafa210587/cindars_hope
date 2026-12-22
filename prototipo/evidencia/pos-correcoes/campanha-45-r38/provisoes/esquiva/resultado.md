# Esquivar ou repetir a rota quando o grupo fecha a passagem

O arqueiro entrou no andar 85 com três poções. Depois de consumir a terceira, marcou a escada no mapa. O jogo foi salvo ao detectar menos de seis pixels de deslocamento em 1,8 s na rota. Foram usadas seis cópias desse instante, com a mesma posição, inimigos, PV, equipamentos e vigor. O bloqueio ocorreu a 473 px da escada, com 59 PV e 11 hostis visíveis a até 180 px.

O controle repetiu a rota no mapa. A outra política pressionou uma direção e Espaço quando a esquiva estava disponível, depois retomou a mesma rota. A direção favoreceu espaço livre para pousar e avanço para a escada. As duas políticas voltaram a agir após novo bloqueio. Cada distância abaixo mede o deslocamento durante a ação de esquiva, excluindo a caminhada.

| Ensaio | Resultado | Segundos | PV do primeiro comando → fim | Restante até a escada (px) | Direção e deslocamento de cada esquiva | Vigor gasto nas esquivas |
|---|---|---:|---:|---:|---|---:|
| cerco-rota-1 | Chegou e reentrou | 8,6 | 46 → 11 | 0 | — | 0 |
| cerco-rota-2 | Chegou e reentrou | 7,3 | 46 → 20 | 0 | — | 0 |
| cerco-rota-3 | Chegou e reentrou | 7,9 | 46 → 46 | 0 | — | 0 |
| cerco-esquiva-1 | Chegou e reentrou | 8,3 | 46 → 46 | 0 | sul 54,0 px | 6 |
| cerco-esquiva-2 | Chegou e reentrou | 8,6 | 46 → 33 | 0 | sul 54,0 px | 6 |
| cerco-esquiva-3 | Chegou e reentrou | 9,0 | 46 → 19 | 0 | sul 54,0 px | 6 |

As três repetições por política usam o mesmo cerco. Ao abrir a cena os ataques em andamento podem atingir o arqueiro antes do primeiro comando. A tabela registra os PV já observados nesse instante. O resultado descreve o efeito do comando nessa formação, sem estimar uma probabilidade geral de fuga.

Chegaram à superfície e reentraram no andar 3/3 com a rota sozinha e 3/3 com esquiva no bloqueio. As tentativas encerradas por KO estão identificadas na tabela.
