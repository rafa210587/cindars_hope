# Intervalo entre poções

## Regra de jogo

O catálogo em `docs/design/gameplay/loot_crafting_economy/ITEM_CATALOG_DIRECTION_v1.0.md`, §7, define as poções de vida em 35% e 60% de PV e as de mana em 40% e 70% de MP. A linha da poção de vigor especifica 60 segundos de regeneração aumentada e cinco minutos de recarga interna. As quatro linhas de vida e mana não especificam intervalo entre doses. O cooldown da habilidade de suporte de um companheiro é outro mecanismo.

No navegador, `prototipo/mochila.js` resolve os efeitos e o débito da pilha. Os botões da barra e da mochila chegam ao mesmo consumidor. A poção de vigor armazena sua próxima disponibilidade no relógio da aventura. O botão Consumir da mochila e o atalho recusam poções de vida sem déficit de PV. As teclas 1–4 na exploração acionam habilidades de combate.

## Contraprova no Chromium

A partida R27 no andar 100, expedição 159, começou com 20 poções pequenas de vida. Atingido pelos inimigos, o personagem chegou a 61/150 PV. Pela mochila, uma dose levou os PV a 114 e a pilha a 19. No mesmo painel, o atalho 1 aplicou a dose seguinte 30,5 ms depois, elevou os PV a 150 e deixou 18 poções. O relógio da aventura ficou parado entre as doses, pois a mochila pausa o combate. Uma terceira tentativa com vida cheia preservou a pilha.

Ao retomar a luta, outro golpe abriu déficit real. O botão do HUD curou e consumiu a 18ª unidade da pilha, deixando 17. A recarga do save preservou as 17 e os 150 PV. As amostras estão em `percurso.json` e a captura está em `segunda-dose.webp`.

## Unity

A revisão foi estática. Em `Assets/_Game/Scripts/UI/InventoryPanelController.cs`, o botão de uso chama `ItemUseManager.TryUseItem`, que aplica o handler e remove uma unidade após sucesso. O bootstrap de consumíveis registra o `ConsumableFoodUseHandler`. Esse handler lê fome, vigor e efeitos de status. O asset da poção pequena de vida contém 10 de fome; os assets de vida média e de mana pequena/média contêm zero de fome e vigor. Todos os quatro têm a lista de status vazia. Esse caminho de uso no Unity não implementa os efeitos nominais de PV e MP do catálogo. A entrada numérica de `HotbarDebugInput.cs` seleciona slots; não estabelece cooldown.

O ensaio não identificou divergência de cooldown de vida/mana no protótipo. A discrepância de efeitos do Unity foi comunicada à integração. Este ensaio não alterou runtime nem executou o Unity em Play Mode.
