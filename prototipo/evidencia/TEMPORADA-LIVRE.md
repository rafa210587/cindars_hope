# Fazenda v4 · solo livre, pasto e madeira

Simulação Node de 14/12/2026. Cada rota começa em `Estado.novo()`, com 100 de ouro, quatro sementes de trigo, duas de cenoura, um adubo e cinco rações. O roteiro reutiliza a [temporada v3](TEMPORADA.md), compra sementes no mercado e liquida a caixa por remessa ao dormir. A travessia até o mercado e a caminhada até cada alvo são abstraídas. O roteiro reposiciona o jogador a 30 pixels do alvo. Usa a prévia da ferramenta, o despacho da campanha e a seleção de canteiros pelo menu. Nenhum insumo é injetado.

Para obter o diário, execute `node prototipo/testes/temporada-livre.cjs pasto 28`. Substitua o nome da rota por qualquer ID abaixo e use 112 para o ano completo. Os testes estão em `testes/temporada-livre.test.cjs` e `testes/pastagem.test.cjs`.

Também repetimos oito rotas de 28 dias no navegador. O [diário em JSON](safra-livre.json) registra cada abertura, custo, remessa e fechamento. Todas chegaram à Brasa no dia 29 e fecharam com os mesmos saldos da tabela. O [teste de controles](TERRENO-LIVRE.md) usa partidas separadas.

## Caixa depois da última remessa

O líquido de Semeio desconta os 100 iniciais. As duas razões dividem o líquido por 28 dias e pelo vigor gasto nas ações. O caixa anual usa 112 dias desde a mesma partida inicial. Não há avaliação de estoque, obras ou animais remanescentes.

| Rota | Caixa 28 | Líquido 28 | Vigor 28 | Ouro/dia | Ouro/vigor | Caixa 112 |
|---|---:|---:|---:|---:|---:|---:|
| base | 1818 | 1718 | 806 | 61,36 | 2,13 | 11222 |
| quatorze | 2464 | 2364 | 1122 | 84,43 | 2,11 | 13280 |
| intensivo | 3566 | 3466 | 1658 | 123,79 | 2,09 | 16884 |
| expansion | 1798 | 1698 | 1020 | 60,64 | 1,66 | 12614 |
| norte | 2178 | 2078 | 1208 | 74,21 | 1,72 | 14264 |
| externo | 2578 | 2478 | 1182 | 88,50 | 2,10 | 14664 |
| greenhouse | 1818 | 1718 | 920 | 61,36 | 1,87 | 14998 |
| barn | 968 | 868 | 848 | 31,00 | 1,02 | 19106 |
| racao | 706 | 606 | 1062 | 21,64 | 0,57 | 20185 |
| clareiras | 716 | 616 | 1066 | 22,00 | 0,58 | 20280 |
| pasto | 716 | 616 | 1088 | 22,00 | 0,57 | 20365 |
| madeira | 1962 | 1862 | 878 | 66,50 | 2,12 | 11798 |
| mudas | 2034 | 1934 | 941 | 69,07 | 2,06 | 12302 |

## Área e estações

Abrir duas parcelas por manhã por dois dias dá 14 canteiros. Em seis dias chega a 22, com até 84 de vigor por dia em Semeio. A rota intensiva dobra o lucro e quase dobra o trabalho. O teto testado de 22 é uma escolha do roteiro.

A expansão custa 400 de ouro e 16 madeiras no dia 9. Entrega quatro parcelas e libera a faixa norte no dia 11. Seu caixa supera a base de dez canteiros no fechamento do dia 32. Termina o ano 666 abaixo de quem arou quatro parcelas livres nos primeiros dois dias.

Para controlar a data de plantio, **norte** abre quatro parcelas na faixa no dia 11 além das quatro da obra. **Externo** abre oito parcelas livres na mesma manhã sem obra. Com os mesmos 18 canteiros, compras de sementes e remessas, a faixa custa 400 de ouro e 26 de vigor adicionais para obter madeira. A compra continua cara para quem só deseja cultivar. O benefício exclusivo é o espaço junto ao pasto. O custo aprovado foi preservado.

A estufa só acumula madeira nos primeiros 28 dias. A obra começa no dia 41 e termina no dia 46. Seu caixa supera a base a partir do dia 76 e supera a rota de 14 canteiros livres a partir do dia 96, durante o Gelo. O resultado anual também depende de cultivar uvas na Brasa e no Véu.

## Pasto e alimentação

O controle **barn** constrói só o celeiro. As três rotas seguintes constroem a expansão e o celeiro, entregue no dia 21, e adotam duas vacas conforme o caixa permite. A produção vendida é igual entre elas em Semeio.

| Manejo | Rações consumidas em 28 dias | Porções de capim em 28 dias | Gasto em ração em 28 dias | Gasto em ração em 112 dias |
|---|---:|---:|---:|---:|
| racao | 13 | 0 | 10 | 180 |
| clareiras | 5 | 8 | 0 | 85 |
| pasto | 0 | 13 | 0 | 0 |

Semear custa 2 de vigor e produz uma porção após duas noites. O capim consumido fica baixo no amanhecer seguinte e maduro após a segunda noite. Duas clareiras iniciais sustentam uma vaca em média. Quatro touceiras sustentam as duas vacas com 181 porções em 112 dias. Aves ficam no galinheiro. Animais com ração ou serviço premium preservam a porção.

A cerca custa 3 de vigor por mudança e 1 madeira por trecho novo, inclusive ao recuar. As emendas curtas usam a ripa antiga. Os dois primeiros quadrados gastam 3 e 2 madeiras. O roteiro corta duas árvores, guarda as três madeiras restantes e gasta 26 de vigor extra no ciclo completo de corte, cerca e semeadura. O custo de oportunidade das cinco madeiras é 15 de ouro. O ganho anual de 85 sobre as clareiras cobre esse custo quando a expansão já foi comprada. Sozinha, a economia de ração de duas vacas não paga a obra no primeiro ano.

## Madeira

O controle corta três árvores nativas nos dias 1, 8, 15 e 22, enviando 48 madeiras. A outra rota também planta três pinheiros no dia 1 por 36 de ouro e 9 de vigor. Envia 84 madeiras em Semeio. Cada corte de quatro madeiras rende 12 na remessa e custa 6 de vigor. A primeira colheita de mudas empata o investimento no dia 8, a segunda dá lucro no dia 15 e a terceira eleva o ganho incremental a 72 no dia 22. Manter o toco preserva a rebrota. Arrancá-lo encerra a produção.
