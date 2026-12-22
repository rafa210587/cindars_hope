# Óleo de fogo de Ozzra

O arqueiro acertou a mesma Sombra do Juramento no andar 65 com uma flecha de madeira. Antes da correção, o dano foi **65** nas duas tentativas, com e sem o óleo. Depois, o arco sem óleo tirou **65 PV**, e o arco untado tirou **81 PV**. O alvo estava com 87 PV, nenhuma flecha foi crítica e as quatro tentativas partiram do mesmo arquivo de campanha.

## Da coleta à bancada

O personagem de nível 62 retomou a fazenda da R14 com 23 PV, espada de mithril quebrada e mochila cheia. Na primeira saída, caiu antes de recolher a presa. Na repetição dormiu na fazenda, despachou a madeira que ocupava espaços e equipou uma espada de aço íntegra. Entrou na caverna, alcançou o marco 40 e desceu ao 41. O contador de cães de brasa passou de 45 para 46 e as presas na mochila passaram de 214 para 215. [Tentativa com 23 PV](coleta-sem-descanso.json) · [Coleta com descanso](coleta.json) · [Captura no 41](presa-na-caverna.webp)

O personagem retornou pela escada, atravessou a fazenda e a cidade, entrou no Laboratório de alquimia no distrito Templo e fonte e caminhou até a estação de Ozzra. Fabricar e recolher consumiram **uma presa de brasa e uma fibra**, entregaram **um óleo** e mantiveram a carteira em 5.670 moedas. A continuação começou reabrindo a partida com o óleo na mochila. [Recibos da estação](laboratorio.json) · [Laboratório no navegador](estacao-ozzra.webp)

## Golpe, perfil e uso da arma

O óleo acrescenta uma vantagem de 25% ao dano antes do arredondamento e da defesa, contra oponentes com fraqueza declarada. A Sombra do Juramento usa a matriz de mortos-vivos, que declara fogo. O filtro anterior procurava pedaços de palavras no nome e na facção da criatura. Agora o catálogo do protótipo deriva as afinidades dos perfis autorados e inclui exceções das fichas. Uma fraqueza específica de 35% como a do Shambler utiliza a vantagem maior uma vez. O bônus permanece vinculado à arma untada. [Ficha da Sombra](../../../../../Assets/_Game/Data/Enemies/Roster/enemy_oathless_shade.asset) · [Matriz de mortos-vivos](../../../../../Assets/_Game/Data/Enemies/VulnerabilityProfiles/vulnmatrix_undead.asset) · [Extrator verificável](../../../../ferramentas/caverna/fraquezas-oleos.cjs)

| Alvo e situação no Chromium | Sem óleo | Com óleo |
|---|---:|---:|
| Sombra do Juramento, arco básico, antes | [65](sem-antes.json) | [65](com-antes.json) |
| Mesma sombra e arco após a correção | [65](sem.json) | [81](com.json) |
| Golem do Enigma, neutro ao fogo, mesmo andar | [65](sem-neutro.json) | [65](com-neutro.json) |
| Mesma sombra, óleo aplicado à espada e arco reequipado | [65](sem.json) | [65](com-troca.json) |

O alvo e a espécie do golem são os mesmos nas duas cópias, ambos cheios antes da flecha. A recarga usou o mesmo checkpoint em todos os controles de dano. As 27 regressões cobrem arma trocada, limite de 180 s, duplicação de vantagem e efeitos anteriores do Wyrm e da preparação de expedições. [Testes](regressoes.txt)

Em outra cópia o jogador untou a espada de aço e caminhou na fazenda sem acelerar o relógio. Um save intermediário registrou a cobertura ainda ativa após 60,13 s. Na primeira leitura após o prazo de 180 s, a marca havia saído da lista de efeitos, e o teste do golpe confirmou o limite exato. Essa caminhada também ficou fora dos 45 minutos da campanha principal. [Tempo de jogo observado e efeitos finais](validade.json)

## Venda dos insumos ou do óleo

Duas cópias do save de produção tinham 5.670 moedas e uma remessa anterior idêntica. O jogador despachou os dois ingredientes em uma cópia e o óleo na outra, depois dormiu. A carteira fechou em **6.171** no primeiro caso e **6.170** no segundo. A remessa anterior rendeu 450 em ambas. A receita correspondeu a **51 moedas de ingredientes** (45 da presa + 6 da fibra) e a **50 moedas de produto**. Nesta partida fabricar para revender custou uma moeda; usar o óleo concedeu a vantagem de combate. A direção de economia estima insumos em aproximadamente 24 e produto em 50. Os dados executáveis e a remessa indicaram 51 e 50. [Venda da presa e fibra](venda-insumos.json) · [Venda do óleo](venda-oleo.json) · [Referência de preços e materiais](../../../../../docs/design/gameplay/loot_crafting_economy/ITEM_CATALOG_DIRECTION_v1.0.md)
