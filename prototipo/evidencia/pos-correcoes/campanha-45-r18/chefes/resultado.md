# Duelo contra os guardiões do andar 101

Vel’Karaum caía em dois segundos quando um personagem de nível 63 chegava perto com a arma íntegra. Ele conseguia disparar um único feixe. Essa bancada isolou o guardião que, na R17, tinha levado 86 segundos para cair enquanto o jogador também enfrentava o bando. A diferença justificou ajustar o próprio guardião. O Arquivista caía antes da segunda Litania com arco ou cajado. Cindrathel já vencia nove de nove tentativas de ataque contínuo.

## Três armas em condições comparáveis

As cópias partiram do mesmo personagem R17, com 100 PV, sem bônus de acessórios, habilidades passivas, poções ou proteção de entrada. Cada cópia recebeu a mesma armadura bromeciana média e uma arma meteórica. A distância inicial foi de 36 px. O controle físico usou ataques leves, e o de cajado também conjurou Bola de Fogo com mana disponível. Portanto, os resultados de cajado incluem golpes físicos. As três sementes variaram a planta e a sequência de críticos. Na bancada, cada guardião iniciou com a vida cheia e os outros inimigos inicialmente selados. Esses duelos usaram a lógica real dentro do Chromium em passos simulados de 50 ms. A duração da campanha principal é contada separadamente.

| Guardião | Ataque leve contínuo antes | Ataque leve contínuo depois | Defesa do sinal e ataque carregado |
| --- | --- | --- | --- |
| Vel’Karaum | 9 vitórias em 2 s, 1 feixe | 9 derrotas, 3 feixes | 9 vitórias em 8,75–11,25 s, 3–4 feixes |
| Cindrathel | 9 derrotas | 7 derrotas. O cajado venceu duas vezes em 8,5 s | 9 vitórias em 8,75–11,25 s, 3–4 sequências de eco |
| Arquivista | 9 vitórias em 6–10,75 s, 1–2 Litanias | 6 derrotas com espada ou arco. O cajado venceu as três em 11 s, com 2 Litanias | 9 vitórias em 10,5–14 s, 3 Litanias |

Cada célula agrega três armas e três sementes. O intervalo vai do primeiro dano à derrota do chefe. As ações contabilizadas chegaram à soltura, incluindo as que o jogador defendeu. Uma rajada de projéteis conta como uma ação do chefe. Com golpes leves e guarda cronometrada, mas sem aproveitar a abertura para carregar, o arco levou 69,5–80,25 s para derrubar o Arquivista. O controle de resposta poupou vigor e liberou o ataque carregado na abertura. As três sementes produziram resultados semelhantes na arena próxima. As três repetições por arma medem a reprodução desse cenário específico. [72 controles anteriores](antes.json) · [72 controles após os ajustes](depois.json) · [36 controles de contragolpe, incluindo o Elder](resposta.json)

Na primeira bancada, o arco começou com 100 unidades de integridade, acima da sua capacidade de 80. A repetição corrigiu a condição para 80/80. O dano usa o estado íntegro ou quebrado e todas as armas terminaram íntegras nas duas matrizes. A recuperação de vigor, os custos e os ataques seguiram as regras normais.

## Mudança jogável

Um Vel’Karaum novo começa com 1.100 PV e o Arquivista com 1.040 PV. A Litania completa e a quebra de postura abrem a defesa do Arquivista. O corpo se inclina e o manto se abre enquanto essa janela dura. A preparação corporal acompanha a duração real do movimento. No controle filmado, uma guarda comum reduziu o dano da Litania e o golpe seguinte tirou 129 PV. [Animação no navegador, 6,15 s](litania-em-combate.webp) · [Recibo de vida e ações](litania-em-combate.json)

Na travessia que retomou o 101 já visitado na R17, o Arquivista conservou seus 815 PV. A expedição atravessou a caverna e a cidade para descansar e reabastecer e voltou pelo acesso adquirido. Foram quatro fases e duas Litanias entre o primeiro dano e a queda, em 8,17 s. Outras duas Litanias ocorreram antes do primeiro dano. O Fragmento da Esperança liberou as três escolhas da Fonte. Esse resultado mostra que um jogador abastecido ainda pode vencer rapidamente no snapshot anterior. [Percurso real no save anterior](liturgia-legado/travessia-101-resultado.json) · [Preparos e solturas](liturgia-legado/litania.json)

