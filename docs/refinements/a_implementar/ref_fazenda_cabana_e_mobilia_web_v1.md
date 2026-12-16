# Da cabana à casa de família em Vaalara

> **Status** · Proposta para decisão de design
> **Data** · 16 de dezembro de 2026
> **Domínio** · Protótipo web, fazenda, cidade, economia e interiores
> **Escopo** · Quintal, construção, mobiliário funcional e continuidade da campanha
> **Base** · Captura do jogador e leitura do código do protótipo. Valores novos ainda sem playtest.

## O primeiro dia

A trilha termina em três degraus de tijolo gasto. Dentro da cabana há uma cama velha, com coberta remendada, encostada na parede. Entra luz por uma janela pequena. Do lado de fora, a primeira carta está presa à caixa de remessas. O jogador vê o poço, os canteiros e a estrada. Depois da primeira colheita, pode escolher entre guardar dinheiro para a terra ou levar madeira à oficina de Nimble e voltar com a primeira mesa.

O pedido estabelece a casa pequena com somente a cama, a expansão acompanhando o terreno e a possibilidade de comprar ou construir móveis úteis. As decisões abaixo são propostas. A referência a Stardew Valley e Harvest Moon orienta o ritmo de crescimento por obras visíveis. A planta, os personagens e os serviços pertencem a Vaalara.

## Auditoria da imagem

[OficinaQuintal](../../../prototipo/oficina-quintal.js) desenha sete peças. [Mundo](../../../prototipo/mundo.js) em places.farm e hotspots e [FazendaVisual](../../../prototipo/fazenda-visual.js) em spots e homeTargets dão a esse conjunto dois destinos próprios, shipping e workshop. A carta está dentro de casa. A feira está na cidade. Uma animação de fogo por si só não indica acesso à cozinha. Essa leitura é estática.

| Peça, da esquerda para a direita | Hoje | F01 · Destino proposto |
|---|---|---|
| Correio | A pena exterior não é o alvo da carta | Integrar uma aba de correspondência à caixa. Mostrar envelope só com novidade. |
| Banca | Frutas ilustrativas, sem venda própria aqui | Retirar da abertura. Usar a banca na feira, sem segundo canal de venda automático. |
| Mural | Sem alvo exclusivo neste pátio | Levar os avisos ao quadro público da cidade. Consultar encomendas também nas remessas. |
| Caixas | Despacho real e acesso a encomendas | Conservar uma caixa ao lado do portão. Separar visualmente guardar, enviar e ler. Envio exige confirmação. |
| Bancada | Compartilha o ponto de oficina próximo do forno | Liberar uma bancada simples depois da primeira coleta de madeira, com montagem inicial gratuita pelo menu de bolso. |
| Forno | O ponto compartilhado permite escolher estações | Manter a forja urbana. Oferecer forno particular opcional após a oficina, com alvo e receitas próprios da estação existente. |
| Fogão | A seleção de cozinha na fazenda exige kitchen | Retirar do quintal. Só acender o fogão da cozinha concluída. Manter a opção de cozinhar na cidade. |

Tirar apenas os desenhos deixaria colisões e atalhos invisíveis. F01 troca desenho, sombra, vapor, luz, colisão, pontos de interação e destinos do mapa juntos. Manter os caminhos à mata, pesca, cidade e mina. Até instalar o primeiro baú, a aba Guardar da caixa abre o estoque existente de 24 tipos, sem vender nada. A instalação transfere o acesso ao móvel, preservando o conteúdo. Permitir guardar o baú e reativar a aba de imediato. Manter acesso ao adubo e às receitas iniciais indispensáveis pelo bolso até montar a bancada. Mapear tutorial, pedidos e todas as estações urbanas antes de retirar acessos.

## F02 · Obras com resultado visível

Hoje [Aldeia](../../../prototipo/aldeia.js) controla homesBuilt, preço, fila única e conclusão ao amanhecer. A cozinha e a despensa liberam partes de uma planta pronta. [CasaAmpliada](../../../prototipo/casa-ampliada.js) já oferece quatro anexos, estoque e colocação de cinco móveis, mas actions encerra a edição no térreo. Aproveitar esses sistemas evita duas filas e dois inventários.

| Etapa sugerida | Gatilho e custo base | Mudança percebida |
|---|---|---|
| Cabana 6 × 5 | Dia 1, gratuita | Cama velha funcional, porta ao sul, espaço para pequenas compras. Dormir mantém recuperação e salvamento atuais. |
| Sala 9 × 7 | Concluir expansão do terreno, 400 ouro, 16 madeiras, 2 dias | O próprio contrato inclui a primeira ampliação e os quatro canteiros atuais. Alargar a fachada, acrescentar janela e espaço de jantar. Sem segunda cobrança. |
| Casa com cozinha 13 × 8 | Sala pronta, kitchen, 800 ouro, 24 madeiras, 3 dias | Ala à direita, chaminé, fogão, bancada e geladeira. Manter o quarto quieto à esquerda. |
| Casa com despensa 13 × 11 | Cozinha pronta, pantry, 1.600 ouro, 40 madeiras, 3 dias | Ala de serviço, estoque de 48 tipos e acesso futuro ao corredor dos anexos. |
| Especialização opcional | Fila atual, com requisitos existentes | Varanda após cozinha. Suíte, biblioteca e porão após despensa. O primeiro anexo abre o hall. |

