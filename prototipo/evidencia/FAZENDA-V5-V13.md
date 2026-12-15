# Fazenda de Vaalara · V5 a V13

14 de dezembro de 2026 · [Jogar](../index.html) · [Livro interativo das 55 rotas](safras.html) · [Refinamento e especificações](../../docs/refinements/a_implementar/ref_fazenda_vaalara_v5_v13.md)

## Como experimentar

Na fazenda, abra **M → Fazenda · organizar, produzir e ampliar**. Para chegar ao distrito do sul, use **Ir ao Vale Sul** e atravesse o portão. A tecla T abre as ferramentas. O poço e o píer abastecem o regador. Na caixa de remessas há um atalho para as encomendas.

No paisagismo, selecione a peça, arraste sobre o mapa e confira o custo antes de confirmar. Use as setas para ajustar, R para girar e Esc para sair. A colocação também aceita toque. Peças guardadas têm prioridade sobre compras. O mirante é uma compra opcional de espaço. Comprar a área por si só não produz receita.

## Campanhas

Amostra principal com 55 rotas, 5.208 dias e 183.388 ações registradas. Cada etapa tem uma ou mais partidas de 28 dias. Os testes de progresso estendem algumas partidas até 112 ou 224 dias. Os arquivos preservam o estado do balanceamento no momento de cada etapa. A V6 antecede a mudança do leite na V7. Evite comparar rotas de versões diferentes como se usassem os mesmos preços.

Todas as rotas econômicas começam em `Estado.novo()` com 100 de ouro e inventário inicial. Os roteiros usam o despachante do jogo para compra, trabalho, construção, alimentação, remessa e sono. Conferem o caixa diário, vigor e gravação em memória a cada 28 noites. Saldo é o ouro disponível depois do pagamento da noite final. Estoque e valor patrimonial ficam fora desse saldo.

O deslocamento entre atividades é abreviado. A pesca usa o instante da fisgada em relógio simulado. O tempo de caminhada, a habilidade de pesca e a duração real da rotina não são medidos por estes diários. Os ensaios de interação no Chrome usam cópias de teste separadas, incluindo cenas preparadas. A campanha pessoal fica fora dos testes.

| Versão e diário | O que foi testado | Resultado |
|---|---|---|
| [V5](safras-progressivas/v5.json) | Ferraria, gestos e rega | 10 canteiros fecharam com 1.818 de ouro. Em 22, o regador de cobre trocou 220 de saldo por 36 recargas a menos, de 87 para 51. |
| [V6](safras-progressivas/v6.json) | Rebanho, pasto e reserva de inverno | Duas vacas com pasto fecharam D28 em 716 contra 706 na ração. Em 28 dias de Gelo, duas consomem 56 porções e seis consomem 168. A tulha inicial custa 75 e 6 madeiras. |
| [V7](safras-progressivas/v7.json) | Ampliações I–III, seis cenários de abrigos e três de estufa | No D224, celeiro III passou de [162.593](safras-progressivas/v7-antes.json) para 103.332. Estufa III fechou em 84.123. As primeiras seis unidades diárias de leite bovino na remessa pagam o preço integral, com prioridade para o leite premium. O excedente rende 35%. A venda direta é outra opção. |
| [V8](safras-progressivas/v8.json) | Pereira, apiário, cultivos especiais | A rota do pomar e das abelhas fechou em 1.638 no D28 e 11.546 no D112. O controle do D28 fechou em 1.818. |
| [V9](safras-progressivas/v9.json) | Moinho, composteira, galpão, viveiro | O viveiro superou a pesca crua no D66 e terminou o ano com 804 a mais. A manteiga fina passou de 69 para 73. A vantagem no D112 subiu de [128](safras-progressivas/v9-antes.json) para 440. O primeiro saldo superior passou de D108 para D93. Ração moída tem teto de 1 por unidade. |
| [V10](safras-progressivas/v10.json) | Caminhos, iluminação e mirante | Dois traçados com dez pisos e um lampião terminaram com 1.753. Mirante iniciado D37 e entregue D40, com diferença de 1.800 no D112 sem exploração adicional. |
| [V11](safras-progressivas/v11.json) | Ampliações domésticas | Cozinha D19, despensa D40, suíte D45 e varanda D49. Saldo D112 de 8.366 contra 12.066 com apenas cozinha. Banho, preparo misto, mobiliário e coleta foram exercitados separadamente. |
| [V12](safras-progressivas/v12.json) | Pedidos, confirmação e pagamento | Quatro contratos deram 40 a mais até D28. Doze deram 116 no ano. As entregas lacradas são liquidadas uma vez no amanhecer seguinte. |
| [V13](safras-progressivas/v13.json) | Estufa usual e orquídeas com lente encomendada | No [primeiro ensaio](safras-progressivas/v13-antes.json) a rota lunar perdeu 4.656 frente à usual. Flor de 108 para 225, essência de 180 para 297, margem de transformação preservada. Em D112, estufa usual 14.998 e 942 regas, lunar contínua 14.086 e 890 regas, lunar sem sobra 14.230 e 866 regas. |

