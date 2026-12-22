# Da última semana de Semeio a Brasa 14

## Revisão narrativa posterior ao playtest

O diagnóstico abaixo registra a versão anterior. A [repetição dos 20 roteiros](virada.json) cobre falas de Semeio 22 a Brasa 14. Nas oito partidas que integraram a Água, Corvus reconheceu o feito e Thalindra indicou as galerias de gelo no capítulo seguinte. Nas doze restantes nenhuma dessas duas falas apareceu. O momento das vitórias, a conclusão da missão, ouro, nível, derrotas e pedidos concluídos coincidiram com a referência.

Os roteiros encontraram nove interlocutores nessa janela. Os testes isolados cobrem as duas semanas da virada para os 29 moradores elegíveis e a ausência de Nymirian. A visita de Corvus com um pedido pessoal pendente foi preparada à parte no navegador. A fala coube nas larguras de 390 e 1280 pixels e a escolha das velas persistiu. O teste não mede a leitura de todas as falas pelo jogador.

```powershell
node prototipo/testes/transicao-brasa.cjs --virada
node --test prototipo/testes/virada-brasa.test.cjs
node prototipo/testes/navegador.cjs --cenas-corvus --virada
node prototipo/testes/navegador.cjs --cenas-corvus
```

## Diagnóstico original

**O ritmo do perfil misto funcionou em quatro das cinco sementes.** Nessas partidas a espera no andar 19 durou de dois a seis dias até a abertura. Para o explorador foram 16 a 18 dias. Manteria o requisito de uma estação e testaria o que o jogador descobre e pode fazer durante essa espera.

## Roteiros e resultados

Foram 20 partidas novas do protótipo web, com cinco sementes por perfil e 42 dias por partida. As 15 rotas antigas reproduziram o resumo de estado da manhã de Brasa 1 registrado em [Semeio](SEMEIO.md). A cada noite o simulador salvou, recarregou e comparou o estado monitorado e o histórico das conversas.

| Perfil | Visitas à caverna | Pico em Semeio | Pico até Brasa 14 | Missão da Água | Ouro na manhã seguinte |
|---|---:|---:|---:|---|---:|
| Altruísta | 1 | 1 | 1 | 0/5 | 1.023–1.053 |
| Oportunista | 1 | 1 | 1 | 0/5 | 2.119–2.149 |
| Explorador | 42 | 15–19 | 15–25 | 4/5 em Brasa 1 | 27–685 |
| Misto | 18 | 9–19 | 9–25 | 4/5 em Brasa 2–4 | 573–1.197 |

Os dois perfis urbanos só exploram no dia 4 e param diante do requisito do andar 5. Isso decorre do roteiro. A amostra não demonstra que jogadores urbanos recusariam uma expedição sugerida pela história.

O misto mantém uma meta de três canteiros, visita Pip e alterna Sylveth, Dagna, Gruta, Renko e Liora. Explora nos dias 2, 4 e 6 de cada semana, até oito ações de combate ou descida por saída. Nas cinco partidas houve 35 ações de colheita, contato com 9–10 moradores e três pedidos concluídos. A tabela usa o dia dentro de cada estação.

| Semente mista | Andar 19 em Semeio | Andar 20 em Brasa | Chefe, Água e conclusão em Brasa | Pico |
|---|---:|---:|---:|---:|
| 17 | 27 | 2 | 4 | 22 |
| 108 | 25 | 2 | 2 | 25 |
| 257 | 23 | 4 | 4 | 24 |
| 512 | — | — | — | 9 |
| 863 | 27 | 2 | 2 | 25 |

## Pontos de atenção

1. **Alta — Corvus.** Nas oito conclusões dos roteiros principais, a fala retornada ao conversar depois de integrar a Água foi cotidiana. Na semente mista 108 ele comentou que o banco mais disputado do templo pega sol nos pés. O simulador concluiu a missão das 20h30 logo em seguida. Dar prioridade ao reconhecimento da mudança na Fonte antes da entrega, sem antecipar revelações. Conferir no navegador também a cena exibida.
2. **Alta — Recuperação.** O roteiro básico retorna sem pedir os pertences a Anya. Na semente mista 512 a derrota em Semeio 9 levou a 14 saídas com recuos no primeiro andar. Ao pagar pelo resgate, o mesmo perfil alcançou o andar 20 em Brasa 9 e recuou contra o chefe nos dias 9, 11 e 13. O explorador 863 com resgate concluiu em Brasa 1. O explorador 108 morreu depois da conclusão. Conferir se a ação de recuperação é evidente na Fonte antes de ajustar o combate.
3. **Média — Prata.** Todos os cinco mistos com mineração melhoraram a picareta até o grau 3. Nenhum extraiu prata até Brasa 14. Na extensão da semente 863, os primeiros 42 dias foram idênticos. Em Brasa 16, o jogador desceu do 25 ao 26, extraiu prata em três golpes e concluiu Registros de Prata às 20h30. A descrição de um veio raso pode induzir a procurar perto da entrada. Dar uma pista sobre as galerias de gelo. A amostra não determina o primeiro andar possível em todos os mundos.

## Limites e reprodução

Simulador Node, base Git 09fe476d com alterações locais, guerreiro equilibrado e deslocamentos aproximados. Os roteiros usam decisões fixas, treinamento automático, visitas agendadas às 20h e aproximação de alvos. A contagem de dias mede o ritmo simulado. Não mede tempo real, facilidade de orientação nem reação humana. As rotas sem mineração suspendem a descida no 25. A extensão encerra o acompanhamento da história após Registros de Prata. As rotas com mineração alteram tempo, custos e sequência aleatória. Os controles que repetem uma semente não são amostras independentes.

Na raiz, em ordem, execute os comandos abaixo. O [resumo dos 33 roteiros](brasa.json) usa dias corridos, com 29 equivalente a Brasa 1. Há 20 partidas principais, três repetições com resgate e cinco mistos com mineração em cada modalidade de resgate. A extensão de 56 dias fica separada em `Library/semana-perfis/brasa/prata.json`, junto dos diários e saves locais.

```powershell
node prototipo/testes/transicao-brasa.cjs
node prototipo/testes/transicao-brasa.cjs --resgate
node prototipo/testes/transicao-brasa.cjs --minerar
node prototipo/testes/transicao-brasa.cjs --minerar --resgate
node prototipo/testes/transicao-brasa.cjs --prata
node prototipo/testes/transicao-brasa.cjs --resumo
node --test prototipo/testes/primeira-semana.test.cjs prototipo/testes/ritmo-campanha.test.cjs prototipo/testes/cotidiano.test.cjs
```
