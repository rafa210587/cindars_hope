## Reteste das correções de equipamento e habilidades

O percurso de compra começou com os 100 ouros de uma campanha nova. Na banca de armas, o Arco básico custou 35 e o feixe de dez flechas de madeira custou 20. O personagem ficou com 45 ouros. Ao equipar uma flecha, nove ficaram na mochila e uma na aljava. Depois de nove tiros, salvei com a última flecha equipada, recarreguei e disparei. O disparo seguinte preservou o vigor. Retirar a munição esgotada manteve a mochila vazia. A chegada à cidade foi preparada no teste de domínio. [Teste reproduzível](../../testes/preparo-expedicao.test.cjs)

| Contrato | Resultado observado |
|---|---|
| Arsenal e armadura | O comando de compra direta para a espada de pedra negra preservou o saldo. A prata apareceu em Brumdar após a terceira missão pessoal. A armadura de couro da banca concedeu 6 de proteção. A variante Q2 da armadura de pedra negra superou a defesa base. |
| Munição e custo | A rajada exigiu arco e três flechas do mesmo tipo. Uma tentativa com duas flechas preservou vigor e munição. A soltura em terreno vazio gastou as três. |
| Alquimia | Um projétil de dano 24 de fogo ou gelo causou 12 sob a poção correspondente e voltou a causar 24 após o efeito. O antídoto consumiu uma dose quando o jogador estava envenenado. O óleo ficou associado à arma revestida por 180 segundos. |
| Cozinha | A sopa de moonbean recuperou 45 de fome e 20 de mana. O tônico elevou o limite de mana de 100 para 130. A expiração do benefício após 24 horas da campanha sobreviveu à serialização. |
| Varinhas | A varinha de gelo gastou cinco de mana e a última carga. A próxima tentativa foi recusada. O descanso recarregou a mesma arma. |
| Investimentos | Rações Reduzidas na terceira patente reduziu em 30% a perda de fome, com a mesma fadiga diurna. O Kit de Emergência preservou a carga perto de uma criatura, e em segurança reduziu a fadiga e devolveu vigor. |
| Catálogo de habilidades | A bancada percorreu 66 nós e dez magias. Conseguiu comprar os 66 nós pelos pré-requisitos da árvore. As 31 habilidades ativas e dez magias produziram o evento visual de sua ação. Para as habilidades com patente, a planilha registra os dois extremos. |
| Mochila Ordenada | Um ponto após Mãos Rápidas libera reserva de espaço por item e um conjunto de seis atalhos. A reserva permanece após esgotar a pilha e ao recarregar a campanha. |
| Nós retirados | A spec Fable 70 removeu Rolamento de Emergência e Mecanismo de Campo da árvore. A migração do protótipo libera seus encaixes e devolve uma vez os pontos desses dois IDs. A esquiva continua em seu comando próprio. |

A bancada fornece nível, materiais, alvo e cargas conforme a ação. O valor de dano depende do inimigo. O teste de resistência usa projéteis hostis iguais para isolar a redução. A combinação de quatro óleos com 178 espécies e a aquisição orgânica dos 316 itens seguem sem medição exaustiva. [Matriz das 76 fichas](habilidades-reteste.csv) · [Rotina da matriz](habilidades-verificar.cjs)