## Registros visuais

- [Rega em linha](terreno-v5-rega.webm) · [rede de irrigação](v5-rede.webp) · [afago](v7-afago.webp) · [galinheiro](v7-coop.webp) · [celeiro](v7-barn.webp)
- [Cavalo](terreno-v7-cavalo.webm) · [Vale Sul](v7-vale-sul.webp) · [apiário](terreno-v8-apiario.webm) · [máquinas](terreno-v9-industria.webm) · [viveiro](v9-viveiro.webp)
- [Arrasto](terreno-v10-arrasto.webm) · [vinícola realocada](terreno-v10-vinicola.webm) · [despertar](terreno-v11-despertar.webm) · [jantar](terreno-v11-jantar.webm) · [biblioteca](v11-houseLibrary.webp)
- [Livro anual](v12-placar.webp) · [entrega](v12-confirmar.webp) · [floração e mariposa](terreno-v13-mariposa.webm) · [livro de safras no celular](livro-safras-celular.webp)

## Reprodução e limites

Na raiz do repositório, com Node e PowerShell, os dois intervalos regeneram os diários das rotas com os preços do código atual. Os arquivos com sufixo `-antes` preservam os comparativos históricos.

```powershell
5..7 | ForEach-Object { node prototipo/testes/safras-progressivas.cjs $_ }
8..13 | ForEach-Object { node prototipo/testes/safras-do-vale.cjs $_ }
node --test --test-reporter=spec prototipo/testes/*.test.cjs
$env:PROTO_TERRENO_FAZENDA='1'
$env:PROTO_LIVRO_SAFRAS='1'
node prototipo/testes/navegador.cjs
```

O último comando precisa do servidor local de `prototipo` na porta 8785. O Chrome conferiu as 55 opções, o total de dias e o saldo exibido para cada opção. O teste de extração começou com acesso preparado ao andar 56 e picareta de nível 4. A extração por ações do jogo custou 9 de vigor. Houve revisita pelo 57 e fabricação por 80 de ouro. A rota econômica da lente pagou 240 sem mineração. Não há comparação de uma campanha inteira vencendo os guardiões até o andar 56.

### Estado de aceite

Implementações disponíveis no protótipo web. As specs seguem em `.specs/a_implementar` sem promoção formal. A suíte web passou com 904 testes, zero falhas e zero ignorados. Os testes e os ensaios de Chrome cobrem os fluxos indicados. Permanecem para validação integral as manhãs cronometradas com caminhada completa, a semana de manejo manual, todas as combinações de espécies, estações, máquinas e encantamentos, e a avaliação estética em aparelho físico. O posicionamento dos abrigos tem recuo de uma fileira junto aos piquetes. Os móveis originais do térreo são fixos. As salas novas têm mobiliário editável. Algumas opções de manejo e de ambiente usam o painel diretamente. A interface rural nova está em português.

Escopo restrito ao navegador. Nenhuma alteração de geração de cavernas ou de runtime Unity.

```text
Unity validation: NOT RUN
Reason: alterações no protótipo web
Command attempted: nenhum comando Unity
Residual risk: Unity compile not validated locally
```
