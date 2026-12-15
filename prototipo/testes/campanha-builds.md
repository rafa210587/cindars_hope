# Campanha solo por build

A bancada histórica de duplas buscava o nível recomendado em cada andar. Nesta comparação, nenhum nível define a lista de encontros ou a decisão de descer. O teste termina no primeiro nocaute, na falta de recursos, no bloqueio da escada ou na integração do quarto fragmento. Não inclui as três escolhas de epílogo.

## Resultado por modo

| Modo | Rota | Espada | Arco | Magia |
|---|---|---:|---:|---:|
| loja | trilha | 2/3 | 2/3 | 2/3 |
| loja | atalho | 1/3 | 0/3 | 1/3 |
| base | trilha | 0/3 | 0/3 | 0/3 |
| desalinhado | trilha | 0/3 | 0/3 | 0/3 |
| sem-treino | atalho | 0/3 | 0/3 | 0/3 |

Com treino e compras na trilha, as seis vitórias terminaram no nível 77. Foram 86 a 113 noites e 430 a 556 poções pequenas por vitória. A dependência de cura continua alta. No atalho, o arqueiro venceu o Ancião duas vezes nos níveis 58 e 59, mas a Fonte exigiu 70. O bloqueio de acesso ainda responde por parte da dificuldade.

## Método e limites

As 45 partidas usam três sementes e três builds solo. Os monstros ganham resistência e dano conforme a profundidade. Com o mesmo equipamento defensivo, o golpe do guardião do andar 70 tira 84 PV nos níveis testados de 1 a 100. O nível do herói ainda afeta atributos, talentos, XP e o acesso inicial ao andar 101.

O simulador acumula uma noite por andar e duas adicionais por guardião. Essa restrição vale só para o teste. Sem saldo e abaixo de 40% de vida, recua. O personagem pode visitar a cidade para repor flechas e reparar equipamento sem dormir. Vende materiais e compra poções pequenas de 40 moedas até carregar cinco. Usa no máximo uma entre encontros se estiver abaixo de 65% de vida. A coluna de gastos inclui suprimentos e reparos. Flechas conta as compras.

A trilha seleciona monstros que nasceram a até 185 pixels do segmento entre as escadas, o atalho até 75. A posição de entrada define a ordem. Os guardiões são obrigatórios. Não há meta de XP ou nível para avançar. O relógio soma passos de 0,1 s de combate e saídas, com deslocamentos abreviados e posicionamento em lugar livre com visão do alvo. O arqueiro recua entre disparos e reserva a marca para chefes. As lutas usam a lógica de dano do jogo. O roteiro não mede a duração de uma campanha manual nem a taxa de vitória de jogadores.

No modo loja, o herói compra couro e tenta trocar a arma inicial por aço ou carvalho. Base mantém a arma inicial e dispensa armadura. O arqueiro compra o arco básico e a munição em todos os modos. Treino investe dois pontos de atributo no principal para cada ponto em Constituição. Desalinhado investe em atributo ofensivo de outra escola. Sem treino não investe em atributos ou talentos. Estes dois últimos modos também usam a loja.

As comparações com o teste anterior incluem mudanças de estratégia, de compras e de limite de descanso. Não isolam o efeito de cada ajuste individual. Um único ensaio por combinação não basta para afirmar equivalência entre as classes.

## Reprodução

Execute `node prototipo/testes/campanha-builds.cjs C 713 loja trilha`. Substitua C por D ou M para arco ou magia. Use as sementes e os modos do quadro abaixo.

