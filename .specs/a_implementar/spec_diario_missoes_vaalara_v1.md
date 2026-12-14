# Diário de missões de Vaalara

Redesign solicitado e autorizado pelo jogador no protótipo e no Unity. Selecionar uma missão para consultar objetivos concluídos e pendentes e a recompensa. Permitir acompanhar a missão escolhida, respeitar o idioma, os estados reais das missões e a identidade visual de Vaalara. Validar o fluxo e registrar capturas.

## Fluxo verificado

Abrir o diário com J, selecionar Suprimentos para Cindar e conferir duas madeiras coletadas, uma pedra pendente e os 50 de ouro previstos. Marcar a missão, consultar outra, voltar ao jogo e verificar o próximo objetivo no HUD. Após a entrega, consultar a missão concluída no arquivo. O acompanhamento usa a marcação existente no save do Unity. Ao carregar um save antigo com múltiplas marcações, o jogo conserva a primeira missão elegível na ordem do save.

## Evidência

O cenário de navegador verificou português e inglês, desktop, retrato, inspeção, acompanhamento e recarga do save. Capturas em `prototipo/evidencia/diario-missoes-*.webp`. A suíte do protótipo passou nos 543 testes.

No Unity, 49 testes selecionados de EditMode passaram, incluindo projeção, estados, tradução e rastreamento. O teste de PlayMode exercitou a troca de missão acompanhada, o objetivo visível no HUD e a consulta da missão entregue. Resultados e capturas em `docs/validation/spec_diario_missoes_vaalara_v1/`.
