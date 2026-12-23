# Trio da caverna · versão 7

Referência v6 preservada em prototipo/historico/trio-v6. O cenário ampliado foi executado antes das correções com `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras --v6`. As capturas estão em Library/TrioFeras/v6. O sopro ficava oblíquo, os pilares encobriam o golem e os impactos mantinham os três em repouso.

## Reprodução

Use `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras` seguido de uma opção por execução. Mundo 713, piso 1, câmera de 960 × 560, recorte de 448 × 480. A câmera da wyvern abre cinco passos em ambas as versões. A sessão usa um inimigo por vez e eventos controlados.

1. `--articular` monta as 20 folhas. `--fidelidade` confere vazios, bordas e as poses mantidas. As 322 âncoras verificadas coincidiram com o catálogo, incluindo entrada, contato e fim dos golpes nas folhas, repouso e início das reações. A marcha e o restante das reações agora são articulados. O sopro é recomposto na câmera.
2. `--v7` grava a versão nova. Pode ser dividido em `--v7 --terrestres` e `--v7 --serpe`. A ação de sopro é a herdada do catálogo. A rotação normal da wyvern usa a mordida e o ferrão. O ensaio não força a IA do jogo a usar o sopro fora do simulador.
3. `node prototipo/testes/videos-trio.cjs` montou 2.360 pares de quadros, 56 sequências de ataque e 48 impactos. O simulador verificou o ID e o rumo, a fase de liberação, a entrada nas poses 2 e 3 e a volta ao repouso. As medições anteriores mantinham a pose 0 em ambos os eventos. Os impactos são disparados após a ação, sem simular dano ou ataque do jogador.
4. `node prototipo/testes/piloto-protagonista.cjs --galeria-trio` verifica os vídeos de 46, 56 e 45,5 segundos, a navegação para norte, as pranchas e o atalho de impacto exposto.
5. Em PowerShell, `$env:PROTO_REVIEW13='bestia178'; node prototipo/testes/piloto-protagonista.cjs --galeria-bestia` percorreu 149.888 quadros de 178 espécies sem alertas de borda, vazio ou fase. Essa checagem cobre as folhas, não as camadas compostas pela câmera.

## Inspeção visual

Revisei as pranchas de marcha, impactos, sopro e pilares nas oito direções e quadros individuais da chama. A chama acompanha o alvo e muda durante a mesma pose. No norte, a projeção encurta o jato e parte do protagonista fica atrás da wyvern. Na recuperação os pilares passam atrás do corpo. As reações usam a mesma janela de 270 ms sem empurrar o inimigo. A versão exposta tem movimento mais amplo. As vistas da arte incluem espelhamentos. Sem campanha, grupo de inimigos ou validação Unity.
