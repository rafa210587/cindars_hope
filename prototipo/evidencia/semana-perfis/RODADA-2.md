# Primeira semana · segunda rodada

O explorador que prioriza as escadas consegue chegar à barreira do andar 20 na primeira semana. O jogador que ajuda Dagna pode preservar a progressão da campanha sem abrir mão da recompensa. Os cinco mundos repetiram as duas situações.

## Resultado das 15 partidas principais

| Ao despertar no dia 8 | Altruísta | Oportunista | Explorador |
|---|---:|---:|---:|
| Ouro, incluindo as remessas da noite | 435–437 | 476–478 | 324–338 |
| Nível | 3 | 2 | 7 |
| Andar mais fundo visitado | 1 | 1 | 12–14 |
| Abates do agente | 2 | 2 | 32–36 |
| Missões principais concluídas | 3 | 3 | 5 |
| Pedidos pessoais concluídos | 4 | 1 | 0 |
| Moradores com amizade positiva, incluindo efeitos indiretos | 10 | 5 | 4 |
| Dia da entrega a Maelor | 7 | 3 | 3 |
| Textos distintos em conversas básicas | 18 de 53 | 7 de 11 | 5 de 5 ou 6 de 6 |

O ouro mede dinheiro disponível. Não inclui o valor da mochila. A [rodada anterior](README.md) já mostrava essa divisão de vantagens. O explorador atingiu 13–15 andares na primeira amostra e 12–14 na segunda. Os roteiros não tentam maximizar a renda por hora.

## O que mudou nas 30 partidas de controle

### 1. Escadas e ritmo da campanha — prioridade alta

O roteiro comum tenta descer após duas lutas sem guardião pendente. O alternativo tenta após uma. Ambos têm até oito ações de luta ou descida por dia e usam a mesma estratégia de combate. O primeiro terminou no nível 7 em todos os mundos. O segundo terminou no 8, com 19–20 abates, e chegou ao andar 19 em todos eles.

| Mundo | Andar usual | Andar sem reparar | Primeiro dia no 19 pela rota curta | Dias até o dia 29 |
|---|---:|---:|---:|---:|
| 17 | 14 | 10 | 7 | 22 |
| 108 | 14 | 12 | 7 | 22 |
| 257 | 12 | 12 | 5 | 24 |
| 512 | 13 | 12 | 6 | 23 |
| 863 | 13 | 11 | 7 | 22 |

A trava de calendário funcionou em todas as tentativas de descida do dia 7 nessa rota. A descoberta de novos andares concede experiência em [aventura.js](../../aventura.js#L3543). A comparação não isola a contribuição desse bônus para o nível final. Antes de alterar a experiência ou o intervalo de uma estação, simular até o dia 29 e registrar os dias em que o jogador encontra uma meta nova na faixa já aberta. Testar essa rota na câmera jogável, onde achar a saída e evitar inimigos leva tempo.

Sem reparo, as cinco espadas terminaram com integridade zero. A manutenção da rota comum custou 27–30 moedas. No mundo 257, mesmo com a espada reparada, o explorador recuou de um arqueiro com 33 de vida. Não atribuir toda interrupção ao equipamento.

### 2. Falas de primeiro encontro — prioridade alta

O altruísta ouviu a apresentação de Pip em cinco dias de cada partida. A contagem de 18 textos em 53 interações considera apenas a ação básica de conversar, excluindo as respostas próprias de histórias e missões. Priorizar saudações que reconheçam a entrega anterior. Conferir com o pedido aceito, concluído e após recarregar.

### 3. Oito pedras para Dagna, cinco para Maelor — prioridade alta

| Estratégia do altruísta | Dagna | Maelor | Ouro final |
|---|---:|---:|---:|
| Entregar assim que possível | Dia 3 | Dia 7 | 435–437 |
| Reservar para a campanha e continuar extraindo | Dia 7 | Dia 3 | 435–437 |
| Entregar e comprar cinco pedras | Dia 3 | Dia 3 | 420–422 |

A coleta continuou até o segundo pedido na rota de reserva. Exibir o saldo após a entrega e, se o jogador já conhece os dois pedidos, a disputa pelas pedras. A loja e a reposição são alternativas viáveis.

### 4. Pip e liberdade de escolha — manter

Em cada um dos dois roteiros sociais testei a leitura e a devolução da ficha. A escolha não mudou o ouro final dentro do mesmo roteiro. Devolver sem ler terminou com confiança 17 e ressentimento 0. Ler terminou com confiança 0 e ressentimento 20. A renda maior do oportunista veio da rotina comercial. A simulação não atribui vantagem financeira à indiscrição.

### 5. Festival e persistência — manter

Todas as 45 partidas concluíram o Plantio com cinco canteiros ainda secos, regaram em seguida e fizeram a oração de Alihana. O objetivo exige plantar. Foram 315 ciclos de salvamento e recarga com verificação dos indicadores do dia seguinte. Nenhum dos roteiros sofreu derrota.

## Reprodução e limites

- Base 09fe476d com alterações locais do protótipo. Rodar `node prototipo/testes/semana-perfis.cjs --repetir` na raiz. O [simulador](../../testes/semana-perfis.cjs) mantém a amostra anterior separada. [Diários da segunda rodada](rodada-2.json) incluem horários, ações, mensagens, inventário inicial e indicadores. Estados finais locais em `Library/semana-perfis/rodada-2`.
- Cinco sementes, três perfis principais e seis variações por mundo. O altruísta lê a ficha, compra pedras ou reserva a entrega. O oportunista devolve a ficha fechada. O explorador dispensa a manutenção ou busca a saída mais cedo. Cada variação é uma partida separada.
- Mesma partida inicial em termos de nível, recursos e equipamento, com 100 moedas e espada de ferro. Os sorteios podem divergir conforme as ações. O agente consulta rotinas, aproxima os atores e estima tempos de deslocamento. Os intervalos livres são pulados. Não houve minutos de jogo manual. A velocidade de progressão é uma hipótese para validar em jogo, especialmente perto do andar 19.
- Passaram 179 testes focados de primeira semana, ritmo, rotinas e histórias. A rodada alterou somente o simulador e a documentação de evidências.
