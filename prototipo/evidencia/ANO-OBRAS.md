# Quatro estações investindo na fazenda

[Diário dos 112 dias](ano-obras.json) · [Automação no fim da campanha](ano-obras-automacao.webp) · [Conferência dos saldos](../testes/balanco-obras.cjs)

## Como foi jogado

Campanha automatizada no Chrome, em perfil isolado. Começou com 100 ouros e cinco rações. O teste usou os botões, o teclado, a caminhada até os pontos do mapa e gestos no terreno. Fez 11 idas ao mercado pela estrada, com retorno a pé. Não usou viagem rápida, teleporte, dinheiro extra ou edição de atributos. O relógio de teste entrega quadros de 400 ms. Os horários são do jogo, com pausa nos menus. A campanha foi retomada pelo último save completo ao corrigir o roteiro, inclusive nas mudanças de ala. A estratégia de compras foi adaptada ao longo da partida. Sementes encontradas e clima podem variar em outra execução.

O teste comprou a ração para isolar o consumo dos dispensadores. A [campanha anterior](ANO-PASTO.md) cobre pasto e produção própria. Madeira e pedra vieram da fazenda. A ferraria forneceu os minérios nos preços completos. O diário confere o saldo após a remessa e a refeição de cada animal. O vigor mínimo vem de amostras entre ações. A instrumentação do gasto acumulado e dos aspersores foi ampliada ao longo do ano, então as primeiras linhas têm menos detalhes.

| Estação | Remessas | Saídas | Saldo final | Vendas da estufa | Regas automáticas | Recargas | Vigor mínimo | Fim mediano |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Semeio | 4.552 | 4.477 | 175 | 0 | 0 | 32 | 30 | 11h05 |
| Brasa | 13.677 | 12.839 | 1.013 | 516 | 4 | 23 | 2 | 11h30 |
| Véu | 20.861 | 19.810 | 2.064 | 5.239 | 181 | 23 | 1 | 12h20 |
| Gelo | 21.646 | 16.236 | 7.474 | 8.728 | 459 | 27 | 0 | 14h20 |

As remessas somaram 60.736 e as saídas, 53.362. A diferença foi de 7.374. O saldo final não inclui valor de revenda de construções, plantas ou estoque. O jogador voltou para dormir às 20h00 no dia mais longo, com mercado. O vigor zerou nos dias 95, 106 e 107. Houve uma rega recusada no dia 107, no canteiro de índice 23. O plantio da ala leste levou duas jornadas. O pico foi de 46 culturas simultâneas. Nos cinco últimos dias, o mínimo foi 46 de vigor e o término mais tarde foi às 15h40.

## Construções, custo e retorno

Os dias são absolutos, do pedido até a entrega. M indica madeira e P indica pedra. A venda dos animais remunera toda a cadeia. Para um plantel fixo de quatro galinhas, duas vacas, duas cabras e duas ovelhas, as vagas adicionais não geraram receita.

| Obra | Dias | Ouro | Materiais | Benefício observado |
|---|---|---:|---|---|
| Galinheiro I | 5–7 | 250 | 12 M | Quatro galinhas, 7.218 em ovos no ano |
| Expansão | 16–18 | 400 | 16 M | Quatro canteiros a mais, 100 por vaga. Receita externa agregada |
| Celeiro I | 22–25 | 650 | 24 M | Seis animais, 21.627 em leites e lã |
| Galinheiro II | 39–42 | 620 | 22 M, 6 P | Oito vagas e acesso ao III |
| Estufa I | 46–51 | 2.800 | 60 M | Primeiros oito canteiros, cerca de 9.792 em vendas |
| Celeiro II | 56–60 | 1.300 | 40 M, 16 P | Dez vagas e acesso ao III |
| Galinheiro III | 62–66 | 1.500 | 42 M, 16 P | 188 tratos automáticos, 188 coletas em 47 lotes |
| Celeiro III | 67–72 | 3.200 | 70 M, 30 P | 246 tratos automáticos, 154 coletas em 41 lotes |
| Estufa II | 75–80 | 4.100 | 72 M, 24 P | Oito canteiros novos, cerca de 4.691 em vendas |
| Estufa III | 99–106 | 8.400 | 96 M, 48 P | Dezesseis novos, nenhuma uva madura até o dia 112 |

