# R20 · Quando esquivar, encurtar a distância e recuar

O guardião do 80 devora a borda da arena. Entrar no centro durante a preparação preservou os 100 PV do herói. Ficar na borda custou 31 PV. O Arauto do 90 abre uma fenda no ponto marcado. Um passo para fora evitou os 40 PV que o mesmo herói perdeu ao ficar parado. Essas comparações partiram de cópias de teste e isolaram cada ataque. [Vídeo de 15 s para celular](combate-e-respostas.mp4) · [Animação em GIF](combate-e-respostas.gif) · [Duelos completos](duelos/resultado.md)

A espada acertava a mais de três vezes seu alcance. A mesma conversão de unidades afetava o arco, e certos ataques de monstros alcançavam o jogador depois de ele já ter recuado. O toque agora aproxima até o alcance específico da arma. Também conferimos o raio da Nova de Gelo e o alcance da Fagulha Ígnea contra alvos dentro e fora do limite. Ainda há outras magias com formas e medidas próprias para auditar. [Controle por toque](duelos/alcance-toque.json) · [Distâncias de magia](duelos/magia-depois.json)

No primeiro andar, o Broto de Raiz Negra prende o herói por 1,5 s. Quem reconhece a preparação pode esquivar antes do agarrão. Quem já foi preso ainda pode atacar e defender. Adotamos 0,6 s de liberdade entre dois enraizamentos de um bando. Savra agora vende o anel que evita esse efeito. [Compra e combate na mesma incursão](raizes/resultado.md)

## O que custou a travessia

Abrir a mochila para beber uma poção cancelava o caminho marcado. O piloto demorava para voltar a andar e recebia golpes durante a espera. No controle do andar 90, reemitir o movimento deixou o personagem alcançar a escada com cinco poções. Ao combinar atalho, desvio e o alcance corrigido dos monstros, chegou com duas. No primeiro controle, esperar consumiu todas as 19 e terminou em derrota. [Rotas e tempos](saida/resultado.md)

O equipamento também mudou a preparação. A armadura bromeciana elevou a defesa exibida de 11 para 17. O piloto fabricou e recolheu o escudo na forja e liberou espaço para trocar de equipamento ao passar para uma arma de duas mãos. O teste principal seguiu o mesmo personagem nos três trechos. Descontamos 48,33 s de procura repetida na oficina e 13 min 59,95 s de tentativas de troca na mochila cheia. Os controles paralelos ficaram fora do cronômetro. [Descontos do cronômetro](exclusoes-de-atividade.json)

## Campanha sequencial no Chromium

Foram 45 min e 0,29 s de ações contabilizadas em 74 min de relógio, incluindo pausas, correções e retomadas. O personagem obteve 164 abates, sofreu 21 derrotas e alcançou o andar 81 a partir do marco do 80. Com espada, as investidas terminaram antes de vencer o guardião. O arqueiro venceu após dois recuos para reabastecer e chegou ao 81 em mais 13,35 s. O mago venceu em uma investida de 32,23 s, mas caiu 15,02 s depois. A restauração integral terminou na fazenda com 100 PV. [Travessias por arma](travessias-medidas.json) · [Progressão e restauração](resumo-jogabilidade.json)

O herói permaneceu no nível 64, com 1.520 XP ao fim. O próximo nível exigia 30.720 XP. O maior valor observado foi 14.492. Dezesseis recibos de derrota registraram perda de 39.068 XP ao todo. A rodada terminou sem novos pontos de habilidade. Houve 261 usos de poção com cura confirmada e foram gastos 9.480 em 237 compras de poção. A carteira passou de 35.947 para 37.202 moedas em 338 lançamentos reconciliados. Uma remessa de 12.510 moedas pesou no saldo. O patrimônio acumulado em rodadas anteriores ajudou a sustentar essas tentativas. [Carteira por dia](caixa-diario.md) · [Lançamentos](resumo-financeiro.json)

Entre os confrontos observados desde a vida cheia e sem interrupção, a mediana foi 3,75 s para 138 inimigos comuns e 3,31 s para 17 elites. Falta comparar as mesmas espécies com e sem modificador para atribuir essa diferença ao equilíbrio dos elites. A campanha passou por um tipo de guardião e não produziu amostra de minichefes. O duelo de arco atravessou visitas separadas e ficou fora dessa distribuição. [Tempos de confronto](resumo-confrontos.json)

O ponto de ajuste mais importante é o intervalo entre golpes do bando. Na incursão 109 do mago, 11 criaturas estavam a até 160 px e quatro preparavam golpes ao mesmo tempo. Cinco atacantes causaram 65 PV de dano bruto em 0,76 s. O herói bebeu durante a sequência. Comparar esse trecho com a mesma formação chegando por dois flancos em tempos diferentes permitiria avaliar a legibilidade do perigo. Também vale comparar o progresso de XP em andares intermediários com as tentativas repetidas no marco do 80. Os dados aqui são de um piloto automatizado de nível alto. [Impactos e posições](pressao.jsonl)

Passaram os 520 testes e a jornada de navegador verificou plantio, missão, comércio, combate e restauração em duas resoluções. O Fable 5.2 respondeu HTTP 429 por falta de créditos. [Suíte](regressoes.txt) · [Resultado da consulta externa](fable-indisponivel.json)
