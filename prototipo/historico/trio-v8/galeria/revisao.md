# Passadas e duração visual do sopro · revisão 8

A v7 foi preservada em prototipo/historico/trio-v7. As duas capturas usam o cenário controlado da caverna, mundo 713, mesma aproximação de 100 unidades em 2,25 s, 32 quadros por segundo. O início da liberação é simultâneo e a comparação concede a mesma janela de recuperação aos dois lados. A rotina da IA da wyvern não inclui o sopro herdado do catálogo. A cena o aciona de propósito.

## Reprodução

Execute `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras` acrescentando uma opção por execução. A referência com `--passo7` foi gravada antes da troca do código e permanece em Library/TrioFeras/passo7. Execute `--articular`, `--fidelidade` e `--passo8`. Depois execute `node prototipo/testes/videos-trio.cjs` e `node prototipo/testes/piloto-protagonista.cjs --galeria-trio`.

- As 24 combinações de direção e espécie produziram 32 poses distintas de marcha. As 322 âncoras verificadas fora da marcha permaneceram iguais. A marcha usa a pose de apoio original do orc e do golem e uma pose da própria marcha da wyvern.
- Em 71 transições por caminhada, 8 rumos por espécie, as repetições consecutivas de índice de pose caíram de 326 para 8 no orc, 372 para 61 na wyvern e 340 para 12 no golem. Esse indicador depende da velocidade de deslocamento.
- Em passadas.json, a maior diferença de silhueta entre poses consecutivas da folha, incluindo a volta, foi medida por 1 menos a interseção sobre união do alfa acima de 100 na grade 160 × 160. Caiu de 21,3% para 8,6% no orc, de 36,5% para 14,4% na wyvern e de 32,4% para 8,0% no golem. Os ciclos têm 16 e 32 posições respectivamente. Conferi as vizinhanças dos maiores saltos novos em L, L e NO. Isso não comprova ausência de deslizamento do pé em todo terreno.
- Na câmera, a liberação da wyvern passou de 19 para 40 quadros. A boca fica na fase de sustentação por 30 quadros antes da recuperação. O jato perde intensidade a partir de 0,86 s e termina em brasas. Dano e decisões da IA não foram alterados.
- As 5.840 comparações da câmera incluem as sete ações nas oito direções e as reações controladas. A galeria abriu os vídeos, pranchas, atalhos e repetição isolada. A inspeção visual foi amostral. O voo e a cauda ainda ocultam parte do apoio em vistas traseiras. Sem campanha ou Unity.

Em PowerShell `$env:PROTO_REVIEW13='bestia178'; node prototipo/testes/piloto-protagonista.cjs --galeria-bestia` percorreu 149.888 quadros sem alertas no teste geral das folhas. A verificação das meias fases da marcha é feita no simulador específico.
