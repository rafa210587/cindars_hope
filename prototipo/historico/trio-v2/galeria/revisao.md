# Trio de criaturas da caverna

O cenário de câmera usa Mundo.mount no piso 1, mundo 713, em 960 × 560. Cada painel é um recorte de 448 × 480. O zoom é igual entre os lados de cada par. Na wyvern a câmera está cinco passos mais aberta para acomodar as asas. A vista inicial é leste e segue no sentido horário. O jogo exibe os desenhos novos pelo seletor IsoCriaturas. Os arquivos anteriores continuam disponíveis para a captura de referência.

## Reprodução a partir da raiz

1. Usar a primeira articulação preservada em `prototipo/historico/trio-v1/trio-feras/`. A comparação reaproveita as capturas de `Library/TrioFeras/depois`. Para reproduzir a referência, executar `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras` sem opção adicional. `--antes` seleciona o original anterior à primeira articulação e pertence ao comparativo histórico.
2. Gerar as folhas com `node prototipo/testes/desenhar-trio.cjs` e repetir o cenário com `--pixel`.
3. Executar `node prototipo/testes/videos-trio.cjs`. O montador confere ID do novo desenho, direção, lado, fase ativa, ação e contato na fase 8. A fase de respiração em repouso varia com o relógio e fica fora da comparação de fase.
4. Executar `node prototipo/testes/piloto-protagonista.cjs --galeria-trio`. Os três vídeos abriram localmente, com durações de 34, 44 e 33,5 segundos. Salto para norte e reprodução a 0,25× conferidos.
5. Em PowerShell executar `$env:PROTO_REVIEW13='bestia178'; node prototipo/testes/piloto-protagonista.cjs --galeria-bestia`. 178 espécies, 149.888 quadros e zero alertas de borda, vazio ou fases nos critérios do simulador. A verificação `node prototipo/testes/dupla/referencia30.cjs` confirmou 1.008 arquivos preservados.

## Revisão do pixel art

O campeão recebeu máscaras desenhadas para a frente, diagonal e perfil, presas maiores, olhos azuis, coque lateral e rebites. Os traços laterais do rosto usam reflexão, enquanto o corpo e o equipamento mantêm profundidade e orientação próprias. O ajuste de altura de referência do campeão de 37 para 39 reduz a ampliação em cerca de 5% para acomodar o cabelo. A wyvern ganhou nervuras nas asas e escamas de contorno. As placas do golem têm brilhos mais curtos e frios. Os três preservam as fases do combate anterior.

## Leitura

O montador confirmou 1.784 pares de quadros e 56 sequências ofensivas ou especiais. As oito vistas foram projetadas individualmente. Não há espelho de uma única diagonal. A inspeção visual foi amostral. A comparação automatizada cobre as oito direções e os contatos. A barra de vida e os efeitos podem se sobrepor ao corpo no eixo norte/sul. As ações e a trajetória são dirigidas. O especial de catálogo da wyvern aparece separado do ferrão da rotação. Não se inferem dano, alcance efetivo, frequência de IA, aprovação artística ou validação na Unity.
