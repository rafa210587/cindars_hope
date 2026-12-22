# A caverna de Vaalara no gerador e no protótipo

## De onde vem a escala

Na revisão histórica `38bc1b0a`, o gerador efetivamente usava o retângulo de **160 × 96 células**. Rodamos o código daquela revisão com mundo 45 e expedição 1. O primeiro andar teve **14 salas e 5.767 células caminháveis**. Na revisão `1b68e710` entraram mapas quadrados de 42, 55 ou 65 células de lado. A revisão `e691763e` fez a escala crescer com a profundidade. [Planta produzida pelo gerador histórico](../biomas/planta-unity-historica.png).

O Unity monta o andar inteiro. Na cena de caverna, a câmera ortográfica com semialtura de 7,5 unidades mostra cerca de 15 células na vertical. O jogador precisa atravessar várias telas. A entrada fica no centro da primeira sala ordenada por posição e a descida na sala cujo centro fica mais distante da entrada em linha reta. O gerador liga os centros com corredores em L e sorteia conexões extras entre pares de salas.

O asset da cena define 160 × 96 células. Esse tamanho é usado quando o gerador recebe apenas a configuração. O controlador da partida fornece também um perfil de bioma, que escolhe um mapa quadrado. Os lados-base são 60, 64, 69, 74, 79, 90 e 90 células. A semente pode reduzir ou aumentar o lado em seis. O documento de direção descreve outra escala pretendida, com andares grandes de até 224 × 136 e excepcionais de até 288 × 176. Esses três números vêm de caminhos diferentes. [Configuração](../../../Assets/_Game/Data/Cave/CaveGenerationConfig_Default.asset) · [Controlador da partida](../../../Assets/_Game/Scripts/Cave/CaveLevelRuntimeController.cs) · [Perfis](../../../Assets/_Game/Scripts/Cave/Generation/CaveBiomeLayoutProfile.cs) · [Direção de escala](../../../docs/design/gameplay/cave/CAVE_LEVEL_GENERATION_LAYOUT_BIOME_DIRECTION.md).

Rodamos o gerador C# do checkout em um harness fora do Editor, com as configurações serializadas e equivalentes das primitivas de Unity. Na semente de mundo 45 e expedição 1, o andar inicial teve 1.384 células de chão, e o abismo teve 6.282. As plantas usam a mesma escala. [Gerador C#](../../../Assets/_Game/Scripts/Cave/Generation/CaveProceduralGenerator.cs) · [Plantas da Pedra e do Abismo](../biomas/planta-unity-1-71.png).

| Faixa ensaiada na semente 45 | Andar | Grade efetiva | Salas colocadas |
|---|---:|---:|---:|
| Pedra | 1 | 60 × 60 | 7 |
| Fúngica | 11 | 58 × 58 | 13 |
| Gelo | 26 | 69 × 69 | 6 |
| Fogo | 41 | 68 × 68 | 9 |
| Ruínas | 56 | 85 × 85 | 9 |
| Abismo | 71 | 96 × 96 | 29 |
| Núcleo | 86 | 96 × 96 | 17 |

Na segunda semente, mundo 46 e expedição 1, a Floresta Subterrânea gerou 20 salas em 70 × 70 células, e o Gelo gerou cinco em 63 × 63. Nas duas amostras a arquitetura do bioma fúngico tem mais divisões.

O protótipo de navegador usa um campo de 1.536 × 1.024 pixels de mundo, com escadas em posições fixas. Para andares novos, ele guarda no save paredes laterais irregulares, afloramentos, fendas, vestígios e objetos quebráveis. A geometria altera a caminhada e sobrevive ao retorno. A equivalência com a exploração do app depende de trazer a rede de salas, a escolha de saída e a escala em relação à câmera. Apenas aumentar o campo atual prolongaria a caminhada em uma mesma clareira. [Duas sementes no mesmo andar do navegador](../biomas/comparar-sementes.webp).

## Fontes de Vaalara

O guia original de Dornécia descreve um reino erguido sobre ruínas de Bromécia e registra a Caverna do Eco em **Luvinir**. Ela oferece uma referência acústica para o Gelo. A cronologia e a direção de cânone associam os arcos e portais a Elyndor. Usar uma inscrição bromeciana na alvenaria e uma peça de arco de Elyndor num alinhamento profundo permite que o jogador perceba duas camadas de ocupação. A atribuição de uma sala, fornalha ou túmulo específico à história de Cindar’s Hope exige evidência própria. [Guia original de Dornécia](<../../../../Vaalara/Vaalara - Voltando ao Começo-20260110T040833Z-1-001/Vaalara - Voltando ao Começo/Reinos/DORNECIA_Guia_Completo.md>) · [Direção de cânone no jogo](../../../docs/design/lore/VAALARA_GAME_CANON_DIRECTION_v1.0.md) · [Guia visual dos biomas](../../../docs/design/gameplay/cave/CAVE_BIOME_VISUAL_REFERENCE.md).

## O que ficou do debate com o Fable

