# Progressão rural do protótipo v1

Rafa aprovou proposta e implementação em 14/12/2026. Escopo exclusivo do navegador.
Referências de contrato em spec_05_farm_buildings_construction_workshops_storage_runtime,
05_spec_farm_building_footprints_placement_grid_runtime e spec_playtest_ui_access_feedback_v1.
Referência de ritmo em [Carpintaria de Stardew Valley](https://stardewvalleywiki.com/Carpenter%27s_Shop).

## Contrato

1. Começar com cama, carta, baú de 24 tipos, campo, remessas e bancada.
   Mostrar projetos, custos, efeito e entrega. Estufa e anexos fechados até a conclusão.
2. Em prototipo/aldeia.js manter blueprint, homesBuilt, construction e virada do dia.
   Uma obra, débito único na aceitação com desconto vigente, conclusão única após dormir.
   Queijaria e vinícola passam a exigir obra inclusive para processamento direto.
3. Primeiro ampliar a área útil da casa para cozinhar na estação 3. Depois abrir a
   despensa, com acesso ao mesmo estoque e limite de 48 tipos em bau-pilhas.js e nas ações simples.
   Preservar receitas urbanas, parcelas, porta, repouso, carta, baú, produtos e encomendas.
4. Ao inicializar uma aldeia anterior sem versão rural, reconhecer cozinha, queijaria e vinícola
   existentes uma vez. Nunca conceder novamente por recarga da campanha nova.
5. Em fazenda-visual.js, mundo.js e app.js alinhar colisão, móveis, interação física,
   mapa e painéis com a mesma obra concluída. Permitir saída de um save legado dentro da estufa.
   Preservar alterações concorrentes em aldeia.js e testes, sprites e rotinas de NPCs.

## Aceite

Testes Node em prototipo/testes para custos, bloqueios, prazo, recarga, capacidade,
processamento e planta. Exercitar em Chromium a obra e circulação pelos interiores,
além da regressão de anexos. Registrar limitações e evidência. Sem mudanças Unity.

## Execução

Implementação web validada em escopo em 14/12/2026. [Resultados, capturas e roteiro de aceite](../../prototipo/evidencia/PROGRESSAO-FAZENDA.md#validação-de-14122026).
Aceite humano pendente. Sem promoção a build Unity validado.
