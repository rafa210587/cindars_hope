# Trio de criaturas da caverna

O cenário de câmera usa Mundo.mount no piso 1, mundo 713, em 960 × 560. Cada painel é um recorte de 448 × 480. O zoom é igual entre os lados de cada par. Na wyvern a câmera está cinco passos mais aberta para acomodar as asas. A vista inicial é leste e segue no sentido horário. O jogo exibe os desenhos novos pelo seletor IsoCriaturas. Os arquivos anteriores continuam disponíveis para a captura de referência.

## Reprodução a partir da raiz

1. A coluna esquerda usa a última articulação 3D de `prototipo/historico/trio-v2/trio-feras/`. Os quadros foram preservados em `Library/TrioFeras/pixel`. Para reproduzir a referência, executar `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras --pixel`. A opção `--antes` carrega o atlas 2D anterior ao estudo em volume.
2. Gerar as folhas 2D substituindo `--pixel` por `--exportar-2d`. A captura nova usa `--arte2d`. O simulador confere o identificador de cada espécie e o marcador 2D.
3. Executar `node prototipo/testes/videos-trio.cjs`. O montador confere ID do novo desenho, direção, lado, fase ativa, ação e contato na fase 8. A fase de respiração em repouso varia com o relógio e fica fora da comparação de fase.
4. Executar `node prototipo/testes/piloto-protagonista.cjs --galeria-trio`. Os três vídeos abriram localmente, com durações de 34, 44 e 33,5 segundos. Salto para norte e reprodução a 0,25× conferidos.
5. Em PowerShell executar `$env:PROTO_REVIEW13='bestia178'; node prototipo/testes/piloto-protagonista.cjs --galeria-bestia`. 178 espécies, 149.888 quadros e zero alertas de borda, vazio ou fases nos critérios do simulador. A verificação `node prototipo/testes/dupla/referencia30.cjs` confirmou 1.008 arquivos preservados.

## Revisão do pixel art

A oficina parte dos quadros dos atlas 2D originais de frente e costas. Aplica rampas fixas de cor, recorte de transparência e pequenos deslocamentos inteiros de tronco e asa durante as fases do ciclo. Não existe esqueleto 3D ativo no trio. As pranchas compartilhadas usam espelhamento, inclusive da arma em algumas vistas. Os oito rumos são entradas de movimento e não oito desenhos independentes. Ao norte e ao sul, a arte pode permanecer oblíqua.

O montador confirmou 1.784 pares de quadros e 56 sequências ofensivas ou especiais. A inspeção visual foi amostral. A comparação automatizada cobre as oito direções e os contatos. A barra de vida e os efeitos podem se sobrepor ao corpo no eixo norte/sul. As ações e a trajetória são dirigidas. O especial de catálogo da wyvern aparece separado do ferrão da rotação. Não se inferem dano, alcance efetivo, frequência de IA, aprovação artística ou validação na Unity.
