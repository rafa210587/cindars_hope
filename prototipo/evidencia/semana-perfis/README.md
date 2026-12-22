# Primeira semana em Cindar’s Hope

[Transição para Brasa com quatro perfis, resgate e mineração](BRASA.md)

[Simulação de 28 dias e comparação das conversas antes e depois da revisão](SEMEIO.md)

[Segunda rodada com cinco novos mundos, reserva de pedras e rota curta na caverna](RODADA-2.md)

**Principal conclusão** — Os três roteiros avançam e têm vantagens diferentes. O maior atrito aparece quando o jogador tenta ajudar muita gente. A rotina de conversas se repete e dois pedidos competem pelas mesmas pedras. Já existe uma saída barata no comércio.

## Checkpoints

| Verificação | Altruísta | Oportunista | Explorador |
|---|---:|---:|---:|
| Ouro ao despertar no dia 8 | 435 | 476 | 327–333 |
| Nível | 3 | 2 | 7–9 |
| Maior andar visitado | 1 | 1 | 13–15 |
| Abates confirmados pelo agente de luta | 2 | 2 | 34–40 |
| Recuos do agente | 0 | 0 | 1–3 |
| Derrotas | 0 | 0 | 0 |
| Missões principais concluídas | 3 | 3 | 5 |
| Pedidos pessoais concluídos | 4 | 1 | 0 |
| Moradores com amizade positiva | 10 | 5 | 4 |
| Registros Perdidos entregue | Dia 7 | Dia 3 | Dia 3 |
| Festival do Plantio e oração de Alihana | Sim | Sim | Sim |

São intervalos observados nos mundos 192, 73 e 401. O ouro inclui remessas liquidadas na madrugada, sem avaliar itens guardados ou equipamento. A amizade pode vir de repercussões indiretas. O andar máximo indica chegada, sem exigir limpar o piso.

## Diário comparado do mundo 192

| Dia | Altruísta | Oportunista | Explorador |
|---|---|---|---|
| 1 | Devolve a ficha de Pip, pergunta pelo pote de Renko e inventa um verso com Liora. Fecha com 223 de ouro. | Lê a ficha, compra uma semente e despacha madeira. Acorda com 140. | Visita Corvus e chega ao andar 3. |
| 2 | Acompanha Pip e faz a mímica com Liora. | Segura a mochila de Pip. | Alcança o andar 5. Os três concluíram A Fonte Adormecida. |
| 3 | Entrega oito pedras a Dagna e chega a Maelor sem nenhuma. | Entrega cinco pedras e recebe 40 de ouro. | Entrega as pedras e chega ao andar 7. |
| 4 | Visita a caverna e despacha a primeira colheita. | Também visita o primeiro andar. A remessa rende 132. | Conclui O Eco da Água, chega ao andar 9. |
| 5 | Quatro pedras de cinco. Dagna já recebeu o material. | Acorda com 412 após a remessa. | Conclui O Guardião da Água. Chega ao 11 com a espada quebrada. |
| 6 | Ainda falta uma pedra. | Continua lucrando com madeira. A missão pede o andar 5. | Repara a espada por 30. Chega ao 13. O próximo fragmento exige o andar 20 e o dia 29. |
| 7 | Volta aos afloramentos e consegue entregar a Maelor. | Completa o festival, recebe a última remessa ao amanhecer. | Chega ao 15. Os três plantaram e fizeram a oração na fazenda. |

## O que ajustar, em ordem de importância

