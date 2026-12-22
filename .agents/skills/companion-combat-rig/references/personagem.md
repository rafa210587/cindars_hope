# Da referência ao NPC articulado

## Fixar a identidade e a câmera

1. Abra `prototipo/evidencia/estilos-gurd/estudo-dupla.png`, o sprite aprovado do NPC e uma captura atual do mesmo local com o herói em pé. Use `prototipo/evidencia/dupla/braco.png` para comparar a diagonal de ataque. Identifique o lado aprovado da comparação. Registre o ID, a origem dos atlas, os eixos do piso, o tamanho na tela, a direção do olhar e os pés. Se a captura faltar, gere o cenário descrito em [auditoria](auditoria.md).
2. Descreva o que torna esse NPC reconhecível a distância. Preserve silhueta, pele, cabelo, sobrancelhas, roupa, acessórios e assimetrias. Reuse a espessura do contorno escuro, sombras em grupos de pixels e poucos pontos claros dos olhos e do metal. Confira primeiro na escala da partida. Em Gurd, largura de tórax, braços e postura diferenciam o porte. Aumentar toda a cabeça ou apenas ampliar o herói perde essa distinção.
3. Faça uma ficha por ator com `id | atlas e recortes por vista | altura e largura relativas | peito e ombros | mãos e pés | traje inicial | ferramenta e mão dominante | arma e kit | exceções de espelho`. Não herde o martelo, as proporções ou as habilidades de Gurd por padrão.
4. Comece no sul, sudoeste e nordeste, com descanso, passo e um golpe. Compare com o original na mesma câmera e aprove a leitura antes de propagar. No exterior veja o topo dos ombros e da cabeça, o pé distante mais alto e os olhos dirigidos ao alvo. Em interior confira a vista frontal elevada separadamente.

## Construir as peças

- Abra `prototipo/testes/dupla/dupla.js` e os cinco atlas locais. `rostos.png` fornece cabeças, `heroi.png` camisa e mangas, `gurd.png` torso e braço, `corpos.png` inclui as costas e `membros.png` contém antebraços, mãos e pernas. Use recortes transparentes com folga no topo do ombro e nas duas pontas de cada junta. Restaure o trecho encoberto pelo membro vizinho. Confira bordas sobre chão claro e escuro. Evite embutir arma, ferramenta, escudo ou sombra no corpo.
- Registre retângulos de origem, pivôs e dimensões de destino separadamente. No estudo, `Piloto.dirs` percorre L, SE, S, SO, O, NO, N, NE. As vistas são `[2,1,0,1,2,3,4,3]` com reflexo nos índices 3 a 5. Refaça a vista quando um reflexo trocar mão dominante, cicatriz, alça ou emblema. Não gire a figura inteira para simular a vista superior.
- Em `Dupla`, o rosto do herói usa 25 × 25 e o do Gurd 23 × 23 antes da escala do personagem. Na captura, a altura usa `h/66`, multiplicada por 1,13 no Gurd e por mais 1,09 na largura. São medidas desta dupla. Calibre outros corpos pelo chão, pelo topo da cabeça e pelas costuras na câmera. Desenhe a 3× no buffer do estudo, sem suavização, componha uma vez e amplie evidências com vizinho mais próximo.
- Para um novo NPC, crie um perfil identificado pelo ID e passe-o ao carregamento, à aparência, ao catálogo e à captura. Substitua o seletor binário `orc` onde ele limitaria o terceiro ator. Preserve o herói e o Gurd como controles. Extraia parâmetros repetidos apenas quando houver outro uso. Teste uma peça integrada antes de gerar séries.

## Resolver a pose de dentro para fora

| Etapa | Ajuste e conferência |
| --- | --- |
| Base | Derive a passada do deslocamento. Aplique apoio, abaixamento, avanço, torção do peito e clavículas antes dos braços. Confira o pé plantado e a transição da fase 19 para 0. Use `Piloto.rootStep` uma vez na pintura. |
| Cabeça | Ancore `headCenter` ao peito, amortecendo apenas o deslocamento relativo do pescoço. Preserve o olhar de frente, a nuca de costas e a mandíbula acima da gola. Varra descanso, antecipação, contato e volta. Se a cabeça subir sozinha, compare a diferença peito–cabeça antes de mover os pixels. |
| Braço | Defina o alvo local do punho e o lado de dobra do cotovelo antes de `solveArm`. Neste esqueleto os segmentos medem 10 e 10. Verifique no espaço local, pois a projeção encurta o membro afastado. Sobreponha manga, dobra arredondada e antebraço. Confira a costura com o tórax no perfil e a ordem das mangas nas vistas axiais. |
| Mão livre | Para golpes com uma mão, `relaxedArm` deixa o punho acompanhar o ombro e recuar em direção ao quadril. Confira o quadro 10 do golpe leve para SO. Exclua mão com escudo, arma dupla, arco, ferramenta, cabo compartilhado ou alvo próprio. |
| Uma mão | Defina repouso lateral, preparação, alcance, contato, recuperação e volta contínua. Ajuste `trajectory` antes da solução dos braços. Preserve a estocada da lança, a volta do mangual e os gestos próprios. Revise a ponta e o pomo junto ao rosto, inclusive no saque e ao guardar. |
| Duas mãos | Calcule eixo unitário e âncora em `adjustGrip`, depois `sharedGrip`. Confira distância local dos punhos e alinhamento projetado do cabo. Em giros largos, verifique se os dois alvos cabem no alcance antes de alterar o comprimento dos ossos. O estudo limita a meia abertura a 14 nas técnicas do Gurd com arma de duas mãos. |
| Defesa e disparo | Teste a mão no suporte do escudo e a face interna na virada. No arco, alinhe mão de apoio, corda, flecha e soltura. Na besta confira coronha, recuo e recarga. Em duas adagas teste a mão distante nas duas ordens de profundidade. |
| Trabalho e habilidades | Use `HeroiEquipado.motion` e o gesto real. Faça a ponta tocar o recurso no momento do impacto. Separe evento, pose, efeito visual e dano. Preserve janelas de contato, recargas, custo, direção e movimento lógico. |

## Vestir e integrar

Mantenha o rosto, o porte e a pele ao trocar de roupa. Deixe o equipamento usar `suit`, `armorVariant` e as camadas de `Oficina.paint`. Confira a transição roupa civil → armadura → roupa civil e ferramenta → arma → guarda → costas. Verifique arma distante atrás do tronco, braço próximo, dedos sobre o cabo e sombra única. Se a lâmina reaparecer do outro lado da cabeça, corrija a trajetória antes de aceitar a oclusão.

Para integrar, rastreie os caminhos civil, companheiro e herói da skill principal. Confira também ficha, forja, inventário, cache por vista e troca de traje. Não transporte injeções do capturador para o jogo. Repita a comparação no caminho padrão sem `--dupla` e registre as diferenças. Na Unity, use Point, sem compressão e sem mipmaps, e teste no simulador da própria Unity.

## Quando usar PixelLab

O fluxo funciona offline com arte aprovada e o esqueleto local. Recorra a uma ferramenta externa apenas se faltar uma vista ou peça que não possa ser reaproveitada com qualidade. Com autorização de envio e orçamento, compare uma amostra com a mesma escala, paleta, olhos, espessura, pivôs e silhueta. Avalie retrabalho e custo por peça aproveitável antes de ampliar. Preserve localmente animações, equipamentos, efeitos e auditoria. Não presuma gratuidade nem envie arte sem autorização.
