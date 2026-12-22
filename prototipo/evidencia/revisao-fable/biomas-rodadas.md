# Conversa com o Fable sobre as cavernas

Pareceres de design. As afirmações da primeira rodada foram confrontadas com o código, a história do projeto e a segunda rodada.

## Primeira rodada

**Posição:** sua hipótese vale para sete das nove, e o código explica por quê. `piso.js:21-30` gera as mesmas duas margens laterais em toda faixa, `:42` sorteia só "rift/outcrop" e `:59` fixa a lista vista + 2 quebráveis + baú. Contesto em dois pontos: no Gelo o campo aberto é a direção certa, e no 100/101 o problema é canônico antes de ser topológico.

Legenda: **[F]** fato local confirmado · **[I]** inspiração Vaalara · **[P]** invenção do protótipo.

**1. Pedra (1–10)**
- **Fonte:** [F] restos de mineração antiga, carrinho e tábuas (`VISUAL_REF:87`).
- **Espaço:** trilho de dormentes numerados como espinha segura (`biomas.js:5`), com galerias laterais escoradas onde está o cobre.
- **Quebrável:** o caixote de escoramento (`biomas.js:17`) solta loot e arma a queda de rochas com telegraph (`VISUAL_REF:67`).
- **Risco:** a banda é tutorial de "perigo baixo" (`VISUAL_REF:82`); punir a quebra ensina a não quebrar.

**2. Fúngica (11–25)**
- **Fonte:** [F] "claustrofóbico (salas pequenas e numerosas)" (`VISUAL_REF:97`).
- **Imagem:** o andar 11 é um campo único com um tufo de chapéus, o oposto disso.
- **Espaço:** câmaras pequenas em laço (`LAYOUT:429`), com o fio de micélio (`biomas.js:18`) como guia de luz entre salas.
- **Interação:** apagar um chapéu-lanterna escurece a câmara e desorienta o pack.
- **Risco:** a "bolsa de esporos seca" [P] se confunde com `trap_spore_pod` e viola "decor nunca pode parecer hazard" (`VISUAL_REF:52`).

**3. Gelo (26–40)**
- **Fonte:** [F] "salas ENORMES e vazias onde o eco importa" (`VISUAL_REF:111`).
- **Contestação:** aqui falta escala e deslize, não corredor.
- **Espaço:** poucas salas grandes com lago congelado central: atravessar o IceSlick é rápido e exposto, contornar é lento.
- **Interação:** o geodo ou relicário (`biomas.js:19`) quebra em duas etapas e o estalo atrai inimigos.
- **Risco:** a espada no gelo é [P] e promete um loot que não existe. A Caverna do Eco de Luvinir (`Guia:756`) serve só como [I] acústica, nunca como lugar desta mina.

**4. Fogo (41–55)**
- **Fonte:** [F] "corredores apertados… entre salas médias" (`VISUAL_REF:125`) e lava como bloqueio não pisável (`:130`).
- **Imagem:** as sementes 45 e 46 só trocam poças ovais de lugar; a rota não muda. É a melhor prova da sua tese.
- **Espaço:** rios de lava recortam ilhas com duas ou três travessias, com `ember_vent` nos gargalos.
- **Interação:** virar o cadinho da fornalha (`biomas.js:20`) esfria um trecho em obsidiana. A obsidiana é [F] (`:128`); a mecânica é proposta minha.
- **Risco:** o "molde de chave" (`biomas.js:8`) anuncia uma fechadura inexistente, e gargalo com pack agressivo (`LAYOUT:199`) pode virar injusto.

**5. Ruínas (56–70)**
- **Fonte:** [F] lajota quebrada com caverna natural nos buracos (`VISUAL_REF:142-143`); [I] "cada dungeon revela fragmentos de civilização perdida" (`Guia:380`).
- **Espaço:** eixo retangular colapsado, com desvios naturais pelos buracos.
- **Interação:** urnas quebráveis são [F] (`VISUAL_REF:147`); a decisão é baú real ou falso pelos tells de perto (`:62`, `:149`).
- **Risco:** o "Arco dos cartógrafos" com sete estrelas (`biomas.js:21`) soa como Arco Estelar e antecipa Elyndor, reservado ao 100/101 (`CANON:379`). Também está pendente se a ruína é nymiriana ou bromeciana (`CANON:678`).