| Classe | Semente | Modo | Rota | Andar | Entrada 101 | Nível final | Abates | Noites | Poções | Flechas | Gastos | Segundos | Resultado |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Espada | 192 | loja | trilha | 101 | 76 | 77 | 1643 | 86 | 430 | 0 | 18541 | 2378.5 | Fonte vencida |
| Espada | 441 | loja | trilha | 101 | 75 | 77 | 1646 | 89 | 442 | 0 | 19144 | 2461.6 | Fonte vencida |
| Espada | 713 | loja | trilha | 73 | — | 56 | 998 | 38 | 188 | 0 | 8291 | 1379 | KO |
| Arco | 192 | loja | trilha | 64 | — | 47 | 755 | 31 | 151 | 1850 | 11118 | 1371.8 | KO |
| Arco | 441 | loja | trilha | 101 | 75 | 77 | 1266 | 112 | 551 | 4940 | 35511 | 3389.1 | Fonte vencida |
| Arco | 713 | loja | trilha | 101 | 75 | 77 | 1261 | 109 | 535 | 4760 | 34477 | 3283.9 | Fonte vencida |
| Magia | 192 | loja | trilha | 64 | — | 47 | 814 | 32 | 161 | 0 | 7682 | 2163.9 | KO |
| Magia | 441 | loja | trilha | 101 | 75 | 77 | 1462 | 109 | 532 | 0 | 24538 | 5354.5 | Fonte vencida |
| Magia | 713 | loja | trilha | 101 | 76 | 77 | 1480 | 113 | 556 | 0 | 25398 | 5375.5 | Fonte vencida |
| Espada | 192 | loja | atalho | 86 | — | 64 | 569 | 32 | 161 | 0 | 7065 | 845.3 | KO |
| Espada | 441 | loja | atalho | 101 | 72 | 75 | 637 | 45 | 216 | 0 | 9603 | 1066.2 | Fonte vencida |
| Espada | 713 | loja | atalho | 73 | — | 51 | 449 | 19 | 97 | 0 | 4361 | 644.1 | KO |
| Arco | 192 | loja | atalho | 100 | — | 58 | 451 | 55 | 267 | 2150 | 16704 | 1413.1 | A Fonte exige nível 70. Enfrente criaturas nos andares 90 a 100. |
| Arco | 441 | loja | atalho | 100 | — | 59 | 478 | 52 | 251 | 2120 | 15978 | 1411.9 | A Fonte exige nível 70. Enfrente criaturas nos andares 90 a 100. |
| Arco | 713 | loja | atalho | 62 | — | 41 | 371 | 17 | 85 | 970 | 6238 | 676.2 | KO |
| Magia | 192 | loja | atalho | 100 | — | 66 | 522 | 59 | 292 | 0 | 13317 | 2222.3 | A Fonte exige nível 70. Enfrente criaturas nos andares 90 a 100. |
| Magia | 441 | loja | atalho | 98 | — | 70 | 598 | 48 | 235 | 0 | 11030 | 2191.1 | KO |
| Magia | 713 | loja | atalho | 101 | 72 | 75 | 638 | 61 | 290 | 0 | 13470 | 2598.6 | Fonte vencida |
| Espada | 192 | base | trilha | 64 | — | 47 | 783 | 45 | 225 | 0 | 9254 | 1194.1 | KO |
| Espada | 441 | base | trilha | 66 | — | 50 | 796 | 50 | 248 | 0 | 10241 | 1256 | KO |
| Espada | 713 | base | trilha | 68 | — | 50 | 834 | 54 | 264 | 0 | 10913 | 1340.4 | KO |
| Arco | 192 | base | trilha | 56 | — | 41 | 667 | 36 | 181 | 1790 | 10970 | 1253.3 | KO |
| Arco | 441 | base | trilha | 90 | — | 66 | 983 | 110 | 543 | 4360 | 30855 | 2922.2 | KO |
| Arco | 713 | base | trilha | 9 | — | 6 | 80 | 2 | 13 | 240 | 1053 | 154.2 | KO |
| Magia | 192 | base | trilha | 50 | — | 37 | 570 | 31 | 155 | 0 | 6466 | 1453.9 | KO |
| Magia | 441 | base | trilha | 62 | — | 45 | 701 | 46 | 226 | 0 | 9498 | 2051.2 | KO |
| Magia | 713 | base | trilha | 63 | — | 47 | 715 | 48 | 238 | 0 | 9893 | 2060.4 | KO |
| Espada | 192 | desalinhado | trilha | 70 | — | 52 | 828 | 53 | 266 | 0 | 11597 | 1797.4 | KO |
| Espada | 441 | desalinhado | trilha | 70 | — | 52 | 848 | 55 | 276 | 0 | 12003 | 1889.6 | KO |
| Espada | 713 | desalinhado | trilha | 75 | — | 56 | 945 | 70 | 339 | 0 | 14760 | 2115.3 | KO |
| Arco | 192 | desalinhado | trilha | 84 | — | 61 | 827 | 104 | 516 | 4370 | 32373 | 3054.5 | recuo por vida baixa |
| Arco | 441 | desalinhado | trilha | 70 | — | 50 | 744 | 48 | 243 | 2820 | 17198 | 2106.4 | KO |
| Arco | 713 | desalinhado | trilha | 85 | — | 62 | 854 | 105 | 530 | 4530 | 33457 | 3204.1 | recuo por vida baixa |
| Magia | 192 | desalinhado | trilha | 96 | — | 70 | 1187 | 118 | 590 | 0 | 26485 | 4658.8 | recuo por vida baixa |
| Magia | 441 | desalinhado | trilha | 97 | — | 71 | 1212 | 119 | 593 | 0 | 26861 | 5075.7 | recuo por vida baixa |
| Magia | 713 | desalinhado | trilha | 90 | — | 66 | 1160 | 102 | 505 | 0 | 23226 | 4260.4 | KO |
| Espada | 192 | sem-treino | atalho | 50 | — | 25 | 144 | 51 | 104 | 0 | 4499 | 548.2 | KO |
| Espada | 441 | sem-treino | atalho | 11 | — | 7 | 33 | 4 | 11 | 0 | 600 | 63.7 | sem reparo |
| Espada | 713 | sem-treino | atalho | 30 | — | 19 | 132 | 24 | 73 | 0 | 3411 | 332.3 | sem reparo |
| Arco | 192 | sem-treino | atalho | 15 | — | 10 | 51 | 4 | 7 | 220 | 773 | 156.4 | KO |
| Arco | 441 | sem-treino | atalho | 50 | — | 25 | 198 | 18 | 81 | 900 | 6026 | 726.6 | sem reparo |
| Arco | 713 | sem-treino | atalho | 49 | — | 26 | 225 | 26 | 81 | 920 | 6217 | 781.9 | sem reparo |
| Magia | 192 | sem-treino | atalho | 34 | — | 18 | 86 | 42 | 56 | 0 | 2705 | 665.3 | recuo por vida baixa |
| Magia | 441 | sem-treino | atalho | 17 | — | 10 | 42 | 21 | 24 | 0 | 1031 | 457.2 | recuo por vida baixa |
| Magia | 713 | sem-treino | atalho | 30 | — | 17 | 97 | 38 | 61 | 0 | 2906 | 802.2 | recuo por vida baixa |
