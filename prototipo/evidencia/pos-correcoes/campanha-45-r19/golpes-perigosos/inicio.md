# Aprender a provocar o bote no andar 15

O Saltador da Caverna (*Cave Leaper*) aparece entre os andares 12 e 18. Seu bote só começava a cerca de 49 px, o aviso durava 0,45 s e o acerto tolerava até 96 px de afastamento do corpo após a chegada. A ficha pede um salto de quatro tiles, 0,70 s de preparação e 1,50 s de vulnerabilidade quando a criatura erra. [Ficha do saltador](../../../../../docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md)

Agora o saltador pode iniciar o bote a até 128 px. Um círculo fixo de 24 px de raio marca onde ele vai cair. Quando o jogador sai do círculo, a criatura pousa no ponto marcado e abre uma janela de contra-ataque. Uma esquiva com invulnerabilidade no momento do impacto também abre essa janela. O deslocamento respeita a colisão da caverna.

| Teste no Chromium | Resultado |
|---|---|
| Aguardar dentro da marca | O personagem foi de 100 para **75 PV**. [Ver o acerto](bote-parado-controle.webp) |
| Andar para cima durante a preparação e retornar com a espada | O personagem permaneceu com **100 PV**. O contra-ataque tirou **26 PV** do saltador, 0,33 s após o pouso. [Ver o desvio e o contra-ataque](bote-contra-ataque-controle.webp) |

As gravações usam a mesma sala procedural do andar 15, semente 41, com uma criatura isolada a 110 px e um personagem inicial de espada de ferro e sem armadura. O segundo teste pressionou W por 290 ms, S por 80 ms e X para atacar. [Ações e estados da partida](inicio-browser.json)

A regressão verifica o início do salto a 128 px, a aproximação a 129 px, a garrada de alcance curto, o desvio a pé e a esquiva. Também conferimos um golpe já em preparação num snapshot antigo. Ele concluiu o aviso original de 0,45 s e aplicou 8 de dano. A suíte executada nesta revisão passou em 499 testes. [Suíte do protótipo](inicio-regressoes.txt)
