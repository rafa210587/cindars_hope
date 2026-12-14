# Do desenho à passada

No protótipo, siga `Piloto.dirs`, `pose`, `solveArm` e `rootStep` em piloto-corpo.js, depois piloto-arte.js. Compare com `walkPose`, `drawStep` e `drawWork` em habitantes-animados.js. Estas últimas rotinas usam arte de NPCs. Aplicar a imagem base do herói sobre elas apagaria a identidade.

- Origem entre as solas. Calibre cada corpo a partir da própria altura. Converta coordenadas locais ao tamanho do mapa uma vez. Preserve profundidade até ordenar braço distante, tronco, cabeça, braço próximo e objetos. Arredonde no desenho final.
- Nos perfis, alinhe o ombro com o tórax sob a parte posterior da cabeça. Em três quartos mantenha o pescoço entre as clavículas. Corrija a origem do braço se o cotovelo inteiro se desloca. Corrija a máscara de profundidade se só a mão atravessa a testa.
- Defina contato, transferência de peso, passagem do pé livre e novo contato para cada perna. Trave o apoio no chão durante a carga. Ombros compensam o quadril. Diminua o balanço do braço ocupado. Capa e cabelo chegam com atraso curto.
- O herói usa repouso de 12 quadros e caminhada de 20. Em HeroiEquipado.motion a fase de caminhada depende da distância percorrida dividida por 70. Para um NPC, meça a passada no mapa e use a distância real depois das colisões. Não acumule distância ao empurrar uma parede.
- Varra right, downright, down, downleft, left, upleft, up e upright. Em curvas preserve a fase do passo. Confira esquerda anatômica com equipamento assimétrico. Espelhar o corpo inteiro troca o braço.

**Caso prático** — Se o ferreiro anda no lugar ao alcançar a bancada, compare o deslocamento solicitado ao deslocamento aceito. Quando o segundo for zero, conclua o apoio e entre em repouso ou trabalho. Refaça a cena com a bancada parcialmente bloqueada e confirme que a cabeça não salta na transição.