Fizemos duas rodadas com Claude Fable 5.2. Na primeira, ele priorizou Fogo e Abismo. Ao confrontar essa leitura com a colisão real e os perfis de geração, concordamos em priorizar Fúngico e Gelo. Os dois têm dimensões externas próximas. O que o jogador deve sentir ao caminhar é diferente. O relevo de Fogo já muda os desvios locais entre sementes, enquanto a rede de salas continua ausente no navegador. [Duas rodadas e réplica](biomas-rodadas.md) · [Modelo, sessões e fontes](biomas-rodadas.json).

| Ambiente | Direção discutida para a exploração | O que pode variar por expedição |
|---|---|---|
| Pedra, 1–10 | Seguir os trilhos e reconhecer o caminho de volta à superfície. Uma galeria escorada convida a buscar cobre. | Bifurcações, reservas de cobre e caixotes. Convém ensinar a quebra em segurança. |
| Fúngica, 11–25 | Câmaras pequenas ligadas em laço. Chapéus iluminam bifurcações e o micélio ajuda a reencontrar uma sala. | Ligações entre câmaras e colônias. Uma bolsa seca precisa de silhueta diferente de uma cápsula tóxica viva. |
| Gelo, 26–40 | Poucas câmaras largas. Do lado de fora de um lago, o jogador enxerga tanto a travessia exposta quanto o contorno seguro. | Recorte do gelo e posição dos veios. O eco de Luvinir inspira um aviso audível de queda, acompanhado por sinal visual. |
| Fogo, 41–55 | Corredores de basalto levam de uma fornalha a outra. A lava separa destinos, e as travessias permanecem legíveis. | Ligações, fissuras e margens de obsidiana. Usar o cadinho para alterar uma passagem é uma proposta de mecânica. |
| Ruínas, 56–70 | Galerias e catacumbas de alvenaria sugerem a herança de Bromécia. Um desabamento faz a rota abandonar a obra humana e atravessar rocha natural. | Galerias interrompidas, inscrições e urnas. Um arco arquitetônico comum pode existir aqui sem ser um portal de Elyndor. |
| Abismo, 71–85 | Separar ilhas por vazios e pontes, com luz suficiente para ler a próxima borda e as ameaças. | Quais conexões viram pontes, posição das balizas e dos abrigos. A ossada é um marco do protótipo. |
| Núcleo, 86–99 | Veias de Pedra Negra e membranas que pulsam conduzem a câmaras corrompidas. Manter a passagem reconhecível em cada fase de luz. | Veias, casulos e estreitamentos. A aparência de raiz não deve prometer a colheita do Fruto Mana. |
| Portão, 100 | Antessala e arena legível para o Carcereiro. A luta precisa de espaço para ler avisos e se reposicionar. | Proposta de limitar a variação aos acabamentos da arena. Grilhões de fase dependem do desenho do encontro. |
| Arquivo, 101 | Composição especial para Vel-Karaum, Cindrathel e o Arquivista. A escolha Proteger, Selar ou Usar pertence à Fonte. | Preservar a sequência dos encontros. As cores dos arcos de Elyndor podem inspirar materiais sem dividir o final em três alas obrigatórias. |

O primeiro teste de fidelidade deve usar os andares 11 e 26 com duas sementes, comparando salas efetivamente colocadas, tamanho da maior câmara, caminhos alternativos e orientação do jogador sem a interface. A hipótese inicial do Fable de exigir o triplo de salas não descreve a amostra do próprio Unity: nela, 13 contra 6 já produzem experiências distintas. O critério precisa partir das plantas e do percurso. [Sequência de encontros e escolha final no protótipo](../../matriz-aventura.md).

## Desenhos que voltaram ao navegador

O kit antigo de Pedra tem 36 PNGs. O atlas do protótipo já continha as peças, mas o desenho do terreno quase não recorria a elas. O chão da Pedra agora usa as variações da lajota e o detalhe de piso, e a parede usa as faces do kit. Trilhos, picareta quebrada, pedriscos, musgo e ossos reaparecem onde fazem sentido. Os nós mineráveis usam as rochas originais como base para distinguir os materiais. O carrinho já era uma peça reaproveitada. [Catálogo de arte da caverna](../../../docs/art_catalog/world_cave/) · [Rochas de minério do Unity](../../../Assets/_Game/Art/Generated/World/props/) · [Prancha das peças](../biomas/arte-unity-reutilizada.webp).

A direção de arte registra oito ilustrações-alvo e três pranchas de baús, perigos e instalações na pasta histórica `art/world_gpt/raw/cave_guides/`. Os onze PNGs de referência não foram localizados nesta restauração. Os tiles e sprites recuperados permitem reconstituir a mineração da Pedra e aproveitar detalhes nas demais faixas. Os perfis como o da Floresta apontam para elementos decorativos, mas seus campos de tiles de piso e de parede estão vazios no asset examinado. Uma paleta aplicada ao kit de Pedra ainda deixa em aberto a autoria específica de paredes fúngicas, superfícies de gelo e alvenaria das ruínas. [Inventário das ilustrações antigas](../../../docs/design/gameplay/cave/CAVE_BIOME_VISUAL_REFERENCE.md) · [Perfil da Floresta](../../../Assets/_Game/Data/Cave/Biomes/CaveBiomeArtProfile_biome_forest.asset).
