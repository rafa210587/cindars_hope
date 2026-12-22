# Protagonista e Brumdar na ferraria

[Comparação completa](comparacao.mp4) · [Protagonista](protagonista.mp4) · [Brumdar](brumdar.mp4) · [Medições](medicoes.json)

O lado esquerdo usa a cópia dos scripts anterior a esta revisão, já com os ajustes da primeira auditoria. O direito usa as novas articulações. Cada painel é um recorte de 720 × 480 sem redimensionamento do canvas do jogo de 1440 × 784. Chrome em perfil descartável, zoom do jogo em 1,8× e avanço controlado de 40 ms por quadro. Os 25 quadros por segundo são a cadência da gravação. Não houve medição de desempenho em tempo real.

| Início | Cena de teste | Resultado observado |
|---|---|---|
| 0 s | Protagonista, 10h, espada inicial oculta, seis comandos de direção | [Passos, joelhos e contorno](heroi-final.png) com a mesma câmera e posição |
| 5,76 s | Brumdar à frente do balcão, 9h01 | [O braço e o martelo](frente-final.png) acompanham o ciclo de trabalho |
| 8,96 s | Balcão às 10h, avanço do horário para 15h01 no quadro 48 | A mudança da agenda inicia o trajeto até a oficina. O balcão e o jogador encobrem parte do corpo durante a passagem |
| 17,60 s | Posto do minério, 15h36 | O gesto de costas acompanha o relógio. O tronco encobre a peça |

O teste inicializou quatro estados independentes de campanha de teste em `House_Blacksmith`. Usou `Mundo.mount`, `world.steer`, a rotina dos atendentes, a câmera e a composição normais. O relógio de renderização foi controlado para comparar os mesmos instantes. As posições iniciais normalizadas do jogador foram (0,50, 0,808), (0,565, 0,808) nos dois trechos de balcão e (0,65, 0,64) no minério. A simulação confirmou igualdade de câmera, deslocamento, direção e fases de marcha em 520 pares de quadros. No JSON, before e after contam chamadas ao manequim de Brumdar por trecho. Os campos stopped contam tempos distintos desde a parada.

A primeira prévia ampliava uma imagem já reduzida e forçava a espada em punho. Na câmera real, o protagonista passava por uma superfície de 160 × 144 com interpolação ao ampliar. Agora a composição usa 320 × 288 quando o tamanho projetado supera 1,25 pixel por unidade e evita suavização na ampliação. Brumdar usava o manequim na marcha e outro desenho nos dois ofícios. O tempo desde a parada ficava em zero no posto. Agora o corpo é compartilhado e o relógio avança após a chegada.

## Verificações

- `node prototipo/testes/auditar-articulados.cjs` passou em 800 poses, incluindo a nova caminhada civil.
- `node prototipo/testes/piloto-empunhadura.cjs` passou em 70.080 quadros.
- `node --test prototipo/testes/elenco.test.cjs prototipo/testes/continuidade-combate.test.cjs prototipo/testes/arsenal-visual.test.cjs prototipo/testes/empunhadura.test.cjs prototipo/testes/oficio-visual.test.cjs prototipo/testes/quadros-urbanos.test.cjs prototipo/testes/habitantes.test.cjs prototipo/testes/rotinas-cidade.test.cjs prototipo/testes/brumdar-oficio.test.cjs prototipo/testes/marcha-patentes.test.cjs` passou em 106 casos.

Os vídeos cobrem o protótipo na ferraria. Exteriores, outras resoluções e Unity não foram comparados visualmente nesta rodada.
