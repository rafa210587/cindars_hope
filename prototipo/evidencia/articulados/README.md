# Marcha em oito direções

[Marcha antes e depois](quatro-detalhe.mp4) · [Protagonista](protagonista-detalhe.mp4) · [Sael](sael-detalhe.mp4) · [Gurd](gurd-detalhe.mp4) · [Brumdar](brumdar-detalhe.mp4)

[Diagnóstico de resolução](quatro-qualidade.mp4) · [Protagonista](protagonista-qualidade.mp4) · [Sael](sael-qualidade.mp4) · [Gurd](gurd-qualidade.mp4) · [Brumdar](brumdar-qualidade.mp4)

O diagnóstico mantém a mesma pose já ajustada nos dois lados. À esquerda está a ampliação da amostra pequena usada na [primeira captura](quatro.mp4). À direita, o desenho é composto com escala 4× aplicada antes da montagem, com superfície intermediária 2× para o herói. As duas amostras de 1× permanecem iguais. O [quadro de Sael](sael-resolucao.png) mostra a diferença nos olhos, na rede e nas mangas. A mudança de resolução vale para as capturas. A câmera do mapa permaneceu intacta.

O primeiro painel usa uma cópia local dos scripts anterior aos ajustes. O segundo usa o mesmo desenho, equipamento, direção e fase com as poses corrigidas. O renderizador do protótipo desenhou os ciclos em fundo neutro a 12 poses por segundo, com amostra em escala simples e ampliada nos vídeos individuais. Cada vídeo tem 400 quadros a 24 fps. Os perfis têm duas passadas completas. O mosaico reduz os painéis.

## Repetição e resultados

Execute na raiz `node prototipo/testes/auditar-articulados.cjs`. A [descrição do cenário](../../testes/SIMULACOES.md) explica as unidades. Rodamos o mesmo cenário sobre as duas versões, com 640 poses cada. A nova verificação rejeitou os quatro casos na [versão anterior](antes.json) e passou na [versão ajustada](depois.json). Os limites foram calibrados para esses quatro personagens nesta revisão.

| Personagem | Verificação | Esperado | Antes | Depois |
|---|---|---:|---:|---:|
| Protagonista | Contrabalanço em perfil, pior correlação | ≤ −0,80 | −0,14 | −0,91 |
| Sael | Contrabalanço em perfil, pior correlação | ≤ −0,80 | 0,00 | −0,93 |
| Gurd | Maior variação do alcance projetado | ≤ 5 | 8,91 | 4,81 |
| Brumdar | Maior variação do alcance projetado | ≤ 2,5 | 3,74 | 2,08 |

Na inspeção de perfil, a espada acompanha a passada e a mão livre de Sael permanece do lado oposto ao da rede. Gurd e Brumdar levantam a mão nos extremos do arco. O maior deslocamento do punho entre quadros aumentou de 2,24 para 2,83 em Sael e Brumdar e de 3,16 para 3,61 em Gurd, dentro das margens de 3 e 4. Os máximos dos pés permaneceram iguais. O deslocamento do punho inclui o movimento do corpo.

O simulador não mede colisão dos pixels, contato com o terreno ou qualidade da animação em outras ações. As capturas não cobrem a câmera jogável no mapa nem a Unity. Aprovação visual humana pendente.

## Cobertura complementar

- `node prototipo/testes/piloto-empunhadura.cjs` passou em 70.080 quadros, dos quais 11.712 tinham empunhadura compartilhada. Erro projetado máximo de uma unidade.
- `node --test prototipo/testes/elenco.test.cjs prototipo/testes/continuidade-combate.test.cjs prototipo/testes/arsenal-visual.test.cjs prototipo/testes/empunhadura.test.cjs prototipo/testes/oficio-visual.test.cjs` passou em 47 casos.
- `node --test prototipo/testes/habitantes.test.cjs` passou em 13 casos.
