# Quanto o ouro protege nos andares 75 a 85?

**O caixa da campanha torna a cura barata, mas uma bolsa com cinco poções pode acabar em menos de um minuto.** Na R34, 100 compras de poção pequena custaram 4.000 moedas, 1,74% das 230.071 iniciais. A campanha começou com 17 unidades, usou 112 e terminou com cinco. A compra teve o mesmo preço em todos os 100 recibos, 40 moedas. O saldo final de 224.520 compraria 5.613 unidades ao longo de sucessivos reabastecimentos.

## Quanto cabe e onde se compra

- A mochila final estava com os 40 espaços ocupados. A pilha com cinco poções ainda comportava outras 94, até 99. Preenchê-la custaria 3.760 moedas e exigiria pelo menos 19 estoques diários de cinco unidades na mesma banca. Uma pilha cheia permite 5.247 PV potenciais de cura neste personagem de 150 PV, descontados na prática o excedente e as doses que o jogador não consegue usar a tempo.
- Os recibos mostram compras em 26 dias do jogo, no máximo cinco por dia. Em cópia isolada, o primeiro lote de cinco custou 200 e a sexta compra foi recusada por esgotamento. A mesma banca devolveu a indicação de local incorreto na caverna. Lojas diferentes têm limites próprios. Retornar e avançar o calendário permite repetir o abastecimento.
- Na incursão 188, os mercadores dos andares 75 e 76 não ofereciam poção de vida. Nos andares visitados 77–80 não havia mercador. A tabela procedural permite sortear duas poções pequenas por 60 moedas como um único lote. Quando essa oferta existe, o mercador cobra novamente por cada compra junto a ele e conserva a oferta nas revisitas. A repetição corresponde ao ponto de compra do mercador previsto para essa versão do jogo.

## Pressão observada em até 90 segundos

As janelas abaixo incluem somente doses aplicadas no mesmo andar e na mesma visita. O intervalo é a distância entre a primeira e a última dose dentro da janela móvel, em tempo ativo registrado pela campanha. O ganho líquido observado pode incluir dano simultâneo.

| Rodada e andar | Doses | Entre primeira e última | Estoque inicial → final | PV líquidos observados |
|---|---:|---:|---:|---:|
| R30, 85 | 16 | 31,2 s | 16 → 0 | 704 |
| R31, 81 | 15 | 78,3 s | 16 → 1 | 607 |
| R32, 85 | 18 | 58,3 s | 18 → 0 | 779 |
| R33, 75 | 18 | 77,0 s | 18 → 0 | 747 |
| R34, 78 | 11 | 53,7 s | 15 → 4 | 583 |

Essas rodadas não registraram uso nos andares 82–84. A conclusão de pressão se apoia nos andares observados. As réplicas anteriores do andar 80 reforçam a importância da composição do encontro. Com um guardião já ferido, cinco poções no save foram suficientes para vencer as seis tentativas com zero ou uma dose cada. Com o guardião a 550 PV e sete acompanhantes, 12 doses orgânicas resultaram em cinco derrotas e uma sobrevivência até o limite de 90 s, sem vitória.

## Regra de consumo

A poção pequena restaura 35% dos PV máximos, arredondados para 53 neste personagem. O teto é a vida máxima. Com vida cheia, sem item ou após derrota, a ação é recusada. O catálogo especifica recarga para a poção de vigor e não especifica recarga para as de vida. No teste anterior do Chromium, duas doses de vida funcionaram com 30,5 ms entre os cliques e o combate pausado na mochila. O atalho também funciona no combate ativo.

O custo e o consumo observados da poção pequena no protótipo correspondem ao catálogo. O risco de balanceamento está na combinação de ouro abundante, 99 doses por pilha e consumo sem intervalo. O limite diário da banca restringe o abastecimento; a quantidade carregada limita a luta. Esta análise reutilizou as partidas, o teste do andar 80 e uma simulação local da loja. Não iniciou campanha nem alterou valores ou regras. [Medições](medidas.json) · [Réplicas do andar 80](../cura/resultado.md) · [Controle de consumo no Chromium e diferença identificada no Unity](../../campanha-45-r28/provisoes/resultado.md)
