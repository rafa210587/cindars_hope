# Habilidades de Vaalara

Redesign da tela de habilidades do protótipo e do Unity autorizado pelo jogador.

Escolher a árvore e a habilidade, inclusive quando bloqueada, deve abrir uma prévia sem gastar pontos. Mostrar nível atual e próximo, mudanças efetivas e unidades, preço em pontos e saldo. Explicitar os requisitos cumpridos e pendentes de acordo com as regras reais, incluindo limites de nível e escolhas exclusivas quando aplicáveis.

Somente a confirmação executa a compra. Conferir as condições novamente antes de gastar, preservar o estado ao fechar, manter as ações existentes de equipamento e especialização e respeitar o idioma selecionado. Usar cores e recursos visuais de Vaalara.

## Aceite

Abrir a tela de jogo em ambas as versões. Testar a inspeção de uma habilidade bloqueada, a prévia de uma melhoria, o cancelamento e a compra, comparando mudança e saldo reais com a prévia. Conferir persistência de nível/pontos e registrar capturas legíveis da interface.

## Evidência

O protótipo passou nos 516 testes automatizados. A cobertura de habilidades inclui 248 prévias distribuídas por 66 habilidades, persistência e a redução efetiva de tempo na oficina. O cenário de navegador exercitou as cinco árvores, os dois idiomas e o layout em retrato. Capturas em `prototipo/evidencia/habilidades-previa-*.webp`.

No Unity, passaram 26 testes selecionados de EditMode e um cenário de PlayMode na FarmScene, com inspeção, cancelamento, compra, melhoria, bloqueio e troca de idioma. Os resultados XML e as capturas estão em `docs/validation/spec_habilidades_previa_vaalara_v1/`.
