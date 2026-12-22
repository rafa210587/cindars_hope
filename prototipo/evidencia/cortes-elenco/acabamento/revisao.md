# Hess, Orlan e Mella

[Galeria](../../../personagens.html?cortes=npc_hess) · [Comparação](comparacao.png) · [Dados](auditoria.csv)

A linha superior mostra a versão imediatamente anterior, preservada antes desta rodada. A inferior mostra as correções. As colunas exibem marcha e atividade no catálogo da cidade, com ciclos normalizados, e ataque pesado contra o batedor kobold na câmera da caverna. A aba Decisão da IA inclui também o leve e a técnica.

## Revisão visual

- Hess teve a abertura dos chifres ajustada até a raiz, sem mover a nuca. A altura média varia 1,15 px ao virar. A referência original ainda difere da montagem em S (−4,3 px), NE e NO (+4,3 px). Priorizei a estabilidade ao virar. Em N os efeitos e o alvo reduzem o contraste.
- Orlan ganhou mangas dobradas e antebraços expostos. A revisão independente identificou a mão distante escondida atrás do avental no recuo em SO. Após corrigir a trajetória do punho antes de resolver o cotovelo, o revisor confirmou a ligação entre a manga e a mão nos 24 quadros desse ciclo.
- Mella mostra mais avental e mãos. A manga marrom usa a mesma montagem na caminhada, no comércio e com a arma. A dobra ainda parece rígida em algumas poses. O simulador de trajes detectou um recorte frontal incorreto. Restaurei o recorte lateral limpo e recapturei a personagem.
- A revisão independente das pranchas de combate não encontrou cortes de chifres ou mangas. A troca final do recorte de Mella foi conferida pelo implementador. A inspeção visual por amostragem é distinta das medições automáticas. Aprovação humana pendente.

## Reprodução no protótipo web

- `node prototipo/testes/auditar-articulados.cjs` manteve a saída da marcha. O cenário PROTO_POSTURA=1 de `node prototipo/testes/navegador.cjs` mede porte e juntas em 4.800 amostras do elenco. Use servidor local de prototipo e PROTO_POSTURA_PORT para selecionar a porta.
- Defina também CORTES_NPCS=npc_hess,npc_orlan,npc_mella e CORTES_RODADA=acabamento. PROTO_CORTES=antes congela as referências e PROTO_CORTES=depois captura os mesmos oito rumos nas atividades craft, read e trade. Use outro nome de rodada na próxima comparação. Foram 1.152 quadros civis por versão, sem recortes de borda nem componentes separados de cinco pixels ou mais.
- `node prototipo/testes/simular-trajes.cjs` validou 4.800 poses e 16 trocas com retorno ao original. `node prototipo/testes/simular-tecnicas-caverna.cjs` passou em 2.880 cenários.
- `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --npc=npc_hess,npc_orlan,npc_mella` e `node prototipo/testes/dupla/montar-cortes.cjs --rodada=acabamento` compararam 72 encontros. Juntas, cronologia e PV coincidiram em leve, pesado e técnica. `node prototipo/testes/dupla/montar-ia.cjs` atualizou os filmes da IA.
- `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia --cortes` verifica os seis atalhos, os 30 vídeos e os 240 saltos de direção.
