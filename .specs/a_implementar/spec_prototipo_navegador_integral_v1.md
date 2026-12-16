# Cindar’s Hope jogável no navegador

**Estado** · Execução autorizada por Rafa. Protótipo disponível para playtest. Evidência e diferenças de fidelidade em [prototipo/LEIA-ME.md](../../prototipo/LEIA-ME.md). Aceite visual e de ritmo pendente.  
**Tipo** · Protótipo de gameplay e interface, anterior à integração Unity.  
**Escopo de escrita** · `prototipo/`. Domínios independentes podem ser produzidos em paralelo após definir o contrato de estado.  
**Referência** · `../Aelyndor-Kings/prototipo/{index.html,LEIA-ME.md,TRANSCRICAO_JOGO.md}`.

## Experiência e fontes

Na caverna, o mercador errante percorre devagar o piso livre do andar, para ao alcance de negociação e retoma a caminhada quando o jogador se afasta. A revisita preserva a posição e as ofertas.

Abrir `prototipo/index.html` por duplo clique, iniciar uma campanha, caminhar pelos espaços, interagir, progredir até a escolha final e retomar o save no navegador. O seletor “Ir direto para” também abre cada situação difícil de alcançar em uma cópia de teste. O jogador pode comparar a mesma situação em dois layouts, ver uma captura identificada do projeto quando disponível e registrar observações por local, ação e layout.

A referência usa scripts locais, estado compartilhado e telas interligadas. Em Cindar’s Hope as quatro cenas habilitadas em `ProjectSettings/EditorBuildSettings.asset` são Farm, Town, Cave e TownInterior. Usar as imagens e sequências do próprio jogo, com transparência, direção, proporção e leitura em escala nativa. Consultar `Assets/_Game/Data`, os consumidores em `Assets/_Game/Scripts`, `docs/game_rules` e as specs de cada domínio para preservar IDs, custos, pré-condições e efeitos. Marcar conteúdo proposto e sua origem. Divergências entre regra publicada e implementação entram na matriz para decisão.

## Cobertura e jornadas de aceite

| Jornada | O que deve ser possível observar e testar |
|---|---|
| Início e mundo | Título, novo jogo, tutorial, continuar, pausa, controles; caminhada e colisão, câmera, viagem e retorno; relógio, calendário, estações, clima e fases da lua. |
| Fazenda | Preparo, plantio, rega, adubo, estágios e colheita; árvores, coleta, pesca com janela e cancelamento, animais, produção, processamento, estufa, construções, expansão, baú, remessas, visitantes e descanso. |
| Cidade e interiores | Sete distritos, lotes e residentes do catálogo; portas e travessia, agendas, diálogo, presentes, amizade, lojas, serviços, hospedagem, contratos, oficinas, companheiros e seus trabalhos. Conferir Renko, Carvalho Torto e GateKeeper individualmente. |
| Personagem e economia | Ficha, vitais, consumo, XP, níveis, árvores, compra, respec, slots, equipamento por mão, durabilidade, reparo, inventário e pilhas, compra e venda; fabricar, salvar durante o trabalho e recolher uma vez. |
| Caverna e combate | Andares, recursos, loot, bestiário, inimigos por bioma, perseguição, ataques e chefes; conjuração, projéteis, efeitos, recarga, bloqueio e esquiva; subir e descer preservando o andar, morte, Anya e recuperação. |
| Narrativa | Aceitar e acompanhar objetivos; entrega única das recompensas; ameaças, atos, fragmentos, funções da Fonte e escolhas finais elegíveis, com consequências visíveis. |
| Animação e interface | Andar nas quatro direções, executar ação de ferramenta, ataque, magia, reação, derrota, movimento de animais/NPCs, portas, água e transições. HUD, barra rápida, modais, feedback de ação bloqueada, navegação por teclado. |

## Implementação por entregas integradas

O levantamento inicial em `Assets/_Game/Data` encontrou 316 arquivos de asset em Items, 107 em Skills, 77 em Combat, 60 em Bestiary, 64 em Craft, 24 em Dialogues e 28 em Economy. Essas contagens incluem assets auxiliares; a conferência de cobertura deve usar os IDs alcançáveis nos catálogos. Conferir `MainProgression/EndgameContracts.cs` para os níveis 100 e 101, revelação do Arquivista, três escolhas (proteger, selar e usar) e políticas de pós-jogo. A matriz deve incluir esses estados e suas condições.

1. Criar `prototipo/TRANSCRICAO_JOGO.md`: uma linha por capacidade específica, caminho/ID de origem, acesso pelo mundo, acesso direto, estado de implementação e evidência. Varrer também as capacidades fora dos exemplos da tabela. Distinguir runtime, especificação aprovada e proposta futura.
2. Criar `index.html`, `estilo.css`, `estado.js` e `app.js`. Centralizar `dispatch(estado, acao)`, `salvar(estado)` e `carregar()`. Save versionado somente com IDs e valores simples; chave de teste independente. Ação recusada devolve motivo e preserva recursos. Escrita indisponível mantém a sessão e informa o jogador.
3. Criar catálogos locais derivados dos assets, módulos por domínio e renderer com câmera, colisões e animações. As cenas enviam ações ao mesmo estado usado pelas telas. Aplicar as regras de Cave Stable Run da FASE9F: buscar snapshot por seed e nível antes de gerar; gravar alterações antes de sair.
4. Integrar as jornadas da tabela numa única campanha. Predefinições para comparar layouts e exercitar chefes, calendário, escolhas e recuperação reutilizam as mesmas ações. Registrar a origem de cada simplificação visual ou mecânica.
5. Vincular cada linha da transcrição a cenário de teste. Registrar resultados do navegador e comparação visual em `prototipo/LEIA-ME.md`, com instruções de abertura e cobertura pendente.

## Verificação

- `node --test prototipo/testes/*.test.cjs` deve encerrar com código 0. Cobrir, entre outros, `cicloColheitaVenda`, `lojaFechadaPreservaSaldo`, `trabalhoRetomadoUmaEntrega`, `revisitaPreservaAndar`, `recuperacaoSemDuplicarItens`, `escolhaFinalRespeitaFragmentos` e `atalhoPreservaCampanha`.
- Jogar pelo navegador do título ao primeiro plantio, venda, missão e combate, e testar as situações tardias a partir dos estados preparados. Reabrir o navegador e comparar posição, inventário, progressão e snapshot.
- Registrar capturas dos quatro ambientes, HUD e modais em dois tamanhos de janela e sequências de animação em movimento. Comparar proporção, direção, contato com o chão e legibilidade com as referências.
- Só declarar cobertura integral quando cada capacidade levantada tiver ação executável e evidência. Reservar o aceite de layout, ritmo e animações para o playtest de Rafa.
