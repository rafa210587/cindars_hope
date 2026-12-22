# O vigor muda a fuga de um cerco?

Seis tentativas no Chromium começaram no mesmo cerco do andar 85, a 1.456 px da escada, com 90 PV, dez hostis próximos, o arco meteórico e a última poção já consumida. O arqueiro tinha 6,6 de vigor. Esperar para recuperar faria o combate avançar e comer mudaria o inventário. Assim, três cópias de laboratório receberam exatamente 116 de vigor, o máximo da ficha. O teste verificou a igualdade de todos os outros campos do save e das condições de entrada. A campanha principal permaneceu na sua própria partida.

O piloto tentou esquivar assim que o cerco foi carregado, marcou a escada no mapa e voltou a tentar uma esquiva quando ficou praticamente imóvel por 1,8 segundos e já tinham transcorrido 2,2 segundos desde a última rota. A escolha de direção usou a mesma regra de procurar piso livre e espaço para pousar em todas as cópias. O avanço é a redução da distância em linha reta até a escada. Cada esquiva registrada abaixo foi aceita pelo jogo.

| Ensaio | Resultado | PV finais | Segundos | Avanço (px) | Faltou (px) | Esquivas e deslocamento | Vigor gasto | Vigor final |
|---|---|---:|---:|---:|---:|---|---:|---:|
| natural-1 | KO | 0 | 16,1 | 929,4 | 526,5 | sul 54,0 px, oeste 54,0 px | 12 | 27,2 |
| natural-2 | Superfície | 41 | 21,1 | 1456,0 | 0,0 | sul 54,0 px | 6 | 43,2 |
| natural-3 | Superfície | 13 | 24,0 | 1456,0 | 0,0 | sul 54,0 px, sul 54,0 px | 12 | 33,0 |
| cheio-1 | Superfície | 25 | 19,3 | 1456,0 | 0,0 | sul 54,0 px | 6 | 116,0 |
| cheio-2 | KO | 0 | 15,9 | 1000,6 | 455,4 | sul 54,0 px, sul 44,0 px | 12 | 114,4 |
| cheio-3 | Superfície | 33 | 20,3 | 1456,0 | 0,0 | sul 54,0 px, sul 48,0 px | 12 | 116,0 |

Chegaram à superfície dois de três arqueiros em cada condição. As seis tentativas conseguiram executar todas as esquivas solicitadas no bloqueio. O vigor regenerado durante a travessia chegou a permitir uma segunda esquiva mesmo partindo de 6,6. Nas quatro chegadas, a reentrada preservou o estado do grupo.

Na rodada anterior, três cópias do mesmo cerco usando a esquiva natural terminaram em KO. O movimento entre comandos e o fechamento do grupo continuam rodando no navegador. Em conjunto, as seis tentativas com vigor natural tiveram duas chegadas. Este teste compara a política de aguardar um bloqueio para esquivar. Não mede uso de esquivas preventivas ou de sprint.

## Momento da esquiva

O apêndice mede as consequências de reagir ao Rasgo de Fase ou esperar o cerco fechar, em seis tentativas com o vigor natural. [Ver o ataque, as esquivas e o dano recebido](anuncio/resultado.md)