O rebanho gerou 28.845. Descontando 6.930 de ração, 5.220 de manutenção, 1.560 de adoções e 7.520 dos abrigos, sobraram 7.615 antes de avaliar materiais e trabalho. Foram 1.640 rações compradas, 1.632 consumidas e 13 restantes com as cinco iniciais. Os dez animais consumiram 18 por dia e custaram mais 60 de manutenção. Os dispensadores pouparam 434 ações de alimentação de um vigor cada. A coleta conjunta evitou 254 comandos individuais líquidos. A automação não cria alimento nem aumenta a produção por animal.

A estufa gerou 14.483 em vendas. A divisão usa o preço médio recebido por item na remessa do dia. Até o dia 90, a atribuição por ala é estimada pelas plantas presentes e pelos ciclos. A ala oeste começou com seis pimentas e duas uvas. Nas colheitas simultâneas de 24 pimentas dos dias 84, 87 e 90, atribuí 12 à ala oeste. A partir do dia 91 há contagem por sala. A entrada passou de 2.800 mais 102 em sementes a preço de reposição no dia 70, e cobriu também o aspersor de 850 no dia 75. A oeste cobriu a obra e as sementes, mas ainda faltavam cerca de 371 para cobrir também o aspersor. A leste recebeu 16 videiras nos dias 106 e 107. O prazo restante foi insuficiente para medir a primeira safra. A estufa completa e seus aspersores custaram 20.360, ainda 5.877 acima das vendas antes das sementes.

## Ferramentas e irrigação

| Compra | Pedido | Ouro | Retorno durante o uso |
|---|---:|---:|---|
| Regador de cobre | 12 | 220 | 5 → 10 cargas, 219 regas individuais e 22 recargas |
| Regador de ferro | 36 | 540 | 10 → 20, 196 regas e 12 recargas |
| Regador de aço | 51 | 1.260 | 20 → 35, 477 regas e 29 recargas |
| Regador de cristal | 84 | 2.860 | 35 → 50, 438 regas e 25 recargas |
| Machado de cobre | 35 | 220 | 6 árvores, 30 de vigor, economia de 6 frente ao inicial |
| Machado de ferro | 54 | 540 | 12 árvores, 48 de vigor, economia de 24 |
| Machado de aço | 81 | 1.260 | 12 árvores, 36 de vigor, economia de 36 |
| Enxada de cobre | 53 | 220 | Cinco gestos de três células, 35 de vigor contra 45 individualmente |
| Bomba e dois canais | 50 | 740 | Alimentaram os dois aspersores externos sem recarga manual |
| Aspersor simples | 50 | 300 | Uma célula alcançada na borda dos canteiros iniciais |
| Ferro na entrada | 59 | 850 | Oito alvos internos, exigiu recarga manual |
| Ferro externo | 77 | 850 | Três alvos, dois novos, 61 regas registradas |
| Ferro na ala oeste | 80 | 850 | 175 regas registradas |
| Arcano na ala leste | 106 | 3.360 | 91 regas em seis manhãs, cobriu a sala inteira |

A capacidade inicial de cinco cargas exigiu 17 recargas para 90 regas. Houve 1.420 regas individuais e 644 automáticas. As recargas incluem água transferida aos aspersores. O tamanho da lavoura variou, portanto não se pode atribuir toda a diferença de viagens à ferramenta. As regas individuais mais transferências só passaram de 35 cargas diárias nos últimos sete dias de uso do cristal. A economia dos machados compara cortes de árvores com o custo inicial de seis, sem incluir a lenha avulsa. O teste usou o menu para regar. Não mediu a rega carregada, a enxada acima de cobre ou o machado de cristal.

## Ajustes e decisão

Mantive os preços. Até a ala oeste, o regador de aço cobriu a demanda diária observada. A maior economia de vigor veio dos abrigos e da irrigação. A terceira ala pode ser financiada no ano inicial, mas o retorno depende do ano seguinte nessa rota. Para terminar o primeiro ano com caixa, vale adiar a ala leste e o arcano. Para abrir a ala cedo, é melhor coletar pedra com regularidade e reservar o dia da entrega para o plantio.

A ferraria agora compara os níveis, cada aspersor informa quantos alvos novos acrescenta e os abrigos mostram consumo diário, estoque compartilhado e manutenção. A coleta em lote avisa quando falta espaço para os produtos de qualidades diferentes. A auditoria do diário roda com node prototipo/testes/balanco-obras.cjs. A suíte do navegador em Node passou em 1.133 testes. A tela dos abrigos foi verificada no Chrome com uma cópia do save final. Escopo restrito ao protótipo web.
