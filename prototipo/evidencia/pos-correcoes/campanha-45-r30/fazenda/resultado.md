# Da semente de cenoura à venda do ensopado

No ano 15, dia 16 de Semeio, o personagem comprou uma semente por 6 ouro. Plantou no canteiro 1 e acompanhou quatro dias de crescimento. Houve três regas manuais e um dia de chuva. Reabrir o jogo na primeira manhã preservou a planta, a idade e a umidade do canteiro.

No dia 1588, a colheita rendeu duas cenouras. A cozinha consumiu as duas e uma medida de água recolhida no cais, produzindo uma porção de ensopado. O plantio, as três regas e a colheita custaram ao todo 10 de vigor. A compra da semente foi o único desembolso desse lote. Uma remessa separada de 297 pedras para abrir espaço na mochila pagou 594 ouro.

O protótipo inicialmente pagou apenas 1 ouro pelo prato no dia 1589. Tanto o catálogo de design, seção 5 de `ITEM_CATALOG_DIRECTION_v1.0.md`, como o gerador `CanonicalItemCatalog.cs` especificam 35. O asset legado exportava zero e a precificação usava o mínimo genérico. Corrigimos também os outros quatro pratos com o mesmo problema: sopa de feijão-lua (50), pimenta solar picante (55), torta de raiz estelar (70) e geleia de cristal (80).

Na mesma cópia, com a mesma porção já fabricada, o amanhecer pagou 35 ouro depois da correção. O saldo de 245.863 e o consumo da unidade no envio persistiram após reabrir. A margem em dinheiro do cultivo foi de **29 ouro** depois do custo da semente. O beneficiamento acrescentou **7 ouro** frente ao valor-base de 28 das duas cenouras cruas.

O percurso usou os controles do Chromium. A compra ocorreu na abertura local por arquivo; o plantio e as vendas foram verificados pelo servidor local. As capturas estão em `cenouras.webp` e `receita.webp`. Os pagamentos comparáveis estão em `venda-antes.json` e `venda-depois.json`. Passaram os 22 testes de economia e procedência, incluindo as cinco cotações e os limites de revenda para insumos comprados.
