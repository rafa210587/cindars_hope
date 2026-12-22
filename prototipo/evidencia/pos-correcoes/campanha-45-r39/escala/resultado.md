# Tamanho e identidade visual do bestiário

O Chromium desenhou o primeiro quadro de repouso das 178 criaturas pela função de desenho das folhas de combate, antes e depois da alteração de escala. O protagonista foi desenhado com o recorte frontal e o pivô da mesma folha usada no jogo. O retângulo medido inclui apenas pixels com alfa de pelo menos 128. Zoom, chão horizontal e posição dos pés foram mantidos entre os dois desenhos. A prancha mede corpo e adereços da criatura, sem sombra de chão, barra, golpe ou arma do protagonista.

| Personagem | Antes, largura × altura | Agora, largura × altura |
|---|---:|---:|
| Protagonista | 20 × 44 | 20 × 44 |
| Filhote dracônico | 43 × 39 | 61 × 55 |
| Filhote de enxofre | 43 × 39 | 59 × 53 |
| Wyrm dracônico do vazio | 42 × 39 | 92 × 85 |
| Ancião dracônico | 64 × 63 | 126 × 123 |
| Ithryndor | 77 × 63 | 166 × 138 |

Antes, o mapa passava 39 px para uma criatura comum e 63 px para qualquer chefe. O catálogo Unity distingue seis classes, com fatores visuais 0,65, 0,85, 1, 1,35, 1,8 e 2,2. O projeto web passou a considerar tamanho e espécie. A altura visível do Ancião ficou 2,24 vezes a do filhote dracônico. O resultado de Ithryndor é 3,14 vezes a altura do protagonista.

Na versão capturada, os 178 quadros HD de repouso têm conteúdos e máscaras de alfa distintos. A fonte Unity é idêntica em bytes entre Corrupt Pseudowyrm e Dread Choir, e entre Frostshard Wisp e Gravedelver Warder. O gerador também declara reaproveitamento com troca de paleta dos dois wyrms sem pintura própria. Uma folha diferente por espécie não garante uma silhueta concebida exclusivamente para ela.

A auditoria de arte sinalizou dois corpos indevidamente juntos nas fontes do Runepriest, Nyx Shade Elemental, Orc Berserker e Herald's Hand; essa revisão de recorte tem responsável próprio. Gravelborn Twins e Dread Choir têm identidade coletiva. A captura usa o quadro de repouso e não mede alcance, colisão ou todos os quadros de ataque.

[Bestiário completo, visualizável diretamente no navegador](bestiario.html) · [Dragões](dragoes.webp) · [Chefes](chefes.webp) · [Medidas das 178 espécies](medidas.json)
