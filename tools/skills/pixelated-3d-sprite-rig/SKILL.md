---
name: pixelated-3d-sprite-rig
description: Criar sprites de aparência 3D pixelizada para jogos que pedem volumes articulados, projeção ortográfica e iluminação em faixas. Usar somente quando o estilo tridimensional for intencional. Não usar para restaurar pixel art 2D nem para os personagens de Cindar’s Hope.
---

# Sprites de volume articulado

Comece com uma prova separada. Confirme a câmera, um personagem de escala, silhueta em repouso, material dominante e três marcos de identidade. Mostre uma passada, preparo e contato antes de integrar.

## Exemplo executável

O arquivo [scripts/render.cjs](scripts/render.cjs) usa Node 24 e módulos nativos. Execute em uma pasta de estudo com `node caminho/para/render.cjs --prova`. Examine `sprite-study/poses.png`. Sem o parâmetro, gera também as pranchas de exemplo. Adapte anatomia, medidas e paleta em uma cópia. Use personagens próprios do projeto de destino.

1. Modele no espaço local da criatura. X é lateral, Y é avanço, Z é altura. Em cada direção, rotacione os eixos de largura e avanço antes de projetar a altura. Ajuste os coeficientes de `project` pela câmera de referência.
2. Em `biped` e `dragon`, construa a cadeia de pais a partir da pelve. Fixe os pés no apoio e defina ombro, cotovelo, mão, empunhadura e ponta em sequência. Anime asa por raiz, punho e dedos. Faça a extremidade da cauda seguir o quadril com atraso.
3. Use faces para placas e membranas, volumes afunilados para membros e profundidade por pixel para cruzamentos. Em `tri`, quantize a luz por material. Revise o limiar de contorno em `sprite` para separar placas sem desenhar costuras nas juntas. Faça retoques discretos de olhos e presas por direção.
4. Adapte `pose` ao relógio real de cada ação. O exemplo usa 16 quadros, com contato no índice 8. A simulação controla o impacto. Confira o arco da arma, o centro de massa e a recuperação nos oito rumos.
5. Exporte PNG transparente com pivô constante. O exemplo usa células de 160 × 160, oito linhas de direção iniciando em leste, em sentido horário, e 16 colunas de tempo. Confira margens alfa, contorno e leitura no tamanho de jogo. Registre vistas espelhadas e poses reaproveitadas.

Aprovação de movimento e aprovação de estilo são independentes. Preserve a versão anterior e entregue uma comparação na câmera do destino.
