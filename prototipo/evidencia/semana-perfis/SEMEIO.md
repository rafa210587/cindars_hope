# 28 dias de Semeio no protótipo web

Os três roteiros chegaram às 5h de Brasa 1 nas cinco sementes. Foram 420 viradas de dia com gravação, recarga e conferência do histórico. O festival do dia 7 foi concluído em todas as partidas. No dia 21 os três perfis retiraram o prato e o presente da Caravana. A escolta ficou fora do roteiro.

## Conversas

Cada fração representa textos distintos por ações de conversar. Contamos o texto devolvido por `residents:talk` em português, incluindo ocasiões especiais. A contagem exclui respostas opcionais, como pedir uma pista outra vez. A referência de sete dias usa [a rodada anterior](rodada-2.json) em modo normal. Para o mês, rodamos os mesmos roteiros antes e depois da alteração.

| Perfil | Semente | Semana anterior | Semana nova | Mês anterior | Mês novo | Repetições imediatas no mesmo dia |
|---|---:|---:|---:|---:|---:|---:|
| Altruísta | 17 | 18/53 | 49/53 | 23/189 | 121/189 | 14 |
| Altruísta | 108 | 18/53 | 49/53 | 23/188 | 121/188 | 13 |
| Altruísta | 257 | 18/53 | 49/53 | 23/189 | 121/189 | 14 |
| Altruísta | 512 | 18/53 | 49/53 | 23/188 | 121/188 | 13 |
| Altruísta | 863 | 18/53 | 49/53 | 23/188 | 121/188 | 13 |
| Oportunista | 17 | 7/11 | 11/11 | 12/48 | 36/48 | 0 |
| Oportunista | 108 | 7/11 | 11/11 | 11/45 | 33/45 | 0 |
| Oportunista | 257 | 7/11 | 11/11 | 12/48 | 36/48 | 0 |
| Oportunista | 512 | 7/11 | 11/11 | 11/46 | 34/46 | 0 |
| Oportunista | 863 | 7/11 | 11/11 | 11/47 | 35/47 | 0 |
| Explorador | 17 | 5/5 | 5/5 | 8/34 | 27/34 | 0 |
| Explorador | 108 | 6/6 | 6/6 | 8/34 | 26/34 | 0 |
| Explorador | 257 | 6/6 | 6/6 | 8/35 | 27/35 | 0 |
| Explorador | 512 | 6/6 | 6/6 | 9/34 | 26/34 | 0 |
| Explorador | 863 | 5/5 | 5/5 | 9/35 | 29/35 | 0 |

Comparando cada fala com a anterior do mesmo morador na mesma partida, houve zero repetições imediatas entre dias diferentes. A mesma saudação comum se mantém quando o jogador volta naquele dia. Após esgotar o repertório disponível, frases antigas reaparecem. Na semente 17 o oportunista falou com Pip 28 vezes e recebeu 16 textos distintos. O explorador falou com Corvus 23 vezes e recebeu 16.

## Consequências e prioridades

O resumo final registrado pelo simulador coincidiu com o anterior em cada uma das 15 partidas, incluindo ouro, vínculos monitorados, pedidos, progresso e combate.

| Perfil | Ouro | Nível | Pedidos pessoais concluídos | Missões principais concluídas | Andar máximo |
|---|---:|---:|---:|---:|---:|
| Altruísta | 960–992 | 3 | 5 | 3 | 1 |
| Oportunista | 1.611–1.643 | 2 | 1 | 3 | 1 |
| Explorador | 305–630 | 8–14 | 0 | 5 | 15–19 |

1. **Alta** — Testar uma rota mista. Os dois perfis de cidade ficaram no primeiro andar e precisavam alcançar o quinto. O explorador chegou ao 19º em quatro partidas. Na semente 863 sofreu uma derrota e alcançou o 15º. Falta testar a passagem de ato combinando calendário e profundidade antes de decidir sobre dificuldade.
2. **Média** — Ouvir Pip e Corvus em jogo com atenção às conversas da segunda quinzena. Testar também encontros com moradores fora da rota habitual. Os roteiros falaram com dez moradores ao todo. Os testes isolados verificaram o repertório dos 30.
3. **Média** — Conferir a leitura das falas na tela e o ritmo com deslocamento livre. O simulador usa tempos aproximados e decisões fixas. A diversidade literal não mede naturalidade, nem garante que o texto retornado seja o que aparece quando uma cena tem prioridade.

## Reprodução

Na raiz, execute `node prototipo/testes/semana-perfis.cjs --estacao`. Os [diários](semeio.json) incluem o ID do interlocutor no quinto campo das ações de conversa. Os registros completos e saves ficam em `Library/semana-perfis/semeio/`. O comando atual reproduz a coluna nova. A referência mensal anterior está preservada na tabela.

A semana inicial mantém os roteiros anteriores. A partir do oitavo dia eles repõem a plantação e compram pão quando necessário. As restrições de presença, clima, fragmentos, escolha, laço, memória e recarga têm testes separados em [cotidiano.test.cjs](../../testes/cotidiano.test.cjs).
