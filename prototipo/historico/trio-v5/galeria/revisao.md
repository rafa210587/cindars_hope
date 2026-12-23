# Trio da caverna · Arte original e intervalos

Mundo 713, piso 1, câmera do protótipo em 960 × 560. Recortes de 448 × 480, zoom igual entre os lados. A wyvern usa cinco passos a menos de zoom para enquadrar as asas.

Execute `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras` acrescentando uma opção por vez na ordem abaixo.

1. `--antes` carrega os desenhos originais do catálogo.
2. `--intervalos` exporta 20 folhas com passos em pixels inteiros nos trechos repetidos.
3. `--fidelidade` compara os pixels das primeiras poses de cada sequência e dos contatos nas oito direções. Esperado zero alterações e menos repetições na marcha e nas ações. Observado 670 comparações idênticas, com repetições de 352 para 64 no orc, 352 para 48 na wyvern e 264 para 35 no golem. Ver fidelidade.json.
4. `--fluido` grava a versão 5 com desenho em escala original e amostragem sem suavização. A oficina acompanha regiões locais entre poses. Não cria novas vistas anatômicas nem altera o tempo dos ataques.
5. Monte com `node prototipo/testes/videos-trio.cjs` e confira com `node prototipo/testes/piloto-protagonista.cjs --galeria-trio`.

O cenário controla a marcha, os ataques e os especiais. As direções incluem vistas compartilhadas e espelhadas. Inspeção visual amostral em SE. Ainda há mudanças rápidas de silhueta no impacto. As métricas de repetição comparam as fases das folhas, não a frequência de exibição de cada fase. A IA, o dano e a Unity ficam fora deste ensaio.

Em PowerShell, `$env:PROTO_REVIEW13='bestia178'; node prototipo/testes/piloto-protagonista.cjs --galeria-bestia` verificou 149.888 quadros de 178 criaturas sem alertas de borda, vazio ou fase.
