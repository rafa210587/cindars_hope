# Revisita aos andares 100 e 101 e pagamento da Fonte

O percurso em Chromium partiu de uma cópia de `apos-guardiao-189-100.json` da R37. O Ancião havia caído na expedição 189. A personagem de nível 80 já tinha integrado os quatro fragmentos, escolhido usar a Fonte e concluído o encontro com Ithryndor. Esta partida permite observar a revisita e a atividade diária posterior ao desfecho.

| Percurso pelos controles do jogo | Resultado |
|---|---|
| Andar 100 → 101 | A descida estava liberada. A travessia custou 24 PV, de 108 a 84. O andar final abriu sem chefe ativo. |
| 101 → 100 → reabertura → 101 | O Ancião permaneceu com zero PV. Vel-Karaum, Cindrathel, Arquivista e Ithryndor continuaram com um abate cada. Ambas as visitas conservaram 20.749 XP, 262.100 moedas, 404 escamas, quatro fragmentos e um ponto disponível. |
| 101 → superfície → cidade | A escada permitiu retornar à fazenda. Na cidade, a ramificação concluída ofereceu explorar o filão da Fonte. |
| Tentativa com a mochila cheia | A Fonte informou que faltava espaço. A liga, a corrupção e o dia da última coleta permaneceram intactos. |
| Extração depois de liberar espaço por remessa | A personagem recebeu uma liga bromeciana, passando de duas para três somando mochila e entregas. A corrupção passou de 2.080 para 2.081, e a coleta ficou registrada no dia 1.993. |
| Reabertura e nova tentativa no mesmo dia | A liga e a corrupção permaneceram em três e 2.081. A ramificação continuou concluída. |

O Chromium terminou sem erros. Os 46 testes de aventura e fases do Ancião passaram. A revisita dispensou alterações no jogo. Não se enfrentou pela primeira vez a sequência dos três chefes finais nesta cópia.

## Verificação complementar de primeiro abate e desfechos

A primeira execução de `marcos-95-101.cjs` encontrou duas premissas antigas. O piloto parado morreu com o Ancião em 25 PV e o valor fixo de 4.500 XP desconsiderava a diferença de nível. O ensaio atualizado passou usando a mesma partida de nível 54 da R10. A nova saída foi registrada nesta rodada.

Em cópias isoladas, com os chefes a partir dos PV integrais, o piloto esperou a preparação visível e esquivou cerca de 0,30 s antes da liberação. Foram seis respostas: golpe corporal do Ancião, feixe de Vel-Karaum, magia espelhada de Cindrathel, ladainha do Arquivista e garra de Ithryndor nas duas ramificações hostis. Os PV ficaram estáveis até a liberação em cada caso. A medição termina logo após a liberação e não caracteriza projéteis de longo curso nem toda a dificuldade do duelo.

Para verificar os pagamentos sem misturá-los ao desempenho do piloto, outra cópia mantém os inimigos comuns fora do encontro e prepara cada chefe com 1 PV antes do golpe final pelos controles de combate do domínio. O golpe físico no Ancião creditou 9.000 XP (4.500 de base, multiplicador 2 pelo nível), uma escama e a receita meteórica. A descida exigiu tanto a morte como o Fragmento da Vida, e a revisita não repetiu o crédito. As provas verificaram a ordem dos três chefes, o retorno após derrota preservando o próximo chefe, a memória do espelho, o HUD do Arquivista, a integração da Esperança e as três decisões da Fonte. Cada decisão concedeu seu ponto uma vez e persistiu. As duas ramificações hostis encerraram com o abate de Ithryndor e a aliança encerrou sem esse combate.

Esse ensaio de domínio utiliza posição controlada e golpe de conclusão preparado, portanto não mede vitórias de ponta a ponta a partir de PV integrais. [Dados das seis respostas e dos pagamentos](marcos-95-101.json).

[Percurso e valores](percurso.json) · [Captura da Fonte após recarga](fonte.webp) · [Cópia da partida ao final](checkpoint.json)
