# Fazenda de Vaalara · construções, manejo e renda

14/12/2026 · [Spec v2](../../.specs/a_implementar/spec_prototipo_fazenda_economia_visual_v2.md) · [Comparação por mecânica com Stardew Valley e fontes da v1](PROGRESSAO-FAZENDA.md)

> Os testes de capital controlado abaixo são históricos. Consulte a [temporada sem crédito extra](TEMPORADA.md) para o balanço atual e o [rebanho v3](REBANHO.md) para as animações.

## Como jogar

Na fazenda, abra **M → Construções**. A placa no lote identifica o projeto. O painel informa o que falta, o custo com descontos e a data de entrega. A obra ocupa um local fixo e só é possível contratar uma por vez. O pagamento acontece ao contratar e a entrega ocorre ao amanhecer. Use **E** junto à ferramenta ou selecione o posto pelo mapa dentro do prédio. As ferramentas vêm com a construção.

[Casa inicial](obras-casa-inicial.webp) · [Painel de obras](obras-projetos.webp) · [Celular](obras-celular.webp) · [Lotes](obras-lotes.webp) · [Obra em andamento](obras-canteiro.webp) · [Terreiro pronto](obras-terreiro.webp)

| Projeto | Ouro sem desconto | Madeira | Noites | O que muda |
|---|---:|---:|---:|---|
| [Galinheiro](obras-coop.webp) | 250 | 12 | 2 | Até quatro galinhas. Adote e alimente no comedouro e recolha os ovos nos ninhos. |
| Expansão do terreno | 400 | 16 | 2 | Quatro canteiros externos além dos dez iniciais. |
| [Celeiro e estábulo](obras-barn.webp) | 650 | 24 | 3 | Até seis animais. Há baias, feno, cocho, bebedouro, ordenha de vacas e cabras e um posto de tosquia para ovelhas. |
| [Cozinha](obras-casa-ampliada.webp) | 800 | 24 | 3 | A primeira ampliação da casa libera o fogão. Queijo e vinho dependem das instalações rurais. |
| [Queijaria](obras-cheese.webp) | 1.000 | 30 | 3 | Inicie o lote com leite de cabra na cuba ou na prensa e retire o queijo na prateleira. |
| [Despensa](obras-casa-ampliada.webp) | 1.600 | 40 | 3 | A segunda ampliação aumenta o baú de 24 para 48 tipos de item. |
| [Vinícola](obras-wine.webp) | 1.800 | 40 | 4 | Prense cinco uvas Brigandini e retire três garrafas nas barricas. |
| [Estufa](obras-ampliacao.webp) | 2.800 | 60 | 5 | Mais quatro canteiros em qualquer estação. [Terreno antes da entrega](obras-norte.webp). |

## Custo e benefício

Os preços seguem a renda de Vaalara. A referência de Stardew Valley orientou a relação entre construção, ampliação da casa, cuidado, produção e venda. O jogador pode priorizar área cultivável, poupar viagens à cozinha da cidade ou transformar excedentes. As melhorias da casa têm valor de uso. Não geram renda automática.

- **Primeira obra.** Com 100 de ouro, três árvores e a venda das colheitas das seis sementes iniciais, o teste chega a 260 de ouro no dia 6. Sobram 10 ao contratar o galinheiro. É preciso ganhar mais 70 para adotar a primeira galinha. Cinco rações custam 5. A ave cresce em três dias de alimentação e produz no quarto.
- **Replantio.** Quatro canteiros de trigo comum rendem 96 brutos e 76 após repor sementes. Com cenoura são 128 e 104. Os 124 por safra usados na estimativa inicial da spec ficaram desatualizados. Sem dinheiro inicial, a parte em ouro do galinheiro equivale a 3,3 safras líquidas de trigo e a da estufa a 36,8. A área pode aumentar de 10 para 18 canteiros. A escala de quatro serve para comparar custos, sem fixar datas.
- **Queijaria.** Um leite de primeira vale 75 e o queijo vale 125 após uma noite. O ganho adicional de 50 cobre os 1.000 da instalação em 20 lotes. Duas cabras adultas alimentadas produzem em média um leite por dia. É possível manter a prensa ocupada.
- **Vinícola.** Na v3, cinco uvas comuns valem 260 e as três garrafas valem 420 depois de duas noites. A diferença de 160 paga os 1.800 em 12 lotes, ou 24 noites com fornecimento contínuo. Frente ao suco, são 15 lotes. A qualidade das uvas influencia o vinho.

Esses cálculos de processamento comparam os produtos aos insumos próprios vendidos diretamente. Não descontam madeira, custo dos animais ou tempo de coleta. O painel recalcula o número de lotes se houver desconto na obra.

### Testes com capital inicial controlado

O teste de um animal começa com 3.000 de ouro e madeira fornecida para isolar o efeito da escolha. Desconta obra, adoção e ração comprada. Após 28 dias de manejo e a liquidação da última remessa, a variação em ouro foi de +72 para galinha, +261 para vaca, +44 para ovelha, −35 para cabra e −485 para cabra com queijaria. A vaca dá o melhor retorno nesse cenário. Uma única cabra deixa a prensa ociosa.

Com **duas cabras**, o teste compara caixa recebido até cada data, sem antecipar remessas ou lotes em andamento. O saldo já desconta a construção do celeiro nas duas rotas e da queijaria na segunda.

| Rota | Após 28 dias | Após 56 dias |
|---|---:|---:|
| Vender o leite | +580 | +2.625 |
| Produzir queijo | +430 | +3.875 |

No dia 28, a queijaria ainda perde por 150. No dia 56 ganha por 1.250. O resultado depende da alimentação regular e do uso diário da prensa.

## Evidências e limites

A suíte `node --test --test-reporter=spec prototipo/testes/*.test.cjs` passou em 787 de 787 testes. Em uma execução anterior houve uma falha intermitente na seleção de ação do bestiário, fora da fazenda. Nenhum código de combate foi alterado nesta sessão.

No Chromium, `prototipo/testes/navegador.cjs` passou com cada um dos seletores `PROTO_OBRAS_FAZENDA`, `PROTO_ANEXOS_FAZENDA`, `PROTO_VISUAL_FAZENDA` e `PROTO_GALINHEIRO_FAZENDA` definido individualmente como 1. No último, a partida começou sem crédito extra, com introdução e tutorial pulados. A venda de 20 madeiras por dia em quatro dias deixou 340 de ouro e 12 madeiras no dia 5. Contratei a obra, adotei a galinha no dia 7, alimentei por quatro dias e despachei o ovo no dia 11. Após recarregar no dia 12, o recibo era de 12 de ouro.

Os testes de navegador usam uma cópia de teste isolada. O roteiro de obras usa recursos controlados para comprar as ampliações e a vinícola. O de anexos começa com os prédios, animais e insumos para testar entrada, saída, recarga, ordenha e tosquia separadas e retirada de queijo e vinho. As imagens mostram estados preparados no jogo. Os testes de regressão cobrem partidas antigas, maturação, remessas, preços, materiais, lotação, circulação e ordem das expansões.

As campanhas históricas longas não foram repetidas integralmente. A v3 mediu uma temporada pela lógica do jogo e simulou a obtenção de uvas no ano. O custo de oportunidade da madeira e a competição com outras fontes de renda continuam em aberto. Aceite visual humano pendente.

```text
Unity validation: NOT RUN
Reason: alterações limitadas ao protótipo de navegador
Command attempted: nenhum comando Unity
Residual risk: Unity compile not validated locally
```