Na primeira exploração do **101 gerado na R18**, o grupo de inimigos e os três guardiões estavam presentes na mesma partida. Retomar o checkpoint de entrada, descansar, completar o estoque de 70 poções de vida e reparar o arco permitiu derrotar Vel’Karaum e Cindrathel. O Arquivista chegou à quarta fase e completou 34 Litanias entre o primeiro dano e o KO do jogador. Ainda tinha 91 de 1.040 PV quando a última poção acabou e a expedição caiu. O save de origem permaneceu íntegro. [Travessia na interface](novo-arquivo/travessia-101-resultado.json) · [Litanias observadas](novo-arquivo/litania.json)

Uma repetição a partir da mesma chegada ao 101 levou o mesmo estoque e previa usar guarda e ataque pesado na abertura da Litania. O arqueiro perdeu a integridade da arma, trocou para a espada e caiu antes dessa etapa, com 680 PV restantes em Cindrathel. Nesse percurso, o controlador passou várias tentativas atacando de fora do alcance da espada. Outra expedição, iniciada no 100, consumiu 70 poções e conseguiu derrotar Vel’Karaum com a troca para a arma de reserva. Essas travessias não entram nos minutos da campanha principal. A vitória contra o Arquivista novo foi comprovada nas bancadas isoladas; na expedição real com os bandos, o melhor resultado foi deixá-lo com 91 PV. [Repetição com estoque igual](novo-arquivo-preparado/travessia-101-resultado.json) · [Travessia com arma de reserva](novo-andar-reserva/travessia-101-resultado.json)

## Magia pura

Retomei para a bancada a distribuição de pontos que o mago de nível 63 conquistou na R15. Ele usou Projétil Arcano, Nuvem Tóxica, esquiva e recuperação de fôlego, com distância de combate em torno de 145 px. O teste registrou zero ataques físicos, a mana efetivamente gasta e o consumo de cada poção. Os 18 duelos do 101 terminaram em vitória, contando as três sementes e as duas provisões.

| Chefe | Sem poções de mana | Com duas poções pequenas de mana |
| --- | --- | --- |
| Vel’Karaum | 194,15–200,9 s | 168,4–177,15 s |
| Cindrathel | 174,15–181,15 s | 151,15–160,15 s |
| Arquivista | 215,15–219,15 s, 41–42 Litanias | 198,15–205,15 s, 38–39 Litanias |

O Arquivista ainda expõe uma diferença importante entre as rotações. O mago vence à distância com pouca perda de vida e passa mais de três minutos esquivando e conjurando. O combatente que aproxima, guarda e carrega sua arma na abertura vence em 10,5–14 s. Os dois estilos usaram armadura média e armas intactas. As distâncias e as árvores de habilidades são distintas. No controle do Elder houve dois KOs e quatro limites de dez minutos. Nos quatro limites, o controlador de movimento perdeu a linha de visão. Essa bancada não provou a derrota do Elder apenas com magia. [24 duelos de conjuração e amostras de posição](apenas-magia-longa.json)

A regeneração do protótipo era 0,8 MP/s apenas na caverna. As três cenas do Unity usam 2 MP por tick ativo de um segundo. Canalização Rápida acrescenta 8% da base por rank e chega a 2,48 MP/s no rank 3. O ganho de pontos inteiros, as frações acumuladas e o teto acompanham a campanha entre cenas. No Chromium, o HUD da cidade mostrou 7 MP após três segundos ativos, permaneceu em 7 durante 2,2 s de menu e subiu para 9 quando o jogo foi retomado. Com a taxa anterior e a mesma Nuvem Tóxica já corrigida, o Arquivista durava 317,9 s com duas poções e 344,9 s sem poções. A matriz final também inclui a correção de crítico do grimório. [Comparação com a regeneração antiga](apenas-magia-regen-antiga.json) · [Verificação no HUD do vale](mana-no-vale.json)