Dimensões internas em células úteis, sujeitas a prova de circulação e de encaixe exterior. Manter a soleira fixa, crescer para os fundos e lados e preservar o caminho da estufa. Cada etapa tem telhado e paredes próprios. Piso reto e vista elevada frontal, apenas objetos levemente angulados. Ancorar armários à parede, cama com lateral livre e mesa com assentos acessíveis. Durante a obra mostrar andaime externo e manter a planta habitável até a virada do dia. Mostrar a prévia, o custo final, a data e o espaço ganho antes de confirmar.

Custo acumulado até a despensa de 2.800 ouro e 80 madeiras em 8 dias de fila sem intervalos. Com o desconto já elegível de Nimble, aplicar uma vez por obra o arredondamento para cima de 80% do ouro, total de 2.240. Sem redução de prazo ou madeira. A expansão passa a preceder a cozinha e acrescenta 400 ouro e dois dias à rota mais curta atual. Testar se isso atrasa missões de preparo. Manter cozinha urbana acessível e aceitar pratos produzidos nela. Se a espera for excessiva, testar a cozinha como primeira obra alternativa, sem cobrar a sala duas vezes.

## F03 · Oficina de Nimble e mobília

Usar House_Workshop e Station_Carpentry, preservando a incubadora e os serviços atuais. No balcão, ver dimensões, arte e utilidade antes de comprar. Na bancada, fabricar com materiais em vez de ouro. Entrega imediata ao estoque da casa. Instalar em casa com prévia, girar quando houver arte e confirmar ou cancelar. Guardar e recolocar gratuitamente. Não cobrar ao instalar uma peça já adquirida.

| Móvel | Ouro ou fabricação proposta | Uso |
|---|---|---|
| Cadeira | 25 ou 3 madeiras | Sentar e levantar como na Panela-Funda. |
| Mesa | 90 ou 10 madeiras | Servir uma refeição do inventário, com lugar adjacente livre. Consumir a porção uma vez pelo fluxo de alimentação existente. |
| Baú | 60 ou 7 madeiras | Acesso doméstico ao estoque. Mais baús compartilham capacidade e itens. |
| Luminária | 55 ou 4 madeiras e 1 minério de cobre | Alternar iluminação local à noite, sem multiplicar luminosidade indefinidamente. |
| Armário | 100 ou 12 madeiras | Trocar um conjunto salvo usando somente equipamento disponível, sem criar cópias. |
| Tapete e quadro | 45 e 75 | Personalização opcional no piso e na parede. Tapete não bloqueia passagem. |
| Cama restaurada | 150 ou 15 madeiras | Trocar o acabamento e definir onde acordar. Garantir sempre uma cama utilizável. |

Os cinco preços de cadeira, mesa, luminária, tapete e quadro vêm do catálogo atual. Outras cifras e receitas são hipóteses. A sala compete com uma mesa e duas cadeiras por 16 madeiras. Comparar o valor de venda dos insumos com o preço da loja, sem revenda de móveis nesta etapa. Sem bônus acumuláveis, ganho de tempo ao sentar ou penalidade por dormir na cama antiga. A biblioteca, o banho e a maturação mantêm os benefícios existentes. A mina fornece material opcional para luz, sem exigir combate para dormir ou guardar a primeira safra.

## F04 · Continuidade e critérios de aceitação

- Para um jogo novo, criar somente a cama. Para campanha existente, preservar pelo menos a área antiga, mesmo sem expansão. Manter IDs de obras, mobília, itens, quantidades, fila e dia de entrega. Não cobrar retroativamente, conceder pasto nem duplicar os canteiros. Versionar a migração e testar duas cargas consecutivas.
- Salvar tipo, cômodo, célula e orientação. Ao ampliar, converter posições pela âncora da porta. Devolver peças sem encaixe ao depósito com aviso. Preservar cama e ponto de despertar válidos antes de reposicionar o jogador.
- Validar caminhos pela área real dos pés desde a porta até cama, baú, cada posto, cadeira e saída. Recusar bloqueios antes de cobrar. Provar o caso de cercar um posto sem sobrepor sua célula. Conferir clique, toque e foco do controle.
- Testar mochila cheia, zero ouro, receita indisponível, última unidade de madeira, compra repetida, cancelamento e carga no dia da entrega. Conferir que atalhos, áudio, sombra, fumaça e colisões de estruturas ausentes também somem.
- Jogar a abertura até vender, cozinhar, mobiliar e ampliar em teclado e mouse, controle e toque. Medir dias até o primeiro móvel, primeira obra e primeira refeição. Comparar quem só planta, quem minera cedo e quem investe em animais. Registrar bloqueios de tutorial e missões.

## Ordem proposta para especificar

1. F01 e migração F04 com protótipo visual da cabana, quintal e entrada. Provar um ciclo completo de colheita, guarda, venda, sono e recarga.
2. F02 com quatro plantas e fachadas, prévia de obra, rotas e compatibilidade dos anexos.
3. F03 com térreo editável, estoque e oficina. Primeiro validar cadeira, mesa e baú. Depois incluir iluminação, armário e acabamentos.
4. Regressão F04 nos três controles, incluindo saves anteriores e uma expansão com casa mobiliada.

Antes da especificação, decidir se a primeira sala vem no contrato do terreno e se a forja particular deve existir. Recomenda-se incluir a sala e deixar a forja opcional para preservar viagens à cidade. Custos novos, dimensões e prazo de acesso precisam de teste. Este refinamento não aprova nem ativa mudanças na campanha.
