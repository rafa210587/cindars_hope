# Trio de criaturas da caverna

O cenário de câmera usa Mundo.mount no piso 1, mundo 713, em 960 × 560. Cada painel é um recorte de 448 × 480. O zoom é igual entre os lados de cada par. Na wyvern a câmera está cinco passos mais aberta para acomodar as asas. A vista inicial é leste e segue no sentido horário. O jogo exibe os desenhos novos pelo seletor IsoCriaturas. Os arquivos anteriores continuam disponíveis para a captura de referência.

## Reprodução a partir da raiz

1. Capturar a referência com `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras --antes`.
2. Gerar as folhas com `node prototipo/testes/desenhar-trio.cjs` e repetir o cenário sem `--antes`.
3. Executar `node prototipo/testes/videos-trio.cjs`. O montador confere ID do novo desenho, direção, lado, fase ativa, ação e contato na fase 8. A fase de respiração em repouso varia com o relógio e fica fora da comparação de fase.
4. Executar `node prototipo/testes/piloto-protagonista.cjs --galeria-trio`. Os três vídeos abriram localmente, com durações de 34, 44 e 33,5 segundos. Salto para norte e reprodução a 0,25× conferidos.
5. Em PowerShell executar `$env:PROTO_REVIEW13='bestia178'; node prototipo/testes/piloto-protagonista.cjs --galeria-bestia`. 178 espécies, 149.888 quadros e zero alertas de borda, vazio ou fases nos critérios do simulador. A verificação `node prototipo/testes/dupla/referencia30.cjs` confirmou 1.008 arquivos preservados.

## Leitura

O montador confirmou 1.784 pares de quadros e 56 sequências ofensivas ou especiais. As oito vistas foram projetadas individualmente. Não há espelho de uma única diagonal. A inspeção visual foi amostral, com comparação das poses extremas, recortes da câmera e contatos dos especiais nos oito rumos. A barra de vida e os efeitos podem se sobrepor ao corpo no eixo norte/sul. As ações e a trajetória são dirigidas. O especial de catálogo da wyvern aparece separado do ferrão da rotação. Não se inferem dano, alcance efetivo, frequência de IA, aprovação artística ou validação na Unity.
