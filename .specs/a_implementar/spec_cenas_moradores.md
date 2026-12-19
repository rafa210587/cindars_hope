# Protótipo — cenas e escolhas nos pedidos de Pip, Gruta, Yael, Maelor e Tibbet
Decisão do jogador nesta sessão, a partir de `docs/refinements/a_implementar/ref_missoes_moradores_e_eventos_v1.md`. O ENREDO é a história válida. Nada facilita combate, cura ou progressão.

Cada pedido pessoal dessas cinco pessoas termina numa cena curta, com duas ou três escolhas. A cena mostra a personalidade e, no terceiro pedido, o segredo do ENREDO. Pedidos com objetivo (coleta, entrega, investigação, abate) mantêm o objetivo; ao cumpri-lo, a conclusão passa a ser a escolha. Pedidos de conversa só se concluem na cena, na hora certa; uma conversa qualquer deixa de contar.

Contrato. As cadeias mantêm os IDs existentes (`sq_pip_*`, `sq_gruta_*`, `sq_yael_*`, `sq_maelor_*`, `trust_npc_tibbet_1` e `_2`) e acrescentam `trust_npc_tibbet_3`. A escolha fica em `chainLog[id].choice` como texto simples, e as consequências usam `flags` com IDs estáveis. Cada escolha ajusta a amizade de um ou mais moradores; a amizade continua sem valores negativos (a rivalidade duradoura fica para outra spec). Recompensas, serviços, itens e a técnica ensinada pelo mestre continuam iguais. Saves antigos com o pedido já concluído não reabrem a cena. Textos com tradução para o inglês.

Validação: testes de unidade para cada cadeia (objetivo, horário, escolha, flags, amizade, save), suíte completa sem regressão nova e uma cadeia jogada no navegador.
