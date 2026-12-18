# População e espaço de combate

Projeções anteriores à ampliação. A [medição com a nova população](vaalara-combate.md) usa o gerador atualizado.

Ensaio local com node prototipo/testes/densidade-escolas.cjs. Foram gerados 101 andares para cada uma das sementes 713, 730, 747, 764, 781, em três orçamentos de população. São 1.515 gerações independentes, sem gravar partidas. Cada comparação verifica a mesma planta e a integridade da referência original.

As três variações de tamanho são projeções geométricas sobre as posições já calculadas, mantendo alcance em pixels, proporções, paredes e composição. Não modificam a planta, não criam corredores novos e não garantem que um gerador diferente reproduza os mesmos agrupamentos.

## Médias por andar

| Cenário | Criaturas | Área útil Mpx² | Percurso px | Por Mpx² | Vizinho px | Outro grupo px | Sem visão | Acima do limite | P90 visíveis | Vagas perdidas |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Atual | 85,0 | 1,56 | 2655 | 56,2 | 64,0 | 149,9 | 11,6% | 59,1% | 16,3 | 0 |
| Mesmo elenco, lados +15% | 85,0 | 2,06 | 3053 | 42,5 | 73,6 | 172,4 | 14,3% | 53,5% | 14,6 | 0 |
| Mais 25% | 106,4 | 1,56 | 2655 | 70,3 | 63,3 | 122,4 | 9,9% | 68,0% | 19,8 | 0 |
| Mais 25%, lados +15% | 106,4 | 2,06 | 3053 | 53,2 | 72,7 | 140,7 | 12,3% | 63,0% | 17,7 | 0 |
| Dobro | 166,5 | 1,56 | 2655 | 109,5 | 57,9 | 75,3 | 8,5% | 79,6% | 30,4 | 1776 |
| Dobro, área dobrada | 166,5 | 3,12 | 3754 | 54,7 | 81,9 | 106,5 | 15,3% | 68,9% | 21,9 | 1776 |

## Faixas de profundidade