**6. Abismo (71–85)**
- **Fonte:** [F] "a lanterna do player importa" (`VISUAL_REF:156`), luz mínima (`:167`), pontes sobre o vazio (`:163`).
- **Imagem:** o andar 71 está todo iluminado, com uma dúzia de inimigos visíveis e um poço redondo decorativo.
- **Espaço:** ilhas ligadas por pontes estreitas, com raio de luz limitado.
- **Interação:** quebrar a casca ou cristal negro que absorve luz (`:164`, `biomas.js:22`) devolve claridade local; colher o fungo-lanterna tira a luz do caminho de volta.
- **Risco:** escuridão somada a seis tipos de trap (`:165-166`) contra "se o player morrer por não ver, a arte falhou" (`:52`).

**7. Núcleo (86–99)**
- **Fonte:** [F] "geometria levemente impossível" (`VISUAL_REF:177-178`), pulso global (`:185`), variante Corrompida a partir do 86 (`LORE:199`).
- **Espaço:** passagens de membrana que abrem e fecham no pulso.
- **Interação:** casulos são [F] (`:180`); quebrar um cristal void abre caminho, mas apaga a luz principal (`:179`).
- **Risco:** "Coração enraizado" e "Flor de raiz" (`biomas.js:11,23`) podem ser lidos como Raiz de Mana. A localização dela está pendente (`CANON:681`) e Mana é raríssima (`CANON:662`), então a leitura precisa ficar em Pedra Negra corrompida (`CANON:410`).

**8. Portão (100)**
- **Fonte:** [F] arena "sem decor de preenchimento" (`VISUAL_REF:192-193`); `boss_core_oathbreaker` quebra a arena na Fase 2 (`LORE:195`).
- **Imagem:** lajota com minério, baú e mobs comuns, ou seja, preenchimento.
- **Espaço:** antessala e plataforma circular (`LAYOUT:420`), com correntes como âncoras.
- **Interação:** romper os grilhões (`biomas.js:24`) deve ser a própria quebra da arena, não loot.
- **Risco:** "Carcereiro" é [P]. Um carcereiro implica um preso, e isso pode ecoar ou colidir com `boss_anya_bound_echo` do 101 (`LORE:201`).

**9. Epílogo (101)**
- **Fonte:** [F] sobreposição de santuário, Arco da Memória, máquina e portal (`LORE:101`), em layout custom (`LAYOUT:222`); [I] arcos de metal branco, vermelho e negro (`Cronologia:84`).
- **Espaço:** hub com três alas por cor, ligadas por corredores de memória (`LAYOUT:815`), sem minério.
- **Interação:** o lacre de argila (`biomas.js:25`) só faz sentido se for irreversível e pesar em Proteger, Selar ou Usar (`LORE:117-119`).
- **Risco:** "Arquivo do Silêncio" deriva do Arquivista (`LORE:111`), mas não é nome de lugar confirmado. O astrolábio é [I]: lembra a Torre de Valarion (`Guia:354`), que não fica aqui.

**Incertezas do 100/101**
- O conteúdo está fora do escopo v1 (`VISUAL_REF:194`, `:325`).
- As fontes divergem: 3 chefes pós-100 (`CANON:683`) contra 5 bosses no 101 (`LORE:193`).
- O 100 é chamado de "Boss Final" (`VISUAL_REF:188`) e de "Gate Final" (`LORE:181`).
- Nas imagens, 100 e 101 diferem quase só no matiz.

**Mana:** o HUD mostra uma barra "Mana 100", o que contraria "Pontos de Magia separados do Fruto Mana" (`CANON:644-646`). Sugiro renomear antes de qualquer topologia.

**Minha aposta:** prototipar primeiro Fogo e Abismo, onde imagem e direção mais divergem, e congelar 100/101 até as pendências fecharem. Discorda da ordem?

## Réplica da equipe

Segunda rodada. Discordo da ordem Fogo/Abismo. O teste mais revelador seria Fúngico contra Gelo, por exigirem topologias opostas. No Fogo o relevo já bloqueia e muda desvios conforme a semente; o que continua ausente é a rede de salas. Correção importante: a matriz de runtime registra o Carcereiro e três encontros no 101; não substitua por cinco por leitura de outro documento, nem proponha desativar um final. Quero discutir os oito e o epílogo, com prioridade ao que já existe, sem promover conceitos a cânone. Verificamos o app Unity: a cena liga CaveGenerationConfig_Default.asset 160x96, mas CaveLevelRuntimeController:261 passa CaveBiomeLayoutProfile; lados-base 60,64,69,74,79,90,90 com delta determinístico ±6. O gerador conecta salas em L e atalhos, saída no centro mais distante. A direção publicada alcança 288x176 e descreve 101 especial. Kit de 36 PNGs do bioma de Pedra e seis rock_ore existentes; só confirme reuso onde a origem bate. Reveja sua proposta à luz disso: indique por faixa uma composição legível e o que permanece fixo/varia; use fontes primárias de Vaalara pelo menos onde cabem (inclusive eco de Luvinir só como inspiração e Bromécia vs Elyndor); decida que desenhos reaproveitar primeiro e o que reservar para depois, defendendo ou revendo a sua prioridade. Uma linha acionável por bioma, 1 teste de contraste entre duas sementes, no máximo 550 palavras. Debate técnico de design em português.

