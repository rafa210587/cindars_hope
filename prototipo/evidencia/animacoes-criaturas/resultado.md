# Animações das criaturas

O ataque real do Reaver abissal usava um ID que a folha da criatura desconhecia. O mesmo problema afetava golpes de guardiões, criaturas comuns, chefes e variantes de arena. Cada ação desconhecida podia levar o renderizador a escolher outro desenho em plena preparação.

| Cobertura | Resultado |
|---|---:|
| Espécies no catálogo | 178 |
| Pares espécie/ação nos conjuntos básicos | 383 |
| Pares adicionais usados pelo combate | 76 |
| Pares espécie/ação com linha definida | 459 |
| Espécies com mapeamento especial revisto | 47 |
| Folhas de espécie regeneradas nas versões original e HD | 50 |
| Linhas de animação no catálogo atualizado | 1.143 |
| Células no catálogo atualizado, incluindo repouso e caminhada | 18.288 |

O gerador relaciona a mecânica do golpe a uma pose do próprio corpo. Por exemplo, o Rasgo de Fase usa a investida do Reaver, a foice usa um talho amplo, e a riposta e o reflexo do mestre da lâmina têm preparações distintas. A pancada em área do campeão orc usa a pose de bater no chão. Poses compatíveis podem compartilhar uma linha. Uma ação futura ainda sem mapeamento mantém o corpo da espécie visível. Uma folha HD antiga com uma quantidade incorreta de linhas cai para a versão normal da mesma espécie.

Quatro pinturas de origem continham duas criaturas diferentes lado a lado. O gerador agora recorta o sacerdote das runas, a mão do Arauto, o elemental de Nyx e o berserker orc individualmente, inclusive no atlas usado enquanto a folha é carregada. As pinturas de grupos identificados, como os Gêmeos de Cascalho e o cardume, mantêm a composição. [Antes e depois](recortes-antes-depois.png)

O Chromium carregou o catálogo. Uma demonstração controlada chamou o renderizador do jogo para seis golpes, desenhando preparação, contato e recuperação. O GIF mantém os seis corpos ampliados para leitura em tela pequena. [Ver a animação](golpes.gif) · [Consultar o inventário completo](inventario.csv) · [Conferir a medição do Chromium](chromium.json)

Também foi aberta uma cópia do combate do andar 85, expedição 188. O Reaver executou o Rasgo de Fase na linha 6 durante preparação e soltura; o carrapato do vazio usou a linha 4 ao preparar a Sanguessuga. Esse trecho é uma execução do jogo. A demonstração dos seis golpes é uma amostra visual controlada. [Registro do encontro](encontro-85.json)
