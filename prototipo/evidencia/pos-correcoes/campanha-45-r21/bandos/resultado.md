# Andares 80 e 90 · Reagir a um bando depois do guardião

Na rodada anterior, cinco criaturas acertaram o mago da incursão 109 em 0,76 s e somaram 65 PV de dano. Essa incursão deixou um registro dos impactos e das posições do jogador. Para reproduzir a pressão com a mesma posição de cada inimigo, usamos os checkpoints integrais de duas outras vitórias da rodada. Cada controle recarregou o mesmo arquivo e o mesmo equipamento. [Registro da incursão 109](../../campanha-45-r20/pressao.jsonl) · [Checkpoint do 80](../../campanha-45-r20/saida/80-vitoria.json) · [Checkpoint do 90](../../campanha-45-r20/saida/90-vitoria.json)

Quando há pelo menos três hostis ativos a até 240 px, as criaturas comuns passam a espaçar a preparação de golpes que atingiriam o jogador no mesmo instante. A reserva de 0,38 s considera o tempo de voo do projétil até a posição atual do herói. Esse intervalo é uma escolha de balanceamento para este protótipo. O jogador em movimento pode encurtar ou alongar o tempo de voo. Os chefes e minichefes conservam seus próprios tempos, e os golpes de um combo já anunciado continuam nas janelas da criatura. A regra de projeto orienta tornar a coordenação legível e evitar a avalanche de múltiplos bandos. [Comportamento dos inimigos, seção 36](../../../../../docs/design/gameplay/enemies/ENEMY_BEHAVIORS_DIRECTION.md) · [Orçamento de combate, seção 4](../../../../../docs/design/gameplay/cave/CAVE_COMBAT_BALANCE_VULNERABILITIES_DIRECTION.md)

| Checkpoint e entradas no Chromium | Antes | Depois |
| --- | --- | --- |
| 80, imóvel com 92 PV e 0,55 de vigor | Queda em 4,80 s | 13 PV aos 5,08 s |
| 90, imóvel com 73 PV | Queda em 1,34 s. Pico de 69 PV perdidos em um segundo | Queda em 2,31 s. Pico de 38 PV em um segundo |
| 90, uma esquiva de teclado e então imóvel | Queda em 1,64 s | Queda em 3,29 s. A esquiva evitou os três primeiros impactos |
| 90, uma esquiva e caminho para a escada | — | Aos 5,07 s, afastou-se 353 px da posição inicial e conservou 28 PV |

No andar 90, a esquiva dá tempo para decidir a direção da retirada. Apontar a escada logo depois sustentou o deslocamento. O teste terminou aos cinco segundos, antes da chegada ao próximo andar. A partir da vitória do 80, o vigor inicial era insuficiente para executar a esquiva. Os controles por teclado rodaram em perfis independentes e ficaram fora dos 45 minutos da campanha. São execuções individuais por condição. [Vídeo das duas decisões, 9,75 s e 1,17 MB](fuga-do-bando.mp4)

[Andar 80 antes](antes-80-parado.json) · [Andar 80 depois](depois-80-parado.json) · [90 imóvel antes](antes-90-parado.json) · [90 imóvel depois](depois-90-parado.json) · [Esquiva antes](antes-90-esquiva.json) · [Esquiva depois](depois-90-esquiva.json) · [Esquiva e retirada](retirada-90-esquiva-e-caminho.json)

Três testes determinísticos verificaram os avisos e combos já gravados, os novos horários de impacto após recarregar a partida e a possibilidade de uma dupla atacar em conjunto. [Testes de regressão](../../../../testes/bandos-r21.test.cjs)
