# Trio de feras · marcha quadro a quadro v9

A v8 deformava o corpo durante a passada. A comparação usa a mesma aproximação de 100 unidades em 2,25 s na caverna do mundo 713, a 32 fps. A referência foi preservada em prototipo/historico/trio-v8/galeria e Library/TrioFeras/passo8.

Os editáveis de marcha são orc-1, wyvern-1 e golem-1 em prototipo/fontes/trio-cels. O script Lua compõe as poses com partes rígidas da arte original, desenho dos apoios por fase e vistas espelhadas. A marcha tem 16 poses por direção. Os golpes e as reações reaproveitam poses originais. A cena aciona o sopro de 1,25 s do catálogo explicitamente. A rotação normal da IA da wyvern não o inclui.

## Reprodução e resultado

1. Execute `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras` com uma opção por execução. Use --originais para extrair as fontes. A reconstrução com Aseprite e prototipo/testes/cels-trio.lua está na skill isometric-creature-animation. Ela sobrescreve os editáveis.
2. Com --fidelidade, a expectativa era preservar as âncoras e manter o corpo conectado. As 322 âncoras conferidas fora da marcha permaneceram iguais. Nas 24 marchas foram observadas 16 poses distintas por direção, sem fragmentos isolados nas 384 células. Na ampliação do orc em NO, um pequeno traço marrom permanece ligado ao contorno perto do cinto em dois quadros. A revisão visual humana segue aberta.
3. Com --cels e depois `node prototipo/testes/videos-trio.cjs`, a comparação de 5.840 pares de quadros manteve os eventos alinhados nos dois lados. Foram exercitadas 56 ações e 48 reações. A captura controlada verifica apresentação. Dano, decisões da IA e Unity ficam fora desta verificação.
4. `node prototipo/testes/piloto-protagonista.cjs --galeria-trio` passou para os três vídeos, pranchas, avanço da lupa e repetição lenta. O GIF ciclos.gif mostra somente a direção SE com cadência fixa. Use os vídeos para avaliar o ritmo do jogo.
