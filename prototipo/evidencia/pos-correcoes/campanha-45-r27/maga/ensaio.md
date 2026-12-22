# Maga no andar 80

Oito tentativas no Chromium. Cada uma começa no checkpoint da campanha R25 usado na auditoria de provisões da R26. O arquivo original tem SHA-256 `2b71476e6e2d2eaa96a3016fb51b6bbade0509cd0091dd619904d8696336ac6e`. O relógio deste ensaio é independente da campanha.

A personagem está no nível 66, com 146 PV, 101 de mana, 40 de barreira e um cajado meteórico com 83 de durabilidade. O guardião do abismo tem 594 PV restantes. Num raio inicial de 192 px há também um assassino, três carrapatos e um cuspidor. Todos os inimigos do andar continuam ativos.

O limite de cura é de duas ou doze poções pequenas, acionadas no atalho 1 quando os PV chegam a 85 ou menos. A bolsa começa com as mesmas doze nas duas condições para reproduzir exatamente o checkpoint. A rotação consulta os botões disponíveis na ordem Nova de Gelo, Corrente Relâmpago, Nuvem Tóxica e Fagulha Ígnea. Quando todos estão indisponíveis, usa o ataque básico. As duas táticas fazem essa consulta no mesmo intervalo.

Em **parada**, a maga recebe somente comandos de ataque e cura. Em **reposicionar**, ela também caminha com WASD, tenta manter linha de visão a cerca de 84 px, sai das marcas de ataque e procura o interior do círculo durante a erosão. O ensaio mantém a mesma mira automática e dispensa esquiva com invulnerabilidade nas duas condições. O limite por tentativa é de 150 segundos simulados. Sobreviver até esse limite conta como combate em aberto. Deslocamentos superiores a 18 px em um único quadro são registrados à parte, inclusive os portais.

Os arquivos JSON registram cada gasto de mana confirmado, cada poção usada, os PV do grupo, as perdas de PV da maga durante a atualização do combate e as transições de fase. O dano líquido total ao guardião vem da diferença entre os PV inicial e final. O vetor `bossHits` contém apenas danos resolvidos durante a atualização e omite os resolvidos no próprio comando de ataque.

## Resultados

| Tática | Limite | Consumidas | Resultado | Tempo | PV do guardião | PV da maga | Mana restante | Gastos de mana confirmados |
|---|---:|---:|---|---:|---:|---:|---:|---:|
| Parada | 2 | 2 | Derrota | 16,78 s | 467 | 0 | 4 | 9 |
| Parada | 2 | 2 | Derrota | 14,97 s | 467 | 0 | 0 | 9 |
| Parada | 12 | 12 | Derrota | 64,77 s | 467 | 0 | 6 | 19 |
| Parada | 12 | 12 | Derrota | 77,09 s | 181 | 0 | 10 | 22 |
| Reposicionar | 2 | 2 | Vitória | 115,92 s | 0 | 95 | 1 | 31 |
| Reposicionar | 2 | 2 | Derrota | 105,86 s | 158 | 0 | 8 | 27 |
| Reposicionar | 12 | 8 | Em aberto | 150,11 s | 11 | 129 | 0 | 37 |
| Reposicionar | 12 | 12 | Em aberto | 150,11 s | 467 | 65 | 0 | 37 |

Uma tentativa complementar começou novamente do checkpoint, com doze poções permitidas e teto de 240 s. A maga caminhou, consumiu três poções, derrotou o guardião em 106,93 s e terminou com 130 PV e 1 de mana. Esse ensaio é independente das duas tentativas em aberto.

Na sala testada, as duas tentativas móveis com duas poções duraram mais de 105 s. As duas paradas com o mesmo limite terminaram antes de 17 s. A derrota em movimento, com o guardião ainda a 158 PV, mostra que essa tática também pode falhar. As duas tentativas com doze poções em aberto ficaram distantes entre si em progresso ofensivo. Estes resultados cobrem uma semente, uma personagem e uma rotação de magia. O ensaio não mostrou uma falha de combate que justificasse alterar o jogo.
