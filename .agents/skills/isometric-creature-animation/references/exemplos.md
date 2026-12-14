# Cinco decisões de animação

Leia só o caso mais próximo do problema. Os números de pose são locais, começando em zero nas folhas da amostra. São exemplos de montagem, sujeitos à conferência visual em jogo.

## 1. Orc pesado — escala e apoio

**Pedido** “O orc parece tão rápido quanto o goblin e o escudo muda de braço.”

**Resposta esperada** Consulte `enemy_orc_grunt` e `enemy_goblin_shredder`. Compare o mesmo percurso sem modificadores. Desenhe quadril baixando no apoio, ombro atrasado, escudo acompanhando o antebraço e tronco girando no arco. No orc, reserve 10–16 para armar o gesto e 17–24 para contato e retorno. Verifique o braço anatômico com uma marca temporária nas vistas frontal e traseira. Se o espelho trocar a mão, redesenhe a vista assimétrica ou registre a limitação. Remova a marca.

**Reprova** quando o escudo troca durante o golpe, a passada desliza ou o orc parece pesado só porque o vídeo foi desacelerado.

## 2. Thorn Archer — três tiros

**Entrada** `enemy_thorn_archer`, `action_thorn_archer_special`, três projéteis. O tiro comum usa a mesma linha visual.

**Resposta esperada** Mostre recuo com passos curtos, puxada, tensão e soltura. Na salva, separe os blocos 5–14, 15–19 e 20–24. Use o índice do disparo da simulação. Segure a corda até cada soltura. O terceiro tiro encerra o gesto. No tiro simples use apenas o primeiro bloco. Preserve o recurso de emergência corpo a corpo cadastrado.

**Teste** conte três saídas e compare com os eventos. Um projétil que erra não deve produzir reação de dano. Não desenhe flechas extras no efeito.

## 3. Felino — bote

**Pedido** “O gato está flutuando.”

**Resposta esperada** Em `enemy_cave_stalker_cat`, alterne pares diagonais no avanço. Comprima os posteriores em 5–9, estenda a coluna em 10–14 e assente as patas dianteiras. Use 15–24 para a garrada. A sombra permanece no chão, o deslocamento vem da simulação. Para vista traseira confira a linha do dorso e as patas distantes parcialmente ocultas.

**Teste** grave a mesma aproximação em diagonal a 30 e 60 Hz. Compare apoio no terreno, ponto de pouso e distância percorrida. Se saltar duas vezes, procure deslocamento somado pelo desenho e pelo mundo.

## 4. Vel-Karaum — estados condicionais

**Entrada** `boss_vel_karaum`, feixe arcano e janela de exposição.

**Resposta esperada** Reserve 0–4 para vigília, 5–14 para apoio, 15–34 para alinhamento e carga, 35–39 para feixe, 40–49 para sobrecarga e reativação. Confira se o núcleo está exposto na simulação antes de mostrar vulnerabilidade. Interromper a preparação deve cancelar o feixe visual. Mostre também um caso sem exposição.

**Reprova** se o feixe aponta para o jogador depois de a mira travar em outro ponto ou a animação sugere dano bônus fora da janela.

## 5. Diagnóstico — golpe adiantado

**Entrada sintética** preparação de 0,80 s, soltura em 12,00 s. O vídeo mostra contato em 11,90 s.

**Resposta esperada** Em 11,90 s o progresso é 0,875. Selecione ainda uma pose de preparação. No evento de 12,00 s mostre o contato, mesmo se a próxima preparação do combo já estiver na fila. Para um disparo, esse instante marca a saída. O impacto distante depende da colisão posterior.

**Validação** inspecione o último quadro anterior, o primeiro após o evento e o início do próximo preparo. Repita com interrupção, variação de velocidade e queda de FPS. Mantenha o instante de dano original.
