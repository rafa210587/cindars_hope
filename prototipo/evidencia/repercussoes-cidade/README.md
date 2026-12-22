# Quando a cidade lembra

[Checkpoints atuais e galeria dos 16 interiores](CHECKPOINTS.md)

## Primeira rodada de seis arcos

O dia seguinte à conversa de retorno muda a tarefa de um morador e o estoque diário. O painel Moradores mostra o vestígio local. A conversa entre os dois entra no sorteio uma vez, depois da missão indicada. Quem só chega mais tarde ainda pode ver o vestígio. O ganho de amizade entre moradores e o registro do jogador seguem as regras dos encontros.

| Acordo | Rotina nova | Comércio | Reencontro possível |
|---|---|---|---|
| Travessia | Peregrino junto a Zrix às 14h | Pão ou kit de reparo | Após Memória, às 11h |
| Rosas | Tibbet na banca às 15h | Cenoura ou trigo para plantar | Após Água, às 11h |
| Quarto seis | Nimble na hospedaria às 8h | Madeira bruta ou beneficiada | Após Água, às 7h |
| Vistoria | Dagna na forja às 8h | Kits de reparo básicos ou padrão | Após Vida, às 16h |
| Fornada | Renko na padaria às 6h | Pão ou pão de Thandra | Após Água, às 7h |
| Correio | Maelor no cais às 21h | Perca ou peixe grelhado | Após a crise familiar, às 20h |

## Duas partidas preparadas no dia 32

| Decisão | Vestígio | Conversa | Lote |
|---|---|---|---|
| Revezar a mesa | [Rodas](rosas-pair_turn-false.jpg) | [Sombra](rosas-pair_turn-true.jpg) | [Cenoura](rosas-pair_turn-market.jpg) |
| Alugar a frente e esperar | [Luvas](rosas-rent_wait-false.jpg) | [Ajudantes](rosas-rent_wait-true.jpg) | [Trigo](rosas-rent_wait-market.jpg) |

Chrome em 390 × 844 com horários e registros preparados. As imagens verificam os painéis. A presença dos dois atores e a circulação no ponto de encontro foram verificadas em Node. Os vestígios são descritos no painel, sem novos sprites de cenário.

`node prototipo/testes/navegador.cjs --retratos-elenco --repercussoes`

Os 282 testes focados passaram. Incluem 24 desfechos, disponibilidade por missão, transações até esgotar o lote, salvamento e recarga. A campanha completa e o equilíbrio dos lotes ao longo do ano ainda precisam de playtest.

`node --test prototipo/testes/repercussoes-cidade.test.cjs prototipo/testes/encontros-moradores.test.cjs prototipo/testes/rotinas-cidade.test.cjs prototipo/testes/historias-vaalara.test.cjs prototipo/testes/aldeia.test.cjs prototipo/testes/dimensoes-sociais.test.cjs prototipo/testes/cenas-moradores.test.cjs prototipo/testes/reacoes-moradores.test.cjs prototipo/testes/relacoes-moradores.test.cjs prototipo/testes/calendario-vinculos.test.cjs prototipo/testes/convites-moradores.test.cjs prototipo/testes/ritmo-campanha.test.cjs prototipo/testes/missoes-e-afinidade.test.cjs`
