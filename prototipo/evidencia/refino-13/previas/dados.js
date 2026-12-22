window.fichasVisuais=[
 {
  "id": "enemy_ninrorin_void_knight",
  "title": "Cavaleiro Ninrorin do Vazio",
  "art": "Silhueta: elfo cinzento em armadura completa lunar, espada longa de fenda, capa esfarrapada.\nCores: cinza-azulado, prata, roxo-vazio nas juntas da armadura.\nAnimações: avanço, corte amplo, combo de duas lâminas, recovery.\nLeitura: bruiser agressivo, fecha distância.",
  "lore": "",
  "attack": "atk_cleave (montante-vazio serrilhado)  ·  Combo do Montante — atk_flurry 2 hits + Corruption garantido",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L397",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L141"
  ],
  "original": true,
  "height": 53,
  "band": 7,
  "size": "large"
 },
 {
  "id": "enemy_veilkin_voidknight",
  "title": "Veilkin Void-Knight",
  "art": "",
  "lore": "Humanoid — Large/Chaser — CircleStrafe — combo de montante-vazio — radiante — evolução final dos traidores do Véu; elite duelista.",
  "attack": "atk_cleave (montante-vazio)  ·  Combo do Montante — atk_flurry + Blackstone Stain",
  "note": "Motivacao: evolucao final dos traidores do Veu; combo de montante-vazio aplica Blackstone Stain. Razao no pack: elite duelista que circula e carrega em alternancia. Fraqueza: radiante e a unica fraqueza — impede o combo apos hit.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L302",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L368"
  ],
  "original": true,
  "height": 53,
  "band": 7,
  "size": "large"
 },
 {
  "id": "enemy_cold_cult_acolyte",
  "title": "Acólito do Frio",
  "art": "Humanoide que escolheu seguir algo no gelo. Encapuzado — capuz largo que esconde o rosto na maioria das poses (apenas o brilho dos olhos visível no escuro do capuz). Símbolos de frio gravados ou bordados nas vestes — padrões geométricos angulosos em azul sobre tecido cinza-escuro. Mãos azuladas visíveis — expostas ao frio por escolha, não por acidente. Quando conjura, padrões de gelo formam ao redor das mãos.\n\nCores:\n- Capuz e veste: cinza-escuro-frio #404858\n- Símbolos bordados: azul #6090C0\n- Mãos expostas: azulado #708090\n- Brilho dos olhos no capuz: azul-claro #A0C8E0",
  "lore": "",
  "attack": "atk_cast (raio de frio)  ·  Prece do Frio — atk_buff: cura 25% HP do aliado mais ferido em 4 tiles",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1498",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L226",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L158"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_corrupted_orc_champion",
  "title": "Corrupted Orc Champion",
  "art": "",
  "lore": "Move: GroundChase 3.0 t/s Narração: um campeão que desceu atrás de glória e achou uma pedra que prometia mais. O brilho no peito dele pulsa no ritmo de um coração que já não manda em nada.\nAtaques: Blackstone Blade (Corruption 15%); Enraged Slam.\nDefesas: posture alta; fraco contra Radiant e Purify.\nComportamento: a pedra no peito BRILHA antes de cada slam (tell).",
  "attack": "atk_cleave (Lâmina de Pedra Negra, Corruption 15%)  ·  Slam Enraivecido — TelegraphedAoE; a pedra no peito brilha antes (tell)",
  "note": "Elite. Blackstone Blade (Corruption 15%); Enraged Slam; pedra no peito BRILHA antes de cada slam (tell). Posture alta; fraco Radiant/Purify. Drops: corrupted tusk, blackstone shard x2.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L691",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L325"
  ],
  "original": true,
  "height": 53,
  "band": 5,
  "size": "large"
 },
 {
  "id": "boss_archivist_of_silence",
  "title": "The Archivist of Silence",
  "art": "",
  "lore": "Aberração do Vazio | Huge | HP 9000 O antagonista canônico da main quest. Luta de INFORMAÇÃO: remove elementos do HUD por fase (a barra de HP some, o minimapa some, os números somem) — o jogador termina lutando com o que aprendeu, não com o que vê. Janelas abertas ao completar a Litania invertida.",
  "attack": "",
  "note": "Final 3/4. Antagonista canonico da main quest. DORMANTE: luta de INFORMACAO - remove elementos do HUD por fase (HP/minimapa/numeros somem); janelas abertas ao completar a Litania invertida. HUD-stripping = mecanica especial, dormante ate a spec de endgame.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L969"
  ],
  "original": true,
  "height": 70,
  "band": 7,
  "size": "huge"
 },
 {
  "id": "boss_cindrathel",
  "title": "Cindrathel, the Broken Remembrance",
  "art": "",
  "lore": "Espírito | Medium (visual ×2.5) | HP 5500 O Eco de Cindar corrompido. Espelha a BUILD do jogador — usa a classe inferida, as skills e o estilo de quem a enfrenta. Vencer a si mesmo é o pedágio da memória; a recompensa é um fragmento REAL da memória de Cindar.",
  "attack": "",
  "note": "Final 2/4. Eco de Cindar corrompido; visual x2.5. DORMANTE: ESPELHA a BUILD do jogador (classe/skills/estilo inferidos) - mecanica especial fora dos 22 Moves, fica dormante ate a spec de endgame. Recompensa: fragmento REAL da memoria de Cindar.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L963"
  ],
  "original": true,
  "height": 39,
  "band": 7,
  "size": "medium"
 },
 {
  "id": "boss_ithryndor",
  "title": "Ithryndor, the Buried Dawn",
  "art": "",
  "lore": "Dragão Ancestral | Gargantuan (4×4) | HP 14000 O segredo final: um dragão ancestral adormecido sob a Fonte desde o Cataclismo — carcereiro VOLUNTÁRIO do fragmento de Esperança. A luta é condicional à escolha final: Proteger = ele desperta como aliado (não se luta); Selar = adormece para sempre (luta parcial cerimonial); Usar = ele se ergue como o último argumento do mundo contra a sua decisão (luta completa, 4 fases). *(Eco distante da cosmogonia dracônica de Vaalara — sem citar nomes da mesa.)*",
  "attack": "",
  "note": "Final 4/4 (segredo final). Dragao Ancestral adormecido sob a Fonte; carcereiro VOLUNTARIO do fragmento de Esperanca; Gargantuan 4x4. DORMANTE: luta condicional a escolha final (Proteger=aliado/nao luta; Selar=luta cerimonial parcial; Usar=luta completa 4 fases). Ithryndor scripted finale (orquestracao) = spec futura de endgame.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L975"
  ],
  "original": true,
  "height": 138,
  "band": 7,
  "size": "boss"
 },
 {
  "id": "boss_vel_karaum",
  "title": "Vel-Karaum, Warden of the Arch",
  "art": "",
  "lore": "Construct de Elyndor | Huge | HP 7000 O guardião do Arco Estelar. Luta de feixes, plataformas e paciência geométrica — a tecnologia de Elyndor testando se você merece tocar a porta. Fraco contra ShockOverloaded.",
  "attack": "",
  "note": "Final 1/4. Construct de Elyndor, guardiao do Arco Estelar. Luta de feixes/plataformas/paciencia geometrica. Fraco contra ShockOverloaded. DORMANTE: orquestracao do encontro (sequencia + recuperacao controlada do 101) = spec futura de endgame.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L958"
  ],
  "original": true,
  "height": 70,
  "band": 7,
  "size": "huge"
 },
 {
  "id": "enemy_abyssal_gatekeeper",
  "title": "Abyssal Gatekeeper",
  "art": "",
  "lore": "Move: BossArenaControl Narração: o porteiro não pergunta quem é você. Pergunta — com cada tentáculo — se o mundo lá de cima sente a sua falta.\nFases: F1 tentáculos por zona; F2 (66%) ciclo de portais (teleporta o jogador entre 3 plataformas); F3 (33%) devora a arena pelas bordas (a zona segura encolhe).\nDefesas: fraco contra Radiant; os olhos que abrem são CoreExposed. Drops (first-kill): scroll Purify maior + stabilized blackstone ×3.",
  "attack": "atk_whip (tentáculos)  ·  F1 tentáculos por zona · F2 (66%) Ciclo de Portais · F3 (33%) Devorar a Arena pelas bordas",
  "note": "Boss gate 80. F1 tentaculos por zona; F2 (66%) ciclo de portais (teleporta entre 3 plataformas); F3 (33%) devora a arena pelas bordas (zona segura encolhe). Fraco Radiant; os olhos que abrem sao CoreExposed. Mecanicas = F05 (dormante). Drops first-kill: scroll Purify maior + stabilized blackstone x3.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L834",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L355"
  ],
  "original": true,
  "height": 70,
  "band": 6,
  "size": "huge"
 },
 {
  "id": "enemy_abyssal_hound",
  "title": "Abyssal Hound",
  "art": "",
  "lore": "Move: GroundChase 3.8 t/s + PhaseShortBlink Narração: os cães do Abismo de Bromécia não latem. O silêncio deles chega meio segundo antes dos dentes.\nAtaques: Shadow Maw; blink curto quando perde o alvo de vista.\nDefesas: fraco contra Radiant; resiste Shadow.\nComportamento: caça em dupla; blinka para fechar distância.",
  "attack": "atk_bite (Bocarra Sombria)  ·  Bote Sombrio — atk_blink curto quando perde o alvo",
  "note": "Shadow Maw; blink curto quando perde o alvo; caca em dupla. Fraco Radiant; resiste Shadow. Drops: abyssal fang, shade ash.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L572",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L304"
  ],
  "original": true,
  "height": 39,
  "band": 4,
  "size": "medium"
 },
 {
  "id": "enemy_abyssal_lurker",
  "title": "Abyssal Lurker",
  "art": "",
  "lore": "Move: TreasureIdleAmbush → ChargeLine Narração: uma dobra na parede que tem opinião sobre a sua passagem. O Abismo de Bromécia cobra pedágio em surpresa.\nAtaques: Tentacle Grab (Root 1s, puxa 2 tiles); Maw Crush.\nDefesas: fraco contra Fire e Radiant.\nComportamento: finge ser cenário; ataca quando o jogador passa rente.",
  "attack": "atk_bite (Maw Crush)  ·  Agarrar de Tentáculo — DebuffStrike Root 1s + puxa 2 tiles (delta pull)",
  "note": "Tentacle Grab (Root 1s, puxa 2 tiles); Maw Crush; finge ser cenario, ataca quando o jogador passa rente. Fraco Fire/Radiant. Drops: lurker eye, void ichor.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L777",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L343"
  ],
  "original": true,
  "height": 53,
  "band": 6,
  "size": "large"
 },
 {
  "id": "enemy_abyssal_riftstalker",
  "title": "Espreitador da Fenda Abissal",
  "art": "Silhueta: predador médio esguio, membros longos, corpo recortado do escuro.\nCores: negro-abissal, contorno roxo, olhos sem brilho.\nAnimações: esgueirar, abrir fenda, investir pela fenda (blink), corte.\nLeitura: caçador que teleporta pelo abismo.",
  "lore": "",
  "attack": "atk_claw  ·  Bote do Rift — atk_blink + Bleed",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L437",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L176"
  ],
  "original": true,
  "height": 39,
  "band": 6,
  "size": "medium"
 },
 {
  "id": "enemy_abyssal_void_reaver",
  "title": "Ceifador do Vazio Abissal",
  "art": "Silhueta: aberração grande e imponente, dois braços-lâmina de energia, fendas rasgando o tronco.\nCores: preto, roxo-vazio intenso, brasa fria azul nas feridas.\nAnimações: idle pesado, sweep duplo telegrafado, investida, vulnerável após combo.\nLeitura: elite bruiser — telegraph longo.",
  "lore": "",
  "attack": "atk_slash (garra-foice)  ·  Rasgo de Fase — atk_charge (MultiHitCharge) + ConfusionLite 2s",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L443",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L177"
  ],
  "original": true,
  "height": 39,
  "band": 6,
  "size": "medium"
 },
 {
  "id": "enemy_ash_crawler",
  "title": "Rastejante de Cinza",
  "art": "Quadrúpede coberto de cinza — não como cor, como substância acumulada. O animal original (provavelmente um lagarto grande ou réptil) está completamente encoberto por camadas de cinza volcânica endurecida. A silhueta é irregular, empoeirada, quase indistinguível do chão de cinza quando parado. Deixa rastro escuro no chão. Quando abre a boca para atacar, a cinza racha e revela o vermelho-vivo interno.\n\nCores:\n- Exterior (cinza): cinza-quente #706860 com variações #807870\n- Interior/boca: vermelho-brasa #C03010\n- Rastro no chão: cinza-escuro #504840\n- Olhos: laranja mínimo visível #C06010",
  "lore": "",
  "attack": "atk_claw (pinça)  ·  Investida em Chamas — atk_charge + Burn 25%",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1578",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L248",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L198"
  ],
  "original": true,
  "height": 39,
  "band": 4,
  "size": "medium"
 },
 {
  "id": "enemy_ashwing_matriarch",
  "title": "Ashwing Matriarch",
  "art": "",
  "lore": "Move: FloatingOrbit 3.4 t/s Narração: a senhora dos céus baixos da caverna. O ninho dela tem um ovo frio — e isso é uma história para outra hora (e outra quest).\nAtaques: Dive Talon (mergulho telegrafado); Ash Storm (cegueira leve 1s em área).\nDefesas: fraca contra Bow e charged enquanto voa baixo. Janela: 3s após o mergulho.",
  "attack": "atk_claw  ·  S1 Garra em Mergulho — atk_leap aéreo telegrafado (janela 3s pós-mergulho) · S2 Tempestade de Cinza — TelegraphedAoE cegueira 1s",
  "note": "Miniboss. Dive Talon (mergulho telegrafado); Ash Storm (cegueira 1s area); janela 3s pos-mergulho. Ninho tem ovo frio (quest). Drops: ashwing feather (flecha rara), essence_fire.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L581",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L311"
  ],
  "original": true,
  "height": 53,
  "band": 4,
  "size": "large"
 },
 {
  "id": "enemy_bandit_scavenger",
  "title": "Bandit Scavenger",
  "art": "",
  "lore": "Humanoid — Medium/Chaser — GroundChase — rajada desesperada de adaga — qualquer — gente quebrada que fugiu para baixo e saqueia recém-chegados; \"líder\" humano improvisado de packs Stone.",
  "attack": "atk_slash (arma improvisada)  ·  Chamar Capangas — atk_scream de reforço (RetreatAndCall como ação)",
  "note": "Motivacao: gente quebrada que fugiu para as cavernas e saqueia recem-chegados desesperadamente. Razao no pack: lider humano improvisado de packs Stone; chama reforcos ao recuar. Fraqueza: qualquer elemento magico — sem resistencias.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L170",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L244"
  ],
  "original": true,
  "height": 39,
  "band": 1,
  "size": "medium"
 },
 {
  "id": "enemy_blackroot_sprout",
  "title": "Broto Raiz-Negra",
  "art": "Planta agressiva que brota do chão da caverna. Não é um animal — é uma raiz consciente. Aparece como uma mão vegetal emergindo do solo, com 3-4 \"dedos\" de raiz retorcida e enegrecida. Seiva roxa-escura pinga das pontas. Folhas pequenas e escurecidas ao redor da base. Quando ataca, dispara agulhas ou tenta agarrar.\n\nCores:\n- Raiz: preto-marrom #2A1810 / luz: #3A2820\n- Seiva: roxo-escuro #601860\n- Folhas: verde-muito-escuro #1A3010\n- Agulha (projétil): marrom-escuro pontudo #4A2810\nLeitura: turret/guardião vegetal.",
  "lore": "",
  "attack": "atk_whip (raiz)  ·  Raiz Prendedora — DebuffStrike Root 1.5s",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1162",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L123",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L208"
  ],
  "original": true,
  "height": 39,
  "band": 1,
  "size": "medium"
 },
 {
  "id": "enemy_blackstone_thrall",
  "title": "Blackstone Thrall",
  "art": "",
  "lore": "Move: GroundChase 2.8 t/s Narração: mineiros que escutaram a pedra por tempo demais. Alguns ainda podem voltar — e essa possibilidade é a parte mais cruel do encontro.\nAtaques: Claw Frenzy; ao morrer perto de outros, explode em Corruption (reação em cadeia).\nDefesas: fraco contra Radiant; Purify o SALVA em vez de matar (vira aldeão resgatado — quest).\nComportamento: enxames lentos; a cadeia de explosões pune o AoE descuidado.",
  "attack": "atk_claw (Claw Frenzy)  ·  Estouro de Corrupção — morte volátil Corruption perto de outros",
  "note": "Claw Frenzy; ao morrer perto de outros explode em Corruption (cadeia). Fraco Radiant; Purify o SALVA (vira aldeao resgatado - quest Ato 3). Drops: blackstone shard x2.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L760",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L341"
  ],
  "original": true,
  "height": 39,
  "band": 6,
  "size": "medium"
 },
 {
  "id": "enemy_blackstone_wyvern",
  "title": "Wyvern de Pedra Negra",
  "art": "Wyvern (dragão de duas patas + asas) coberto de placas de Pedra Negra. As placas negras cresceram sobre o corpo como armadura, mas de dentro para fora — são parte do wyvern agora. Uma das asas tem placas que interferem com o voo (asa ferida visualmente — dobras assimétricas). Fendas entre as placas brilham em roxo-escuro. Cabeça com placas de Pedra Negra formando \"chifres\" irregulares.\n\nCores:\n- Placas de Pedra Negra: preto-mineral #0E0C14\n- Fendas entre placas: roxo-escuro #501878\n- Corpo sob as placas (visível em áreas): cinza-escuro #404050\n- Asa com placa: assimétrica, algumas placas caídas/quebradas",
  "lore": "",
  "attack": "atk_claw + mordida  ·  Ferrão Farpado — atk_leap (rasante) + Poison garantido",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1996",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L359",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L189"
  ],
  "original": true,
  "height": 103,
  "band": 7,
  "size": "huge"
 },
 {
  "id": "enemy_burrow_matron",
  "title": "Burrow Matron",
  "art": "",
  "lore": "Move: BurrowAmbush 2.2 t/s Narração: a matriarca das larvas. O chão ao redor dela é mentira: cede, racha e pare filhotes. Matá-la é a primeira vez que a caverna \"responde\".\nAtaques: Eruption (telegraph de 1.0s no chão); Brood Call (invoca 3 Pale Grubs, 1× ao chegar a 50% HP).\nDefesas: resiste Physical 25%; fraca contra Toxic e charged attacks.\nComportamento: alterna submersa↔superfície; fica vulnerável 2s após cada erupção.",
  "attack": "atk_slam  ·  S1 Erupção — atk_burrow tell 1.0s, vulnerável 2s se erra · S2 Chamado da Ninhada — atk_summon 3 Pale Grubs a 50% HP",
  "note": "Miniboss. Eruption (tell 1.0s); Brood Call (3 Pale Grubs a 50% HP); vulneravel 2s pos-erupcao. Resiste Physical 25%; fraco Toxic/charged. Drops: roll extra + chitin plate x3.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L213",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L246"
  ],
  "original": true,
  "height": 53,
  "band": 1,
  "size": "large"
 },
 {
  "id": "enemy_burrowing_maggot",
  "title": "Burrowing Maggot",
  "art": "",
  "lore": "Move: BurrowAmbush 2.0 t/s Narração: prima crescida da larva pálida, com mandíbulas que já entenderam para que servem.\nAtaques: Undermine (erupção sob o alvo, telegraph 0.9s).\nDefesas: fraca enquanto emersa.\nComportamento: só emerge sob o jogador; erra = 2s de vulnerabilidade.",
  "attack": "atk_bite  ·  Solapar (Undermine) — atk_burrow; errar = 2s vulnerável",
  "note": "So emerge sob o jogador; errar = 2s vulneravel. Drops: slime, grub meat.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L272",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L254"
  ],
  "original": true,
  "height": 39,
  "band": 2,
  "size": "medium"
 },
 {
  "id": "enemy_cave_bat",
  "title": "Morcego de Fenda",
  "art": "Morcego pequeno mas ágil. Asas proporcionalmente grandes para o corpo (são o que define a silhueta — o corpo é mínimo). Orelhas bem grandes e pontiagudas. Dentes de vampiro visíveis em 2 pixels. Cor escura com bordas azuladas para distinguir das trevas.\n\nCores:\n- Asas: roxo-escuro #3A2850 com bordas azuladas #4A3870\n- Corpo: preto #201820\n- Olhos: vermelho #C02020 (2 pixels)\n- Dentes: branco #E0E0D8\nLeitura: evasivo/fraco, incomoda em grupo.",
  "lore": "",
  "attack": "atk_bite (rasante)  ·  Guincho Desorientante — atk_scream ConfusionLite 2s raio 2.0",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1135",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L93",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L195"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_cave_burrower_elite",
  "title": "Cave Burrower Elite",
  "art": "",
  "lore": "Move: BurrowAmbush 2.6 t/s Narração: a Matron era o ensaio; este é o concerto. Emerge com o magma atrás.\nAtaques: erupção + Magma Wake (rastro de lava por 2s ao emergir).\nDefesas: blindado. Janela: 2.5s pós-erupção.",
  "attack": "atk_bite  ·  Erupção Magmática — atk_burrow + rastro de lava 2s (delta hazard-zone)",
  "note": "Elite. Erupcao + Magma Wake (rastro lava 2s); blindado; janela 2.5s pos-erupcao. Drops: magma chitin, essence_fire.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L538",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L300"
  ],
  "original": true,
  "height": 53,
  "band": 4,
  "size": "large"
 },
 {
  "id": "enemy_cave_leaper",
  "title": "Cave Leaper",
  "art": "",
  "lore": "Move: Leaper (burst) Narração: músculo e fome em forma de gato sem pelo. Caça do teto, das paredes e da sua distração.\nAtaques: Pounce (windup 0.7s, salto de 4 tiles; errar = 1.5s de recovery vulnerável).\nDefesas: fraco contra ranged enquanto salta.\nComportamento: salta de superfícies; SEMPRE reposiciona após cada bote.",
  "attack": "atk_claw  ·  Bote (Pounce) — atk_leap 4 tiles; errar = 1.5s vulnerável",
  "note": "Pounce 4 tiles (errar = 1.5s recovery vulneravel); reposiciona apos cada bote. Fraco ranged em salto. Drops: sinew, hide.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L307",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L258"
  ],
  "original": true,
  "height": 39,
  "band": 2,
  "size": "medium"
 },
 {
  "id": "enemy_cave_mite",
  "title": "Ácaro da Fenda",
  "art": "Inseto minúsculo que mal distingue-se individualmente — perigoso em grupos. Corpo oval achatado, marrom-cinzento, 6 patas curtas que se movem rapidamente. Cabeça quase inexistente — apenas mandíbulas apontadas para frente. Olhos compostos minúsculos com um único pixel branco de reflexo. O design inteiro tem que funcionar em 16×16 — priorize silhueta de inseto reconhecível.\n\nCores:\n- Corpo: cinza-pedra #5A5450 / marrom-escuro #3A2A20\n- Patas: marrom-claro #6A5040\n- Olhos: branco com 1 pixel #F0F0F0\nLeitura: swarm frágil.",
  "lore": "",
  "attack": "atk_bite (veneno leve)  ·  Mordida Séptica — DebuffStrike Poison garantido 3s",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1108",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L81",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L196"
  ],
  "original": true,
  "height": 25,
  "band": 1,
  "size": "tiny"
 },
 {
  "id": "enemy_cave_mite_queen",
  "title": "Cave Mite Queen",
  "art": "",
  "lore": "Move: BossArenaControl Narração: quando os ácaros somem dos níveis de cima, é porque a Rainha está com fome. O primeiro boss é uma mãe — o jogo inteiro vai rimar com isso mais tarde. Fases (modelo F05): F1 spawn de mites + investidas lentas; F2 (66%) Acid Spray em cone; F3 (33%) frenesi (+30% velocidade).\nDefesas: fraca contra Fire; imune a ConfusionLite. Janela: 2.5s após cada Acid Spray. Drops (first-kill): receita de cozinha + essência da banda garantida.",
  "attack": "atk_bite  ·  F1 Ninhada atk_summon mites + investidas · F2 (66%) Jato Ácido atk_breath toxic · F3 (33%) Frenesi atk_buff +30% vel",
  "note": "Boss gate 10. F1 spawn mites + investidas; F2 (66%) Acid Spray cone; F3 (33%) frenesi +30% vel. Fraco Fire; imune ConfusionLite. Janela 2.5s pos-Acid. Mecanicas de fase = F05 (dormante ate la). Drops first-kill: receita cozinha + essencia da banda.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L233",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L248"
  ],
  "original": true,
  "height": 70,
  "band": 1,
  "size": "huge"
 },
 {
  "id": "enemy_cave_stalker_cat",
  "title": "Cave Stalker",
  "art": "",
  "lore": "Beast — Medium/Chaser — Leaper — bote da escuridão — luz o revela — emboscador solitário que disputa presas com goblins; elite ocasional fora de pack.",
  "attack": "atk_claw  ·  Bote da Escuridão — atk_leap + stagger",
  "note": "Motivacao: emboscador solitario que disputa presas com goblins na escuridao. Razao no pack: elite ocasional fora de pack; bote de escuridao adiciona stagger. Fraqueza: luz o revela (perde bonus de surpresa); fogo.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L193",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L266"
  ],
  "original": true,
  "height": 39,
  "band": 2,
  "size": "medium"
 },
 {
  "id": "enemy_chromatic_hoardling",
  "title": "Chromatic Hoardling",
  "art": "",
  "lore": "Aberration — Small/Ambush — TreasureIdleAmbush — bote de baú-mímico — qualquer (após revelado) — atrai os gananciosos; armadilha solitária junto a tesouro.",
  "attack": "atk_bite  ·  Bote-Mímico — atk_leap do idle + stagger",
  "note": "Motivacao: atrai os gananciosos fingindo ser um bau-mimico de tesouro. Razao no pack: armadilha solitaria junto a tesouro; bote de surpresa aplica stagger. Fraqueza: qualquer dano apos revelado — sem resistencias.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L262",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L330"
  ],
  "original": true,
  "height": 33,
  "band": 5,
  "size": "small"
 },
 {
  "id": "enemy_cinder_shade",
  "title": "Cinder Shade",
  "art": "",
  "lore": "Move: HazardLure 3.0 t/s Narração: o que sobra de quem dormiu perto da rocha quente demais. Não quer te matar — quer te apresentar ao fogo, como apresentaram a ele.\nAtaques: Ash Grasp (puxa o jogador 1 tile na direção do hazard mais próximo; tell 0.9s).\nDefesas: fraco contra Radiant e Silver; imune a Burn.\nComportamento: recua POR CIMA de hazards (flutua); manobra para pôr lava entre vocês.",
  "attack": "atk_claw (cinza)  ·  Agarrar de Cinzas — DebuffStrike que puxa 1 tile p/ hazard (delta pull)",
  "note": "[NOTURNA +20% pico de Nyx] Ash Grasp (puxa 1 tile p/ hazard); recua por cima de hazards (flutua); poe lava entre voces. Fraco Radiant/Silver; imune Burn. Drops: shade ash, grave dust.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L545",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L301"
  ],
  "original": true,
  "height": 39,
  "band": 4,
  "size": "medium"
 },
 {
  "id": "enemy_cinder_spitter",
  "title": "Cuspidor de Cinza",
  "art": "Besta de tamanho médio com mecanismo de ataque visual óbvio — a garganta inflada é o telegraf. Quadrúpede, placas de cinza endurecida cobrindo o dorso (armadura natural). A garganta infla visivelmente quando carrega o cuspe — de normal para duas vezes o tamanho, brilhando por dentro. A boca então abre e a cinza é disparada. Corpo compacto, pernas curtas, cauda curta.\n\nCores:\n- Corpo/placas: cinza-escuro #5A5048\n- Garganta (normal): cinza-mais-claro #787068\n- Garganta (carregando): laranja brilhante #D05010 expandida\n- Olhos: amarelo-brasa #D09010",
  "lore": "",
  "attack": "atk_spit (fagulha)  ·  Cusparada Tripla — 3 projéteis em leque + Burn 25%",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1617",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L260",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L219"
  ],
  "original": true,
  "height": 33,
  "band": 4,
  "size": "small"
 },
 {
  "id": "enemy_cindershard_wyrm",
  "title": "Cindershard Wyrm",
  "art": "",
  "lore": "Move: BossArenaControl + BossPhaseShift Narração: cria do Sangue da Ruptura — pequena demais para o céu, grande demais para a caverna. Por enquanto. O rugido dela é a primeira vez que o jogo diz a palavra \"dragão\" em voz alta.\nFases: F1 garras e cauda (arcos telegrafados); F2 (66%) Ember Breath em cone + voo curto (FloatingOrbit); F3 (33%) pousa exausta a cada 20s — CoreExposed por 4s.\nDefesas: fraca contra Ice; imune a Fire/Burn; o primeiro rugido aplica Fear (tell). Drops (first-kill): dragon ember scale (material de têmpera única) + receita do scroll Fire Wall.",
  "attack": "atk_claw + cauda  ·  F1 garras/cauda · F2 (66%) Sopro de Brasa atk_breath cone + voo curto · F3 (33%) pousa exausta, CoreExposed 4s",
  "note": "Boss gate 50 (o dragao pequeno). F1 garras/cauda; F2 (66%) Ember Breath cone + voo curto; F3 (33%) pousa exausta cada 20s, CoreExposed 4s. Fraca Ice; imune Fire/Burn; 1o rugido aplica Fear. Mecanicas = F05 (dormante). Drops first-kill: dragon ember scale + receita scroll Fire Wall.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L597",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L313"
  ],
  "original": true,
  "height": 97,
  "band": 4,
  "size": "large"
 },
 {
  "id": "enemy_clockwork_guard",
  "title": "Guarda de Corda",
  "art": "Constructo humanoide de engrenagens. Corpo de metal antigo — não moderno, não steampunk chamativo, mas tecnologia arcana esquecida. Engrenagens visíveis nos ombros e joelhos. Passos mecânicos e lentos. Olhos são dois cristais azuis encaixados no elmo. Segura uma alabarda de metal envelhecido.\n\nCores:\n- Corpo: bronze-escuro #8A6030 / cobre oxidado #6A7040\n- Engrenagens expostas: cobre #9A6820\n- Cristais (olhos): azul-arcano #4080C0\n- Alabarda: metal escuro #505048",
  "lore": "",
  "attack": "atk_slash (lâmina embutida)  ·  Rotina de Supressão — atk_flurry 3 golpes em ritmo mecânico exato",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1673",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L282",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L166"
  ],
  "original": true,
  "height": 39,
  "band": 5,
  "size": "medium"
 },
 {
  "id": "enemy_coldcult_preacher",
  "title": "Cold Cult Preacher",
  "art": "",
  "lore": "Humanoid — Medium/Caster — CasterKeepAway — nova de frio + cântico de chill — silêncio — converte os perdidos à fome de Husinord; conjurador-líder do culto.",
  "attack": "atk_cast (frio)  ·  Canto de Husinord — TelegraphedAoE Chill + chama reforço",
  "note": "Motivacao: converte os perdidos a fome de Husinord; envia nova de frio e canto de chill. Razao no pack: conjurador-lider do culto que chama reforco ao fugir. Fraqueza: silencio interrompe o canto de chill e o buff do pack.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L213",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L287"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_construct_sentry",
  "title": "Construct Sentry",
  "art": "",
  "lore": "Move: GuardStationary → GroundPatrol 2.2 t/s Narração: a sentinela não sabe que o império caiu. O feixe do olho dela varre o corredor há setecentos anos, e a sua silhueta é apenas a próxima irregularidade no relatório.\nAtaques: Piston Jab; Overcharge Beam (linha, tell 1.2s).\nDefesas: fraco contra Hammer e Lightning (ShockOverloaded = janela 3s); imune a Poison, Bleed e Fear; posture ×2.\nComportamento: patrulha rota fixa; ativa ao cruzar o feixe.",
  "attack": "atk_slam  ·  Feixe Sobrecarregado — atk_cast beam em linha, tell 1.2s",
  "note": "Overcharge Beam (linha, tell 1.2s); patrulha rota fixa; ativa ao cruzar o feixe. Fraco Hammer/Lightning (ShockOverloaded janela 3s); imune Poison/Bleed/Fear; posture x2. Drops: bromecian alloy, gears.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L663",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L322"
  ],
  "original": true,
  "height": 39,
  "band": 5,
  "size": "medium"
 },
 {
  "id": "enemy_corrupt_pseudowyrm",
  "title": "Corrupted Pseudo-Wyrm",
  "art": "",
  "lore": "Dragon — Medium/Caster — FloatingOrbit — feixe de sopro-vazio — purify — prole draconica deformada por Pedra Negra; orbitador conjurador.",
  "attack": "atk_cast (feixe-vazio, Blackstone Stain)  ·  Sopro-Vazio Contínuo — atk_breath beam",
  "note": "Motivacao: prole draconica deformada por Pedra Negra; feixe de sopro-vazio corroe e aplica Blackstone Stain. Razao no pack: orbitador conjurador que marca alvos. Fraqueza: purify remove o Blackstone Stain e aumenta dano vs wyrm 50%.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L285",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L351"
  ],
  "original": true,
  "height": 69,
  "band": 6,
  "size": "medium"
 },
 {
  "id": "enemy_corrupted_bone_knight",
  "title": "Cavaleiro de Osso Corrompido",
  "art": "Silhueta: morto-vivo blindado, armadura rachada sobre ossos, postura pesada.\nCores: osso gasto, metal escuro, veios pretos de Pedra Negra, olhos roxos.\nAnimações: arrastar, estocada lenta, golpe duplo, desmontar ao morrer.\nLeitura: bruiser lento e resistente.",
  "lore": "",
  "attack": "atk_cleave (espadão negro)  ·  Talho Corrompido — TelegraphedAoE em arco frontal amplo + Corruption",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L469",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L155"
  ],
  "original": false,
  "height": 53,
  "band": 7,
  "size": "large"
 },
 {
  "id": "enemy_corrupted_draconic_spawn",
  "title": "Cria Dracônica Corrompida",
  "art": "Silhueta: filhote de dragão deformado, escamas negro-roxas, asas rasgadas.\nCores: negro-roxo opaco, baba/veios de Pedra Negra, brasa roxa na garganta.\nAnimações: voo baixo, mergulho, mordida, lufada corrompida.\nLeitura: ágil, ataca em mergulho.",
  "lore": "",
  "attack": "atk_bite  ·  Mini-Sopro Corrompido — atk_breath cone 2.0 toxic",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L475",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L185"
  ],
  "original": true,
  "height": 62,
  "band": 7,
  "size": "large"
 },
 {
  "id": "enemy_corrupted_lich_shard",
  "title": "Fragmento de Lich Corrompido",
  "art": "Fragmento de um Lich destruído — não o lich inteiro, mas um pedaço de sua essência que ganhou forma autônoma. Esqueleto parcial envolto em energia roxo-negra. Partes do corpo estão \"faltando\" — braço que se dissolve, perna que é pura energia. Crânio visível mas com rachaduras por onde a energia negra escapa.\n\nCores:\n- Osso: branco-amarelado #E0D8B0 com rachaduras pretas\n- Energia vazando: roxo-profundo #5010A0 / bordas: preto #1A0828\n- Olhos: roxo-brilhante #A040E0",
  "lore": "",
  "attack": "atk_cast (bolt sombrio)  ·  Chamado dos Ossos — atk_summon: 2× enemy_cracked_bone",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L2098",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L156"
  ],
  "original": true,
  "height": 33,
  "band": 7,
  "size": "small"
 },
 {
  "id": "enemy_corrupted_vine_horror",
  "title": "Corrupted Vine Horror",
  "art": "",
  "lore": "Move: ProtectAnchor 1.4 t/s Narração: uma planta que bebeu da pedra errada. As flores ainda abrem — na direção errada, para o lado de dentro.\nAtaques: Lash (alcance 3 tiles); Constrict (Root 1.5s).\nDefesas: fraco contra Fire e Axe; Purify abre CriticalWindow (a corrupção é a armadura).\nComportamento: ancorado a um núcleo menor de pedra negra (destrutível).",
  "attack": "atk_whip (Lash 3 tiles)  ·  Constrição — DebuffStrike Root 1.5s",
  "note": "Lash (3 tiles); Constrict (Root 1.5s); ancorado a nucleo de pedra negra (destrutivel). Fraco Fire/Axe; Purify abre CriticalWindow. Drops: corrupted vine, blackstone shard.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L563",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L303"
  ],
  "original": true,
  "height": 53,
  "band": 4,
  "size": "large"
 },
 {
  "id": "enemy_cracked_bone",
  "title": "Osso Rachado",
  "art": "Esqueleto incompleto e assimétrico — não é o esqueleto clássico bem montado, é o que sobra depois que algo foi desmontado e remontado errado. Um braço é maior que o outro. A postura é torta, curvada para um lado. Rachaduras visíveis nos ossos, especialmente no crânio. Nos olhos: brilho frio azul-esbranquiçado, não a chama típica do morto-vivo — mais fraco e instável. Quando morre, desmonta peça por peça.\n\nCores:\n- Osso: bege-envelhecido #D0C490 / sombras nas juntas: #8A7840\n- Rachaduras: preto #201810\n- Brilho dos olhos: azul-frio #80A0C0\nLeitura: morto-vivo direto.",
  "lore": "",
  "attack": "atk_slash (espada enferrujada)  ·  Rearticular — 1× por vida: ao \"morrer\", colapsa e se reergue com 25% HP após 2s (janela para o player destruir os ossos)",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1234",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L117",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L150"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_cracked_golem_shard",
  "title": "Cracked Golem Shard",
  "art": "",
  "lore": "Construct — Small/Guard — GuardStationary — pancada lenta de pedra — relâmpago (imune a corrupção) — relíquia bromeciana partida que ainda guarda escombros; âncora estacionária perto de tesouro inicial.",
  "attack": "atk_slam (pancada lenta)  ·  Pulso de Escombros — atk_nova physical raio 1.5",
  "note": "Motivacao: reliquia bromeciana partida que ainda guarda escombros sem saber que o imperio caiu. Razao no pack: ancora estacionaria perto de tesouro inicial; imune a corrupcao. Fraqueza: relampago/EMP desativa temporariamente.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L173",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L245"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_crystal_hound",
  "title": "Crystal Hound",
  "art": "",
  "lore": "Beast — Medium/Chaser — PackLeader — bote de presa-de-gelo (lidera o bando) — contundente — caça em pares a serviço do culto; líder de pack de feras.",
  "attack": "atk_bite (presa-de-gelo, slow 1s)  ·  Uivo Cristalino — atk_buff do par (PackLeader)",
  "note": "Motivacao: caca em pares a servico do culto frio; lider inato do bando de feras de gelo. Razao no pack: PackLeader de feras; bote de presa-de-gelo aplica slow 1s. Fraqueza: contundente quebra a armadura cristalina.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L207",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L285"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_crystal_leaper",
  "title": "Saltador Cristalino",
  "art": "Criatura angular, quase geométrica. Corpo como um cristal que ganhou pernas — 4 pernas longas e pontiagudas saindo de um núcleo hexagonal. Quando está parado, parece uma formação cristalina do ambiente (camuflagem). Quando se move, revela a postura de ataque de salto.\n\nCores:\n- Corpo/cristal: azul-médio #6090C0 translúcido\n- Bordas: azul-escuro #2A5080\n- Núcleo: branco-azulado brilhante #C0E0FF\n- Pernas: azul-transparente apontado",
  "lore": "",
  "attack": "atk_claw  ·  Bote Presa-de-Gelo — atk_leap + Chill 40%",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1433",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L229",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L200"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_cultist_zealot",
  "title": "Cultist Zealot",
  "art": "",
  "lore": "Move: CasterKeepAway 2.6 t/s Narração: voz mansa, faca suja. O zelote não grita dogma — sussurra promessas, e a Pedra Negra sussurra de volta.\nAtaques: Blackstone Bolt (cast 0.9s; Corruption 10%); Dark Ward (escudo de 20 HP num aliado, cd 12s).\nDefesas: fraco contra interrupt; Radiant ×1.5.\nComportamento: sacrifica Shamblers para se curar (ritual com tell de 1.2s).",
  "attack": "atk_cast (Blackstone Bolt, Corruption 10%)  ·  Guarda Sombria — atk_buff escudo 20 HP num aliado (delta buff-aliado)",
  "note": "Blackstone Bolt (Corruption 10%); Dark Ward (escudo 20HP aliado); sacrifica Shamblers p/ curar (tell 1.2s). Fraco interrupt; Radiant x1.5. Drops: blackstone shard, ritual knife.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L450",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L282"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_deep_angler",
  "title": "Deep Angler",
  "art": "",
  "lore": "Move: HazardLure 2.4 t/s Narração: aquela luzinha dourada ao longe, idêntica a um baú? Pisca num ritmo ligeiramente errado. Quem percebe vive; quem corre, alimenta.\nAtaques: Bite devastador sobre quem cai na isca.\nDefesas: fraco contra AoE (revela a silhueta).\nComportamento: a \"luz\" imita loot a distância; recua mantendo a isca entre vocês.",
  "attack": "atk_bite (devastador)  ·  Isca Luminosa — a \"luz\" imita loot; quem chega leva o bote (atk_leap da emboscada; lure via HazardLure)",
  "note": "A 'luz' imita loot a distancia (pisca em ritmo errado); Bite devastador sobre quem cai na isca; recua mantendo a isca entre voces. Fraco AoE (revela silhueta). Drops: angler lamp (UPGRADE de lanterna!), void ichor.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L786",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L344"
  ],
  "original": true,
  "height": 53,
  "band": 6,
  "size": "large"
 },
 {
  "id": "enemy_draconic_ashspitter",
  "title": "Espinhador Dracônico",
  "art": "Dragão menor — não um dragão adulto, mas claramente da linhagem. Quadrúpede com asas pequenas dobradas (não voa). Garganta inflada e incandescente — prestes a cuspir cinzas. Escamas enegrecidas com bordas cinza-quente, como carvão. Olhos vermelhos com pupila vertical.\n\nCores:\n- Escamas: preto #1A1810 com bordas cinza-quente #706858\n- Garganta: laranja brilhante #E06010 quando carregando ataque\n- Olhos: vermelho-vivo #C02010\n- Cinza cuspida (projétil): cinza com brilho #808070",
  "lore": "",
  "attack": "atk_spit (brasa)  ·  Sopro de Cinza — TelegraphedAoE fire no player + Burn 40%",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L2110",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L186"
  ],
  "original": false,
  "height": 43,
  "band": 7,
  "size": "small"
 },
 {
  "id": "enemy_draconic_elder",
  "title": "Draconic Elder",
  "art": "",
  "lore": "Move: BossPhaseShift completo Narração: ele podia ter ido embora há séculos. Ficou. O Ancião do gate 100 não guarda o portão CONTRA você — guarda você contra o que tem atrás. Cada fase da luta é um aviso mais alto. *(Ele não é o segredo: é o carcereiro voluntário do 101.)*\nFases: F1 terra (garra/cauda/breath); F2 voo (FloatingOrbit + mergulhos); F3 pousa exausto em ciclos (CoreExposed 5s) + chama Wyrmlings.\nDefesas: fraco contra Ice nas asas e Radiant no peito. Drops (first-kill): elder scale set (peça de armadura final).",
  "attack": "atk_claw/cauda  ·  F1 terra (garra/cauda/atk_breath) · F2 Voo — rasantes atk_leap + sopros · F3 pousa exausto (CoreExposed 5s) + Chamar Ninhada atk_summon",
  "note": "Boss gate 100 (carcereiro voluntario do 101). F1 terra (garra/cauda/breath); F2 voo (FloatingOrbit + mergulhos); F3 pousa exausto em ciclos (CoreExposed 5s) + chama Wyrmlings. Fraco Ice nas asas/Radiant no peito. Mecanicas = F05 (dormante). Drops first-kill: elder scale set (armadura final).",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L938",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L374"
  ],
  "original": true,
  "height": 123,
  "band": 7,
  "size": "huge"
 },
 {
  "id": "enemy_draconic_elder_kin",
  "title": "Ancião da Linhagem Dracônica",
  "art": "Silhueta: dracônido grande e antigo, porte de patriarca, placas no peito, chifres longos.\nCores: escamas escuras com brilho roxo-mana, placas cinza-ferro, olhos âmbar-corrompido.\nAnimações: idle imponente, garra, sopro de energia corrompida (telegraph forte), recovery.\nLeitura: elite — janela após o sopro.",
  "lore": "",
  "attack": "atk_claw (garra ancestral, forte)  ·  Sopro Ancestral — atk_breath cone 3.5 elemental, dano alto",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L481",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L187"
  ],
  "original": true,
  "height": 108,
  "band": 7,
  "size": "huge"
 },
 {
  "id": "enemy_draconic_guardian",
  "title": "Draconic Guardian",
  "art": "",
  "lore": "Move: BossPhaseShift Narração: meio-sangue da Ruptura criado para guardar — por quem, ele já não lembra. Lança, escudo e uma lealdade órfã apontada para baixo.\nFases: F1 lança+escudo (GuardBreak necessário); F2 alterna posturas ofensiva/defensiva (tells por cor); F3 invoca 2 Wyrmlings.\nDefesas: fraco contra Spear/Impale nas asas (WingExposed).",
  "attack": "atk_thrust (lança)  ·  F1 lança+escudo (pede GuardBreak) · F2 Troca de Postura atk_buff · F3 Chamar Ninhada — atk_summon 2 Wyrmlings",
  "note": "Boss gate 70. F1 lanca+escudo (GuardBreak); F2 alterna posturas (tells por cor); F3 invoca 2 Wyrmlings. Fraco Spear/Impale nas asas (WingExposed). Mecanicas = F05 (dormante). Drops: guardian scale, dragon ember scale.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L725",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L335"
  ],
  "original": true,
  "height": 78,
  "band": 5,
  "size": "large"
 },
 {
  "id": "enemy_draconic_void_wyrm",
  "title": "Wyrm do Vazio Dracônico",
  "art": "Ser dracônico longo e sinuoso, como uma serpente com asas atrofiadas e membros pequenos. O corpo é parcialmente translúcido — o interior é escuridão do vazio. Não tem cor natural — é como uma silhueta de dragão com a realidade parcialmente apagada dentro. Os olhos são os únicos elementos brilhantes — branco-violeta intenso.\n\nCores:\n- Silhueta exterior: roxo-muito-escuro #200830 com escamas sugeridas\n- Interior: vazio-preto translúcido (pixels pretos alternados — simule transparência)\n- Olhos: branco-violeta intenso #D0A0FF\n- Bordas do corpo: roxo levemente mais claro #4A1880 onde a luz bate",
  "lore": "",
  "attack": "atk_bite  ·  Feixe de Sopro-Vazio — atk_cast beam range 6 + Corruption",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L2123",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L188"
  ],
  "original": false,
  "height": 85,
  "band": 7,
  "size": "large"
 },
 {
  "id": "enemy_draconic_wyrmling",
  "title": "Draconic Wyrmling",
  "art": "",
  "lore": "Move: FloatingOrbit 3.2 t/s Narração: filhotes da Ruptura, raivosos como só os pequenos sabem ser. Onde há dois, há um ninho; onde há um ninho, há uma Matriarca ou coisa pior.\nAtaques: Spark Breath (cone curto); Tail Snap.\nDefesas: fraco contra Ice. Janela: 2s após o breath.",
  "attack": "atk_bite (Tail Snap)  ·  Sopro de Faísca — atk_breath cone curto (janela 2s depois)",
  "note": "Spark Breath (cone curto); Tail Snap. Fraco Ice; janela 2s pos-breath. Onde ha dois ha um ninho. Drops: wyrmling scale, essencia variada.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L769",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L342"
  ],
  "original": true,
  "height": 55,
  "band": 6,
  "size": "medium"
 },
 {
  "id": "enemy_dread_choir",
  "title": "Dread Choir",
  "art": "",
  "lore": "Move: FloatingOrbit em formação Narração: três vozes que sobraram de um hino. Cantam a Litania ao contrário, e a harmonia deles é uma contagem regressiva.\nAtaques: em trio, Doom Verse (AoE Fear+Corruption, cast 2.0s); cada membro morto enfraquece o acorde (-33% de dano do grupo).\nDefesas: fraco contra Radiant; interrupt quebra o verso.",
  "attack": "atk_cast  ·  Verso da Perdição — TelegraphedAoE Fear + Corruption, cast 2.0s interrompível; trio: membro morto = -33% dano",
  "note": "Trio (stats por membro). Doom Verse (AoE Fear+Corruption, cast 2.0s); cada membro morto enfraquece o acorde (-33% dano). Fraco Radiant; interrupt quebra o verso. Drops: choir mask, night essence x2.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L904",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L365"
  ],
  "original": true,
  "height": 39,
  "band": 7,
  "size": "medium"
 },
 {
  "id": "enemy_dread_chorister",
  "title": "Dread Chorister",
  "art": "",
  "lore": "Undead — Medium/Caster — FloatingOrbit — hino do medo (oscila HUD) — radiante (resiste silêncio) — canta a litania de Veyraath; conjurador de apoio de packs do vazio.",
  "attack": "atk_cast  ·  Hino do Medo — atk_scream Fear + oscilação de HUD",
  "note": "Motivacao: canta a litania de Veyraath; hino do medo aplica oscilacao de HUD (simulando medo). Razao no pack: conjurador de apoio de packs do vazio; resiste silencio mas sofre dano triplo de radiante. Fraqueza: radiante — unica escola de dano real.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L307",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L370"
  ],
  "original": true,
  "height": 39,
  "band": 7,
  "size": "medium"
 },
 {
  "id": "enemy_drow_arcane_adept",
  "title": "Drow Conjurador Lunar",
  "art": "Drow caster — menos atlético que o guerreiro, mais elegante. Manto azul-prateado-escuro que flui. Segura um foco mágico — cristal ou orbe que brilha com luz lunar fria. Mãos rodeadas de energia azul-prata quando conjura. Postura ereta, quase arrogante.\n\nCores:\n- Manto: azul-muito-escuro #101828 / detalhes: prata #A0A8C0\n- Energia mágica: azul-lunar #6090D0 com brilho #B0D0F0\n- Foco/cristal: branco-azulado pulsante #C0D8F0",
  "lore": "",
  "attack": "atk_cast (projétil lunar, windup lento e forte)  ·  Salva Lunar — 3 projéteis em leque (ComboHits ranged)",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1836",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L128"
  ],
  "original": true,
  "height": 33,
  "band": 6,
  "size": "small"
 },
 {
  "id": "enemy_drow_shadow_warden",
  "title": "Guardião das Sombras Drow",
  "art": "Silhueta: drow robusto e blindado (mais pesado que a Lâmina Sombria), escudo escuro e maça/lâmina.\nCores: pele cinza-violácea, cabelo branco, prata-escuro, manto negro, olhos vermelhos.\nAnimações: postura de guarda, bash de escudo, golpe pesado, cobrir aliado.\nLeitura: defensor de linha — protege casters atrás.",
  "lore": "",
  "attack": "atk_cleave (mace espiculada)  ·  Encontrão do Véu — atk_bash knockback 3 tiles + Stun 0.5s",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L459",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L129"
  ],
  "original": true,
  "height": 53,
  "band": 6,
  "size": "large"
 },
 {
  "id": "enemy_drow_shadowblade",
  "title": "Lâmina Sombria Drow",
  "art": "Elfo das profundezas. Pele negra-azulada (não humano escuro — literalmente negra com reflexos azuis). Cabelo branco ou prata, geralmente preso ou curto na guerra. Olhos de íris vermelha ou roxa. Veste armadura leve de couro escuro com capuz. Porta lâmina curva — não uma espada, mas um sabre de curva elegante. Postura baixa, atlética. Silhueta esbelta mas definitivamente ameaçadora.\n\nCores:\n- Pele: preto-azulado #1A1A30 / reflexos: #2A2A50\n- Cabelo: branco-prata #D0D0E0\n- Olhos: vermelho #C02040 ou roxo #802090\n- Armadura: couro preto #1A1818\n- Lâmina: prata-escura #708090",
  "lore": "",
  "attack": "atk_slash (lâmina curva)  ·  Dança das Sombras — atk_flurry 3 hits + Bleed no último",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1822",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L316",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L127"
  ],
  "original": true,
  "height": 39,
  "band": 6,
  "size": "medium"
 },
 {
  "id": "enemy_duergar_frostdelver",
  "title": "Escavador Duergar do Gelo",
  "art": "Anão subterrâneo — parente distante dos anões da superfície, mas sem a cultura deles. Corpo robusto e baixo, pele cinza-azulada fria. Barba longa com gelo preso nela — mechas congeladas formando picos. Usa picareta pesada como arma e ferramenta. Armadura de placas laminadas de pedra e gelo fundidos.\n\nCores:\n- Pele: cinza-azulado #7080A0 / luz: #90A0C0\n- Barba: branco-gelo #D0E0F0 com pontas azuladas #80A0D0\n- Armadura: pedra escura #404858 com gelo #8AAAC0\n- Picareta: metal frio #607080",
  "lore": "",
  "attack": "atk_cleave (picareta pesada)  ·  Crescer da Pedra — atk_buff: +25% escala visual e +50% dano por 6s",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1407",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L214",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L130"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_duergar_shieldbreaker",
  "title": "Quebra-Escudo Duergar",
  "art": "Variante especializada do Duergar, maior e mais brutal. Escudo rachado — o seu próprio — carregado no braço esquerdo, não como defesa mas como arma (golpeia com a borda quebrada). Martelo curto mas pesado na direita. Silhueta mais larga que o Escavador, postura defensiva mesmo avançando. Barba menor, mais prática. Armadura com amassados — resultado de batalhas contra outros escudos.\n\nCores:\n- Pele: cinza-azulado frio #6070A0\n- Escudo rachado: metal escuro #404858 com rachaduras #202830\n- Martelo: ferro escuro #505860\n- Armadura: pedra-gelo fria #5060A0",
  "lore": "",
  "attack": "atk_slam (marreta)  ·  Quebra-Guarda — DebuffStrike: dano de postura dobrado, quebra Block do player (interage com F27)",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1472",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L217",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L131"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_earth_elemental_greater",
  "title": "Greater Earth Elemental",
  "art": "",
  "lore": "Move: TankSlowPush 1.5 t/s Narração: o irmão menor era um aviso. Este é uma cláusula: a profundidade pertence à pedra.\nAtaques: Quake (a arena treme, tell 1.4s); Boulder Throw.\nDefesas: imune a Physical comum até quebrar a posture; fraco contra Hammer charged e Lightning.",
  "attack": "atk_slam  ·  S1 Terremoto (Quake) — TelegraphedAoE arena, tell 1.4s · S2 Arremesso de Rocha — atk_throw pesado",
  "note": "Quake (arena treme, tell 1.4s); Boulder Throw. Imune Physical comum ate quebrar posture; fraco Hammer charged/Lightning. Drops: greater core, gems.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L795",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L345"
  ],
  "original": true,
  "height": 70,
  "band": 6,
  "size": "huge"
 },
 {
  "id": "enemy_earth_elemental_minor",
  "title": "Minor Earth Elemental",
  "art": "",
  "lore": "Move: TankSlowPush 1.6 t/s Narração: pedra que esqueceu de ficar parada. Não tem raiva — tem inércia, o que é pior.\nAtaques: Boulder Fist (posture ×2); Tremor (raio 1.5, telegraph 1.0s).\nDefesas: fraco contra Hammer e Lightning; imune a Poison, Bleed e Burn.\nComportamento: lento e inevitável; quebra paredes finas para encurtar caminho.",
  "attack": "atk_slam (Punho-Rocha, posture ×2)  ·  Tremor — atk_nova physical raio 1.5",
  "note": "Boulder Fist (posture x2); Tremor (raio 1.5); quebra paredes finas. Fraco Hammer/Lightning; imune Poison/Bleed/Burn. Drops: stone core, iron ore x2.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L521",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L298"
  ],
  "original": true,
  "height": 39,
  "band": 4,
  "size": "medium"
 },
 {
  "id": "enemy_ember_hound",
  "title": "Ember Hound",
  "art": "",
  "lore": "Move: PackFlanker 4.0 t/s Narração: cães de brasa que correm em três e mordem em quatro — o quarto é a explosão de despedida.\nAtaques: Burning Bite (Burn 20%); ao morrer incha e explode (raio 1, tell visível).\nDefesas: imunes a Fire/Burn; fracos contra Ice ×1.5 e água.\nComportamento: matilha de 3; cercam antes do bote.",
  "attack": "atk_bite (Burning Bite, Burn 20%)  ·  Inchar e Estourar — morte volátil fire",
  "note": "Burning Bite (Burn 20%); matilha de 3; ao morrer incha e explode (raio 1, tell). Imune Fire/Burn; fraco Ice x1.5/agua. Drops: ember fang, essence_fire.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L529",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L299"
  ],
  "original": true,
  "height": 39,
  "band": 4,
  "size": "medium"
 },
 {
  "id": "enemy_ember_scorpion",
  "title": "Ember Scorpion",
  "art": "",
  "lore": "Beast — Medium/Chaser — ChargeLine — investida em chamas + ferrão — gelo — territorial perto de veios de magma; perseguidor de carga em packs de fogo.",
  "attack": "atk_claw (pinça)  ·  Investida em Chamas — atk_charge + ferrão Burn 3s",
  "note": "Motivacao: territorial perto de veios de magma; protege a ninhada. Razao no pack: perseguidor de carga em packs de fogo; ferrão aplica Burn 3s. Fraqueza: gelo paralisa a carga e expoe o abdomen.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L230",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L306"
  ],
  "original": true,
  "height": 39,
  "band": 4,
  "size": "medium"
 },
 {
  "id": "enemy_ember_tick",
  "title": "Carrapato de Brasa",
  "art": "Como o Ácaro da Fenda mas de fogo. Abdômen incandescente — brilha de dentro, vermelho-laranja. Patas negras com pontinhas acinzentadas. O brilho do abdômen é o que identifica imediatamente este inimigo no escuro quente da caverna de fogo.\n\nCores:\n- Patas/corpo: preto-cinza #3A3028\n- Abdômen: laranja brilhante #E06010 com halo amarelo #E8A020",
  "lore": "",
  "attack": "atk_bite  ·  Abdômen Fervente — atk_nova fire raio 1.2 + Burn (pequena, punindo melee colado)",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1541",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L245",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L201"
  ],
  "original": true,
  "height": 25,
  "band": 4,
  "size": "tiny"
 },
 {
  "id": "enemy_emberroot_horror",
  "title": "Emberroot Horror",
  "art": "",
  "lore": "Plant — Large/Control — ProtectAnchor — chicote de vinha flamejante — água — crescimento corrompido alimentado por lava + Pedra Negra; âncora de hazard.",
  "attack": "atk_whip (flamejante, 3 tiles)  ·  Vinha Ardente — DebuffStrike Root + Burn",
  "note": "Motivacao: crescimento corrompido alimentado por lava e Pedra Negra; defende a fenda de onde cresce. Razao no pack: ancora de hazard; chicote de vinha flamejante alcanca 3 tiles. Fraqueza: agua extingue as vinhas temporariamente.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L236",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L308"
  ],
  "original": true,
  "height": 53,
  "band": 4,
  "size": "large"
 },
 {
  "id": "enemy_forge_tyrant_vask",
  "title": "Forge-Tyrant Vask",
  "art": "",
  "lore": "Move: TankSlowPush + ChargeLine Narração: um Gravedelver que vendeu a forja ao fogo errado. O martelo dele ainda lembra de Khaz Baruk; o dono, não.\nAtaques: Molten Hammer (AoE 2 — errar aplica ArmorCracked NELE = janela); Forge Slam.\nDefesas: fortemente blindado; fraco contra Lightning e posture.",
  "attack": "atk_slam (Forge Slam)  ·  S1 Martelo Fundido — TelegraphedAoE raio 2; errar aplica ArmorCracked NELE · S2 Investida de Forja — atk_charge",
  "note": "Miniboss (ex-Gravedelver). Molten Hammer (AoE 2 - errar aplica ArmorCracked NELE = janela); Forge Slam. Blindado; fraco Lightning/posture. Drops: vask's hammer head (upgrade Brumdar), essence_fire x2.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L589",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L312"
  ],
  "original": true,
  "height": 53,
  "band": 4,
  "size": "large"
 },
 {
  "id": "enemy_frost_gnawer",
  "title": "Roedor de Geada",
  "art": "Roedor grande — maior que um rato comum, menor que um castor. Pelo completamente congelado: mechas individuais de pelo são visíveis como agulhas de gelo, duras e pontiagudas. Dentes azulados — tingidos pelo frio permanente. Orelhas pequenas e enrijecidas. Mais rápido do que parece — o frio não o desacelera, faz parte dele. Deixa rastro de gelo fino no chão.\n\nCores:\n- Pelo congelado: branco-azulado #D0E0F0 com mechas-agulha mais escuras #A0B8D0\n- Dentes: azul-frio #70A0C0\n- Olhos: preto-brilhante #101820\n- Rastro de gelo: branco translúcido no chão",
  "lore": "",
  "attack": "atk_bite (gelo)  ·  Mastigada Congelante — DebuffStrike Chill 50% 3s",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1459",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L211",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L199"
  ],
  "original": true,
  "height": 33,
  "band": 3,
  "size": "small"
 },
 {
  "id": "enemy_frost_wailer",
  "title": "Lamento Frio",
  "art": "Morto-vivo enregelado. Figura humanoide com pele apergaminhada e cinza-azulada. Boca permanentemente aberta num grito silencioso (ou nem tão silencioso). Vapor frio constante saindo da boca e do corpo. Olhos brancos completamente. Roupa congelada colada ao corpo como segunda pele de gelo. Braços estendidos para frente.\n\nCores:\n- Pele: cinza-azulado #7080A0 / partes mais mortas: #5A6890\n- Boca aberta: escuro interno #2A3050\n- Vapor: branco semi-transparente (partícula animada)\n- Olhos: branco #E0E8F0",
  "lore": "",
  "attack": "atk_claw (toque gélido, chill leve)  ·  Grito Gélido — atk_scream Chill/Slow 50% por 3s em raio 3.0",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1446",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L232",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L152"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_frost_wisp",
  "title": "Frost Wisp",
  "art": "",
  "lore": "Move: FloatingSlow 2.2 t/s Narração: um suspiro do gelo que ganhou opinião. Onde flutua, a stamina morre primeiro.\nAtaques: Chill Touch (Chill 1.5s, 30%); aura fria (stamina regen -20% num raio de 2 tiles).\nDefesas: fraco contra Fire ×2; imune a Ice e Chill.\nComportamento: atravessa paredes finas; persegue o jogador com MENOS stamina.",
  "attack": "atk_cast (Toque Gélido, Chill 1.5s)  ·  Véu de Frio — atk_nova chill pequena",
  "note": "Chill Touch (Chill 1.5s); aura fria (stamina regen -20% raio 2); persegue o jogador com MENOS stamina; atravessa paredes finas. Fraco Fire x2; imune Ice/Chill. Drops: frost core, essence_ice.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L407",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L277"
  ],
  "original": true,
  "height": 33,
  "band": 3,
  "size": "small"
 },
 {
  "id": "enemy_frostbound_revenant",
  "title": "Frostbound Revenant",
  "art": "",
  "lore": "Undead — Large/Tank — TankSlowPush — talho congelado, ergue-se uma vez — fogo/radiante — mineiros congelados em pleno labor que nunca param; tanque que regressa, núcleo de packs mortos.",
  "attack": "atk_cleave (talho congelado)  ·  Reerguer Gélido — levanta 1× a 50% HP salvo fire/radiant (delta rise-once)",
  "note": "Motivacao: mineiros congelados em pleno labor que nunca param; talho congelado e ergue-se uma vez (50% HP). Razao no pack: tanque que regressa, nucleo de packs mortos. Fraqueza: fogo/radiante impede a ressurreicao.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L216",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L288"
  ],
  "original": true,
  "height": 53,
  "band": 3,
  "size": "large"
 },
 {
  "id": "enemy_frostshard_wisp",
  "title": "Frostshard Wisp",
  "art": "",
  "lore": "Elemental — Tiny/Caster — FloatingOrbit — raio de frio (dreno de stamina) — fogo — estilhaços da vontade do Rimelock; orbitador de apoio que pune stamina.",
  "attack": "atk_cast (raio de frio)  ·  Dreno Congelante — DebuffStrike Chill + dreno de stamina",
  "note": "Motivacao: estilhaco da vontade do Rimelock; orbita e pune stamina. Razao no pack: orbitador de apoio que aplica dreno de stamina via raio de frio. Fraqueza: fogo dissolve em 2 hits; melee nao alcanca enquanto orbita.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L204",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L284"
  ],
  "original": true,
  "height": 25,
  "band": 3,
  "size": "tiny"
 },
 {
  "id": "enemy_fungal_patriarch",
  "title": "Fungal Patriarch",
  "art": "",
  "lore": "Move: BossArenaControl + ProtectAnchor Narração: o coração velho da banda. O Patriarca não odeia o jogador — apenas o digere com paciência, como digeriu todos os outros.\nFases: F1 chicotadas + spawns; F2 (66%) Mycel Maze (corredores de slow na arena); F3 (33%) Burst Bloom contínuo, com núcleo exposto 4s por ciclo.\nDefesas: fraco contra Fire (queimar o anel abre CoreExposed). Drops (first-kill): receita rara + essence_toxic ×3.",
  "attack": "atk_whip  ·  F1 Brotos atk_summon · F2 (66%) Labirinto Micelial — zonas de slow no chão · F3 (33%) Florescer Explosivo — atk_nova grande, núcleo exposto 4s/ciclo",
  "note": "Boss gate 20. F1 chicotadas + spawns; F2 (66%) Mycel Maze; F3 (33%) Burst Bloom, nucleo exposto 4s/ciclo. Fraco Fire (queimar anel abre CoreExposed). Mecanicas de fase = F05 (dormante). Drops first-kill: receita rara + essence_toxic x3.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L359",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L270"
  ],
  "original": true,
  "height": 70,
  "band": 2,
  "size": "huge"
 },
 {
  "id": "enemy_fungal_spreader",
  "title": "Fungal Spreader",
  "art": "",
  "lore": "Move: FloatingSlow 2.0 t/s Narração: um jardineiro do avesso: onde flutua, o chão deixa de ser seu aliado.\nAtaques: Spore Lash (0.6s); Mycel Field (zona de slow -25% por 4s, cd 9s, telegraph circular).\nDefesas: fraco contra Fire; imune a Poison.\nComportamento: zoneia rotas de fuga; evita fogo ativamente.",
  "attack": "atk_cast (esporo)  ·  Campo Micelial — zona de slow -25%/4s no chão (delta hazard-zone)",
  "note": "Mycel Field (slow -25%/4s); zoneia rotas de fuga; evita fogo. Fraco Fire; imune Poison. Drops: spores x2, mycel thread.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L325",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L260"
  ],
  "original": true,
  "height": 39,
  "band": 2,
  "size": "medium"
 },
 {
  "id": "enemy_fungal_tyrant_sprout",
  "title": "Fungal Tyrant Sprout",
  "art": "",
  "lore": "Move: ProtectAnchor Narração: filho menor do Patriarca, ensaiando o trono num anel de cogumelos. A ambição é hereditária até entre fungos.\nAtaques: Root Wave (linha, Root 1s); Spore Bloom (raio 2, Poison).\nDefesas: fraco contra Fire. Janela: 3s após cada Root Wave.",
  "attack": "atk_whip  ·  S1 Onda de Raízes — TelegraphedAoE Root 1s (janela 3s depois) · S2 Florescer de Esporos — atk_nova toxic raio 2",
  "note": "Miniboss. Root Wave (Root 1s); Spore Bloom (raio 2, Poison). Fraco Fire; janela 3s pos-Root Wave. Drops: mycel heart, essence_toxic.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L351",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L269"
  ],
  "original": true,
  "height": 53,
  "band": 2,
  "size": "large"
 },
 {
  "id": "enemy_furnace_warden",
  "title": "Guardião da Fornalha",
  "art": "Constructo feito de metal de forja e rocha fundida. Forma humanoide mas massiva — parece uma fornalha que ganhou braços. O peito tem uma porta de forno real — metal enferrujado com luz laranja-brilhante saindo pelas frestas quando respira/ataca. Braços são enormes e terminam em punhos de rocha negra. Não tem cabeça visível — apenas uma grade na parte superior do \"tronco\" com brasa dentro.\n\nCores:\n- Corpo/metal: cinza-escuro #404038 / enferrujado #6A4020\n- Frestas de calor: laranja-vivo #E06010 brilhante\n- Rocha fundida: preto com veios laranja #C04010\n- Dentro da grade: vermelho-brasa #C02000",
  "lore": "",
  "attack": "atk_slam (braços de ferro, arco amplo)  ·  Jato de Brasa — atk_breath fire cone 3.0 + Burn",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1565",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L266",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L169"
  ],
  "original": true,
  "height": 53,
  "band": 4,
  "size": "large"
 },
 {
  "id": "enemy_glacier_maw",
  "title": "Glacier Maw",
  "art": "",
  "lore": "Move: ChargeLine Narração: quatro toneladas de fome com geleira por pele. A investida dele redecora a sala.\nAtaques: Avalanche Charge (linha, tell 1.2s — derruba pilares de gelo que viram hazard); Bite.\nDefesas: blindado. Janela: 3s quando a investida acerta parede.",
  "attack": "atk_bite  ·  S1 Investida Avalanche — atk_charge tell 1.2s, derruba pilares-hazard; bater na parede = janela 3s · S2 Abocanhar — atk_bite reforçada",
  "note": "Miniboss. Avalanche Charge (tell 1.2s, derruba pilares hazard); blindado; janela 3s ao bater na parede. Drops: glacier hide, essence_ice x2.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L468",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L290"
  ],
  "original": true,
  "height": 53,
  "band": 3,
  "size": "large"
 },
 {
  "id": "enemy_glacier_tick",
  "title": "Glacier Tick",
  "art": "",
  "lore": "Insect — Small/Swarm — SwarmErratic — agarrar + dreno de frostbite — fogo — parasita de enxame da banda de gelo; fodder que cobre conjuradores.",
  "attack": "atk_bite (agarra)  ·  Dreno de Frostbite — DebuffStrike Chill + rouba stamina",
  "note": "Motivacao: parasita de enxame da banda de gelo; agarra e drena frostbite. Razao no pack: fodder que cobre conjuradores; drena stamina ao agarrar. Fraqueza: fogo mata grupo inteiro em AoE.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L219",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L289"
  ],
  "original": true,
  "height": 33,
  "band": 3,
  "size": "small"
 },
 {
  "id": "enemy_glassbone",
  "title": "Osso de Vidro",
  "art": "Esqueleto feito de cristal de gelo — não osso. Translúcido e brilhante. Pontas quebradas em vários lugares, criando extremidades pontiagudas. Levemente brilhante com luz azul-fria interna. Quando se move, estala como vidro quebrando. Design mais anguloso que um esqueleto comum.\n\nCores:\n- Corpo: translúcido-azulado #80B0E0 (simule com pontilhado claro/escuro)\n- Brilho interno: branco-azul #C0E0F8\n- Pontas quebradas: azul-escuro nas bordas #3060A0\n- Crack/fissuras: preto #101828",
  "lore": "",
  "attack": "atk_claw (cacos)  ·  Estilhaçar — atk_nova de cristal, raio 2.0, Bleed 30%",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1420",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L223",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L151"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_glimmer_centipede",
  "title": "Glimmering Centipede",
  "art": "",
  "lore": "Insect — Tiny/Swarm — SwarmErratic — mordida bioluminescente (veneno leve) — fogo — caça por luz própria que atrai presas cegas; enxame de fundo, preenche packs de abertura.",
  "attack": "atk_bite  ·  Pulso Bioluminescente — atk_scream ConfusionLite 0.5s",
  "note": "Motivacao: caca atraida por sua propria bioluminescencia que atrai presas cegas. Razao no pack: enxame de fundo que preenche packs de abertura do bioma Stone. Fraqueza: fogo/AoE liquida o enxame rapido.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L161",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L241"
  ],
  "original": true,
  "height": 25,
  "band": 1,
  "size": "tiny"
 },
 {
  "id": "enemy_gloom_moth",
  "title": "Gloom Moth",
  "art": "",
  "lore": "Move: SwarmErratic 4.4 t/s Narração: mariposas da Lua Oculta. Dizem que o pó das asas apaga lembranças curtas — os mineiros usam isso de desculpa para muita coisa.\nAtaques: Dust Wing (contato; ConfusionLite 0.8s, 15%).\nDefesas: fracas contra Fire e Light.\nComportamento: orbitam tochas e a luz do jogador; enxame de 5-9.",
  "attack": "atk_claw (rasante)  ·  Asa de Pó — atk_scream ConfusionLite 0.8s",
  "note": "[NOTURNA] Dust Wing (ConfusionLite 0.8s); orbita tochas/luz; enxame 5-9. Fraco Fire/Light. Drops: moth dust (reagente Ozzra).",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L333",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L261"
  ],
  "original": true,
  "height": 33,
  "band": 2,
  "size": "small"
 },
 {
  "id": "enemy_gloomspine_lurker",
  "title": "Gloomspine Lurker",
  "art": "",
  "lore": "Aberration — Large/Burrower — BurrowAmbush — arrasto de tentáculo + agarrar — radiante — emboscador paciente do teto; abre encontros de emboscada.",
  "attack": "atk_whip (tentáculo do teto)  ·  Descida e Arrasto — atk_burrow (variação teto) + grab",
  "note": "Motivacao: emboscador paciente do teto da Deep; arrasto de tentaculo e agarrar. Razao no pack: abre encontros de emboscada descendo do teto. Fraqueza: radiante revela e impede a descida; ataque de area apos o arrasto.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L282",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L350"
  ],
  "original": true,
  "height": 53,
  "band": 6,
  "size": "large"
 },
 {
  "id": "enemy_gnome_gem_madcap",
  "title": "Gnomo de Gema Enlouquecido",
  "art": "Gnomo pequeno que ficou obcecado com as gemas das ruínas. Um ou ambos os olhos estão substituídos por gemas coloridas (lupa ampliada ou gema encaixada diretamente na órbita). Cabelo em pé, bagunçado, com partículas de poeira de gema. Carrega múltiplas ferramentas apontadas para frente. Expressão de insanidade curiosa — não raiva, mas perigoso.\n\nCores:\n- Pele: marrom-claro #C09060\n- Cabelo: branco-caótico com partículas coloridas\n- Gema no olho: varia — vermelho #C02020, azul #2050C0, verde #20A040\n- Roupa: avental de couro com bolsos cheios #6A4020",
  "lore": "",
  "attack": "atk_claw (caco de gema)  ·  Estilhaço de Gema — atk_throw que fragmenta: AreaPulse 1.5 no impacto, Bleed 20%",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1686",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L285",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L132"
  ],
  "original": true,
  "height": 33,
  "band": 5,
  "size": "small"
 },
 {
  "id": "enemy_gnome_tinkerer",
  "title": "Gnome Tinkerer",
  "art": "",
  "lore": "Move: RetreatAndCall 3.2 t/s Narração: gnomos renegados convencidos de que Bromécia \"só precisava de manutenção\". O problema de consertar o que não se entende é que às vezes funciona.\nAtaques: Shock Prod; Deploy Turret (torreta de 30 HP, projétil 6 t/s, máx 1 ativa).\nDefesas: fraco contra rush; a torreta é fraca contra Lightning.\nComportamento: recua montando engenhocas; conserta constructs aliados (+10% HP/s).",
  "attack": "atk_throw (engenhoca)  ·  Montar Torreta — atk_summon torreta estática 30 HP (max 1)",
  "note": "Deploy Turret (30HP, max 1); recua montando engenhocas; conserta constructs (+10% HP/s). Fraco rush; torreta fraca Lightning. Drops: gears x2, copper, turret core.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L636",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L319"
  ],
  "original": true,
  "height": 33,
  "band": 5,
  "size": "small"
 },
 {
  "id": "enemy_gnome_wargolem",
  "title": "Gnome Wargolem",
  "art": "",
  "lore": "Move: TankSlowPush + ChargeLine Narração: a obra-prima dos Tinkerers: um golem de guerra com caldeira bromeciana. Funciona perfeitamente — esse é o problema.\nAtaques: Steam Charge; Cannon Volley (3 projéteis em arco).\nDefesas: blindagem máxima; superaquece a cada 25s = ShockOverloaded por 4s (janela).",
  "attack": "atk_slam  ·  S1 Investida a Vapor — atk_charge · S2 Salva de Canhão — 3 projéteis em arco; superaquece a cada 25s = ShockOverloaded 4s",
  "note": "Miniboss. Steam Charge; Cannon Volley (3 projeteis arco); superaquece cada 25s = ShockOverloaded 4s (janela). Blindagem maxima. Drops: wargolem boiler (peca Nimble), alloy x3, essence_arcane.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L700",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L332"
  ],
  "original": true,
  "height": 70,
  "band": 5,
  "size": "huge"
 },
 {
  "id": "enemy_gnomorin_rune_tinker",
  "title": "Gnomorin Runa-Torta",
  "art": "Gnomorin é uma subespécie/variante de gnomo das ruínas — mais antigo, mais estranho. Corpo pequeno mas cabeça maior que um gnomo comum. Usa uma mochila inteira de peças mecânicas e arcanas que tilintam ao mover. Luvas grandes e rígidas — parecem protéticas, parte ferramenta, parte armadura de mão. Runas desenhadas no corpo (no próprio gnomorin) estão tortas — não são os padrões limpos das ruínas, são adaptações improvisadas. Expressão de concentração permanente.\n\nCores:\n- Pele: cinza-rosado #B09080\n- Mochila de peças: metal velho misturado — cobre #9A6820, prata opaca #8A8890, bronze #8A7030\n- Luvas: metal escuro #5A5A60\n- Runas tortas no corpo: azul-desbotado #5060A0",
  "lore": "",
  "attack": "atk_throw (engenhoca)  ·  Runa Detonante — TelegraphedAoE: planta runa sob o player, detona após 0.8s",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1724",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L288",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L133"
  ],
  "original": true,
  "height": 33,
  "band": 5,
  "size": "small"
 },
 {
  "id": "enemy_goblin_grashnaar_scavenger",
  "title": "Saqueador Grash'naar",
  "art": "Goblin de caverna — oportunista, covarde, perigoso em grupo. Corpo curvado para frente, postura sempre agachada. Usa uma faca curta e enferrujada. Carrega uma mochila improvisada de sucata nas costas — pedaços de metal amarrados com couro. Roupa de trapos marrons. Nariz grande e torto. Orelhas rasgadas.\n\nCores:\n- Pele: verde-acinzentado #7A9B6A / luz: #9ABB8A\n- Trapos: marrom-sujo #6A5030\n- Mochila de sucata: metais enferrujados #7A6050, cobre #9A6820\n- Faca: metal opaco #7A7A70 com ferrugem #8A4020\n- Olhos: amarelo-âmbar #D4A020\nLeitura: saqueador oportunista.",
  "lore": "",
  "attack": "atk_slash (adaga suja)  ·  Furto Covarde — atk_leap + após acertar entra em Retreat 2s (foge com o \"loot\")",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1148",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L99",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L116"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_goblin_scrounger",
  "title": "Goblin Scrounger",
  "art": "",
  "lore": "Move: PackFlanker 3.6 t/s Narração: catador grimento das bordas de Dornécia, mais ladrão que lutador. Os goblins não são todos inimigos — este só ainda não aprendeu boas maneiras (a vila conhecerá um que aprendeu).\nAtaques: Shiv (0.4s); Pocket Sand (0.6s, ConfusionLite 1s, cooldown 8s).\nDefesas: levemente fraco contra tudo — covarde por design.\nComportamento: flanqueia em dupla; foge com <30% HP CARREGANDO loot do chão (dropa se morto na fuga); rouba 1 item caído se ninguém olhar.",
  "attack": "atk_slash (adaga)  ·  Areia no Olho (Pocket Sand) — DebuffStrike ConfusionLite 1s",
  "note": "Pocket Sand (ConfusionLite 1s). Foge <30% HP carregando loot (dropa se morto). Drops: gold pouch, copper ore.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L155",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L235"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_goblin_shaman",
  "title": "Goblin Shaman",
  "art": "",
  "lore": "Move: CasterKeepAway 2.4 t/s Narração: o primeiro sinal de que os goblins da caverna têm cultura própria: bastões de glowcap, máscaras de casca, e uma fé barulhenta em algo que mora mais fundo.\nAtaques: Fungal Spark (cast 0.8s, projétil 5 t/s); Mend (cura aliado em 15%, cd 10s).\nDefesas: frágil; fraco contra interrupt e dash.\nComportamento: fica atrás do pack; cura o mais ferido; foge se for o último de pé.",
  "attack": "atk_cast (Fungal Spark)  ·  Remendar (Mend) — atk_buff cura aliado 15% (delta heal-aliado)",
  "note": "Fica atras do pack; Mend cura aliado 15%; foge se ultimo. Fraco interrupt/dash. Drops: spark dust, glowcap.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L280",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L255"
  ],
  "original": true,
  "height": 33,
  "band": 2,
  "size": "small"
 },
 {
  "id": "enemy_goblin_shredder",
  "title": "Goblin Shredder",
  "art": "",
  "lore": "Humanoid — Small/Chaser — PackFlanker — investida de lâmina dupla — qualquer — flanqueador do bando que segue o tambor; precisa de líder vivo (PackFlanker).",
  "attack": "atk_slash  ·  Investida de Lâmina Dupla — atk_flurry 2 hits",
  "note": "Motivacao: flanqueador do bando que segue o tambor do Orc War-Drummer. Razao no pack: PackFlanker — so engaja enquanto lider vivo; investida de lamina dupla. Fraqueza: mata o lider e eles debandam.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L187",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L264"
  ],
  "original": true,
  "height": 33,
  "band": 2,
  "size": "small"
 },
 {
  "id": "enemy_goblin_urudakh_trapper",
  "title": "Armeiro Uru'dakh",
  "art": "Goblin mais inteligente que o Grash'naar. Usa máscara parcial de couro cobrindo metade do rosto. Nas costas, uma estrutura de armadilhas — arminhas de metal pequenas visíveis como silhueta na costas. Mais robusto que o saqueador. Tom de pele mais escuro, marcas de guerra pintadas.\n\nCores:\n- Pele: verde-escuro #5A7A48\n- Máscara: couro preto #2A1A10\n- Armadilhas (metal): cinza-azulado #607080\n- Marcas de guerra: vermelho #A02010",
  "lore": "",
  "attack": "atk_throw (dardo)  ·  Armadilha de Raiz — DebuffStrike ranged, aplica Root 1.5s",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1263",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L167",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L117"
  ],
  "original": true,
  "height": 33,
  "band": 2,
  "size": "small"
 },
 {
  "id": "enemy_goblin_warchief",
  "title": "Goblin Warchief",
  "art": "",
  "lore": "Move: PackLeader 3.6 t/s Narração: a prova de que os goblins têm civilização: este unificou a banda com tática, mérito — e um ritual de duelo que ele honra mais que a própria vida. *(Liga com o goblin visitante da fazenda — decisão Q1.1.)*\nAtaques: Command Volley (o pack atira em uníssono); Duel Challenge (1v1 ritual — o pack PARA de atacar se o desafio for aceito).\nDefesas: elite com pack de 6.\nComportamento: aceitar e VENCER o duelo sem que o pack morra rende a quest secreta scq_goblin_truce (banda neutra por 1 run).",
  "attack": "atk_slash  ·  S1 Salva Comandada — pack atira em volley · S2 Desafio de Duelo — ritual 1v1 (liga à quest scq_goblin_truce)",
  "note": "[parcialmente NAO-AGRESSIVA] Miniboss. Command Volley (pack atira em unissono); Duel Challenge (1v1 ritual - pack PARA se aceito). Vencer o duelo sem pack morrer => quest scq_goblin_truce (banda neutra 1 run). Drops: warchief crest (quest), gold x5.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L822",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L354"
  ],
  "original": true,
  "height": 39,
  "band": 6,
  "size": "medium"
 },
 {
  "id": "enemy_gravedelver_artificer_lord",
  "title": "Gravedelver Artificer Lord",
  "art": "",
  "lore": "Move: BossArenaControl Narração: o senhor dos exilados, vestindo uma exo-forja que Khaz Baruk teria orgulho de banir. Ele não serve ao culto — *cobra* dele, e o aluguel é o portão.\nFases: F1 martelo + 2 torretas; F2 (66%) exo-armadura a vapor (posture ×2, mais lento); F3 (33%) sobrecarga — a arena se eletrifica em faixas e a exo entra em ShockOverloaded por ciclo (janela).\nDefesas: fraco contra Lightning. Drops (first-kill): receita Mithril Work.",
  "attack": "atk_slam (martelo)  ·  F1 Torretas atk_summon ×2 · F2 (66%) Exo-Armadura a Vapor atk_buff · F3 (33%) Sobrecarga — arena eletrificada por zonas",
  "note": "RENOMEADO para Gravedelver. Boss gate 60. F1 martelo + 2 torretas; F2 (66%) exo-armadura a vapor (posture x2); F3 (33%) sobrecarga - arena eletrifica + exo ShockOverloaded por ciclo. Fraco Lightning. Mecanicas = F05 (dormante). Drops first-kill: receita Mithril Work.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L716",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L334"
  ],
  "original": true,
  "height": 53,
  "band": 5,
  "size": "large"
 },
 {
  "id": "enemy_gravedelver_crossbowman",
  "title": "Gravedelver Crossbowman",
  "art": "",
  "lore": "Move: KiteRanged 2.6 t/s Narração: anões-fundos exilados de Khaz Baruk que venderam a mira a quem pagasse — hoje, ao culto. A disciplina deles sobreviveu à honra.\nAtaques: Heavy Bolt (recarga 1.0s, projétil 7 t/s, posture +30%).\nDefesas: bem blindado (DEF 3); fraco contra Lightning e flanqueio.\nComportamento: linha de tiro disciplinada; recarrega atrás de cobertura.",
  "attack": "atk_bow (besta)  ·  Virote Pesado — projétil forte, posture +30%, recarga atrás de cobertura",
  "note": "Gravedelver renomeado. Heavy Bolt (posture +30%); recarrega atras de cobertura. Blindado DEF3; fraco Lightning/flanqueio. Drops: bolts, iron ore, ale.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L316",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L259"
  ],
  "original": true,
  "height": 39,
  "band": 2,
  "size": "medium"
 },
 {
  "id": "enemy_gravedelver_runepriest",
  "title": "Gravedelver Runepriest",
  "art": "",
  "lore": "Humanoid — Medium/Caster — CasterKeepAway — barreira rúnica + raio arcano — silêncio — exilados que barganham com as máquinas antigas; conjurador-líder técnico.",
  "attack": "atk_cast (raio arcano)  ·  Barreira Rúnica — atk_buff absorve 1 hit",
  "note": "Motivacao: exilado Gravedelver que barganha com as maquinas antigas de Elyndor. Razao no pack: conjurador-lider tecnico; barreira runica absorve 1 hit; raio arcano penetra armadura. Fraqueza: silencio quebra a barreira e exige reativacao.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L256",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L328"
  ],
  "original": true,
  "height": 39,
  "band": 5,
  "size": "medium"
 },
 {
  "id": "enemy_gravedelver_warder",
  "title": "Gravedelver Warder",
  "art": "",
  "lore": "Move: GuardStationary → TankSlowPush Narração: onde um Warder planta o escudo, o corredor deixa de existir. Os exilados guardam o caminho do culto com a mesma teimosia com que um dia guardaram Khaz Baruk.\nAtaques: Shield Bash (posture); Hold the Line (bloqueio frontal de 70%).\nDefesas: exige GuardBreak ou flanqueio; as costas são honestas.\nComportamento: ancora corredores; avança 1 tile a cada 3s; ranged do pack atira por trás dele.",
  "attack": "atk_slam  ·  Segurar a Linha — atk_buff bloqueio frontal 70% (GuardHold)",
  "note": "RENOMEADO para Gravedelver. Hold the Line (bloqueio frontal 70%); ancora corredores; avanca 1 tile/3s. Exige GuardBreak ou flanqueio. Drops: tower shield part, iron.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L441",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L281"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_gravelborn_twins",
  "title": "Gravelborn Twins",
  "art": "",
  "lore": "Move: um TankSlowPush + um KiteRanged (par complementar) Narração: dois irmãos de pedra nascidos do mesmo veio, lapidados pela mesma queda. Um segura; o outro pergunta de longe se você ainda está aí. Mecânica: enquanto AMBOS vivem, regeneram 1% HP/s; matar um e demorar >10s no outro = enrage (+40%).",
  "attack": "atk_slam (tank) / atk_throw (ranged)  ·  Vínculo Gêmeo — regen 1%/s enquanto ambos vivem; matar 1 e demorar >10s = enrage +40% (delta twin-link)",
  "note": "Miniboss DUPLO (Q2.4). Par complementar (um TankSlowPush, um KiteRanged). Enquanto AMBOS vivem regeneram 1% HP/s; matar um e demorar >10s no outro = enrage (+40%). Drops: twin cores (par de acessorios unicos).",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L921",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L372"
  ],
  "original": true,
  "height": 53,
  "band": 7,
  "size": "large"
 },
 {
  "id": "enemy_grimfang_packleader",
  "title": "Grimfang Packleader",
  "art": "",
  "lore": "Move: PackLeader 3.2 t/s Narração: lobo-cinza das trilhas de Cindabar que desceu atrás de presa fácil e virou chefe do que encontrou. Onde ele uiva, o resto corre junto.\nAtaques: Rend (0.5s); Howl (0.9s — buffa o pack com +15% de velocidade por 5s, cd 12s).\nDefesas: fraco contra Fire.\nComportamento: lidera 3-5 bestas; 50% do pack debanda se ele morre primeiro; prioriza quem feriu um aliado dele.",
  "attack": "atk_bite (Rend)  ·  Uivo de Matilha (Howl) — atk_buff aliados +15% vel",
  "note": "Lidera 3-5 bestas; Howl buffa +15% vel; 50% debanda se ele morre. Fraco Fire. Drops: fang, hide, loot_beast.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L193",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L239"
  ],
  "original": true,
  "height": 39,
  "band": 1,
  "size": "medium"
 },
 {
  "id": "enemy_heralds_hand",
  "title": "Herald's Hand",
  "art": "",
  "lore": "Move: ChargeLine + puxões gravitacionais Narração: a mão desgarrada do Arauto, fazendo sozinha o trabalho de um exército: agarrar, arrastar, apresentar você ao escuro.\nAtaques: investidas + agarrão que arrasta o jogador para fora da zona segura.\nDefesas: fraco contra Radiant. Janela: após cada agarrão.",
  "attack": "atk_slam  ·  S1 Agarrão do Arauto — atk_charge + grab que arrasta p/ fora da zona segura (delta pull/drag) · S2 Investida — atk_charge",
  "note": "Miniboss. Investidas + agarrao que arrasta o jogador para fora da zona segura; janela apos cada agarrao. Fraco Radiant. Drops: tabela de miniboss + essence_void.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L913",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L371"
  ],
  "original": true,
  "height": 70,
  "band": 7,
  "size": "huge"
 },
 {
  "id": "enemy_hoardmaw",
  "title": "Hoardmaw",
  "art": "",
  "lore": "Move: TreasureIdleAmbush Narração: a razão de se bater no baú antes de abrir. Ninguém sabe se Bromécia os criou como armadilha ou se eles simplesmente *aprenderam* a forma do desejo alheio.\nAtaques: Snap Bite (agarra 0.8s se o jogador \"abre o baú\"); Tongue Lash.\nDefesas: fraco contra Fire. Tell: o baú respira sutilmente e nunca tem cadeado.\nComportamento: no máximo 1 por nível; se ignorado, foge engolindo 1 item do chão.",
  "attack": "atk_bite (Snap Bite)  ·  Agarrão do Baú — DebuffStrike grab 0.8s (só emboscando quem abre)",
  "note": "Mimic. Snap Bite (agarra 0.8s se 'abre o bau'); max 1 por nivel; se ignorado foge engolindo 1 item do chao. Fraco Fire; tell: o bau respira e nunca tem cadeado. Drops: tudo que engoliu + roll de tesouro real.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L654",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L321"
  ],
  "original": true,
  "height": 39,
  "band": 5,
  "size": "medium"
 },
 {
  "id": "enemy_hollow_stagling",
  "title": "Cervino Oco",
  "art": "Cervo subterrâneo com algo profundamente errado. Corpo magro a ponto de contar os ossos. Pernas longas e finas. Chifres tortos e irregulares — nunca simétricos. O peito tem uma cavidade aberta — como se o coração tivesse sido removido e agora há um buraco com brilho verde interno (como se algo vivesse dentro). Olhos brancos sem íris.\n\nCores:\n- Pelo: cinza-frio #7A8090 / partes sem pelo (ossudas): cinza-pálido #C0C0B0\n- Chifres: branco-sujo #D8D0B0\n- Cavidade interna: verde-bioluminescente #40C060\n- Olhos: branco-total #F0F0E0",
  "lore": "",
  "attack": "atk_slam (chifrada)  ·  Investida Oca — atk_charge em linha + Fear 1.5s (o brilho da cavidade)",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1276",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L162",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L153"
  ],
  "original": true,
  "height": 39,
  "band": 2,
  "size": "medium"
 },
 {
  "id": "enemy_icebound_sentinel",
  "title": "Sentinela Enregelado",
  "art": "Constructo antigo — não é Bromeciano, é anterior. Formato humanoide mas claramente não orgânico: partes do corpo são placas de metal antigo e gelo fundidos. O núcleo no peito é visível — cristal azul-claro que pulsa. Movimentos rígidos e geométricos, sem naturalidade orgânica. Gelo cresce sobre o metal ao longo do tempo — algumas partes têm mais gelo acumulado que outras.\n\nCores:\n- Metal antigo: cinza-azul #5068A0 com oxidação #384868\n- Gelo sobre metal: azul-translúcido #80B0E0\n- Núcleo no peito: azul-claro pulsante #A0D0F0\n- Rachaduras no gelo: branco #E0F0F8",
  "lore": "",
  "attack": "atk_slam (punhos de gelo)  ·  Prisão de Gelo — DebuffStrike Root 1.5s (congela o player no chão)",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1485",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L220",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L160"
  ],
  "original": true,
  "height": 53,
  "band": 3,
  "size": "large"
 },
 {
  "id": "enemy_kobold_scout",
  "title": "Batedor Kobold",
  "art": "Reptiliano pequeno de postura alerta. Corpo esguio com escamas de couro-terra, focinho longo e levemente curvado para baixo. Olhos amarelos e precisos — sempre calculando distância. Usa lança curta mais alta que ele, e uma bolsa de pedras no cinto para arremessar. Colete de couro com marcações do clã nas bordas. Idle: vira a cabeça de um lado para outro como lagarto, raramente fica parado.\n\nCores:\n- Escamas: cobre-terra #8A6030 / suaves: #A07840\n- Couro: marrom-claro #7A5030\n- Olhos: amarelo-vivo #D0A010\n- Lança: madeira escura ponta cinza #707870\nLeitura: scout tático.",
  "lore": "",
  "attack": "atk_throw (funda)  ·  Ganido de Alerta — atk_scream sem dano; alerta o pack inteiro (usa pack alert existente) e ganha +speed 3s",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1209",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L105",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L118"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_kobold_sentry",
  "title": "Kobold Sentry",
  "art": "",
  "lore": "Move: KiteRanged 2.8 t/s Narração: vigia escamoso que aprendeu cedo que gritar vale mais que lutar. O primeiro grito dele já custou muita run descuidada.\nAtaques: Sling Stone (0.6s, projétil 5.5 t/s); Yelp (alerta o pack inteiro, 1× por combate).\nDefesas: fraco contra burst melee (morre se alcançado).\nComportamento: mantém 4-5 tiles de distância; SEMPRE alerta o pack ao avistar; mira o alvo mais próximo.",
  "attack": "atk_throw (funda)  ·  Ganido de Alerta (Yelp) — atk_scream alerta o pack 1×/combate",
  "note": "Yelp alerta o pack 1x/combate; mantem 4-5 tiles. Fraco burst melee. Drops: stones, sling fiber.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L166",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L236"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_kobold_trapmaster",
  "title": "Kobold Trapmaster",
  "art": "",
  "lore": "Move: RetreatAndCall 3.4 t/s Narração: kobold que trocou a funda por engenhoca. Cada recuo dele é um convite com dentes de ferro escondidos no caminho.\nAtaques: Dart (projétil); Snare Trap (planta armadilha de Root 1.5s; máx 2 ativas; tell de plantio).\nDefesas: frágil em combate direto.\nComportamento: recua plantando; chama reforços 1×.",
  "attack": "atk_throw (dardo)  ·  Armadilha de Laço — DebuffStrike ranged Root 1.5s (max 2 ativas)",
  "note": "Recua plantando Snare Trap (Root 1.5s, max 2); chama reforco 1x. Drops: trap parts, darts.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L289",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L256"
  ],
  "original": true,
  "height": 33,
  "band": 2,
  "size": "small"
 },
 {
  "id": "enemy_lake_lurker",
  "title": "Lake Lurker",
  "art": "",
  "lore": "Move: TreasureIdleAmbush (submerso) → GroundChase 3.0 t/s Narração: a razão de os mineiros experientes não encherem o cantil nos lagos baixos. A superfície ondula um segundo antes — quem conhece, conhece.\nAtaques: Drag Bite (0.6s; +Root 0.5s se o jogador está na margem).\nDefesas: fraco contra Fire fora d'água; na água resiste Physical 25%.\nComportamento: invisível no lago até a aproximação (tell: ondulação); não persegue além de 4 tiles da água.",
  "attack": "atk_bite (Drag Bite)  ·  Arrasto Submerso — DebuffStrike Root 0.5s + puxa 1 tile p/ água",
  "note": "[AQUATICA] Submerso ate aproximacao (tell: ondulacao); nao persegue >4 tiles da agua. Fraco Fire fora d'agua. Drops: fish_pale, slick hide.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L203",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L240"
  ],
  "original": true,
  "height": 39,
  "band": 1,
  "size": "medium"
 },
 {
  "id": "enemy_lava_bulwark",
  "title": "Baluarte de Lava",
  "art": "Elemental de terra e lava — não tem forma humana definida, mas tem orientação (frente/costas determinadas pela posição da maior concentração de lava no corpo). Corpo largo e irregular de rocha negra basáltica. Fissuras largas no corpo por onde a lava interna é visível — laranja-vermelho brilhante intenso, principal fonte de iluminação deste inimigo. Não tem rosto no sentido humano, mas tem dois pontos de brilho mais intenso que funcionam como \"olhos\". Movimento lento mas cada passo faz o chão rachar ao redor.\n\nCores:\n- Rocha exterior: basalto negro #201810\n- Fissuras de lava: laranja-vermelho #D04010 / núcleo: amarelo #E09020\n- Respingo no chão: laranja que escurece para vermelho e depois preto",
  "lore": "",
  "attack": "atk_slam (braços fundidos)  ·  Trilha de Magma — TelegraphedAoE que deixa poça de lava 4s no chão (hazard persistente — §5)",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1605",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L257",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L220"
  ],
  "original": true,
  "height": 70,
  "band": 4,
  "size": "huge"
 },
 {
  "id": "enemy_magma_slug",
  "title": "Magma Slug",
  "art": "",
  "lore": "Elemental — Large/Tank — TankSlowPush — trilha de magma (hazard) — água/gelo — pastador lento de fornalha que bloqueia caminhos; controlador de espaço.",
  "attack": "atk_slam (corpo)  ·  Trilha de Magma — hazard tile 8s por onde passa (delta hazard-zone)",
  "note": "Motivacao: pastador lento de fornalha que bloqueia caminhos em busca de mineral. Razao no pack: controlador de espaco; trilha de magma cria hazard tile que dura 8s. Fraqueza: agua/gelo aplica slow e cancela a trilha.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L227",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L305"
  ],
  "original": true,
  "height": 53,
  "band": 4,
  "size": "large"
 },
 {
  "id": "enemy_meteor_ooze_king",
  "title": "Meteor Ooze King",
  "art": "",
  "lore": "",
  "attack": "atk_slam (gosma)  ·  S1 Fissão — atk_summon oozes menores · S2 Queda Meteórica — TelegraphedAoE grande",
  "note": "",
  "refs": [
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L384"
  ],
  "original": false,
  "height": 70,
  "band": 1,
  "size": "huge"
 },
 {
  "id": "enemy_mindbound_thrall",
  "title": "Mindbound Thrall",
  "art": "",
  "lore": "Humanoid — Medium/Chaser — PackFlanker — golpe-fantoche — radiante/purify — mortais escravizados pelo sussurro de Veyraath; flanqueador que depende do mestre (líder).",
  "attack": "atk_slash (golpe-fantoche)  ·  Convulsão do Sussurro — atk_flurry 2 hits erráticos",
  "note": "Motivacao: mortais escravizados pelo sussurro de Veyraath; golpe-fantoche erratico. Razao no pack: flanqueador que depende do mestre (PackFlanker); liberto se o lider morre (confuso por 3s). Fraqueza: radiante/purify quebra o controle mental.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L276",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L348"
  ],
  "original": true,
  "height": 39,
  "band": 6,
  "size": "medium"
 },
 {
  "id": "enemy_mirror_adept",
  "title": "Adepto do Espelho",
  "art": "Humanoide coberto de fragmentos de espelho em vez de armadura. Os fragmentos refletem o ambiente ao redor — a identidade visual mais difícil de ler intencionalmente. Manto claro de um lado, escuro do outro (como se dois estados fossem o mesmo personagem). Pose elegante, dedos longos. Quando conjura, os fragmentos vibram e projetam imagens falsas ao redor.\n\nCores:\n- Fragmentos (espelhos): prata #C0C8D0 com reflexo do fundo (cor varia por ângulo)\n- Manto claro: branco-sujo #E0D8C8\n- Manto escuro (outro lado): cinza-escuro #404048\n- Olhos: sem iris — espelho também #D0D8E0",
  "lore": "",
  "attack": "atk_cast (estilhaço de espelho, arcane)  ·  Imagem Espelhada — atk_summon: 2 cópias de 1 HP que imitam movimento",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1737",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L294",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L134"
  ],
  "original": true,
  "height": 39,
  "band": 5,
  "size": "medium"
 },
 {
  "id": "enemy_mirror_golem",
  "title": "Mirror Golem",
  "art": "",
  "lore": "Construct — Large/Tank — ProtectAnchor — reflete projétil + empurrão — contundente — guarda os salões espelhados do Arquivo; tanque-âncora anti-ranged.",
  "attack": "atk_slam  ·  Reflexo Perfeito — reflete projéteis + empurrão (delta reflect)",
  "note": "Motivacao: guarda os saloes espelhados do Arquivo de Bromecia; reflete projeteis. Razao no pack: tanque-ancora anti-ranged; empurrao apos refletir. Fraqueza: contundente quebra o espelho (perde reflexo apos 3 hits contundentes).",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L253",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L327"
  ],
  "original": true,
  "height": 53,
  "band": 5,
  "size": "large"
 },
 {
  "id": "enemy_mirrorfin_shoal",
  "title": "Mirrorfin Shoal",
  "art": "",
  "lore": "Move: SwarmErratic 4.8 t/s (apenas na água) Narração: peixes-espelho dos lagos gelados — bonitos até você sangrar.\nAtaques: Frenzy Nibble (stack leve de Bleed).\nDefesas: inofensivos fora d'água.\nComportamento: cardume de 6; atraídos por Bleed no jogador.",
  "attack": "atk_bite (Frenzy Nibble, Bleed leve)  ·  Frenesi por Sangue — atk_buff +speed se o alvo sangra",
  "note": "[AQUATICA] Cardume de 6 (stats por peixe); Frenzy Nibble (Bleed leve); atraidos por Bleed no jogador; inofensivos fora d'agua. Drops: mirrorfin (peixe raro).",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L424",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L279"
  ],
  "original": true,
  "height": 25,
  "band": 3,
  "size": "tiny"
 },
 {
  "id": "enemy_mossling",
  "title": "Musguinho Errante",
  "art": "Bolota viva de musgo e fungo. Corpo quase esférico, mais largo que alto, com pernas curtas demais que mal sustentam o peso — cambaleia ao andar. Braços curtos terminam em \"mãos\" de raiz grossa. O corpo inteiro é coberto de musgo verde e fungos pequenos de diferentes tamanhos. Não tem rosto óbvio — dois pequenos orifícios que são os olhos, e uma fenda para a boca. Lento mas absorve golpes.\n\nCores:\n- Corpo: verde-musgo #4A6A30 / partes mais escuras: #3A4A20\n- Fungos no corpo: laranja #D06010, branco #E0D8C0, marrom #6A4020\n- Olhos: amarelo-esporo #C0A020 (dois orifícios pequenos)\nLeitura: resistente e lento.",
  "lore": "",
  "attack": "atk_claw (tapa de musgo)  ·  Baforada de Esporos — atk_nova toxic raio 1.2, Poison 25%",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1222",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L111",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L210"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_mushroom_puffball",
  "title": "Mushroom Puffball",
  "art": "",
  "lore": "Move: GuardStationary 0 t/s Narração: um cogumelo-bexiga plantado convenientemente perto de algo que você quer. A caverna tem senso de humor; ele é a piada de entrada.\nAtaques: Spore Cloud (telegraph de 1.0s — ele \"respira\" fundo; raio 1.5, Poison 25% por 3s, cd 6s).\nDefesas: fraco contra Fire (explode sem soltar a nuvem); qualquer ranged o trivializa.\nComportamento: estacionário; o posicionamento É o monstro.",
  "attack": "atk_nova toxic raio 1.5 (Spore Cloud, único golpe)  ·  Estouro Final — morte volátil toxic",
  "note": "Estacionario; Spore Cloud (Poison 25%/3s, raio 1.5). Fraco Fire; ranged trivializa. Drops: spores, glowcap.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L175",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L237"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_mycelial_warden",
  "title": "Mycelial Warden",
  "art": "",
  "lore": "Plant — Large/Tank — ProtectAnchor — chicote de raiz + regen perto de esporos — fogo — guarda os leitos de esporo do Patriarca; tanque-âncora do pack fúngico.",
  "attack": "atk_whip (raiz, 2 tiles)  ·  Regeneração Micelial — atk_buff regen perto de esporos",
  "note": "Motivacao: guarda os leitos de esporo do Patriarca; regenera HP perto de esporos. Razao no pack: tanque-ancora do pack fungico; chicote de raiz atinge 2 tiles. Fraqueza: fogo cancela a regen e abre janela de dano extra.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L184",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L263"
  ],
  "original": true,
  "height": 53,
  "band": 2,
  "size": "large"
 },
 {
  "id": "enemy_mycobulwark",
  "title": "Baluarte Micélio",
  "art": "Fungo vivo gigante com forma humanoide. O \"escudo\" é uma placa de fungo compacto crescendo do braço esquerdo. Corpo branco-sujo e esponjoso. Superfície irregular com texturas de fungo — não lisa. Pequenos cogumelos crescem nas costas e ombros. Quando ataca, solta aura de esporos amarelos.\n\nCores:\n- Corpo: branco-sujo #E0D8C8 / sombras: marrom-claro #A08060\n- Placa/escudo: cinza-fungo #8A8070\n- Cogumelos no corpo: carapaça marrom #6A4A30 / chapéu: várias cores (laranja, vermelho)\n- Esporos: amarelo-claro #E8E040 (partícula)",
  "lore": "",
  "attack": "atk_whip (chicote de raiz)  ·  Regeneração Micelial — atk_buff: regen 5% HP/s por 4s (lore: perto de esporos)",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1289",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L182",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L212"
  ],
  "original": true,
  "height": 53,
  "band": 2,
  "size": "large"
 },
 {
  "id": "enemy_night_haunt",
  "title": "Night Haunt",
  "art": "",
  "lore": "Move: CircleStrafe 3.4 t/s (parcialmente invisível) Narração: quando as tochas da sala apagam uma a uma, não é o vento. A Lua Oculta tem filhos que nunca viram o céu.\nAtaques: Dread Touch (Fear 1.2s, 30%) — fica visível por 1.5s ao atacar (a única janela).\nDefesas: fraco contra Radiant; luz de tocha o revela.\nComportamento: apaga tochas (tell sonoro); caça quem se isola.",
  "attack": "atk_claw (Toque de Pavor, Fear 1.2s)  ·  Apagar as Luzes — atk_scream Fear + extingue tochas próximas (delta ambiente)",
  "note": "[NOTURNA] Dread Touch (Fear 1.2s) - fica visivel 1.5s ao atacar (unica janela); apaga tochas (tell sonoro); caca quem se isola. Fraco Radiant; luz o revela. Drops: night essence, moth dust x2.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L673",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L323"
  ],
  "original": true,
  "height": 39,
  "band": 5,
  "size": "medium"
 },
 {
  "id": "enemy_ninrorin_echo_shade",
  "title": "Sombra-Eco Ninrorin",
  "art": "Silhueta: vulto cinzento quase incorpóreo, restos de véu ritual flutuando, rosto apagado.\nCores: cinza-fumaça, prata, núcleo azul-frio; ecos atrasados seguem o corpo.\nAnimações: deriva, swipe espectral, multiplicar eco, esvair ao morrer.\nLeitura: frágil e esquivo, confunde mira.",
  "lore": "",
  "attack": "atk_claw (toque espectral, chill)  ·  Lamento do Eco — atk_scream Fear 2s em raio 2.5",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L415",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L144"
  ],
  "original": true,
  "height": 33,
  "band": 6,
  "size": "small"
 },
 {
  "id": "enemy_ninrorin_echo_warrior",
  "title": "Ninrorin Echo Warrior",
  "art": "",
  "lore": "Undead — Medium/Chaser — CircleStrafe — flurry de lâmina-fantasma — radiante — eco-memória dos que serviram antes do fim; flanqueador espectral.",
  "attack": "atk_slash (lâmina-fantasma)  ·  Flurry Espectral — atk_flurry que ignora 1 ponto de defesa",
  "note": "Motivacao: eco-memoria dos guerreiros Ninrorin que serviram antes do fim de Bromecia. Razao no pack: flanqueador espectral; flurry de lamina-fantasma ignora 1 ponto de defesa. Fraqueza: radiante desintegra o eco em 2 hits.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L259",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L329"
  ],
  "original": true,
  "height": 39,
  "band": 5,
  "size": "medium"
 },
 {
  "id": "enemy_ninrorin_phantom",
  "title": "Ninrorin Phantom",
  "art": "",
  "lore": "Move: PhaseShortBlink 3.0 t/s Narração: ecos dos que serviram aqui antes do fim. Não assombram por maldade — continuam *trabalhando*, e o turno deles nunca acaba.\nAtaques: Wail (cone, Fear 1s, 25%); Phase Strike.\nDefesas: Physical -50%; fraco contra Radiant, Arcane e Silver.\nComportamento: atravessa paredes de ruína; evita luz forte por 2s.",
  "attack": "atk_claw (espectral)  ·  Lamento (Wail) — atk_breath cone Fear 1s",
  "note": "Wail (cone, Fear 1s); Phase Strike; atravessa paredes; evita luz forte 2s. Physical -50%; fraco Radiant/Arcane/Silver. Drops: phantom essence, memory shard.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L645",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L320"
  ],
  "original": true,
  "height": 39,
  "band": 5,
  "size": "medium"
 },
 {
  "id": "enemy_ninrorin_phasewalker",
  "title": "Caminhante de Fase Ninrorin",
  "art": "Silhueta: elfo cinzento meio translúcido, contorno duplicado, pisca entre posições.\nCores: cinza-prata, azul-fantasma, bordas que desfocam e deixam rastro.\nAnimações: idle instável, blink curto, golpe ao reaparecer, dissipar.\nLeitura: evasivo — reaparece pelo flanco.",
  "lore": "",
  "attack": "atk_slash (adaga)  ·  Passo-Fase — atk_blink backstab (dano +50% se atingir pelas costas)",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L409",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L143"
  ],
  "original": true,
  "height": 39,
  "band": 6,
  "size": "medium"
 },
 {
  "id": "enemy_ninrorin_void_acolyte",
  "title": "Acólito Ninrorin do Vazio",
  "art": "Silhueta: elfo cinzento esguio, manto ritual com capuz, mãos erguidas em conjuração.\nCores: cinza, azul-noite, energia negra-roxa nas mãos, olhos brancos sem íris.\nAnimações: cast windup (mãos/olhos brilham), release de bile do vazio, recuar.\nLeitura: caster — telegraph claro antes do projétil.",
  "lore": "",
  "attack": "atk_cast (bolt do vazio)  ·  Litania do Vazio — TelegraphedAoE arcane + Weakness 4s",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L403",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L142"
  ],
  "original": true,
  "height": 39,
  "band": 7,
  "size": "medium"
 },
 {
  "id": "enemy_ninrorin_void_sentinel",
  "title": "Sentinela Ninrorin do Vazio",
  "art": "Silhueta: elfo cinzento alto e imóvel, armadura ritual com lança e escudo de pedra-fenda.\nCores: cinza-pálido, prata fosca, fissura negra-roxa pulsando no peito.\nAnimações: idle de guarda, slam de escudo, estocada, baixar guarda (vulnerável).\nLeitura: tank/guardião — brecha quando o escudo desce.",
  "lore": "",
  "attack": "atk_thrust (lança rift)  ·  Muralha do Vazio — atk_bash com escudo rift-stone + 2s GuardHold",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L391",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L140"
  ],
  "original": true,
  "height": 53,
  "band": 7,
  "size": "large"
 },
 {
  "id": "enemy_nyx_moth",
  "title": "Mariposa de Nyx",
  "art": "Mariposa grande com asas abertas e padrão de \"olho\" nas asas (padrão real de mariposa). O \"olho\" nas asas é sinistro — olha para o jogador. Corpo delicado mas aura de perigo. À noite da caverna, emite pó que blinda a visão.\n\nCores:\n- Asas: azul-escuro #1A2050 com padrão prata #A0A8C0 e roxo #602870\n- Padrão de olho: azul-claro #6080C0 com pupila branca #E0E8F0\n- Corpo: azul-escuro, antenitenas longas e arqueadas",
  "lore": "",
  "attack": "atk_claw (rasante de asa)  ·  Pó Lunar — TelegraphedAoE nuvem 2.0, Slow 40% + ConfusionLite",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1302",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L187",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L202"
  ],
  "original": true,
  "height": 33,
  "band": 2,
  "size": "small"
 },
 {
  "id": "enemy_nyx_shade_elemental",
  "title": "Nyx Shade",
  "art": "",
  "lore": "Elemental — Medium/Control — HazardLure — agarrar de sombra (cegueira) — luz/radiante — sombra com vontade sob a lua oculta de Nyx; controlador que atrai para hazard.",
  "attack": "atk_claw (sombra)  ·  Agarrar de Sombra — DebuffStrike cegueira 2s (ConfusionLite forte)",
  "note": "[NOTURNA] Motivacao: sombra com vontade sob a lua oculta de Nyx; agarrar de sombra aplica cegueira 2s. Razao no pack: controlador que atrai para hazard tile com HazardLure. Fraqueza: luz/radiante desfaz a forma de sombra instantaneamente.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L288",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L352"
  ],
  "original": true,
  "height": 39,
  "band": 6,
  "size": "medium"
 },
 {
  "id": "enemy_oathless_shade",
  "title": "Sombra Sem-Juramento",
  "art": "Sombra de quem jurou algo e quebrou o juramento — uma forma de morto-vivo específica das ruínas de Elyndor. Humanoide com restos de armadura/vestes de ritual visíveis através da silhueta de sombra — como se as roupas ainda existissem mas o corpo fosse sombra. Semitransparente: o fundo é levemente visível através do sprite. Mãos com marcas brilhantes do juramento quebrado — runas visíveis que pulsam como ferida.\n\nCores:\n- Corpo de sombra: cinza-escuro semitransparente #303040 (simule com pontilhado)\n- Restos de armadura visíveis: azul-antigo #4050A0 em silhueta\n- Runas de juramento quebrado nas mãos: roxo-branco #A080E0 pulsante\n- Olhos: branco-frio #E0E0F0",
  "lore": "",
  "attack": "atk_claw (garra de fumaça)  ·  Dreno de Juramento — DebuffStrike + cura o shade em 50% do dano causado",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1762",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L300",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L154"
  ],
  "original": true,
  "height": 39,
  "band": 5,
  "size": "medium"
 },
 {
  "id": "enemy_orc_berserker",
  "title": "Orc Berserker",
  "art": "",
  "lore": "Move: GroundChase 3.4 t/s Narração: o tambor ficou para trás; sobrou só a batida no peito. Quando os olhos dele acendem, a postura deixa de importar — para ele.\nAtaques: Frenzy Chain (3 golpes acelerando); abaixo de 30% HP ignora posture (tell: olhos brilham).\nDefesas: fraco contra Ice e Chill; nunca bloqueia.\nComportamento: foca quem o feriu por último.",
  "attack": "atk_cleave  ·  Corrente de Fúria — atk_flurry 3 golpes; <30% HP ignora posture",
  "note": "Frenzy Chain (3 golpes); <30% HP ignora posture (tell: olhos brilham); foca quem o feriu. Fraco Ice/Chill; nunca bloqueia. Drops: tusk, rage gland.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L432",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L280"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_orc_drummer",
  "title": "Orc War-Drummer",
  "art": "",
  "lore": "Humanoid — Medium/Caster(buff) — RetreatAndCall — tambor de guerra (frenesi nos aliados) — silêncio/atordoamento — reúne os bandos de Kaand; líder de apoio que chama reforço.",
  "attack": "atk_slam (baqueta)  ·  Tambor de Guerra — atk_buff aliados +15% dano (delta buff-aliado)",
  "note": "Motivacao: reune os bandos de Kaand com o tambor de guerra fungico. Razao no pack: lider de apoio que chama reforco (RetreatAndCall) e aplica frenesi +15% dano aliados. Fraqueza: silencio/atordoamento interrompe o tambor e paralisa o buff.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L190",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L265"
  ],
  "original": true,
  "height": 39,
  "band": 2,
  "size": "medium"
 },
 {
  "id": "enemy_orc_grunt",
  "title": "Orc Grunt",
  "art": "",
  "lore": "Move: GroundChase 3.0 t/s Narração: os tambores de guerra de Vaalara ecoam até aqui embaixo. O grunt é a batida mais simples: avançar, golpear, repetir até alguém cair.\nAtaques: Cleave (0.6s, arco 120°); Shove (knockback 1 tile, cd 8s).\nDefesas: fraco contra Ice e slow.\nComportamento: agressão direta; +15% de dano por 5s quando um aliado morre (fúria).",
  "attack": "atk_cleave  ·  Ceifada em Arco — TelegraphedAoE frontal 120°",
  "note": "Cleave arco 120; +15% dano 5s quando aliado morre (furia). Fraco Ice/slow. Drops: orc tusk, iron scrap.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L298",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L257"
  ],
  "original": true,
  "height": 39,
  "band": 2,
  "size": "medium"
 },
 {
  "id": "enemy_orc_kaand_ashcaller",
  "title": "Chamador de Cinzas de Kaand",
  "art": "Orc xamânico — menos musculoso que o Berserker, mais alto e anguloso. Ossos queimados usados como adornos: colares, braçais, e presos no cabelo. Cinzas flutuam ao redor das mãos enquanto conjura — não é partícula aleatória, é controlada, obedece aos gestos. Manto de couro queimado e penas chamuscadas. Cajado com crânio na ponta (orc ou animal). Expressão de êxtase ritual.\n\nCores:\n- Pele: verde-cobre escurecido #4A6030\n- Ossos decorativos: cinza-carvão #505048\n- Cinzas nas mãos: cinza-claro flutuante #C0B0A0\n- Manto: couro queimado #3A2010 com penas chamuscadas\n- Cajado: madeira carbonizada #2A1A08",
  "lore": "",
  "attack": "atk_cast (brasa, fire)  ·  Chuva de Cinzas — TelegraphedAoE fire no player, Burn 25%",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1591",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L254",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L120"
  ],
  "original": true,
  "height": 39,
  "band": 4,
  "size": "medium"
 },
 {
  "id": "enemy_orc_kaand_berserker",
  "title": "Berserker Orc de Kaand",
  "art": "Orc de guerra enorme, marcado pelo fogo. Pele com marcas vermelhas de guerra pintadas — não tatuagem, tinta de batalha. Usa arma pesada (machado de lâmina larga ou maça). Postura agressiva permanente — curvado para frente, pronto para investir. Chifres decorativos queimados presos ao capacete. Cicatrizes de queimadura visíveis.\n\nCores:\n- Pele: verde-médio #5A7A48 com marcas vermelhas #C02010\n- Cicatrizes: rosa-escuro #A06050\n- Arma: metal enegrecido #303028 com borda afiada cinza #808070\n- Chifres decorativos: marrom-queimado #4A2810",
  "lore": "",
  "attack": "atk_cleave (machadão)  ·  Turbilhão de Kaand — atk_flurry 3 machadadas com posture +",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1552",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L251",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L119"
  ],
  "original": true,
  "height": 39,
  "band": 4,
  "size": "medium"
 },
 {
  "id": "enemy_orc_nyx_stalker",
  "title": "Espreitador Orc de Nyx",
  "art": "Orc que fez pacto ou foi corrompido pela influência de Nyx. Pele cinza-esverdeada diferente dos orcs normais — mais fria, mais apagada. Capuz/manto escuro de couro e pele. Marcas azul-escuras no rosto e pescoço — não tatuagens intencionais, são marcas da influência de Nyx. Olhos escuros com íris que brilha levemente azul. Surge de sombras — idle quase não visível, revela-se ao atacar.\n\nCores:\n- Pele: cinza-esverdeado #506840\n- Marcas de Nyx: azul-escuro #203060\n- Olhos: brilho azul #4060A0\n- Manto: couro quase-preto #1A1810",
  "lore": "",
  "attack": "atk_slash (cutelo serrilhado)  ·  Manto de Nyx — atk_blink (some na sombra, reaparece flanqueando)",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1352",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L177",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L121"
  ],
  "original": true,
  "height": 39,
  "band": 2,
  "size": "medium"
 },
 {
  "id": "enemy_orc_warlord",
  "title": "Orc Warlord",
  "art": "",
  "lore": "Move: ChargeLine + GroundChase Narração: o último tambor. O Warlord não comanda mais ninguém — sobrou só ele e a matemática simples da machadada.\nAtaques: Warlord Charge (atravessa colunas); Execute (dano DOBRADO se o jogador está abaixo de 30% HP — corra).\nDefesas: maciço. Janela: 3.5s quando a investida erra.",
  "attack": "atk_cleave  ·  S1 Investida do Senhor da Guerra — atk_charge que atravessa colunas (errar = janela 3.5s) · S2 Executar — dano dobrado se player <30% HP (delta execute)",
  "note": "Miniboss. Warlord Charge (atravessa colunas); Execute (dano DOBRADO se jogador <30% HP); janela 3.5s quando a investida erra. Drops: warlord cleaver (arma unica), essencias x2.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L813",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L353"
  ],
  "original": true,
  "height": 53,
  "band": 6,
  "size": "large"
 },
 {
  "id": "enemy_packlord_ruvash",
  "title": "Packlord Ruvash",
  "art": "",
  "lore": "Move: PackLeader 3.4 t/s Narração: o orc que unificou três bandos com um tambor e duas execuções. Ruvash não luta batalhas — administra cercos.\nAtaques: Twin Cleave; War Drum (buffa até 4 grunts).\nDefesas: sólido; covarde estratégico.\nComportamento: nunca luta sozinho; se o pack cai, recua para o gate.",
  "attack": "atk_cleave  ·  S1 Tambor de Ruvash — atk_buff até 4 grunts · S2 Recuar ao Portão — retreat + chama reforço",
  "note": "Miniboss. Nunca luta sozinho; War Drum buffa 4 grunts; recua p/ gate se pack cai. Drops: orc warbanner (quest Hund), tabela elite.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L342",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L268"
  ],
  "original": true,
  "height": 39,
  "band": 2,
  "size": "medium"
 },
 {
  "id": "enemy_pale_grub",
  "title": "Pale Grub",
  "art": "",
  "lore": "Move: GroundPatrol 1.6 t/s Narração: larva pálida e cega que engorda no escuro. Inofensiva — e é exatamente isso que deveria preocupar: algo lá embaixo planta iscas vivas.\nAtaques: Nip (0.3s) — só se pisada ou atacada.\nDefesas: fraca contra tudo.\nComportamento: quase cega; 3 ou mais juntas atraem Cave Leapers (isca natural).",
  "attack": "atk_bite (Nip, só se agredida)  ·  Chiado de Isca — atk_scream sem dano que atrai 1 Cave Leaper (atk_summon 1)",
  "note": "Quase cega; 3+ juntas atraem Cave Leapers (isca natural). Drops: grub meat, slime.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L137",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L233"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_puzzle_golem",
  "title": "Golem de Enigma",
  "art": "Golem construído com blocos que se reorganizam. O corpo é composto de placas grandes de pedra/metal que se movem entre si — às vezes o braço muda de posição, às vezes o peito se abre. O núcleo fica exposto em ciclos de reorganização — cristal arcano no centro do torso, azul-roxo brilhante. Quando o núcleo está exposto, é o ponto fraco visualmente destacado. Sem rosto fixo — a \"cabeça\" é uma placa com runas.\n\nCores:\n- Placas: pedra-antiga #808070 / juntas: metal escuro #404048\n- Núcleo exposto: azul-roxo brilhante #7060D0\n- Runas nas placas: azul suave #6070B0",
  "lore": "",
  "attack": "atk_slam  ·  Rearranjo — atk_buff: +50% defense 5s e troca a janela de vulnerabilidade",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1750",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L297",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L167"
  ],
  "original": true,
  "height": 70,
  "band": 5,
  "size": "huge"
 },
 {
  "id": "enemy_reality_render",
  "title": "Reality Render",
  "art": "",
  "lore": "Aberration — Large/Chaser — ChargeLine — bote de rasgo-de-fase (silêncio) — radiante — desfaz o que toca; perseguidor de pressão de endgame.",
  "attack": "atk_claw  ·  Rasgo de Fase — atk_charge + Silence instantâneo",
  "note": "Motivacao: desfaz o que toca; bote de rasgo-de-fase aplica Silence instantaneo. Razao no pack: perseguidor de pressao de endgame; combina carga e blink para nao deixar respiro. Fraqueza: radiante e a unica escola de dano que nao e absorvida.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L299",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L367"
  ],
  "original": true,
  "height": 53,
  "band": 7,
  "size": "large"
 },
 {
  "id": "enemy_rime_stalker",
  "title": "Rime Stalker",
  "art": "",
  "lore": "Move: CircleStrafe 3.8 t/s Narração: felino do gelo de Husinord que desceu atrás de caça num inverno ruim e achou um inverno melhor. Nunca ataca o rosto — o rosto olha de volta.\nAtaques: Frostbite Lunge (0.6s; Chill 25%) — apenas pelo flanco ou costas.\nDefesas: fraco contra Fire; resiste Ice.\nComportamento: caça em par espelhado: um distrai, o outro flanqueia; se encarado, circula.",
  "attack": "atk_claw  ·  Investida Frostbite — atk_leap só pelo flanco/costas + Chill 25%",
  "note": "Frostbite Lunge (Chill 25%) so pelo flanco/costas; caca em par espelhado; se encarado, circula. Fraco Fire; resiste Ice. Drops: white pelt, fang.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L459",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L283"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_rimelock_colossus",
  "title": "Rimelock Colossus",
  "art": "",
  "lore": "Move: BossArenaControl Narração: dizem que é o inverno de um ano que se recusou a acabar, empilhado em forma de gente. O Colosso não persegue: espera, porque o frio sempre espera.\nFases: F1 punhos lentos + pilares de gelo; F2 (66%) chão escorregadio global (IceSlick) + 2 Frost Wisps; F3 (33%) cada pilar quebrado expõe o núcleo (Hammer/charged +50%).\nDefesas: fraco contra Fire; imune a Ice, Chill e Stun. Drops (first-kill): receita Frost Oil + Anel de Brasa (o tesouro temático invertido).",
  "attack": "atk_slam (punhos)  ·  F1 Pilares de Gelo · F2 (66%) Piso Escorregadio global + 2 Frost Wisps (atk_summon) · F3 (33%) núcleo exposto ao quebrar pilar",
  "note": "Boss gate 30. F1 punhos + pilares; F2 (66%) IceSlick global + 2 Frost Wisps; F3 (33%) pilar quebrado expoe nucleo (Hammer/charged +50%). Fraco Fire; imune Ice/Chill/Stun. Mecanicas de fase = F05 (dormante). Drops first-kill: receita Frost Oil + Anel de Brasa.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L484",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L292"
  ],
  "original": true,
  "height": 70,
  "band": 3,
  "size": "huge"
 },
 {
  "id": "enemy_roost_cave_bat",
  "title": "Roost Cave Bat",
  "art": "",
  "lore": "Beast — Tiny/Swarm — FloatingSlow — guincho desorientante + rasante — radiante/luz — colônia noturna que defende o teto; enxame aéreo de Nyx, ativo à noite.",
  "attack": "atk_bite (rasante)  ·  Guincho da Colônia — atk_scream ConfusionLite 0.5s",
  "note": "[NOTURNA] Motivacao: colonia de teto que defende seu roost durante a noite. Razao no pack: enxame aereo de Nyx ativo a noite, desorientador por guincho (aplica ConfusionLite 0.5s). Fraqueza: radiante/luz revela e dispersa.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L167",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L243"
  ],
  "original": true,
  "height": 25,
  "band": 1,
  "size": "tiny"
 },
 {
  "id": "enemy_rootsnare",
  "title": "Garra-Raiz",
  "art": "Não é um animal — é uma raiz viva emergindo do chão. Forma de garra ou mão de 3-4 \"dedos\" de raiz grossa e torta. Marrom-escuro com seiva preta pingando das juntas. Pontas dos dedos terminam em verde-vivo — a única parte ainda crescendo. Quando detecta o player, o chão ao redor treme levemente antes de emergir (telegrafação visual). Quando agarra, os dedos se fecham como uma garra real.\n\nCores:\n- Raiz: marrom-escuro #3A2010 / partes mais claras: #5A3820\n- Seiva: preto-quase-roxo #20101A\n- Pontas vivas: verde-vivo #40A020",
  "lore": "",
  "attack": "atk_whip  ·  Emboscada de Raiz — atk_burrow: raízes irrompem sob o player + Root",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1327",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L157",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L209"
  ],
  "original": true,
  "height": 39,
  "band": 2,
  "size": "medium"
 },
 {
  "id": "enemy_rot_beetle",
  "title": "Rot Beetle",
  "art": "",
  "lore": "Move: TankSlowPush 1.8 t/s Narração: besouro-carniceiro de carapaça dura como telha de Brigandini. O primeiro \"muro com pernas\" que o jogador encontra — e a primeira aula de flanqueio.\nAtaques: Mandible Crush (0.7s, posture +50%).\nDefesas: resiste Physical 25%; fraco contra Hammer e Toxic.\nComportamento: avança em linha; ignora knockback leve; vira-se devagar (flanqueável).",
  "attack": "atk_bite  ·  Esmagar de Mandíbula — DebuffStrike posture +50%",
  "note": "Mandible Crush (posture +50%); ignora knockback leve; vira-se devagar (flanqueavel). Resiste Physical 25%; fraco Hammer/Toxic. Drops: chitin plate, rot gland.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L184",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L238"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_rotcap_cluster",
  "title": "Rotcap Cluster",
  "art": "",
  "lore": "Plant — Small/Control — GuardStationary — estouro de esporos (nuvem de veneno) — fogo — colônia que toma corredores; hazard estacionário que cobre packs fúngicos.",
  "attack": "atk_nova toxic raio 1.5  ·  Estouro Final — morte volátil toxic",
  "note": "Motivacao: colonia que toma corredores do bioma fungico naturalmente. Razao no pack: hazard estacionario que cobre packs fungicos; estouro de esporos cria nuvem de veneno (raio 1.5). Fraqueza: fogo desintegra imediatamente.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L181",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L262"
  ],
  "original": true,
  "height": 33,
  "band": 2,
  "size": "small"
 },
 {
  "id": "enemy_ruin_warden",
  "title": "Ruin Warden",
  "art": "",
  "lore": "Move: ProtectAnchor 1.8 t/s Narração: maior, mais antigo e mais teimoso que a Sentry. Guarda portas que não levam mais a lugar nenhum — ou que ainda levam, o que explicaria o zelo.\nAtaques: Sweep (180°); Anchor Pulse (puxa intrusos 2 tiles na direção do núcleo).\nDefesas: como a Sentry; o núcleo fica nas COSTAS (flanqueio é a resposta).\nComportamento: nunca abandona a âncora; desativa se o núcleo da sala receber Purify.",
  "attack": "atk_slam (Varredura 180°)  ·  Pulso da Âncora — puxa o player 2 tiles (delta pull)",
  "note": "Sweep (180); Anchor Pulse (puxa 2 tiles p/ nucleo); nunca abandona a ancora; desativa se nucleo da sala recebe Purify. Nucleo nas COSTAS (flanqueio). Drops: warden core, alloy x2.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L682",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L324"
  ],
  "original": true,
  "height": 53,
  "band": 5,
  "size": "large"
 },
 {
  "id": "enemy_rune_sentry_mk2",
  "title": "Rune Sentry Mk.II",
  "art": "",
  "lore": "Construct — Medium/Ranged — GuardStationary — varredura de feixe rúnico — relâmpago/EMP — sentinela de Elyndor que nunca soube que o império caiu; torre de fogo de cobertura.",
  "attack": "atk_cast (burst pós-scan 3s)  ·  Varredura Rúnica — atk_cast beam em linha",
  "note": "Motivacao: sentinela de Elyndor que nunca soube que o imperio caiu; varredura de feixe runico. Razao no pack: torre de fogo de cobertura; ciclo de scan de 3s seguido de burst de feixe. Fraqueza: relampago/EMP desliga 2s.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L250",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L326"
  ],
  "original": true,
  "height": 39,
  "band": 5,
  "size": "medium"
 },
 {
  "id": "enemy_rune_shard",
  "title": "Lasca Rúnica",
  "art": "Fragmento de pedra/cristal que flutua e orbita. Forma irregular — não é um cubo nem uma esfera, é literalmente um pedaço de algo maior que quebrou. Runa gravada em uma das faces, brilhando com luz arcana azul-roxo. Múltiplas lascas geralmente aparecem juntas orbitando um ponto. Idle: giro lento. Ataque: disparo em linha reta a alta velocidade.\n\nCores:\n- Pedra: cinza-médio #7A7888\n- Runa brilhante: azul-roxo #6050C0\n- Brilho ao redor: halo roxo suave",
  "lore": "",
  "attack": "atk_cast (feixe rúnico)  ·  Sobrecarga Rúnica — atk_nova lightning raio 2.5",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1712",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L279",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L168"
  ],
  "original": true,
  "height": 33,
  "band": 5,
  "size": "small"
 },
 {
  "id": "enemy_runic_warbeast",
  "title": "Runic Warbeast",
  "art": "",
  "lore": "Beast — Large/Chaser — ChargeLine — investida rúnica de chifres — relâmpago — fera de guerra bromeciana domesticada que voltou ao selvagem; bruto de carga.",
  "attack": "atk_slam (chifres)  ·  Investida Rúnica — atk_charge 3 tiles + knockback forte",
  "note": "Motivacao: fera de guerra bromeciana domesticada que voltou ao selvagem; runa de carga e gravada nos chifres. Razao no pack: bruto de carga; investida runica atravessa 3 tiles e aplica knockback forte. Fraqueza: relampago desativa a runa de carga temporariamente.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L265",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L331"
  ],
  "original": true,
  "height": 53,
  "band": 5,
  "size": "large"
 },
 {
  "id": "enemy_scorched_cultist",
  "title": "Cultista Chamuscado",
  "art": "Humanoide que sobreviveu a algo que não deveria sobreviver, ou que está em processo de transformação por ritual de fogo. Pele queimada e apergaminhada — tom que vai de vermelho-escuro nas extremidades para marrom-acinzentado no centro do corpo. Manto rasgado, queimado nas bordas, com símbolo de fogo ainda visível mesmo com o tecido destruído. Olhos que brilham levemente em brasa — não é magia limpa, é possessão ou transformação incompleta.\n\nCores:\n- Pele queimada: vermelho-escuro #8A3020 / centro: #6A4030\n- Manto rasgado: preto-queimado #201810 com bordas chamuscadas #3A2010\n- Símbolo de fogo (no manto): laranja-apagado #A04810\n- Olhos: brasa #C04010",
  "lore": "",
  "attack": "atk_cast (firebolt)  ·  Auto-Imolação — atk_nova fire raio 2.0 + Burn, custa 10% do próprio HP",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1630",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L263",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L159"
  ],
  "original": true,
  "height": 39,
  "band": 4,
  "size": "medium"
 },
 {
  "id": "enemy_scrounger_king",
  "title": "Old Scrounger King",
  "art": "",
  "lore": "Move: CircleStrafe 3.8 t/s Narração: o goblin mais velho da caverna — esperto demais para morrer, ganancioso demais para subir. Senta num trono de tralha e negocia. Traí-lo é escolha; sobreviver à escolha é outra conversa. Ataques (se traído): Knife Flurry (3 hits); Smoke Bomb (blink de 3 tiles).\nDefesas: ágil; fraco contra AoE.\nComportamento: oferece a quest secreta scq_scrounger_bargain (QUEST_CATALOG §5); vira miniboss apenas se atacado.",
  "attack": "atk_slash  ·  S1 Rajada de Facas — atk_flurry 3 hits · S2 Bomba de Fumaça — TelegraphedAoE ConfusionLite + reposiciona (blink)",
  "note": "[NAO-AGRESSIVA] Miniboss. Oferece quest scq_scrounger_bargain; vira miniboss so se atacado. Knife Flurry + Smoke Bomb. Fraco AoE. Drops: gold x3 + 1 anel aleatorio.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L222",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L247"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_sealed_knight",
  "title": "Cavaleiro Selado",
  "art": "Armadura completa antiga — ninguém sabe o que há dentro. O elmo é completamente fechado, sem viseira, sem abertura. No peito, um selo brilhante — ícone gravado em metal que pulsa com luz roxo-azulada. Parece um cavaleiro mas se move de forma ligeiramente errada — um pouco lento demais, um pouco firme demais. Espada de estilo arcaico, diferente das armas atuais.\n\nCores:\n- Armadura: metal antigo azul-aço #5060A0 / sombras: #303868\n- Selo no peito: roxo-azulado brilhante #7050E0\n- Espada: prata antiga #A0A8B0\n- Detalhe: filamentos dourados antigos nas juntas #C0A030",
  "lore": "",
  "attack": "atk_slash (espada cerimonial)  ·  Julgamento Selado — atk_nova radiante raio 2.2 + Stun 0.8s",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1699",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L291",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L157"
  ],
  "original": true,
  "height": 53,
  "band": 5,
  "size": "large"
 },
 {
  "id": "enemy_sealed_observer",
  "title": "Sealed Observer",
  "art": "",
  "lore": "Construct — Large/Guard — GuardStationary — pulso de julgamento (sentinela Nymiriana não-corrompida; pode poupar) — imune a corrupção — vigia feito por Anya que ainda mantém o posto; guarda neutro/condicional.",
  "attack": "atk_bash (empurrão de aviso; NÃO-agressivo por padrão)  ·  Pulso de Julgamento — atk_nova condicional (só se agredido/item corrupto)",
  "note": "[NAO-AGRESSIVA] Motivacao: vigia feito por Anya que ainda mantem o posto; pulso de julgamento poupa quem nao perturba o arquivo. Razao no pack: guarda neutro/condicional; imune a corrupcao; ataca so se agredido ou se jogador porta item corrupto. Fraqueza: sem fraqueza elementar; vulneravel apenas a armas de Anya (lore — F05 dormante).",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L304",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L369"
  ],
  "original": true,
  "height": 53,
  "band": 7,
  "size": "large"
 },
 {
  "id": "enemy_shadow_sentinel",
  "title": "Sentinela das Sombras",
  "art": "Silhueta: guardião alto de sombra sólida, núcleo escuro exposto no peito.\nCores: preto-fosco, cinza-sombra, núcleo roxo-frio.\nAnimações: idle imóvel, despertar, sweep amplo, núcleo abre (vulnerável).\nLeitura: tank — só vulnerável com o núcleo exposto.",
  "lore": "",
  "attack": "atk_claw (sombra)  ·  Feixe-Olho — atk_cast perfurante de longo alcance (range 7)",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L449",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L170"
  ],
  "original": true,
  "height": 53,
  "band": 6,
  "size": "large"
 },
 {
  "id": "enemy_silence_warden",
  "title": "Silence Warden",
  "art": "",
  "lore": "Move: ProtectAnchor 2.0 t/s Narração: um construct NYMIRIANO — não corrompido, apenas fiel. As runas tribais no peito dele acendem diante de Água Viva, e por um momento a caverna inteira parece... aliviada.\nAtaques: Judgement Sweep; Sealing Pulse (silencia magia 2.5s).\nDefesas: fraco contra Lightning.\nComportamento: para de atacar se o jogador carrega Água Viva (quest secreta scq_warden_offering; liga o Ato 3 e o NPC nymiriano).",
  "attack": "atk_slam (Varredura do Julgamento)  ·  Pulso Selante — atk_nova que silencia 2.5s (delta silence); para de atacar se o player carrega Água Viva",
  "note": "[condicionalmente NAO-AGRESSIVA] Construct NYMIRIANO (nao corrompido). Judgement Sweep; Sealing Pulse (silencia magia 2.5s). PARA de atacar se o jogador carrega Agua Viva (quest scq_warden_offering, liga Ato 3). Fraco Lightning. Drops: nymirian engraving (peca de lore Ato 3).",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L894",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L364"
  ],
  "original": true,
  "height": 53,
  "band": 7,
  "size": "large"
 },
 {
  "id": "enemy_spore_amalgam",
  "title": "Spore Amalgam",
  "art": "",
  "lore": "Aberration — Medium/Tank — TankSlowPush — engolfar + lentidão — fogo/radiante — fusão sem mente de coisas mortas que transbordou; bruto de pressão em packs fúngicos densos.",
  "attack": "atk_slam (engolfar)  ·  Engolfo — DebuffStrike Slow",
  "note": "Motivacao: fusao sem mente de coisas mortas que transbordou do leito fungico; absorve materia organica. Razao no pack: bruto de pressao em packs fungicos densos; engolfa e aplica lentidao. Fraqueza: fogo/radiante.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L196",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L267"
  ],
  "original": true,
  "height": 39,
  "band": 2,
  "size": "medium"
 },
 {
  "id": "enemy_spore_crawler",
  "title": "Spore Crawler",
  "art": "",
  "lore": "Move: GroundChase 2.8 t/s Narração: um broto que escapou dos jardins de Thandra e azedou longe do sol. Anda como planta não deveria andar; morre como praga deveria morrer — espalhando-se.\nAtaques: Slam (0.5s); Spore Puff ao morrer (telegraph verde; Poison 10%, raio 1 tile).\nDefesas: fraco contra Fire e Axe; imune a Poison.\nComportamento: persegue em linha reta; a explosão póstuma pune o melee guloso.",
  "attack": "atk_slam  ·  Estouro Póstumo — explosão toxic ao morrer (reusa runner Volatile), Poison 10%",
  "note": "Spore Puff ao morrer (Poison 10%, raio 1). Fraco Fire/Axe; imune Poison. Drops: spores, fiber.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L146",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L234"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_spore_imp",
  "title": "Diabrete de Esporo",
  "art": "Diabrete pequeno que cresceu num ambiente de fungos e absorveu sua natureza. Corpo magro e anguloso, quase frágil. No topo da cabeça, um chapéu fúngico natural — não colocado, cresceu ali, parte do crânio. Braços finos com dedos longos. Quando conjura, uma nuvem de esporos amarelos sai das mãos e do chapéu. Expressão de diversão maliciosa. Pula mais do que corre.\n\nCores:\n- Pele: verde-pálido #80A060\n- Chapéu fúngico: lilás #9060A0 / manchas: amarelo-esporo #D0C040\n- Olhos: amarelo-brilhante #E0C020\n- Esporos (partícula): amarelo-claro #E8E060",
  "lore": "",
  "attack": "atk_throw (esporo)  ·  Estouro Fúngico — TelegraphedAoE toxic + Poison 35%",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1314",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L152",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L211"
  ],
  "original": true,
  "height": 33,
  "band": 2,
  "size": "small"
 },
 {
  "id": "enemy_starfall_remnant",
  "title": "Starfall Remnant",
  "art": "",
  "lore": "Move: FloatingSlow 1.8 t/s Narração: um pedaço VIVO do meteoro de Elyndor — de antes de Veyraath tocá-lo. É o que a Pedra Negra era quando ainda era só estrela. *(A peça central da revelação gradual da Q1.4.)*\nAtaques: Meteor Shard Rain (área telegrafada); Gravity Well (puxa, 1.5s).\nDefesas: combo Purify→ShockOverloaded é a fraqueza desenhada.",
  "attack": "atk_slam (gravitacional)  ·  S1 Chuva de Estilhaços Meteóricos — TelegraphedAoE múltiplas áreas · S2 Poço Gravitacional — pull contínuo 1.5s (delta pull)",
  "note": "Meteor Shard Rain (area telegrafada); Gravity Well (puxa 1.5s). Combo Purify->ShockOverloaded e a fraqueza desenhada. Peca central da revelacao Q1.4. Drops: stabilized blackstone, star iron.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L886",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L363"
  ],
  "original": true,
  "height": 53,
  "band": 7,
  "size": "large"
 },
 {
  "id": "enemy_steam_golem_proto",
  "title": "Steam Golem Prototype",
  "art": "",
  "lore": "Construct — Large/Guard — BossArenaControl (primitivo) — jato de vapor + pancada — relâmpago — unidade de forja bromeciana defeituosa; guarda pesado de câmara.",
  "attack": "atk_slam  ·  Jato de Vapor — atk_breath heat cone",
  "note": "Motivacao: unidade de forja bromeciana defeituosa que patrulha a camara sem ordens; jato de vapor e pancada de pistao. Razao no pack: guarda pesado de camara (proto-boss primitivo — sem fases de gate); leash de arena. Fraqueza: relampago/EMP desliga a caldeira 3s (CoreExposed).",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L242",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L310"
  ],
  "original": true,
  "height": 53,
  "band": 4,
  "size": "large"
 },
 {
  "id": "enemy_stone_burrower",
  "title": "Stone Burrower",
  "art": "",
  "lore": "Beast — Small/Burrower — BurrowAmbush — investida vertical surpresa — golpe contundente — embosca em gargalos de pedra; isca/ abre-pack que pune avanço descuidado.",
  "attack": "atk_bite  ·  Investida Vertical — atk_burrow tell 0.5s",
  "note": "Motivacao: embosca em gargalos de pedra com investida vertical surpresa. Razao no pack: isca/abre-pack que pune avanco descuidado; tell de 0.5s no chao antes do salto. Fraqueza: golpe contundente quando emergido.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L164",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L242"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_stone_rat",
  "title": "Rato de Basalto",
  "art": "Rato grande, não domesticável, claramente perigoso. Corpo baixo e alongado. O dorso é coberto por pequenas placas de pedra basalto fundidas com a pele — como uma armadura natural. Focinho pontudo e preto. Rabo grosso e comprido. Olhos âmbar refletem luz.\n\nCores:\n- Dorso/placas: cinza-basalto #6A6860 / linhas de separação: preto #2A2822\n- Pelo do ventre/rosto: marrom-escuro #4A3020\n- Focinho: preto #201810\n- Olhos: âmbar #D49020\nLeitura: perseguidor simples.",
  "lore": "",
  "attack": "atk_bite  ·  Roída Mineral — DebuffStrike DurabilityStress (rói o equipamento)",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1122",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L87",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L197"
  ],
  "original": true,
  "height": 33,
  "band": 1,
  "size": "small"
 },
 {
  "id": "enemy_sulfur_wyrmling",
  "title": "Sulfur Wyrmling",
  "art": "",
  "lore": "Dragon — Medium/Ranged — KiteRanged — cone de sopro sulfúrico — gelo/água — ninhada menor do Cindershard; atirador que mantém distância, líder de mini-ninho.",
  "attack": "atk_spit  ·  Cone Sulfúrico — atk_breath Poison + Burn",
  "note": "Motivacao: ninhada menor do Cindershard; cone de sopro sulfurico aplica Poison+Burn. Razao no pack: atirador que mantem distancia, lider de mini-ninho; guarda o adulto. Fraqueza: gelo/agua fecha o cone e para o voo.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L233",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L307"
  ],
  "original": true,
  "height": 53,
  "band": 4,
  "size": "medium"
 },
 {
  "id": "enemy_thorn_archer",
  "title": "Espinhador Sombrio",
  "art": "Arqueiro magro da floresta subterrânea. Corpo mais delgado que os goblins, talvez elfo distante corrompido ou hobgoblin menor. Arco feito de madeira morta e espinhos entrelaçados — não é um arco bonito, é funcional e sinistro. Olhos amarelos que brilham na escuridão. Pele esverdeada-escura que camufla bem no bioma. Postura de arqueiro: nunca de frente, sempre de perfil ou semi-coberto.\n\nCores:\n- Pele: verde-escuro #304A20\n- Arco: madeira negra #2A1810 com espinhos #4A3020\n- Olhos: amarelo #C0A010\n- Flecha (projétil): espinho marrom-escuro #4A2810",
  "lore": "",
  "attack": "atk_bow (flecha de espinho)  ·  Salva de Espinhos — 3 flechas rápidas (ComboHits ranged) + Bleed 25%",
  "note": "",
  "refs": [
   "docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md#L1339",
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L172",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L213"
  ],
  "original": true,
  "height": 33,
  "band": 2,
  "size": "small"
 },
 {
  "id": "enemy_undead_lich_acolyte",
  "title": "Lich Acolyte",
  "art": "",
  "lore": "Move: CasterKeepAway + invocações Narração: ainda não é um lich — é um estagiário da eternidade. O filactério dele é pequeno, malfeito e escondido na sala, como tudo que é feito com pressa e medo.\nAtaques: Soul Bolt; Raise Bones (3 Shamblers, cd 20s); Death Ward (nega 1 golpe fatal, 1×).\nDefesas: fraco contra Radiant, Silver e Fire; destruir o filactério menor remove o Ward.",
  "attack": "atk_cast  ·  S1 Erguer Ossos — atk_summon 3 Shamblers · S2 Guarda da Morte — atk_buff nega 1 golpe fatal 1×",
  "note": "Miniboss. Raise Bones (3 Shamblers); Death Ward (nega 1 golpe fatal 1x). Fraco Radiant/Silver/Fire; destruir o filacterio menor remove o Ward. Drops: acolyte phylactery shard, grimoire page.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L708",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L333"
  ],
  "original": true,
  "height": 39,
  "band": 5,
  "size": "medium"
 },
 {
  "id": "enemy_undead_shambler",
  "title": "Undead Shambler",
  "art": "",
  "lore": "Move: TankSlowPush 1.7 t/s Narração: mineiros que o frio guardou e algo pior devolveu. Andam para frente porque é a única direção que a morte lhes deixou.\nAtaques: Grasp (Root 0.5s, 20%).\nDefesas: fraco contra Fire, Silver e Radiant; imune a Poison, Bleed e Fear; Ice -50%.\nComportamento: nunca recua, nunca teme; levanta 1× ao chegar a 25% HP — a menos que tenha sido queimado.",
  "attack": "atk_claw  ·  Reerguer — levanta 1× a 25% HP salvo queimado (delta rise-once)",
  "note": "Nunca recua/teme; levanta 1x a 25% HP a menos que queimado. Fraco Fire/Silver/Radiant; imune Poison/Bleed/Fear; Ice -50%. Drops: bone, grave dust.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L397",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L276"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_veilkin_blademaster",
  "title": "Veilkin Blademaster",
  "art": "",
  "lore": "Move: CircleStrafe 4.0 t/s + PhaseShortBlink Narração: o que acontece quando um povo de dançarinos dedica trezentos anos à esgrima e trinta ao desespero. A lâmina dele responde antes da pergunta.\nAtaques: Flurry (4 golpes); Mirror Parry (reflete 1 projétil, cd 9s).\nDefesas: fraco contra AoE e Stagger.\nComportamento: duelista — castiga padrões repetidos do jogador (mesmo golpe 3× = punição).",
  "attack": "atk_slash  ·  S1 Flurry — atk_flurry 4 golpes · S2 Aparar Espelhado — pune o mesmo golpe 3× seguidas (delta riposte)",
  "note": "RENOMEADO para Veilkin. Flurry (4 golpes); Mirror Parry (reflete 1 projetil); duelista - castiga padroes repetidos (mesmo golpe 3x = punicao). Fraco AoE/Stagger. Drops: master blade part, veil cloth x2.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L877",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L362"
  ],
  "original": true,
  "height": 39,
  "band": 7,
  "size": "medium"
 },
 {
  "id": "enemy_veilkin_iceblade",
  "title": "Veilkin Iceblade",
  "art": "",
  "lore": "Humanoid — Medium/Chaser — CircleStrafe — rapieira de geada com ripostes — fogo — duelistas do Véu a serviço do culto frio; flanqueador técnico.",
  "attack": "atk_slash (rapieira)  ·  Riposte de Geada — contra-ataque na janela pós-bloqueio (delta riposte)",
  "note": "Motivacao: duelista do Veu a servico do culto frio; usa ripostes apos bloqueio. Razao no pack: flanqueador tecnico que circula enquanto lider ataca de frente. Fraqueza: fogo cancela riposte window.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L210",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L286"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_veilkin_pyrecaller",
  "title": "Veilkin Pyrecaller",
  "art": "",
  "lore": "Humanoid — Medium/Caster — CasterKeepAway — bola de fogo + chuva de brasas — silêncio/água — culto do Véu de Kaand do fogo; conjurador- líder.",
  "attack": "atk_cast (bola de fogo)  ·  Chuva de Brasas — TelegraphedAoE fire cobrindo a retirada",
  "note": "Motivacao: culto do Veu de Kaand do fogo; convoca brasa para homenagear o deus do conflito. Razao no pack: conjurador-lider; bola de fogo + chuva de brasas cobre a retirada. Fraqueza: silencio/agua cancela o canal de chuva.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L239",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L309"
  ],
  "original": true,
  "height": 39,
  "band": 4,
  "size": "medium"
 },
 {
  "id": "enemy_veilkin_pyromancer",
  "title": "Veilkin Pyromancer",
  "art": "",
  "lore": "Move: CasterKeepAway 2.6 t/s Narração: entre os Veilkin, os que estudaram fogo dizem que apenas \"traduzem\" a caverna. A caverna, aqui, fala alto.\nAtaques: Flame Lance (linha, cast 1.0s); Fire Wall (parede de 3 tiles por 4s, cd 14s).\nDefesas: fraco contra interrupt e Ice.\nComportamento: corta rotas com paredes e recasta por trás delas.",
  "attack": "atk_cast (Lança de Chama, linha)  ·  Muralha de Fogo — hazard em linha 3 tiles/4s (delta hazard-zone)",
  "note": "RENOMEADO para Veilkin. Flame Lance (linha); Fire Wall (3 tiles/4s); corta rotas e recasta atras. Fraco interrupt/Ice. Drops: flame focus part, essence_fire.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L554",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L302"
  ],
  "original": true,
  "height": 39,
  "band": 4,
  "size": "medium"
 },
 {
  "id": "enemy_veilkin_skirmisher",
  "title": "Veilkin Skirmisher",
  "art": "",
  "lore": "Move: CircleStrafe 3.6 t/s Narração: elfos do Véu que seguiram os segredos fundo demais — e agora servem ao que encontraram. Lutam como quem dança uma lembrança.\nAtaques: Twin Blades (combo de 2); Veil Step (blink curto de 2 tiles, cd 7s).\nDefesas: fraco contra Light e Fire; resiste Shadow.\nComportamento: orbita e pica; blinka ao ser focado.",
  "attack": "atk_slash  ·  Passo do Véu — atk_blink 2 tiles ao ser focado",
  "note": "RENOMEADO para Veilkin. Veil Step (blink 2 tiles); orbita e pica; blinka ao ser focado. Fraco Light/Fire; resiste Shadow. Drops: veil cloth, silvered dagger part.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L415",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L278"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_veilkin_voidassassin",
  "title": "Veilkin Void-Assassin",
  "art": "",
  "lore": "Humanoid — Medium/Chaser — PhaseShortBlink — backstab por blink — revelar/AoE — elite do Véu que bebeu o silêncio profundo; assassino que reposiciona, elite de pack.",
  "attack": "atk_slash  ·  Backstab do Silêncio — atk_blink + Silence 2s",
  "note": "Motivacao: elite do Veu que bebeu o silencio profundo; backstab por blink aplica Silence 2s. Razao no pack: assassino que reposiciona via blink; elite de pack. Fraqueza: revelar via AoE/luz bloqueia o blink por 3s.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L279",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L349"
  ],
  "original": true,
  "height": 39,
  "band": 6,
  "size": "medium"
 },
 {
  "id": "enemy_veilkin_witch",
  "title": "Veilkin Witch",
  "art": "",
  "lore": "Move: CasterKeepAway + PhaseShortBlink Narração: uma estudiosa que parou de fazer perguntas porque começou a receber respostas. Suas cópias riem meio segundo atrasadas.\nAtaques: Shadow Volley (3 projéteis); Mirror Veil (2 cópias ilusórias de 1 HP, cd 15s); Hex (dano do jogador -15% por 4s).\nDefesas: frágil quando encontrada. Janela: 2.5s quando o Mirror Veil quebra.",
  "attack": "atk_cast  ·  S1 Véu Espelhado — atk_summon 2 cópias 1 HP (delta decoy) · S2 Hex — DebuffStrike Weakness -15% dano",
  "note": "RENOMEADA para Veilkin. Miniboss. Mirror Veil (2 copias 1HP); Hex (-15% dano jogador); janela 2.5s quando Mirror Veil quebra. Drops: veil grimoire (scrolls Ozzra), essence_ice.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L475",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L291"
  ],
  "original": true,
  "height": 39,
  "band": 3,
  "size": "medium"
 },
 {
  "id": "enemy_verdant_mite",
  "title": "Verdant Mite",
  "art": "",
  "lore": "Move: SwarmErratic 3.6 t/s Narração: um ácaro do tamanho de uma mão, de carapaça coberta de musgo — a mesma praga que rói os celeiros da vila, só que aqui ela tem irmãos. Os fazendeiros juram que eles escutam o farfalhar das sacas de trigo.\nAtaques: Bite (windup 0.3s, dano de contato).\nDefesas: fraco contra Fire e ataques de área; imune a Bleed (não tem sangue que preste).\nComportamento: enxames de 4-8; recua quando isolado; ignora o jogador parado por mais de 3s.",
  "attack": "atk_bite  ·  Frenesi do Enxame — atk_buff +speed quando 3+ vivos",
  "note": "Swarms 4-8; recua isolado; ignora alvo parado >3s. Fraco Fire/AoE; imune Bleed. Drops: chitin, fiber.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L127",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L232"
  ],
  "original": true,
  "height": 25,
  "band": 1,
  "size": "tiny"
 },
 {
  "id": "enemy_void_brood_larva",
  "title": "Void Brood Larva",
  "art": "",
  "lore": "Aberration — Tiny/Swarm — SwarmErratic — mordida corrosiva (durability stress) — radiante — prole do ninho de Veyraath; enxame que desgasta equipamento, cobre emboscadas.",
  "attack": "atk_bite (corrosiva, DurabilityStress)  ·  Frenesi da Prole — atk_buff de enxame",
  "note": "Motivacao: prole do ninho de Veyraath; mordida corrosiva degrada durabilidade do equipamento. Razao no pack: enxame que desgasta equipamento e cobre emboscadas do lider. Fraqueza: radiante apaga o enxame em AoE.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L273",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L347"
  ],
  "original": true,
  "height": 25,
  "band": 6,
  "size": "tiny"
 },
 {
  "id": "enemy_void_herald",
  "title": "Void Herald",
  "art": "",
  "lore": "Move: BossArenaControl + BossPhaseShift Narração: o primeiro nome completo que o Vazio pronuncia no jogo. O Arauto não veio destruir — veio ANUNCIAR, e a mensagem é você quem entrega, sobrevivendo ou não.\nFases: F1 lanças do vazio + Husks; F2 (66%) inverte a arena (ConfusionLite zonal com telegraph claro); F3 (33%) abre fendas (cair = dano + reposição).\nDefesas: fraco contra Radiant e Purify. Drops (first-kill): scroll Purify maior + stabilized blackstone ×3.",
  "attack": "atk_thrust (lanças do vazio)  ·  F1 lanças + Husks atk_summon · F2 (66%) Inversão da Arena — ConfusionLite zonal · F3 (33%) Fendas — hazards de vazio",
  "note": "Boss gate 90. F1 lancas do vazio + Husks; F2 (66%) inverte a arena (ConfusionLite zonal); F3 (33%) abre fendas (cair = dano + reposicao). Fraco Radiant/Purify. Mecanicas = F05 (dormante). Drops first-kill: scroll Purify maior + stabilized blackstone x3.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L929",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L373"
  ],
  "original": true,
  "height": 70,
  "band": 7,
  "size": "huge"
 },
 {
  "id": "enemy_void_husk",
  "title": "Void Husk",
  "art": "",
  "lore": "Move: GroundChase 3.0 t/s Narração: o estágio final do Thrall: a pessoa acabou, sobrou o gesto. Andam em grupos porque a Pedra gosta de coros.\nAtaques: garras; Corruption por proximidade (10%/s adjacente).\nDefesas: fraco contra Radiant; aqui, Purify já não salva ninguém.",
  "attack": "atk_claw  ·  Pulso de Corrupção — atk_nova Corruption (a aura passiva 10%/s adjacente é delta à parte)",
  "note": "Garras; Corruption por proximidade (10%/s adjacente); andam em grupos. Fraco Radiant; aqui Purify ja nao salva ninguem. Drops: blackstone shards.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L869",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L361"
  ],
  "original": true,
  "height": 39,
  "band": 7,
  "size": "medium"
 },
 {
  "id": "enemy_void_spitter",
  "title": "Cuspidor do Vazio",
  "art": "Silhueta: aberração baixa e inchada, boca vertical grande, glândulas que incham antes do cuspe.\nCores: roxo-escuro, preto, bile ácida violeta na garganta (brilha no windup).\nAnimações: idle pulsante, inflar garganta, cuspir projétil, recuar.\nLeitura: artilheiro estacionário.",
  "lore": "",
  "attack": "atk_spit (glóbulo do vazio)  ·  Salva Corrosiva — 3 cuspes em leque + DurabilityStress",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L425",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L178"
  ],
  "original": true,
  "height": 33,
  "band": 6,
  "size": "small"
 },
 {
  "id": "enemy_void_tendril_watcher",
  "title": "Void Tendril Watcher",
  "art": "",
  "lore": "Aberration — Huge/Control — ProtectAnchor — feixe-olho + campo de tentáculos — só radiante (purify falha) — fragmento do olhar de Veyraath; âncora-controlador de câmara.",
  "attack": "atk_whip (tentáculo)  ·  Feixe-Olho — atk_cast beam do olho central",
  "note": "Motivacao: fragmento do olhar de Veyraath; feixe-olho e campo de tentaculos protegem o ponto de ancora. Razao no pack: ancora-controlador de camara; so radiante puro faz dano real (purify falha neste). Fraqueza: radiante concentrado no olho central (CoreExposed) por 2s.",
  "refs": [
   ".specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md#L296",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L366"
  ],
  "original": true,
  "height": 70,
  "band": 7,
  "size": "huge"
 },
 {
  "id": "enemy_void_tick",
  "title": "Carrapato do Vazio",
  "art": "Silhueta: parasita minúsculo, carapaça negra com fissura roxa no dorso, patas rápidas.\nCores: preto-vazio, veios roxos, brilho mínimo nos olhos.\nAnimações: correr, saltar e grudar, drenar, estourar ao morrer.\nLeitura: swarm frágil que adere.",
  "lore": "",
  "attack": "atk_bite (mordida corrosiva)  ·  Sanguessuga do Vazio — DebuffStrike DurabilityStress + rouba 10 stamina",
  "note": "",
  "refs": [
   "docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md#L431",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L179"
  ],
  "original": true,
  "height": 25,
  "band": 6,
  "size": "tiny"
 },
 {
  "id": "enemy_whisper_of_veyraath",
  "title": "Whisper of Veyraath",
  "art": "",
  "lore": "Move: CasterKeepAway 2.8 t/s Narração: não é uma criatura — é um lugar onde o som desiste. O nome verdadeiro disso aparece em pedaços, run após run, e nenhum pedaço melhora a noite de sono. *(Lore da Pedra Negra revelada aos poucos — decisão Q1.4.)*\nAtaques: Unmaking Bolt (DurabilityStress 20%); Litany of Silence (cone, cast 1.3s — silencia skills por 2s).\nDefesas: fraco contra Radiant e interrupt.\nComportamento: ouvi-lo sussurrar por 10s acumulados aplica Fear automático — mate rápido ou afaste-se.",
  "attack": "atk_cast (Raio do Desfazer, DurabilityStress 20%)  ·  Litania do Silêncio — atk_scream silencia skills 2s (delta silence)",
  "note": "Unmaking Bolt (DurabilityStress 20%); Litany of Silence (silencia skills 2s); ouvi-lo 10s acumulados aplica Fear automatico. Fraco Radiant/interrupt. Lore da Pedra Negra (Q1.4). Drops: void ichor, essence_void.",
  "refs": [
   "docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md#L802",
   "docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md#L346"
  ],
  "original": true,
  "height": 39,
  "band": 6,
  "size": "medium"
 }
];
