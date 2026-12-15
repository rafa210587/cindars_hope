# Fazenda de Vaalara · avaliação de 14/12/2026

Protótipo de navegador após a entrega do poço. Avaliação de design, sem mudança de regras ou preços. O recorte de Harvest Moon é Friends of Mineral Town para GBA.

## Trabalho de Semeio

Repetição em Node a partir de `Estado.novo()`, com 100 de ouro e inventário inicial. Comando de reprodução `node prototipo/testes/temporada-livre.cjs intensivo 28`. Contar no diário as ações `v:plots:water` e `v:water:fill`. O regador começa cheio. As recargas são ações do lago, sem caminhada. Os números medem o trabalho lógico e o caixa após a remessa do dia 28.

| Rota | Caixa | Vigor | Regas | Recargas |
|---|---:|---:|---:|---:|
| base | 1.818 | 806 | 212 | 42 |
| intensivo | 3.566 | 1.658 | 436 | 87 |
| expansion | 1.798 | 1.020 | 260 | 51 |
| pasto | 716 | 1.088 | 260 | 51 |

A rota de pasto inclui obra, abrigo e animais. Para medir ração, comparar com a rota de mesmo rebanho e mesmas obras no [estudo anual](TEMPORADA-LIVRE.md). A [comparação das oito obras](TEMPORADA.md) é anterior ao plantio livre. O retorno da expansão contra dez canteiros perdeu relevância quando ficou possível abrir outros quatro gratuitamente.

## Casos isolados reproduzidos

1. **Irrigador portátil.** Em uma partida de teste com uma carga, quatro canteiros preparados secos em y 552, na ordem x 608, 832, 800 e 640, jogador em x 608 e primeiro canteiro selecionado, ficaram molhados os três primeiros. O vizinho x 640 ficou seco. [Seleção por índice](../aventura.js#L3643). Repetir invertendo a ordem e exigir o mesmo resultado espacial, sem atravessar as paredes da estufa.
2. **Ajudante.** Em dois estados de teste com 22 canteiros de trigo, ao amanhecer ensolarado do dia 2, o controle ficou com zero regados e um único ajudante regou 22. O teste atribuiu o trabalho diretamente, sem medir o custo de recrutamento. [Execução diária](../aldeia.js#L469). Comparar alcance e disponibilidade com o equipamento antes de definir preços.
3. **Fonte.** Na posição normalizada 0,5 e 0,6, fora do poço, o comando do lago completou cinco cargas. [Roteiro de rega](../testes/temporada-fazenda.cjs#L73). Preservar a conveniência do menu com deslocamento até uma fonte e medir o tempo no navegador antes de restringir o acesso.

As suítes `temporada-livre`, `temporada-fazenda` e `pastagem` passaram em 12 de 12 testes. Os três casos isolados acima são observações adicionais. O roteiro não mede o tempo humano de viagem entre horta, fonte, abrigo e remessas.

## Ordem recomendada

| Prioridade | Decisão do jogador | Experimento e critério |
|---|---|---|
| 1 · Água e ferramentas | Melhorar o regador, instalar irrigação ou chamar ajuda | Comparar 10 e 22 canteiros em dia seco e chuvoso. Medir tempo, vigor, recargas, custo e colheita. Um regador de 10 cargas reduziria 87 recargas para 43 com os mesmos 436 usos e reservatório inicial cheio. |
| 2 · Pasto e abrigos | Pastar hoje ou cortar e guardar feno | Dar uso à expansão com silo, reserva para o Gelo e abrigo melhorável. Comparar duas e seis vacas, mantendo ração comprada como alternativa. Nunca descontar feno e capim pelo mesmo animal. |
| 3 · Vínculo | Quais animais criar e acompanhar | Nome, carinho, escovação, incubação e reprodução limitada por vagas. Aproveitar os postos de ordenha e tosquia. Deixar a coleta em lote para quem expandiu. |
| 4 · Produção | Vender hoje ou processar | Comparar ovos e maionese, lã e tecido, fruta e conserva por dia de máquina. Descontar o valor de venda dos ingredientes e a compra da máquina. |
| 5 · Propriedade e segundo ano | Reservar espaço para pomar, caminhos, máquinas e obras | Dar produção sazonal às frutíferas, separar madeira e fruta. Permitir mover objetos sem bloquear o poço ou as portas. Oferecer encomendas e feiras com metas de qualidade. |

## Referências de design

Stardew Valley combina [melhorias de ferramentas](https://stardewvalleywiki.com/Tools), [aspersores com área definida](https://stardewvalleywiki.com/Sprinkler), [pasto e ampliações dos abrigos](https://stardewvalleywiki.com/The_Farm) e [frutíferas sazonais](https://stardewvalleywiki.com/Fruit_Trees). Para Friends of Mineral Town, consultei o [manual do GBA](https://gameadvanceplaythroughs.weebly.com/uploads/1/1/5/8/11580409/harvest_moon_friends_of_mineral_town_instruction_manual.pdf#page=17) e o [guia de criação](https://tartarus.rpgclassics.com/hmfomt/animals.shtml). As prioridades e hipóteses de custo são específicas de Vaalara.
