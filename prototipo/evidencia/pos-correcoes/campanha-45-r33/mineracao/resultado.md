# Cristal arcano do andar 63 até a caixa de remessas

Parti do save final da R32, dia 1.776, com a picareta de grau 5 e a mochila cheia. No Chromium, caminhei até a jazida de cristal arcano `187-63-n11`, que tinha cinco golpes de resistência. Reabri a partida quando restavam três golpes e o progresso se manteve. O personagem chegou ao veio com 117 PV e voltou à fazenda com 111 PV.

**Problema reproduzido.** Com um golpe restante, a interface oferecia a extração. Ao clicar, a transação recusava a recompensa por falta de espaço. A jazida continuava com um golpe. A mochila continha 495 pedras em cinco pilhas completas e nenhum cristal.

**Após a correção.** O botão do último golpe explicou a falta de espaço antes de aceitar a ação. Consumir uma sopa liberou uma vaga. O golpe continuou bloqueado porque a recompensa incluía cristal e pedra. Descartei uma única semente de trigo comum nesta cópia, abrindo a segunda vaga. O mesmo veio liberou um cristal, uma pedra e cinco XP. O botão respeita as reservas de espaço da mochila e usa as mesmas quantidades e regras de empilhamento da entrega.

Recarreguei a partida com o veio esgotado, saí pela passagem à superfície e despachei o cristal. A caixa mostrou 60 moedas e pagou exatamente 60 no dia 1.777. O saldo foi de 232.720 a 232.780. Outra recarga conservou o saldo e a jazida esgotada. O minério veio da jazida desta partida. Os 67 testes de aventura, mochila, estado e minério passaram.

Em `percurso.json` constam os golpes, a ocupação da mochila, o pagamento e as recargas. As capturas `mochila-cheia.webp` e `jazida.webp` mostram o bloqueio e a extração. Tempo paralelo excluído da duração da campanha principal.
