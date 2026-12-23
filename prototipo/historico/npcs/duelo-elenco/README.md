# Sael e Gurd na caverna

[Sael com arco de aço](sael.mp4) · [Gurd com martelo de aço](gurd.mp4)

À esquerda está a versão com a última revisão civil dos ombros. À direita está o corpo compartilhado com o combate. A captura vem do canvas #world do protótipo web. Os vídeos mostram dois encontros controlados com IA ativa e um replay do primeiro ataque. O último trecho começa em 10,8 s e amplia a região de 240 × 176 pixels em três vezes, a um quarto da velocidade.

## Reproduzir os encontros

Use um perfil temporário no navegador e as fontes da versão correspondente. No teste, exponha play do app e frame do Mundo.mount. Controle o relógio manualmente, sem o intervalo do app nem o agendamento automático do quadro. A câmera jogável, o desenho dos personagens e a lógica de ataque continuam ativos.

1. Use janela de 1440 × 900, zoomBy(7), Estado.novo(), intro -1, tutorial desligado, cena cave e Aventura.init. Configure world 713, floor 20, grace 0, heading right e left nulo. Chame Aventura.view antes de posicionar o protagonista em (60,5/96, 18,5/64).
2. Em village.party mantenha apenas npc_sael ou npc_gurd. No piso 1-20 isole a entidade enemy_orc_nyx_stalker e substitua seu tipo pelo adversário da amostra, sem eliteAffix e com elite falso. Use o mesmo ponto para posição e posto. Confira PisoCaverna.clear e Aventura.sight. Eleve a vida do alvo para 1.200 e a do protagonista para 1.000 para permitir ciclos completos. Selecione o alvo.
3. Para o arqueiro use enemy_thorn_archer, XP de companheiro zero e posição do jogador mais (105/3072, 8/2048). Para o morcego use enemy_cave_bat, XP 120.000 e deslocamento (105/3072, -42/2048). Reinicie o estado entre as cenas.
4. Aqueça a câmera em 10000, 10040, 10080 e 10120 ms e aguarde as texturas. A cada amostra avance Aventura.tick em 0,04 s e depois frame em 10160 + 40 × n ms. Grave 125 amostras do arqueiro e 145 do morcego. Recorte 600 × 440 pixels com os pés do aliado em (300,282), medidos pela transformação do canvas na entrada de GrupoCampanha.draw.
5. Compare as duas séries antes de montar o vídeo. Em 540 pares coincidiram relógio, direção, marcha, ação, última técnica, vida dos envolvidos, posição do aliado na tela e posições no mapa de aliado e inimigo. O corte segue o aliado. A barra do adversário, os efeitos e a Sentinela podem cobri-lo brevemente.

| Aliado | Alvo | Técnicas observadas | Vida final do alvo, nas duas versões |
|---|---|---|---|
| Sael | Arqueiro | Pino da Caçada | 1.152 |
| Sael | Morcego | Maré da Fonte e Pino da Caçada | 1.134 |
| Gurd | Arqueiro | Avanço de Aço | 1.164 |
| Gurd | Morcego | Sentinela de Thoren | 1.156 |

## Conferências reproduzíveis

Execute na raiz do projeto.

- `node prototipo/testes/auditar-articulados.cjs` passou nas 800 poses dos cinco perfis.
- `node prototipo/testes/simular-movimentos-dupla.cjs` percorreu 1.536 ciclos e 39.136 amostras com Canvas simulado. Por personagem e direção foram 16 atividades civis, 14 gestos, cinco ações de ofício, seis de sobrevivência, 22 gestos arcanos, 11 ações do kit e 22 poses de ataque ou mira com armas alternativas. Foi usado um modelo por família. Apenas a mira sustentada da besta alternativa manteve os pontos medidos imóveis. O mostruário inclui ações que a IA não escolhe.
- `node prototipo/testes/simular-habilidades-dupla.cjs` verificou 192 ativações com as demais técnicas em recarga, 48 exclusões de passivas e as 12 transições de grau das seis passivas. As técnicas autocentradas mantêm a origem no aliado quando o alvo muda de direção.
- `node --test prototipo/testes/prontidao-companheiros.test.cjs prototipo/testes/elenco.test.cjs prototipo/testes/continuidade-combate.test.cjs prototipo/testes/arsenal-visual.test.cjs prototipo/testes/empunhadura.test.cjs prototipo/testes/habitantes.test.cjs prototipo/testes/oficio-visual.test.cjs` passou nos 63 testes. Inclui igualdade das costuras em 320 poses e um único impacto em cada um dos 16 ataques básicos.
- `node prototipo/testes/piloto-empunhadura.cjs` percorreu 70.080 quadros, dos quais 11.712 com empunhadura conjunta.

A revisão visual cobre os encontros acima. Os simuladores conferem poses, comandos de desenho e efeitos. Uma técnica pode compartilhar o gesto da arma com outras. Nenhuma captura ou validação desta rodada usa Unity ou Meshy.
