# Rodada 36 — pressão de combate, cura e retirada

Campanha automatizada no Chromium com entradas pelos controles, em três janelas sequenciais de 15 minutos. Foram 45min00s ativos. O personagem retomou a incursão 189 no andar 86 e voltou à fazenda com 146/150 PV após alcançar o 91. O nível passou de 77 a 79, com 59.888 XP ganhos e zero derrotas. Os 149 abates conferem por ID e espécie com o save. Os checkpoints dos níveis 78 e 79 e a partida final reabriram. O canteiro 4 arado durante a primeira visita permaneceu arado.

| Janela | Abates | Poções usadas | Retiradas com chegada à superfície |
|---|---:|---:|---:|
| Espada | 69 | 19 | 27 |
| Arco | 25 | 40 | 12 |
| Cajado | 55 | 88 | 21 |

O combate da espada deixou o Heraldo do Vazio com 461 PV no 90. O chefe caiu na janela do arco e o jogador percorreu a saída para o 91. Nas três janelas, 60 retiradas terminaram vivas. Houve 21 visitas à cidade com compra e 196 movimentos de ouro conciliados. O saldo caiu de 220.017 para 212.756. A mediana de 62 duelos completos foi de 3,601 s, P90 de 13,501 s. [Campanha](frentes.json) · [Retiradas](abastecimento-e-retiradas.json) · [Save reaberto](reabertura-atributos.json)

## Mesmo grupo com três armas

Contra cinco Ceifadores feridos no 85 e inimigos vizinhos livres, a magia venceu as três tentativas em 6,8–7,6 s. A espada venceu duas e o arco perdeu as três. O arqueiro acertou criaturas de fora do grupo em 25 dos 41 impactos diretos. Em controles adicionais, abrir 86–93 pixels de espaço com caminhada e esquiva também resultou em três derrotas. O mesmo personagem tinha 26 pontos investidos em inteligência e 10 em destreza. Falta o controle com um arqueiro especializado. [17 tentativas e condições iniciais](armas/resultado.md)

## Intervalo entre poções

A regra experimental de dois segundos de combate ativo impediu a segunda dose enquanto a mochila estava pausada. Nas seis lutas contra o chefe do 80 todas as 12 doses disponíveis foram consumidas e houve seis derrotas. A sobrevivência mediana passou de 69,0 s para 64,5 s. Essa amostra não fundamenta aplicar a espera em todo o jogo. A facilidade de retirar-se repetidamente, reabastecer e conservar o dano no chefe explica parte da diferença entre campanha e duelos. A próxima comparação pertinente usa o mesmo checkpoint e estoque, variando apenas o momento da retirada. [Medições](intervalo/resultado.md)

## Mecânicas corrigidas

O Lamento do Eco fixa seu círculo no inimigo e afeta até 2,5 casas. Dentro dele, o personagem do ensaio sofreu 1 de dano e dois segundos de medo. Fora, evitou ambos. O toque comum da espécie agora aplica frio. O Encontrão do Guarda do Véu sinaliza a direção, atordoa por meio segundo e empurra até três casas respeitando resistência e obstáculos. Na comparação no navegador, acertou por 20 PV e deslocou 96 pixels em piso livre. O passo lateral evitou o golpe. Essas medições vêm de cópias controladas da campanha. Nenhum impacto ou bloqueio do Lamento foi observado durante a campanha principal desta rodada. [Vídeo](golpes-do-andar-80.mp4) · [Lamento](lamento/navegador.json) · [Encontrão](encontrao/navegador.json)

Passaram 621 testes e o percurso integrado no Chromium. A rodada cobriu o preparo do solo na fazenda; relações, festivais, ciclo de colheita e controles manuais no celular seguem sem cobertura nesta rodada. O Fable 5.2 retornou HTTP 429 por falta de créditos.