## Segunda rodada

**Revejo a ordem: Fúngico × Gelo primeiro.** Seu dado decide a questão: os lados-base das duas faixas são 64 e 69 (±6), quase iguais, então o contraste só pode vir da rede de salas, que é o que falta. Fogo/Abismo testariam luz e hazard sobre a mesma topologia. Retiro também o "a rota não muda" do Fogo.

Não abri o projeto nesta rodada; parto da sua verificação. Com lados de 60–90, os tamanhos 176–288 da direção publicada (`LAYOUT:218`) não são alvo agora: a composição precisa ler no tamanho real.

**Por faixa (fixo → varia)**

1. **Pedra:** fixo o trilho de mineração como espinha desde a entrada (`VISUAL_REF:87`); variam as galerias laterais em L e a posição do cobre.
2. **Fúngica:** fixas muitas salas pequenas com ao menos um laço por atalho (`VISUAL_REF:97`); varia quais salas o atalho liga e onde ficam os chapéus-lanterna.
3. **Gelo:** fixas poucas salas enormes, com lago IceSlick na maior (`:111`); variam a forma do lago e o lado do contorno. Estalactites que ressoam antes de cair usam o eco de Luvinir só como inspiração (`Guia:756`).
4. **Fogo:** fixas salas médias ligadas por corredores apertados (`:125`), mantendo dentro delas o relevo atual; varia quais corredores recebem `ember_vent`.
5. **Ruínas:** fixo um eixo de alvenaria bromeciana, com catacumbas e runas (`Guia:353,367`); variam os trechos colapsados com desvio natural. Arco não entra: é Elyndor (`Guia:359-363`), reservado ao 100/101 (`CANON:379`).
6. **Abismo:** fixos a saída no centro mais distante e os hazards emissivos (`:167`); varia quais ligações em L viram ponte estreita.
7. **Núcleo:** fixos o pulso global e a leitura de Pedra Negra corrompida, nunca a estabilizada (`CANON:396-410`); variam as veias e cristais que estreitam passagens.
8. **Portão (100):** tudo fixo, antessala e arena do Carcereiro como na matriz de runtime; a semente só muda variação de tile.
9. **Epílogo (101):** fixos os três encontros registrados e os três finais, sem sala sorteada. Branco, vermelho e negro dos arcos (`Cronologia:84`) servem só como inspiração de identidade.

**Reuso**

- **Primeiro:** o kit de 36 PNGs na Pedra, único lugar onde a origem bate. Não conferi arquivo a arquivo.
- **Primeiro, com ressalva:** os seis `rock_ore` valem integralmente na Pedra. Nas outras faixas só o veio serve, porque o corpo deve ser a pedra do bioma (`VISUAL_REF:64`); lá o uso é provisório.
- **Depois:** as vistas do protótipo para Fúngica e Gelo (chapéus-lanterna, relicário) como marcador de sala. A origem é o protótipo, então ficam como conceito, sem virar cânone.
- **Reservado:** arco dos cartógrafos, trono e astrolábio, até o 100/101 fechar. A arte de tile de Fúngica e Gelo também espera: a topologia se testa com o kit de Pedra tintado.

**Teste de contraste**

Rodar os andares 11 e 26 com as sementes A e B; os limiares abaixo são proposta para calibrar.

- **Entre biomas:** o 11 tem pelo menos o triplo de salas do 26, e sua maior sala ocupa menos de 15% do piso; no 26 a maior passa de 35%.
- **Entre sementes:** A e B produzem sequências de salas diferentes da entrada à saída, com os invariantes acima valendo nas duas.
- **Estabilidade:** repetir a semente A reproduz o snapshot idêntico.

Se as sementes passam e o contraste entre biomas falha, o problema está no perfil por faixa e não no gerador.
