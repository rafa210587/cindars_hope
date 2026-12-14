# Paridade de interface com o protótipo de Vaalara

Escopo autorizado pelo jogador: refazer todas as telas do Unity conforme o protótipo jogável. Usar o protótipo como referência de composição, navegação, tipografia, cores, estados e adaptação em retrato; manter as ações reais, o idioma e o save do Unity. Incluir mapa e apresentar evidência verificável e diferenças restantes.

## Ampliação autorizada em 7 de dezembro de 2026

O jogador escolheu copiar também os estoques, equipamentos e a geografia do protótipo. A fonte canônica para estes dados passa a ser o protótipo jogável. Portar os lotes e os valores das transações, os tipos de equipamento, os atributos e os pontos de interesse às operações reais do Unity. Manter legíveis os saves existentes, os identificadores de conteúdo e os valores já serializados dos slots. Na fazenda e em Cindar’s Hope, validar a chegada, a colisão e o destino das interações junto com a aparência do cenário.

## Entrega e verificação

A [galeria local](../../docs/validation/spec_paridade_telas_vaalara_v1/index.html) abre as capturas em resolução original. Cada um dos 56 estados tem uma referência do protótipo e uma captura do Unity em Play Mode. O seletor permite alternar a tela e sobrepor as duas imagens na resolução original. A loja, a ficha, as habilidades, as transferências e o diário usam cenários reproduzidos na versão atual do protótipo.

| Área | O que conferir |
| --- | --- |
| Abertura e campanha | Arte do entardecer, introdução, HUD, pausa, idioma, som e controles. |
| Mochila e personagem | Ícone, nome e pilha, confirmação de descarte, equipamento ao redor do personagem e prévia da troca compatível. |
| Economia | Seleção da oferta e comparação antes da compra, seleção das unidades na venda, transferência de pilhas no baú e previsão de remessas para o dia seguinte. |
| Oficina e habilidades | Quantidade de fabricação e saldo de cada material, custo do próximo nível e impedimentos para aprender. |
| Missões e exploração | Conversa, oferta, progresso e recompensa, acompanhamento, posição no atlas, objetivo e destino independentes, bestiário e calendário. |
| Interações no mundo | Fonte, canteiros, quadro da fazenda, seleção de checkpoint e recuperação usam a apresentação de Vaalara. A galeria inclui a Fonte e a recuperação. |

Os [35 cenários integrados do Play Mode](../../docs/validation/spec_paridade_telas_vaalara_v1/validacao-integrada.xml) passaram. Eles exercitam os 23 destinos da fazenda e da cidade, as portas das 24 casas de Cindar’s Hope, a chegada da fazenda, a entrada na ferraria, o saldo da loja, o descarte, as prévias de equipamento e a entrega de materiais pelo diário. Os [263 testes de regras em Edit Mode](../../docs/validation/spec_paridade_telas_vaalara_v1/regras-da-campanha.xml) passaram. Eles incluem os atributos das armas, o custo fracionário de esquiva após carregar a campanha, a entrega de materiais, os limites de revenda de itens comprados e o pagamento das remessas. O exemplo de trigo usa 8 unidades na mochila, envia 3, deixa 5 e acrescenta 36 ouros aos 4 já previstos para a manhã seguinte.

O [HUD de toque](../../docs/validation/spec_paridade_telas_vaalara_v1/hud-toque-retrato.png) foi exercitado em retrato no Editor com movimento, cancelamento, guarda simultânea e bloqueio de ações por modal. A galeria inclui o atlas com a lista de destinos, a seleção em inglês e as pilhas do baú. A avaliação em telefone físico e a aceitação visual pelo jogador seguem abertas. O navegador e o Unity rasterizam texto separadamente. Posições de moradores, partículas e quadros de animação dependem do instante da captura.