A Nuvem Tóxica agora usa seis tiles de alcance e dois de raio. Divide o total em quatro pulsos, aplica o primeiro imediatamente e envenena cada criatura uma vez por lançamento. Pode atingir uma criatura que entra mais tarde na área e coexistir com os sigilos de lentidão. O teste incluiu conjuração no vazio, bloqueio por parede antes do débito de mana, alvos dentro e fora do raio, salvamento e continuação dos pulsos pendentes. [Regressões da Nuvem](../../../../testes/nuvem-toxica-r18.test.cjs) · [Executor canônico do Unity](../../../../../Assets/_Game/Scripts/Skills/Runtime/Effects/PersistentZoneSkillEffectExecutor.cs)

### Rotação de mago ajustada ao chefe

A rodada adicional usou os quatro atalhos com habilidades já compradas no mesmo save da R15. Foram Nuvem Tóxica R2, Cadeia de Raios R5, Laço de Gelo R3 e Fagulha Ígnea R3. O personagem continuou com as mesmas duas poções pequenas de mana, sem poções de vida, e completou os ensaios sem bater com o cajado.

| Encontro | Rotação com leitura do chefe | Resultado nas três sementes |
| --- | --- | --- |
| Vel’Karaum | Cadeia de Raios para abrir sua vulnerabilidade a choque, depois Fagulha e Projétil | 163,25–166,75 s, 46–47 feixes. A Cadeia foi conjurada 11 vezes por duelo. |
| Cindrathel | Nuvem, Fagulha e Projétil contra o espelho | 145,15–151 s, 50–52 ecos. A árvore dominante continuou sendo magia. O espelho copiou os quatro atalhos, passou das duas fases do controle de um atalho para quatro e usou Eco da Conjuração com potência 8. |
| Arquivista | Reservar mana e concentrar as conjurações na recuperação da Litania | 121,15 s e 23 Litanias em cada semente. A rotação anterior, com a mesma provisão, levava 198,15–205,15 s. |
| Elder | Laço e Espinho de Gelo na fase 2, 1–2 Cadeias de Raios na fase dos reforços | Três derrotas na fase 3. Foram 69,65–76,45 s até o KO, com 174–202 PV restantes no chefe. |

A reação à abertura do Arquivista reduziu o tempo de magia pura em cerca de 39–41%. No mesmo chefe, os contragolpes carregados das builds próximas levaram 10,5–14 s. Esta comparação deixa visíveis as diferenças de alcance, árvores, armas e rotações entre as bancadas. [Duelos com rotação por chefe e contagem de conjurações](rotacao-por-chefe.json)

Para isolar a movimentação no Elder, repeti apenas a rotação anterior de Nuvem e Projétil. Ao perder o alvo atrás da parede, o controlador seguiu o caminho calculado pela navegação do jogo até recuperar a linha de visão. Os três ensaios recuperaram respectivamente 3/3, 7/7 e 3/3 linhas de visão perdidas. Todos chegaram a um desfecho antes do limite. O personagem caiu, deixando o Elder com 68, 165 e 148 PV. A aproximação resolveu a interrupção das medições, e a sobrevivência nesse encontro continua sendo uma dificuldade do mago testado. [Controle de navegação isolado](elder-rota.json)

### Elemento da Bola de Fogo

O critério SPEC18-C16 especifica fogo. O gerador Unity `GenerateShapeSpells.WireFireWand()` grava `DamageType.Fire` diretamente em `spell_fireball`. O asset desta cópia ainda contém 5, valor de `Arcane` no enum. O catálogo web passou a usar fogo e a resolução do dano consulta o campo de elemento ofensivo. Na regressão, o Wyrm bloqueou a Bola de Fogo e o eco ígneo de Senya gerado pela flecha seguinte. A flecha física continuou acertando. Uma criatura comum recebeu o feitiço e o eco. O espelho de Cindrathel escolhe o ataque próprio `echoSpell` de elemento arcano conforme árvore, arma e atalhos. Preparar Bola de Fogo mantém o elemento do feitiço do jogador e influencia a potência espelhada, sem redefinir a natureza do ataque do chefe. As 14 verificações focadas do Wyrm e do foco lunar passaram. [Gerador de autoria](../../../../../Assets/_Game/Scripts/Editor/Magic/GenerateShapeSpells.cs) · [Critério de design](../../../../../.specs/absorvidas/legacy_pre_wave_reconciliation/spec_combat_movement_projectiles_melee_visuals_runtime.md) · [Regressão elemental](../../../../testes/foco-lunar-r14.test.cjs)
