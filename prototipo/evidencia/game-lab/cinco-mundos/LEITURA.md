# Vaalara Game Lab · custo da campanha do arqueiro

[Painel de classes](index.html) · [45 campanhas](relatorio.json) · [12 ensaios de munição](flechas.json) · [Reprodução](../../../testes/SIMULACOES.md#experimentos-de-flechas)

## O que explica a diferença de duração

O arqueiro terminou depois do guerreiro em todos os 15 pares de mundo e personalidade. A mediana da diferença foi de 198 dias. Foram 246 dias adicionais em cultivo e espera de colheitas para financiar a jornada. Fora desses períodos, o arqueiro levou de 42 a 80 dias a menos em cada par. As medianas das diferenças são calculadas separadamente e não precisam somar.

| Perfil | Dia do mago | Dia do guerreiro | Dia do arqueiro | Cultivo do arqueiro | Flechas líquidas |
|---|---:|---:|---:|---:|---:|
| Equilibrado | 235 | 387 | 596 | 348 | 3.972 |
| Prudente | 239 | 419 | 627 | 367 | 3.929 |
| Ousado | 234 | 375 | 561 | 307 | 4.315 |

Cada célula mostra a mediana de cinco mundos (192, 441, 713, 987 e 1321). Todas as 16 mortes ocorreram no perfil ousado, com dez do guerreiro, cinco do arqueiro e uma do mago. Todos concluíram as 21 missões e chegaram ao final de proteção da Fonte após visitar os 101 andares. Os saves foram recarregados para conferir cada resultado.

Conservamos as 15 campanhas originais e rodamos as 30 combinações restantes. Uma tentativa adicional do guerreiro prudente em 1321 parou no andar 49 com cinco dos seis cristais necessários. Corrigimos o agente para revisitar marcos conhecidos. Na repetição desde o início, recuperou o material no andar 30, concluiu A Canção Embaixo e O Portão de Gelo no dia 155 e terminou no dia 416. Só a repetição corrigida entra no painel.

## Quanto custa uma flecha

A ferraria oferece até 12 pacotes de dez flechas de madeira por reposição. O preço base é de 20 moedas por pacote. O agente tenta repor o estoque até pelo menos 90, inclusive na visita final. A quantidade comprada difere da consumida. Medimos o ouro debitado no balcão.

Disparo Carregado (D03) pode devolver uma flecha ao acertar um inimigo atordoado por quebra de postura ou em recuperação. O arqueiro do Lab deixa de equipá-lo quando desbloqueia quatro técnicas de prioridade maior. A coleta experimental devolve metade do consumo líquido de cada encontro vencido, arredondada para baixo. Gastos em recuos e mortes ficam de fora.

Nos três controles, foram 86 ativações de D03 e nenhuma entrada de flecha durante os combates. Isso descreve a estratégia usada. A janela de acerto da habilidade precisa de uma simulação direcionada para avaliar seu funcionamento isoladamente.

## Efeito dos ajustes no arqueiro equilibrado

As 12 campanhas terminaram. Os três controles reproduziram os resultados anteriores. Conferimos os saldos da mochila ao recarregar, somando compras e recuperações e descontando disparos.

| Regra | Dia em 192 | Dia em 441 | Dia em 713 | Mediana do gasto em ouro | Variação pareada em dias | Mortes totais |
|---|---:|---:|---:|---:|---:|---:|
| 20 por pacote | 593 | 600 | 491 | 8.140 | 0 | 0 |
| 15 por pacote | 507 | 596 | 521 | 6.105 | −4 | 1 |
| 10 por pacote | 554 | 549 | 521 | 4.180 | −39 | 1 |
| 20 com coleta | 485 | 549 | 511 | 6.060 | −51 | 1 |

A variação é a mediana dos três deltas contra o controle do mesmo mundo. A coleta poupou 108 e 51 dias nos mundos 192 e 441, mas acrescentou 20 no 713. Voltaram 3.322 das 12.212 flechas usadas nas três partidas com coleta (27,2%). Mesmo com desconto de 50%, o arqueiro terminou depois do guerreiro equilibrado nos três mundos.

**Recomendação para a próxima rodada** — priorizar a coleta com o preço atual e medir o efeito nas outras personalidades e sementes antes de publicar. O desconto para 10 moedas foi a melhor opção para reduzir o gasto absoluto. A coleta teve o maior ganho mediano em dias e preservou a compra de munição. O mundo 713 mostra que gastar menos não garante avançar mais rápido. O saldo altera decisões de cultivo, equipamento e suprimentos, e o calendário muda entre campanhas. Esses resultados não isolam o impacto individual de cada uma dessas decisões.

Os ensaios usam o simulador de domínio do protótipo. A aproximação aos encontros é abreviada. O Lab contabiliza a coleta diretamente no estoque, sem simular interação de saque, revenda ou uma implementação de coleta na Unity. Nenhuma regra do jogo foi alterada.
