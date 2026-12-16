# Passagem entre as casas de Sylveth e Renko

Campanha de navegador, cidade, dia 1 às 12h. As coordenadas abaixo usam a escala da ilustração de 1250 × 833. A avaliação compara a colisão ao piso da bifurcação do varal.

- Antes da revisão, as posições (805,665), (839,667), (846,670) e (851,675) bloqueavam o passo antes de a rua completar a curva. A faixa agora se abre antes do cruzamento. A terra batida acompanha os mesmos segmentos e é desenhada por baixo dos apoios físicos.
- Chromium oculto a 1280 × 720, zoom inicial, perfil temporário. Com início de teste em (792,667), entrada direcional horizontal para a direita até passar de x=833 e depois para a esquerda até x<795. Em 27 amostras o herói alcançou (833,68; 667) e retornou a (794,60; 667). Sem erros do navegador.
- A rota de toque e a caminhada em diagonal foram verificadas nos dois sentidos pela malha e pela amostragem de colisão. Cercas da horta, muralha e jardim permanecem sólidos.
- 40 testes passaram com `node --test prototipo/testes/circulacao-ruas.test.cjs prototipo/testes/caminho-ruas.test.cjs prototipo/testes/pavimento-urbano.test.cjs prototipo/testes/cidade-componentes.test.cjs prototipo/testes/mundo.test.cjs`.

O teste de navegador cobre essa bifurcação. Os testes das outras 24 fachadas verificam as rotas na malha. A caminhada manual em todos os quarteirões continua pendente.
