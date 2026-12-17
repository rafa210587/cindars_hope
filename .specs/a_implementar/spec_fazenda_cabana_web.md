# Fazenda habitável · protótipo web F01–F04

**Aprovada pelo jogador em 16/12/2026.** Escopo integral do [refinamento](../../docs/refinements/a_implementar/ref_fazenda_cabana_e_mobilia_web_v1.md), inclusive tabelas de preço, utilidade, prazo, migração e testes. Sala incluída no terreno. Forno opcional. Somente prototipo/ e seus testes, sem Unity.

## Revisão aprovada em 16/12/2026 · prévia das ampliações

Nas obras do térreo, preservar móveis e acessos pelas âncoras da porta e da parede. Resolver conflitos primeiro pelo acesso e depois por uma posição próxima livre. Usar o depósito só se faltar espaço. Antes de cobrar, mostrar a planta prevista e as alterações, permitir cancelar e confirmar uma vez. Recalcular na entrega se o jogador editar a casa durante a obra. Validar nos três modos, com recarga e conflitos.

**Evidência da prévia em 16/12/2026** · 1.380 testes Node passaram. Chromium em perfis descartáveis com `PROTO_MOVEIS=mouse|pad|touch` e `node prototipo/testes/navegador.cjs`. Repetir com `PROTO_CONFLITO_OBRA=1` para o baú sobre a entrada da despensa. Recursos, painel inicial, posição e dias de obra preparados por código. Edição, uso, cancelamento e confirmação pela interface. Teclado e mouse, controle emulado e toque emulado passaram nas sete obras com comparação da planta prevista e entregue, recarga e uso da mobília. O baú foi realocado uma célula e pôde ser aberto após recarga. Nenhum erro registrado pelo runner. Aceitação em aparelhos físicos pendente.

## Revisão aprovada em 16/12/2026 · cozinha velha

A cabana inicial e a sala ampliada têm fogão a lenha junto à parede de fundo. O jogador usa a mochila e a estação de cozinha existente para preparar pão, ovos, peixe grelhado e sopa de abóbora. A cozinha pronta substitui o fogão antigo, libera as demais receitas conforme os requisitos atuais e dá acesso à geladeira. Preservar cozinha urbana, campanhas legadas, custos, fila de preparo e prazos. Devolver ao depósito os móveis incompatíveis com o novo espaço. Validar alcance, bloqueio de receitas avançadas, entrega da obra e recarga.

**Validação da revisão** · 1.371 testes do protótipo passaram, incluindo preparo e retirada das quatro receitas, bloqueio de receitas avançadas, rotas e migração de móveis. No Chromium, uma nova partida chegou ao fogão pela rota da cabana, exibiu quatro receitas e reabriu o painel com E. Pendente de validação humana no controle e toque. Mantido DEFERRED_TO_FINAL_HUMAN_VALIDATION.

## Contratos e sequência

1. F04. Aldeia.init cria village.cabana={version:1} em fazenda nova. Na carga anterior, marcar legacy:true sem deduzir recursos nem alterar homesBuilt. Preservar área e acesso de veteranos. Fase derivada por prioridade pantry > kitchen > expansion > inicial. Reusar construction, conclusão ao amanhecer e desconto único. Recusar cozinha sem terreno para novos jogadores. Preservar encomendas existentes.
2. F01. oficina-quintal.js e ambiente-animado.js removem arte, efeitos e colisões das peças ausentes. Caixa em 1170,396 sempre ativa, bancada em 961,491 quando village.cabana.bancada e forno em 1051,491 quando village.cabana.forno. Legado possui ambos. mundo.js, app.js e aldeia.js roteiam alvos, tutorial, atalhos, armazenamento, carta, bolso e receitas urbanas. Desenho e navegação devem coincidir.
3. F02. fazenda-visual.js e módulo auxiliar da planta desenham quatro fachadas e interiores proporcionais com soleira fixa, checam caminhos e expõem grade lógica. Usar vista elevada frontal, paredes alinhadas, cama e saídas válidas. Ligar entrada, sono, amanhecer, ampliação e hall. Preservar planta anterior para legado. Nada bloqueia a estufa.
4. F03. casa-ampliada.js e módulo de móveis oferecem compra na oficina de Nimble, fabricação pela bancada, estoque, prévia, colocação, giro, guardar, interação e validação de rotas. Térreo usa coordenadas locais inteiras. Uma única transação por ação. Reutilizar APIs de alimentação, estoque e equipamento. Deslocar pelas âncoras na ampliação ou devolver ao estoque. Conservar cômodos e benefícios. Integrar via app, mundo e index.
5. Testes em testes/*.test.cjs e navegador isolado. Conferir dia 1, fases, acesso, saldo, migração repetida, cancelamento, lotação, sono, saída e regressões. Gate bloqueante único do protótipo web em Node com node --test --test-concurrency=3 "prototipo/testes/*.test.cjs". Evidência visual e validação humana de teclado, controle e toque registradas separadamente. Sem sobrescrever campanha do jogador. Sem promoção automática.

## Entrega e evidência em 16/12/2026

Status DEFERRED_TO_FINAL_HUMAN_VALIDATION. Gate do protótipo aprovado, 1.357 testes passaram, nenhum ignorado. Escopo web, sem mudanças em Unity. Sem promoção automática.

- F01 e F04. A bancada é gratuita após obter madeira. O forno opcional usa 150 ouro, 10 pedras e 4 madeiras, instalação imediata. Valores iniciais de balanceamento. A carta usa o aviso da caixa e a feira e o quadro de pedidos urbanos recebem as encomendas. Campanhas antigas mantêm a planta anterior, o acesso às estações, o baú e as obras.
- F02. [Fachadas](../../prototipo/evidencia/Cabana-Fachadas.png) e [plantas](../../prototipo/evidencia/Cabana-Plantas.png) em Chromium, quatro estados preparados para comparação visual. Cobrança, prazos e recarga verificados separadamente pelos testes de progressão.
- F03. [Vitrine de Nimble](../../prototipo/evidencia/Cabana-Nimble.png). Em cópia isolada iniciada na rua da oficina, entrar e comprar cadeira reduziu 100 para 75 e entregou uma peça. [Editor](../../prototipo/evidencia/cabEdit3.png) e [cadeira instalada](../../prototipo/evidencia/cabSit.png).
- Em perfil limpo, PROTO_CABANA=1 com node prototipo/testes/navegador.cjs testa carta, armazenamento, casa, obras, bosque, bancada, mobília e persistência. Usa o controlador de caminhada para as rotas. Sem crédito, teleporte ou save preparado.
- Validação humana pendente em teclado e mouse, controle e toque. Começar no dia 1, vender uma colheita, testar a cozinha urbana, obter mobília por compra e fabricação e concluir as três obras com a casa mobiliada. Confirmar acesso, iluminação, ritmo econômico e retomada em cada etapa. O percurso integral pelos dias de obra ainda não foi feito no navegador.
