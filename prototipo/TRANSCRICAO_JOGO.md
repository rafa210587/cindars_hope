# Transcrição de Cindar’s Hope para o navegador

## Equipamento do protagonista no navegador

| Origem e alcance | Implementação | Verificação |
|---|---|---|
| 29 armas existentes e 11 aprovadas para o protótipo, 18 armaduras, 8 capas e 6 amuletos | piloto-catalogo.js, equipamento-jogo.js, aventura-dados.js, mochila.js. A pá permanece uma ferramenta. Os 29 modelos adicionais usam a marca proposed e preços do protótipo. | testes/forja-modelos.test.cjs, testes/piloto-catalogo.cjs |
| Forja por modelo, custos, runas, dano e defesa. Balanceamento experimental do navegador | estado.js, aventura.js, app.js. Personagem e mochila. Escudos incompatíveis em saves legados voltam à mochila ou às entregas. | testes/forja-combate.test.cjs, testes/equipamentos-mochila.test.cjs, testes/ficha-vaalara.cjs |
| Poses, trajes, tintura, centelhas e rastro curto | mundo.js, heroi-equipado.js, arsenal-visual.js e módulos piloto. gestos-equipados.js usa os tempos de trabalho, técnicas especiais e reação para animar o corpo vestido. Teste com --jogo --gestos. | testes/piloto-protagonista.cjs --jogo, testes/piloto-empunhadura.cjs |

O protótipo usa os quatro ambientes habilitados em `ProjectSettings/EditorBuildSettings.asset`. A campanha combina o estado da fazenda e da cidade, os snapshots de exploração, a progressão do personagem, as missões e a Fonte. Os testes rápidos iniciam uma cópia independente.

## Onde conferir cada capacidade

| Domínio | Fonte no jogo | Entrada na campanha | Entrada direta e evidência |
|---|---|---|---|
| Novo jogo e prólogo com quatro telas | `Scripts/Narrative/IntroSequenceModel.cs`, `Scripts/UI/Title` | Título → Iniciar campanha; avançar ou pular | Menu → Nova campanha. Texto provisório do modelo de introdução. Teste de navegador. |
| Mundo, câmeras, movimento, colisão, portas e animações | `Assets/_Game/Scenes`, `Data/City/Interiors`, `Resources/PlayerSprites` | WASD, setas, clique/toque; M para escolher um caminho | Explorar região e endereços. [Matriz das cenas e animações](matriz-mundo.md). |
| Produção, animais, pesca, cultivo, oficina, estoque e construção | `Scripts/Farm`, `Scripts/Craft`, `Data/Seeds` | Canteiros, lago, pasto, remessas, bosque e bancada | Primeiro plantio, Colheita e remessa, Pesca no píer, Rebanho e produção, Oficina. [Matriz de vida em Dornécia](matriz-aldeia.md). |
| Cidade, moradores, diálogo, trabalho, relações, missões e calendário | `Scripts/City`, `Scripts/NPC`, `Scripts/Quests`, `Scripts/Companions`, `Scripts/World` | Ruas, portas, lojas, quadro e diário | Testar morador ou endereço pelo catálogo, abrir uma jornada de cidade ou festa. [Ações, dados de origem e testes](matriz-aldeia.md). |
| Caverna, inimigos, morte, mineração, bestiário e pós-jogo | `Scripts/Cave`, `Scripts/Enemy`, `Scripts/Fonte`, `Scripts/MainProgression` | Mina, descidas, marcos, batalha e Fonte | Do primeiro encontro ao nível 101 e à escolha final. [Matriz da aventura](matriz-aventura.md). |
| Equipamento, ataques, habilidades, magias, reparo e progressão | `Scripts/Equipment`, `Scripts/Combat`, `Scripts/Skills` | Ficha K, árvore U, inventário I, ações no mundo | Grimório, encontros e seleção de ID no catálogo. [Efeitos e limites de equivalência](matriz-aventura.md). |
| Inventário de 40 espaços, pilhas e seis atalhos | `Scripts/Inventory/InventoryManager.cs`, `InventorySlotOperations.cs`, `Scripts/Foundation/HotbarState.cs` | I → selecionar pilha → dividir, mover, unir, trocar, atribuir atalho ou consumir | Inventário e teste por item. `estado.test.cjs` cobre pilhas, persistência, consumo e falta de espaço em transações. |
| Fome, vigor, fadiga e sono | `Scripts/Player/FoodConsumer.cs`, `Scripts/Player/Conditions` | Ficha, H para comer, cama e passagem de tempo | Personagem, descanso e uso de alimento por item. A taxa de fome e o relógio são ajustes de playtest. |
| HUD, pausa e foco do teclado | `Scripts/UI/Input/GameplayInputRouter.cs`, `docs/game_rules/input_map.md` | Barra do jogo, Esc, atalhos, interação e feedback | Menu → Layout. Os dois layouts web compartilham a partida; a comparação Unity usa uma captura identificada. |
| Áudio e tela | `Scripts/UI/System/GameAudioSettings.cs` | Menu → Som e tela | Geral, efeitos, música, falas e tela cheia. Trilha local por estação, bioma, vigília de Nyx e vida do chefe. Sinais de combate em `aventura.js`, limites em `trilha-vaalara.js`, síntese em `vozes-criaturas.js` e falas locais em `audio/falas/`. Cobertura em `testes/som-*.cjs` e `testes/trilha-vaalara.test.cjs`. |
| Salvar e continuar | `Scripts/Save/SaveManager.cs` como referência de dados por ID | Salvamento local automático, salvar agora, continuar | Chaves de campanha/teste independentes. Casos de storage indisponível, reload e snapshot nos testes de estado e do navegador. |
| Pesquisa por ID, comparação de referência e notas | `../Aelyndor-Kings/prototipo` | Barra superior, menu e “Anotar esta situação” nos painéis | As notas guardam dia, local, painel, última ação e layout. Cobertura em `testes/navegador.cjs`. |

Os assets derivados e os nomes do catálogo vêm do checkout. Valores de playtest, composição visual candidata, mecânicas comprimidas e lacunas de equivalência estão identificados nas três matrizes. Contagem de registros e testes de domínio não medem fidelidade de animação nem substituem um playtest do balanceamento integral.