| Cenário | Criaturas | Área útil Mpx² | Percurso px | Por Mpx² | Vizinho px | Outro grupo px | Sem visão | Acima do limite | P90 visíveis | Vagas perdidas |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1–10 · Atual | 57,1 | 1,69 | 2570 | 33,9 | 64,0 | 230,3 | 16,4% | 44,3% | 11,5 | 0 |
| 1–10 · Mais 25%, lados +15% | 71,5 | 2,23 | 2955 | 32,1 | 73,6 | 237,3 | 14,9% | 51,6% | 11,9 | 0 |
| 1–10 · Dobro | 114,2 | 1,69 | 2570 | 67,8 | 64,0 | 142,5 | 8,6% | 77,4% | 18,6 | 0 |
| 1–10 · Dobro, área dobrada | 114,2 | 3,37 | 3634 | 33,9 | 90,5 | 201,6 | 14,1% | 66,3% | 13,0 | 0 |
| 11–25 · Atual | 64,8 | 1,52 | 2612 | 42,7 | 64,0 | 201,8 | 12,5% | 52,4% | 12,1 | 0 |
| 11–25 · Mais 25%, lados +15% | 81,1 | 2,01 | 3004 | 40,4 | 73,6 | 205,9 | 13,2% | 59,2% | 12,4 | 0 |
| 11–25 · Dobro | 129,6 | 1,52 | 2612 | 85,3 | 64,0 | 102,3 | 9,1% | 80,1% | 19,6 | 0 |
| 11–25 · Dobro, área dobrada | 129,6 | 3,04 | 3694 | 42,7 | 90,5 | 144,6 | 15,3% | 71,6% | 14,2 | 0 |
| 26–40 · Atual | 74,0 | 1,85 | 2555 | 40,2 | 64,0 | 162,5 | 15,7% | 54,8% | 16,8 | 0 |
| 26–40 · Mais 25%, lados +15% | 92,7 | 2,45 | 2938 | 38,1 | 73,6 | 154,2 | 14,2% | 56,8% | 17,5 | 0 |
| 26–40 · Dobro | 148,0 | 1,85 | 2555 | 80,4 | 64,0 | 80,7 | 7,2% | 77,8% | 30,5 | 0 |
| 26–40 · Dobro, área dobrada | 148,0 | 3,71 | 3613 | 40,2 | 90,5 | 114,2 | 15,6% | 64,6% | 19,9 | 0 |
| 41–60 · Atual | 84,7 | 1,41 | 2670 | 60,9 | 64,0 | 132,3 | 9,6% | 62,3% | 16,5 | 0 |
| 41–60 · Mais 25%, lados +15% | 106,0 | 1,86 | 3071 | 57,7 | 73,6 | 110,6 | 11,5% | 65,3% | 18,3 | 0 |
| 41–60 · Dobro | 168,6 | 1,41 | 2670 | 121,2 | 52,4 | 54,8 | 8,4% | 79,5% | 32,6 | 82 |
| 41–60 · Dobro, área dobrada | 168,6 | 2,81 | 3776 | 60,6 | 74,1 | 77,5 | 16,4% | 67,7% | 24,5 | 82 |
| 61–80 · Atual | 97,0 | 1,49 | 2783 | 67,1 | 64,0 | 127,2 | 10,6% | 59,4% | 17,1 | 0 |
| 61–80 · Mais 25%, lados +15% | 121,3 | 1,97 | 3201 | 63,5 | 71,4 | 116,0 | 11,7% | 64,0% | 19,3 | 0 |
| 61–80 · Dobro | 185,9 | 1,49 | 2783 | 127,4 | 55,9 | 60,5 | 9,5% | 78,8% | 31,9 | 800 |
| 61–80 · Dobro, área dobrada | 185,9 | 2,97 | 3936 | 63,7 | 79,1 | 85,6 | 15,7% | 69,0% | 23,9 | 800 |
| 81–99 · Atual | 108,8 | 1,53 | 2662 | 72,3 | 64,0 | 106,9 | 8,6% | 70,9% | 19,5 | 0 |
| 81–99 · Mais 25%, lados +15% | 136,2 | 2,03 | 3061 | 68,4 | 72,2 | 93,2 | 10,2% | 73,3% | 21,6 | 0 |
| 81–99 · Dobro | 211,7 | 1,53 | 2662 | 139,5 | 54,3 | 54,7 | 7,9% | 83,0% | 39,5 | 571 |
| 81–99 · Dobro, área dobrada | 211,7 | 3,07 | 3765 | 69,7 | 76,8 | 77,4 | 14,2% | 73,3% | 28,3 | 571 |
| 100–101 · Atual | 115,5 | 1,46 | 2635 | 79,3 | 64,0 | 75,7 | 10,4% | 67,1% | 26,6 | 0 |
| 100–101 · Mais 25%, lados +15% | 144,5 | 1,93 | 3030 | 75,0 | 65,0 | 67,6 | 12,3% | 66,0% | 30,5 | 0 |
| 100–101 · Dobro | 198,7 | 1,46 | 2635 | 135,9 | 45,3 | 45,3 | 9,9% | 75,3% | 47,7 | 323 |
| 100–101 · Dobro, área dobrada | 198,7 | 2,92 | 3726 | 67,9 | 64,0 | 64,0 | 16,2% | 63,7% | 33,8 | 323 |

Área e percurso vêm da malha conectada entre patamares. Os dois espaçamentos são médias das medianas de distância ao vizinho e ao membro mais próximo de outro grupo. Vagas perdidas somam pedidos não alocados. A visão foi amostrada no piso livre de três em três células. Contamos criaturas vivas e não seladas a menos de 384 px em linha de visão. O limite de atividade é 5, 6 ou 7 conforme o andar. P90 é o percentil 90 por piso, depois calculamos a média dos pisos. O indicador de excesso estima concentração local, sem prever acertos, tempo de combate, alvos neutros, patrulhas ou custo de CPU.
## Recomendação para uma próxima iteração

Preservar os andares 1–10, os encontros de chefes e todos os andares já visitados. Nos pisos comuns de 41–99, testar primeiro mais espaço útil com a mesma população. A projeção global de lados 15% maiores, equivalente a 32,25% mais área, aumenta a separação entre grupos e reduz as regiões acima do limite de atividade. Reservar até 25% mais criaturas para bolsões opcionais em pisos amplos como 26–39, com espaço adicional correspondente. O ensaio não duplicou a população com sucesso em todos os pisos, sobretudo nas galerias profundas. Dobrar a área após a alocação não recupera vagas perdidas.

Para criar espaço novo sem aumentar todas as caminhadas, experimentar câmaras laterais e rotas alternativas em galerias-profundas.js e variar a seleção de salas em encontros-caverna.js. Em piso-caverna.js, preservar saídas, refúgios e gargalos, distribuindo as patrulhas por mais salas. Orçar reforços pela área conectada em populacao-caverna.js. Não basta aumentar a escala global, pois ela também alimenta o alcance de ataques e a geometria de contato.

Antes de aprovar uma mudança de geração, medir passagem, fuga, frequência de encontros, ritmo de XP e tempo de quadro na campanha. A análise atual não altera nenhum andar do jogo.
