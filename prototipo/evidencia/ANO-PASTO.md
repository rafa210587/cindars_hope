# Sustento da fazenda e manutenção dos abrigos

[Diário da campanha autossuficiente](ano-autonoma.json) · [Primeira campanha com reserva curta](ano-pasto.json) · [Ano anterior com ração comprada](ANO-INTENSIVO.md)

Campanhas de 112 dias no Chrome em perfis isolados, com 100 ouros e cinco rações iniciais. O teste automatizado percorreu a fazenda e a estrada até o mercado com a movimentação normal do jogo. Usou botões, ferramentas e cliques no terreno para cercar e plantar capim. Não alterou a posição, a data, os recursos ou o dinheiro. Os quadros de 400 ms aceleram o teste. Os horários são do jogo, com pausa nos menus. O mercado vendeu sementes. A rota não precisou de renda da cidade ou da mina.

## Alterações de economia

- Os primeiros quatro animais são isentos. Cada animal adicional custa 10 ouros por noite, equivalente a duas rações avulsas. O fechamento desconta a manutenção após a remessa e respeita o saldo disponível. Com dez animais, são 60 por dia ou 1.680 por estação completa. O custo independe da fonte de alimentação.
- O valor base da uva caiu de 42 para 36. A rebrota passou de quatro para cinco dias-base. Duas uvas por rebrota passam de 21 para 14,40 ouros por dia-base após a primeira colheita. Velocidade sazonal, treliça, mutações e demanda afetam o retorno real.
- Cinco uvas comuns valem 180. Transformadas em suco, rendem 240. O barril produz três garrafas de 120 após duas noites. As versões prata e ouro valem 180 e 240. A vinícola de 1.800 recupera o custo em dez lotes em relação à venda direta ou 15 frente ao suco, antes de bônus. Comparação de catálogo e testes de processamento. Esta campanha vendeu uvas sem processar.

## Campanha sem compra de ração

| Estação | Receita | Gastos | Manutenção incluída | Produção de ração | Rações poupadas no pasto | Vigor mínimo | Hora mediana | Saldo |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Semeio | 3.221 | 2.949 | 90 | 60 | 21 | 10 | 11h20 | 372 |
| Brasa | 11.425 | 2.532 | 1.630 | 181 | 308 | 27 | 11h20 | 9.265 |
| Véu | 13.491 | 2.092 | 1.680 | 204 | 300 | 33 | 11h20 | 20.664 |
| Gelo | 11.783 | 2.352 | 1.680 | 506 | 0 | 7 | 11h20 | 30.095 |

Foram 79 dias com quatro galinhas, duas vacas, duas cabras e duas ovelhas, desde 6 de Brasa. O lote alcançou 12 touceiras. O rebanho recebeu 271 refeições de pasto, que substituíram 629 rações conforme a espécie. O pasto parou no Gelo, quando os animais consumiram 504 rações.

A mistura usou 102 trigos, 69 cenouras e 33 nabos de geada. Estoque inicial de cinco mais 951 produzidas e 0 compradas, menos 952 consumidas, deixou 4 rações. Vender esses ingredientes pelo valor base renderia 2.922 ouros. Produzir a mistura demandou 408 pontos de vigor ao longo do ano. Comprar as mesmas 951 rações pelo preço unitário do maior fardo custaria 3.994,2 ouros, uma diferença de 1.072,2 a favor do preparo antes do custo do trabalho. A comparação ignora demanda, lotes indivisíveis e o custo de ocupar terreno com capim.

O manejo terminou em geral às 11h10 com dez animais sem mercado e às 17h00 com mercado. O término mais tarde foi às 17h30. Houve 340 colheitas e 239 recargas no píer. O vigor mínimo medido entre ações ocorreu em 21 de Gelo. Houve 0 regas recusadas. O fechamento confere o trato de cada animal, a baixa da ração, o pastejo e a variação do caixa a cada dia.

## Caixa e retorno

Produtos animais renderam 27.928. Descontados 1.560 em adoções, 900 pelos dois abrigos e 5.080 de manutenção, sobraram 20.388 antes de atribuir custo à comida da própria lavoura. Os cultivos renderam 11.446 e consumiram 1.985 em sementes e 400 na expansão. Fibra acrescentou 546. A soma líquida de 29.995 exclui valorização de estoque, madeira coletada e horas trabalhadas.

| Produto | Unidades vendidas | Receita | Sementes ou adoções | Diferença antes de obras e manutenção |
|---|---:|---:|---:|---:|
| Galinha | 395 | 6.966 | 320 | 6.646 |
| Vaca | 160 | 8.336 | 520 | 7.816 |
| Cabra | 86 | 6.300 | 360 | 5.940 |
| Ovelha | 58 | 6.326 | 360 | 5.966 |
| Uva Brigandini | 120 | 4.473 | 100 | 4.373 |
| Trigo | 150 | 1.715 | 645 | 1.070 |
| Baga de brasa | 34 | 888 | 72 | 816 |
| Nabo de geada | 51 | 1.265 | 600 | 665 |
| Pimenta solar | 18 | 603 | 12 | 591 |
| Trigo de Thandra | 21 | 576 | 0 | 576 |
| Cenoura | 55 | 939 | 432 | 507 |
| Feijão-lua | 22 | 528 | 60 | 468 |
| Abóbora do vale | 8 | 387 | 64 | 323 |
| Sineta solar | 4 | 72 | 0 | 72 |

Os ingredientes usados em ração não aparecem como venda. A campanha anterior com 35.600 ao final teve outra distribuição de canteiros e compras. A diferença entre saldos inclui clima, achados, calendário de adoção e estratégia. O efeito comparável da mudança na uva é a queda de 31,4% na receita base por dia de rebrota.

## Repetição e limites

Passaram 1.130 de 1.130 testes em Node. Uma cópia isolada do save confirmou a [previsão da manutenção na caixa de remessas](manutencao-abrigos.webp) no Chrome.

Na primeira campanha foi necessário comprar um pacote de cinco rações no dia 21 e houve uma rega recusada após cercar o terreno de uma vez. A segunda dividiu o cercamento e reservou mais comida antes de enviar a produção. Não houve crédito nem ração comprada na segunda campanha. O teste cobre os abrigos de primeiro nível e a lavoura externa. Ampliações de nível superior e estufa ficaram fora da rota.

```powershell
$env:PROTO_ANO_RURAL='1'
$env:PROTO_ANO_V20='1'
$env:PROTO_PASTO='1'
$env:PROTO_AUTONOMA='1'
node prototipo/testes/navegador.cjs
node prototipo/testes/balanco-intensivo.cjs --autonoma
```
