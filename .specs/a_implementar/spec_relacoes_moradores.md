# Protótipo — rede de relações entre moradores
Decisão do jogador nesta sessão. Os moradores passam a ter laços entre si, em camadas, e as escolhas do jogador reverberam por esses laços. A rede também orienta a lore e as próximas cenas.

Camadas de laço: família, amizade, amor, mentoria, ofício, dívida, rivalidade e segredo (quem guarda o segredo de quem). Cada laço é dirigido (o que A sente por B), tem força de −3 a +3 e uma nota de lore. Cada morador também tem valores: temas aos quais reage (guardar segredo, expor segredo, verdade pública, discrição, misericórdia, cobrança, coragem).

Contrato. A rede é dado estático em `prototipo/relacoes-moradores.js`, com IDs `npc_*` estáveis. Ao escolher numa cena, além da amizade explícita, quem tem laço forte (|força| ≥ 2) com um morador afetado sente parte da mudança (família e amor sempre; os outros laços só se já conhecem o jogador) (metade, proporcional à força; rivais sentem o inverso), e quem tem o valor marcado na escolha reage com ±1 ou ±2, desde que já conheça o jogador. Nenhum ajuste passa de ±3 por escolha, a amizade continua sem valores negativos e o save não muda de formato. O resultado da cena diz quem reagiu. As cenas existentes ganham temas; as novas cenas de Hund, Gurd, Liora, Thalindra e Mara usam a rede. Um mapa legível em `docs/design/lore/RELACOES_MORADORES.md` resume a rede para a lore.

Validação: testes de unidade da rede (integridade dos IDs, laços, propagação, valores, limites), das novas cenas e da suíte completa sem regressão nova; uma cena jogada no navegador.
