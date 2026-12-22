# Espada da R6 e próxima liga

A campanha R6 terminou no andar 65 com 141 moedas, a espada de aço empunhada e o exemplar de mithril no arsenal com integridade 2/100. Numa cópia integral, a comparação mostrou que a troca para mithril elevava dano leve de 51 para 52 e pesado de 89 para 91, com vigor por ataque de 8 para 7. A troca e a volta ao aço sobreviveram à recarga.

No balcão de armas, o reparo custava 157 moedas. A indicação de ouro insuficiente escondia tanto o preço como o valor faltante. Agora o jogador vê a cotação e que faltam 16. Vender três minérios de ferro por 27 elevou o saldo a 168. O reparo cobrou exatamente 157 e restaurou o mesmo exemplar a 100/100. A comparação passou a usar os nomes portugueses dos equipamentos.

O mercado vende itens da mochila e a opção Guardar no baú também parte da mochila. A espada não apareceu como vendável enquanto empunhada nem quando a troca a devolveu ao arsenal. O navegador oferece remoção de acessórios para a mochila, mas não de uma arma do arsenal. No controle isolado, recolocamos o mesmo exemplar **já reparado** na mochila e obtivemos 384 moedas na venda, confirmadas após recarregar. Este valor é a cotação de uma espada reparada no balcão de armas. O caminho da campanha não comprovou uma venda de arma desgastada.

O contrato de equipamento do Unity associa a integridade a um ItemInstanceId. O protótipo mantém a integridade por tipo de arma no arsenal e armazena quantidades por ID na mochila e no baú. Para completar a transferência, é preciso preservar origem, integridade atual e máxima entre arsenal, mochila e baú, inclusive quando dois exemplares iguais têm desgastes diferentes. O teste não adotou desconto por desgaste ou preço de revenda de um exemplar avariado.

Na largada para a liga bromeciana, a campanha já carregava 81 unidades, suficientes para dezesseis receitas de cinco. O balcão cotou 54 moedas por unidade — 270 pelo lote de cinco. Martelo, escudo, armadura e lança usam cinco unidades e exigem a derrota do guardião 75. O fluxo da R7 está registrado no arquivo de economia da rota com checkpoints amostrados e transações separadas.

- Evidências de interface: `reparo-r7-antes.json` e `reparo-r7.json`.
- Economia da campanha: `economia-rota-liga-r7.json`.
- Contratos: `.specs/implementados/spec_equipment_durability_environment_loot_runtime.md` e `.specs/implementados/04_spec_ui_shop_buy_sell_runtime.md`.

Em controle separado, habilitamos apenas a receita bromeciana na cópia do fim da R6. Os 81 materiais vieram da campanha. O martelo consumiu cinco unidades (81 para 76), zero moedas e resistiu à recarga antes da coleta. No mesmo balcão, os cinco ingredientes renderiam 270 e o martelo efetivamente vendido rendeu 456, um ganho de 186 pela fabricação. O desbloqueio do 75 não foi obtido nesse controle. Evidência: forja-liga-venda-r7-liga-controle.json.

A R7 jogou 45 minutos, teve máximo 74, perdeu a run 16 e encerrou na run 17, andar 72, sem a receita do 75. Das 81 ligas iniciais, terminou com 86. Foram 6.027 moedas em vendas; 4.620 em compras mais 35 no arco; 1.018 em sete reparos de mithril, 29 nos reparos de aço e 29 nos reparos do arco; recuperação líquida de Anya de 50. Saldo inicial 141, variação +246, final 387, sem diferença entre ledger e save. A integridade da espada de mithril terminou em 100/100.
