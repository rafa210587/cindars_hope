# Protótipo — conclusão dos pedidos pessoais

Escopo solicitado pelo jogador após a revisão de 09fe476d. Complementa spec_cenas_moradores e spec_relacoes_moradores. A história segue ENREDO. Encontros autônomos ficam para outra etapa.

1. Em prototipo/cenas-moradores.js, completar os temas, flags estáveis e ajustes explícitos das escolhas existentes, com atitudes coerentes nas decisões marcantes. Acrescentar duas opções bilíngues por pedido restante e falas posteriores em aldeia-dados.js. Conservar IDs, recompensas e origem das técnicas.
2. Em aldeia.js, distinguir conversas com cena dos objetivos que exigem testemunho de Yael, cinco assinaturas distintas e mudança rural concluída. Preservar progresso antigo. Corvus pede cinco velas, conversa sobre fé e investigação no templo. Usar a mesma condição para o balão e a ação. Manter chainLog, flags e attitude em tipos simples. Não reabrir pedidos concluídos.
3. Traduzir bloqueios, reações e resultados em idioma-catalogo.js e no fluxo de apresentação. Atualizar versões no HTML e cenários afetados em testes/.

Aceite por Node em prototipo com node --test testes/*.test.cjs e testes focados. Verificar 80 cenas para 28 moradores, temas e consequências em todas as opções, bloqueios antes do objetivo, conclusão única, recarga, serviços e inglês. Comparar falhas com a referência de 09fe476d. Conferir uma cadeia no navegador sem sobrescrever evidências do jogador.

## Evidência da revisão

- Em prototipo, `node --test testes/*.test.cjs` executou 1.860 testes. Passaram 1.835 e falharam 25, saída 1. As falhas correspondem às 24 conhecidas e à intermitência da manutenção das quatro vagas. A seleção de nove arquivos de regressão passou 61/61, saída 0.
- Na raiz, `node prototipo/testes/navegador.cjs --cenas-corvus` passou com saída 0. Perfil temporário no templo com velas preparadas. Três decisões por clique, investigação e recarga. O mesmo runner com PROTO_CINCO_SAVES=1 passou com saída 0, incluindo falha de quota e confirmação de reinício.
- A validação humana permanece pendente. Jogar as rotas de Tovin e Nimble desde o aceite, conferir o bloqueio antes do testemunho, da quinta assinatura e da mudança, alternar o idioma, escolher e conferir a saudação ao voltar. Conferir no grimório o requisito da segunda técnica com a primeira gratuita. Sem promoção da spec.
