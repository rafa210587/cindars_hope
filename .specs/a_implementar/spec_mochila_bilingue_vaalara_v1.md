# Mochila de Vaalara e idioma do jogo

Escopo autorizado: redesign do inventário no protótipo e no Unity, com escolha persistente entre português e inglês para o jogo. A escolha se aplica a textos do jogador e nomes dos itens.

Cada pilha exibe ícone, nome no idioma escolhido e quantidade. Antes do descarte definitivo, mostrar a pilha, quantidade e consequência. Cancelar conserva mochila e atalhos. Confirmar age somente sobre a pilha apresentada e recusa uma seleção obsoleta ou protegida. Preservar demais operações e a identidade visual da caixa de remessas.

## Evidência de execução

O critério de aceite combina o descarte de uma entre duas pilhas iguais e a troca de idioma antes e durante uma campanha no protótipo e no Unity. Foram exercitados cancelamento, saldo remanescente, preferência após recarregar e confirmação. No Unity, o PlayMode também verificou a recusa de uma seleção obsoleta e de uma confirmação duplicada.

O catálogo compartilhado cobre 401 IDs com nome nos dois idiomas e posição de ícone. Os fluxos de idioma incluem a introdução, a pausa, a mochila e as remessas. A amostra do navegador também incluiu ficha e missões. A validação editorial de toda a campanha, diálogo por diálogo, permanece em aberto.

O protótipo passou em 417 testes Node e nos cenários Chromium de mochila, idiomas e remessas. Os arquivos visuais estão em `prototipo/evidencia/inventario-vaalara-412.webp` e `prototipo/evidencia/descarte-mochila-en.webp`. Os resultados Unity estão em `docs/validation/spec_mochila_bilingue_vaalara_v1/`, com capturas de Game View e XML de PlayMode e EditMode. A bateria ampla de EditMode passou em 463 de 464 testes. O save histórico de playtest contém pilhas de cinco sementes e o catálogo de trabalho limita essas sementes a uma unidade. Esse teste de compatibilidade continua falhando.
