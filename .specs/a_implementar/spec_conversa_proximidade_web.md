# Conversa por proximidade no protótipo web

Ao abordar um NPC no mapa, mostrar retrato, fala e ações em uma faixa compacta inferior. Manter o cenário visível e permitir caminhar com WASD, analógico esquerdo e toque fora da faixa. Preservar a seleção de respostas por setas e direcional.

Ao sair do alcance com uma pequena margem de tolerância, encerrar sem confirmar respostas, presentes ou compras. Manter fechamento manual. Listas sociais, lojas e confirmações continuam modais.

Validar permanência perto do NPC, saída ao caminhar, navegação das opções e ausência de ações involuntárias nos três modos.

## Evidência do protótipo

SCOPED_PASS em Chromium. Em 17/12/2026, o cenário controlado com Pip na cidade abriu a conversa por interação, verificou permanência, largura sem transbordamento, altura de até 48% da tela, movimento e fechamento além de 82 unidades de mapa. Mochila, ouro e nó de diálogo foram preservados. As setas e o direcional alteraram o foco. No toque, o personagem seguiu o destino escolhido fora do painel.

Reprodução com `node prototipo/testes/navegador.cjs`, definindo `PROTO_CONVERSA` para `mouse`, `pad` ou `touch`. Capturas locais em `Library/dialog-<modo>.png`. Os testes de habitantes, serviços dos moradores e sono passaram em 43 casos.

Sem promoção global. Aprovação visual humana, aparelho móvel e controle físicos pendentes. Unity fora do escopo.
