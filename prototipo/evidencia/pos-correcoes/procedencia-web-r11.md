# Revenda e procedência no protótipo web

O mercador do andar 26 vendeu duas poções por 60 moedas. A barraca licenciada mostrava o preço normal de 40 por unidade e, ao selecionar as duas, informou o total de 58 e a limitação nas duas unidades. O crédito efetivo foi de 58 em cada volta. A licença custou 200 antes do início da comparação.

| Cópia isolada da campanha R9 | Saldo inicial | Após a primeira volta | Após a segunda volta e recarga | Poções ao terminar |
| --- | ---: | ---: | ---: | ---: |
| Antes | 304 | 324 | 344 | 0 |
| Depois | 304 | 302 | 300 | 0 |

Os dois percursos começaram com a bolsa sem poções. A compra, as viagens, a venda e a retomada passaram pela interface do Chromium. A execução posterior levou 61 segundos. [Percurso anterior](revenda-lote-limpo-r10.json) · [Percurso atual com as duas prévias](revenda-procedencia-r11.json)

O custo pago acompanha as unidades compradas na mochila, no baú, na remessa e nos equipamentos. As provas de domínio cobrem arredondamento de quantidades, preço zero, venda por prioridade, consumo de insumos, transferência dos lotes após morte, recuperação em Entregas com bolsa cheia e repetição de uma confirmação já usada. A madeira processada, o peixe grelhado e a armadura de couro conservaram o teto dos ingredientes comprados. No vinho misto, as três garrafas dividiram um único orçamento, que inclui a liquidação da uva própria com o bônus do Registro do Vale. A semente comprada gerou trigo de produção própria. [Testes de procedência](../../testes/procedencia.test.cjs)

A recarga distinguiu patrimônio legado de falha de origem na versão atual, inclusive em produtos em preparo. Um orçamento acima do limite inteiro recusou a fabricação preservando os ingredientes. No trabalho automático do companheiro, o teste conferiu tanto o relógio quanto a cama, a conclusão do dia e a execução normal do próximo companheiro. A suíte completa do protótipo passou em 354 de 354 testes. O ensaio de migração web 1→2 preservou os 25 snapshots de caverna, inventário, equipamento, progressão e saldo da campanha. [Migração](campanha-45-r11/migracao.json)

Nas cestas controladas de três dias dos níveis 20, 50 e 54, cada cesta rendeu 71 moedas pelos produtos próprios, tanto pela cotação normal quanto pelo crédito efetivo. Com 15 moedas de sementes e 20 de pão, sobraram 36. A amostra cobre trigo, minério/pedra e quitina. O impacto na renda de outras rotas e a aceitação global em Unity permanecem sem medição nesta rodada. [Cestas de renda](campanha-45-r11/cestas-renda.json)