1. **Alta · Repetição nas conversas.** Em cada mundo, 53 ações básicas de conversa do altruísta produziram 18 textos distintos. A apresentação de Pip apareceu em cinco dias, inclusive depois da entrega. A contagem exclui opções de história, escolhas e pistas extras. Fazer o cumprimento reconhecer o encontro anterior, o pedido em andamento e a última atitude. Testar os dias 2 a 7 com e sem pedido entregue. Não repetir apresentação de primeiro contato.
2. **Alta · Disputa pelas pedras.** As duas rochas fornecem quatro pedras por ciclo. Quem entregou oito para Dagna no dia 3 chegou a 0/5 para Maelor, 4/5 no dia 5 e concluiu no dia 7. Em três repetições, comprar cinco pedras na loja de Dagna no dia 3 custou 15 e permitiu concluir naquela noite. Mostrar a quantidade que vai sobrar, mencionar a loja ou a data de reposição. Manter a liberdade de entregar e evitar revelar uma missão ainda desconhecida.
3. **Alta · Desgaste na exploração.** Sem reparo, o agente terminou com integridade zero nos três mundos e parou nos andares 11, 12 e 12. Com uma visita à ferraria por 30, 27 e 30 moedas, chegou ao 15, 15 e 13. Conferir na interface se a volta à mina comunica o desgaste e aponta para a ferraria. A simulação não avalia se o aviso existente é perceptível. Não há evidência suficiente para reduzir o custo.
4. **Média · Ritmo da exploração.** Cinco missões principais e até 15 andares na primeira semana. Conferir se o intervalo até o dia 29 tem objetivos atraentes em uma estação completa antes de mudar a trava. O agente sabe onde estão os inimigos e as escadas.
5. **Média · Festival e calendário.** As 18 partidas receberam 40 de ouro com cinco canteiros ainda secos e regaram depois. O objetivo pede plantar, por isso a entrega é coerente. Verificar se vale lembrar da rega na despedida. A oração foi aceita nos três perfis.
6. **Manter · Liberdade de escolha.** No controle do altruísta, trocar apenas a leitura da ficha de Pip preservou os 33 de recompensa e os 435 finais. Devolver sem ler terminou com confiança 17 e ressentimento 0. Ler terminou com confiança 0 e ressentimento 20. A relação mudou sem invalidar a rota. A diferença financeira entre os perfis veio do conjunto de ações, principalmente das remessas.

## Método e limites

Protótipo web, base Git 09fe476d com as alterações locais de moradores. [Roteiro reproduzível](../../testes/semana-perfis.cjs) e [18 diários em JSON](partidas.json). Cada registro contém horários da execução, mundo, perfil, ações, retornos, variações de ouro, estado diário e despertar. O diário consolidado omite a navegação entre canteiros. O simulador grava os diários integrais e os saves finais em Library/semana-perfis, fora dos saves do jogador.

Comando na raiz do projeto — `node prototipo/testes/semana-perfis.cjs`. O comando sem argumentos recria os três mundos. A execução usa o motor do jogo, a estratégia de guerreiro equilibrado do laboratório e partidas novas com 100 moedas, espada de ferro, quatro sementes de trigo, duas de cenoura, um adubo e cinco rações. Nenhum recurso, nível, amizade ou missão foi injetado. Foram nove partidas principais e nove controles, com 126 ciclos de salvar, carregar e comparar os indicadores após o sono.

- Rotina comum das 8h até aproximadamente 21h, leitura da carta, missões principais, coleta de pedras, colheita, festival e oração. Cada dia termina na cama. A medição para ao despertar no dia 8.
- Altruísta planta três canteiros, procura moradores, aceita tarefas e volta à noite. Oportunista planta sete, comercializa colheitas e madeira, e lê a ficha. Ambos fazem uma incursão curta no dia 4. Explorador planta um canteiro e tenta até oito ações de combate ou descida por dia, priorizando escadas após duas lutas e treinando com os pontos disponíveis.
- Controles separados repetem o altruísta lendo a ficha, o altruísta comprando pedras e o explorador sem consertar. A mesma semente inicial permite comparar rotas. A sequência de sorteios pode divergir com as ações.
- Sem teclado, câmera ou tempo humano. O simulador abrevia aproximações e deslocamentos, consulta as rotinas e avança o relógio com custos estimados por atividade. O tempo livre até o próximo compromisso é pulado. Não mede dificuldade de orientação, eficiência máxima, facilidade de descobrir pistas, diversão ou tempo real até concluir a semana. A rota oportunista representa interesse econômico e uma escolha indiscreta. Não testa ainda todos os caminhos de exploração de terceiros.
- Mais 179 testes passaram em primeira-semana, ritmo-campanha, rotinas-cidade e historias-vaalara. Nenhuma mudança de balanceamento aplicada.
