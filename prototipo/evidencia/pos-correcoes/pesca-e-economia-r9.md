# Pesca, Sael e comércio pós-75

O Chromium partiu de cópias do encerramento da R8. Cada prova usou o slot de teste. A campanha principal continuou em paralelo.

| Prova | Resultado |
|---|---|
| Lago da fazenda, outono chuvoso, dia 407 | Quatro lançamentos renderam três peixes comuns e uma truta-âmbar. A primeira fisgada manteve a espécie após fechar e retomar a partida antes de recolher. |
| Peixaria, dois dias | Sael recebeu a truta-âmbar no dia 407 e um peixe comum no dia 408. A afinidade foi de 0 a 7 e depois a 14. Cada conversa deu um ponto e cada presente deu seis. A recarga preservou a trava de um presente por dia. |
| Cozinha da fazenda | Mesmo com peixes na mochila, a receita antes exigia perca do rio. Agora prioriza a espécie disponível de menor valor. Um peixe comum virou uma porção de peixe grelhado, preservada após recarga. O sashimi continua com requisito próprio. |
| Comércio na campanha pós-75 | A campanha chegou da R8 com 103 fragmentos corrompidos. Antes Mella oferecia 108 por unidade e a caixa de remessas aceitava o material. Após a correção, a venda comum e a remessa excluem o fragmento. Guardar uma unidade no baú, recarregar e retirá-la restaurou os 103, com as mesmas 424 moedas. |
| Controles de negociação | O teste de transações vende a pedra negra estabilizada por 200 na barraca licenciada. Remessas legadas devolvem os objetos restritos pelas Entregas. O Fruto de Mana, Água Viva e Lágrima da Deusa também ficam fora do comércio comum de acordo com o catálogo e as regras econômicas. O canal especial de Finan não foi exercitado. |

A resolução da pesca agora usa a semente do mundo, o dia, o ponto e o número do lançamento, como no `FishingCatchResolver`. Na versão anterior, duas cópias da mesma fisgada entregaram espécies diferentes ao variar apenas o RNG global. O teste isolado também cobre a recuperação de saves de pesca antigos.

Os arquivos [percurso de Sael](sael-r9.json), [captura anterior](sael-r9-antes.json), [contraprova do comércio](fragmentos-comercio-r9.json) e [balanço por andar da rodada principal](economia-rota-liga-r9.json) registram os dados. A fabricação de uma segunda armadura bromeciana em R9 consumiu cinco das 81 ligas trazidas da R8.
