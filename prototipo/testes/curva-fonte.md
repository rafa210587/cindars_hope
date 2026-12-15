# Dificuldade da Fonte no protótipo

A primeira entrada exige nível 70, o Fragmento da Vida e a vitória sobre o Ancião. Um piso 101 já visitado na expedição continua acessível. A referência de preparo é 75% da profundidade, arredondada. O nível recomendado orienta o jogador e a recompensa de XP. O nível do herói não altera a defesa nem o poder dos monstros. A resistência aumenta a partir do andar 10 e acelera nos andares profundos. Núcleo exposto, recuperação e quebra de postura reduzem em 52% esse acréscimo de defesa. Do andar 20 ao 100, os golpes diretos de criaturas ganham até 32% de dano adicional e os dos chefes até 40%. O bônus se estabiliza no 100. Consulte o [playtest por build](campanha-builds.md) para a curva atual.

| Nível | XP até o próximo | XP acumulado | Referência de progresso | Tempo de combate solo aproximado |
|---:|---:|---:|---|---|
| 1 | 60 | 0 | Partida nova | 0 |
| 5 | 671 | 1.022 | Antes do andar 10 | Até 4 min |
| 10 | 1.897 | 6.664 | Andares 10 a 20 | 4 a 7 min |
| 25 | 7.500 | 71.287 | Andares 30 a 40 | 10 a 15 min |
| 50 | 21.213 | 413.709 | Andares 60 a 70 | 28 a 38 min |
| 75 | 38.971 | 1.149.711 | Entrada na Fonte | 81 min |
| 100 | Limite | 2.370.072 | Opcional | Não medido |

A partir do andar 8, até a referência do andar, os abates concedem XP adicional ao herói. O cálculo usa até quatro níveis à frente e diminui perto da meta. Guardiões valem cinco cotas, elites e minichefes duas. Invocações ficam fora do bônus. A descoberta de andares, a colheita, as missões e o XP compartilhado conservam suas regras.

## Simulação histórica anterior ao ajuste de profundidade

Execute `node prototipo/testes/grimorio-duplas.cjs ferraria`. A semente 713, o mago, os descansos, o recrutamento preparado e as caminhadas abreviadas seguem a bancada de duplas. A rota enfrenta criaturas comuns até atingir o nível recomendado de cada andar, com limite de tentativas. Sem concessão de XP pelo teste. Os tempos somam passos simulados, sem estimar duração de uma partida manual.

O herói sozinho e as 30 duplas entraram no 101 no nível 75, venceram a sequência de guardiões nos níveis 76–77 e concluíram as três escolhas nos níveis 76–78. O herói sozinho chegou ao 101 após 955 alvos selecionados derrotados. Com `node prototipo/testes/grimorio-jornada.cjs 8 solo ferraria direto`, a rota abreviada derrotou o Ancião e foi barrada pelo requisito de nível na primeira descida ao 101. Essa execução deve encerrar com erro de acesso.
