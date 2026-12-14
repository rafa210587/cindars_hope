# Baú da casa de Vaalara

Escopo autorizado pelo pedido de redesign do baú no protótipo e no Unity.

## Interação

- Abrir o baú da casa pela interação da fazenda. Exibir mochila e baú lado a lado, com nome localizado, ícone e quantidade de cada pilha.
- Escolher a quantidade de uma pilha específica. Guardar move da mochila ao baú. Retirar faz o percurso inverso. Permitir preparar as duas direções antes de confirmar.
- Mostrar a quantidade atual e a projetada em cada recipiente. Ajustar, desfazer ou sair deve preservar os itens até a confirmação.
- Confirmar o conjunto como uma transação. Reavaliar origem, pilhas disponíveis e espaço final. Em caso de falha, preservar ambos os recipientes.
- Preservar a origem dos itens e o inventário salvo. Manter o limite de 24 tipos distintos do baú e permitir que um tipo ocupe várias pilhas.
- Reutilizar as cores, ícones e acabamentos da interface de Vaalara e respeitar a escolha de português ou inglês.

## Aceitação

Verificar depósito parcial, retirada parcial, pilhas do mesmo item, troca em ambos os sentidos, cancelamento, lotação e persistência. Registrar a prévia no protótipo e na interface de jogo do Unity.

O critério de aceite é executar o fluxo do baú da fazenda nas duas versões e conferir suas transações contra a prévia, incluindo os testes de persistência e de lotação. A aprovação estética cabe ao jogador.

## Evidência do protótipo

No Chromium, o baú foi aberto pela interação da casa. Guardar 3 couros de uma pilha e 2 de outra levou o total da mochila de 16 para 11 e o do baú de 0 para 5. Retirar 2 minérios simultaneamente levou a mochila de 0 para 2 e o baú de 12 para 10. O cenário conferiu seleção, cancelamento, alteração de pilha, confirmação e os dois idiomas. Capturas em `prototipo/evidencia/bau-transferencia-desktop.webp` e `prototipo/evidencia/bau-transferencia-retrato.webp`.

O cenário de toque em 390 × 844 abriu uma cópia da campanha histórica com 24 tipos no baú, guardou e retirou quantidades parciais e totais e reabriu o save. A contagem combinada de 186 olhos de espreitador e o valor de revenda foram conservados. Evidência em `prototipo/evidencia/bau-vaalara/campanha-recarga-mobile.json`. A suíte `node --test prototipo/testes/*.test.cjs` passou com 493 testes.

## Evidência do Unity

Na FarmScene, guardar 3 pães da segunda pilha e retirar 2 madeiras deixou 5 pães e 5 madeiras na mochila e 3 pães e 2 madeiras no baú. A mesma interação passou nos dois idiomas e exibiu os dois recipientes em retrato. O teste de PlayMode e os 66 casos selecionados de EditMode passaram, incluindo seis casos específicos de transferência, limite, duplicação, perda de inventário e restauração de saves antigos. XMLs e capturas em `docs/validation/spec_bau_pilhas_vaalara_v1/`. Fluxo verificado no escopo do pedido.
