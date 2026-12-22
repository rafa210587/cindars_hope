# Rodada 25 · alcance da espada e do arco no Guardião Dracônico

No andar 70, a espada de aço alcança 40 px. O arco meteórico alcança 208 px nas duas formações testadas. Recuar com a esquiva podia afastar a espada por **0,78 a 2,87 segundos** até o próximo contato. O arco conservou o alvo em alcance durante todas as esquivas observadas na primeira versão do encontro.

Usamos quatro combinações de arma e formação, com duas tentativas de cada antes da mudança de fases. O alvo foi o Guardião Dracônico de 570 PV, na incursão 128, com 57 inimigos no mapa. Comparamos as posições e os PV de todo o grupo ao entrar. Todas as tentativas começaram a 92 px, com o mesmo robe, anel e amuleto, 100 PV, 100 de vigor, 140 de mana, 31 pontos investidos em Força e 32 em Destreza. O especialista em espada tinha 19 patentes corpo a corpo e 4 de arco. O arqueiro tinha 19 de arco e 4 corpo a corpo. O combate usou ataque leve, guarda, esquiva e aproximação, sem consumíveis ou magias. A bancada recolocou o personagem no mesmo ponto antes de cada combate.

## Encontro anterior à correção das fases

Cada intervalo abaixo abrange as duas tentativas daquela combinação. Estimamos o tempo em alcance a partir das posições a cada atualização de combate e nas entradas de ataque e esquiva. O tempo entre acertos inclui recargas, deslocamento, vigor e ações defensivas. É possível atingir menos vezes mesmo com recarga curta.

| Formação | Arma | Tempo em alcance | Acertos | Dano ao guardião | Intervalo médio entre acertos | Vitórias |
|---|---|---:|---:|---:|---:|---:|
| Espada | Espada | 60–72% | 5–5 | 417–417 | 1,16–1,50 s | 0/2 |
| Espada | Arco | 100% | 6–6 | 468–468 | 0,96–1,94 s | 0/2 |
| Arco | Espada | 76–84% | 7–8 | 562–570 | 0,58–0,77 s | 1/2 |
| Arco | Arco | 97–100% | 6–8 | 488–570 | 0,81–0,93 s | 1/2 |

No confronto em que ambas as armas venceram, a espada alcançou o abate em 5,96 s e o arco em 5,81 s, contados desde a observação inicial. Com o especialista em espada, houve uma tentativa em que o arco acertou a intervalos maiores do que os da espada apesar da vantagem de alcance. Estas cópias não reproduziram o intervalo de 145,67 s visto na campanha anterior. O alcance cria um custo mensurável de reaproximação, mas a duração daquela luta não é uma medida isolada de poder da arma. [Primeira execução](matriz-medidas.json) · [Segunda execução](repeticao-medidas.json)

## Força, Destreza e o dano do arco

A FASE9E descreve o ataque à distância como base mais Destreza. A FASE9I preserva Destreza como atributo de arco. O contrato posterior Fable 02 exige que o ataque derivado de Força aumente o dano de qualquer arma e inclui o serviço de arco no item T005. Fable 03 acrescenta os pesos do próprio asset e Fable 48 mantém os derivados ao somar a munição. O Unity calcula o arco com o ataque derivado, o bônus ponderado da arma e a flecha. O asset meteórico usa 0,7 de Destreza e 0,2 de Fôlego. A ficha web e o combate obedecem à combinação desses contratos. [Fable 02](../../../../../.specs/implementados/spec_fable_02_combat_weapon_actions_derived_stats_runtime.md) · [Fable 03](../../../../../.specs/implementados/spec_fable_03_equipment_mechanical_baselines_runtime.md) · [Fable 48](../../../../../.specs/implementados/spec_fable_48_bow_ammo_elemental_arrows_runtime.md) · [Cálculo Unity](../../../../../Assets/_Game/Scripts/Combat/PlayerCombatStatsProvider.cs)

| Investimento isolado | Espada, ficha | Impacto anterior / com escudo | Arco, ficha | Impacto anterior / com escudo |
|---|---:|---:|---:|---:|
| Nenhum | 21 | 19 / 8 | 25 | 23 / 9 |
| 32 em Força | 72 | 70 / 31 | 57 | 55 / 24 |
| 32 em Destreza | 30 | 28 / 12 | 47 | 45 / 19 |
| 32 em Fôlego | 21 | 19 / 8 | 31 | 29 / 12 |

O ataque de controle atingiu o mesmo guardião com a mesma sequência de crítico. Para o arco meteórico, 32 pontos em Força renderam 10 de dano bruto a mais por flecha que 32 pontos em Destreza. Na abertura, a diferença efetiva foi de 5 após a correção do escudo. Alterar a diferença de potência bruta exige decidir se a especialização em Destreza deve superar o ataque físico comum neste arco. [Oito controles com escudo](atributos-isolados.json)

## Duas correções na esquiva

- Uma esquiva podia atravessar uma armadilha e sair pelo outro lado deixando-a armada, pois a atualização seguinte só via o ponto de chegada. Agora o movimento testa o segmento percorrido. Em uma armadilha gerada no andar 70, o personagem atravessou o gatilho com 100 PV, gastou 6 de vigor, ativou o mecanismo durante sua janela de evasão e confirmou a armadilha desarmada após reabrir o save. [Prova no Chromium](gatilho-navegador.json)
- Com Sinal de Retirada ativo, a ficha podia anunciar custo 6 e debitar 4,2 ao passar pelo lado de um inimigo e terminar de costas para ele. O custo agora é calculado na posição inicial. A esquiva ao lado da armadilha preserva o gatilho e a recarga. [Falhas reproduzidas](esquiva-antes.txt) · [Nove verificações após a correção](esquiva-depois.txt)

## Guardião com estocada, mudança de postura e filhotes

Repetimos as oito tentativas com a ponta da lança de 32 px e a faixa lateral de 14 px. Todas alcançaram a terceira fase. Em cinco delas o guardião teve tempo de concluir o Chamado dos Filhotes. A distância inicial e a composição do grupo foram as mesmas do controle anterior. [Execução final](estocada-final-medidas.json) · [Repetição independente](estocada-confirmacao-medidas.json)

| Formação e arma | Alcance ao longo da luta | Tempo médio entre acertos | Resultado das duas tentativas |
|---|---:|---:|---|
| Especialista em espada empunhando espada | 78–86% | 0,57–0,65 s | Vitória em 5,17 s com 77 PV. Derrota em 7,29 s com 43 PV restantes no guardião |
| Especialista em espada empunhando arco | 100% | 0,98–1,08 s | Derrotas em 7,21 e 5,66 s. Guardião com 49 e 153 PV |
| Especialista em arco empunhando espada | 73–76% | 0,60 s | Vitórias em 4,95 e 4,94 s, ambas com 82 PV |
| Especialista em arco empunhando arco | 98–100% | 0,75–0,79 s | Derrota em 7,05 s com 11 PV restantes no guardião. Vitória em 6,16 s com 7 PV |

A estocada também aproximou o guardião do espadachim. Após a esquiva de recuo, o alvo voltou ao alcance da espada em 0,16–0,45 s; o arco continuou em alcance. Entre as oito tentativas finais, a espada venceu três de quatro e o arco uma de quatro. A amostra descreve este encontro, com uma única semente, uma aproximação de 92 px e os mesmos ataques leves.

Na demonstração, o herói parado recebeu **55 de dano da estocada**. Na segunda tomada, a esquiva para o lado saiu da faixa. A estocada terminou sem impacto no herói. Os demais inimigos da sala continuaram ativos. Gravado em tempo real, com legendas em português. O MP4 H.264 Baseline tem 5,04 s, 720 × 618, 24 quadros/s e 652.254 bytes. A decodificação integral confirmou 121 quadros. [Assistir ao vídeo](estocada-do-guardiao.mp4) · [Imagem da estocada](estocada-cartaz.webp) · [Impactos e entradas das tomadas](tomadas.json)

A suíte integrada do protótipo completou 573 testes com sucesso após a atualização. [Saída da suíte](suite-prototipo.txt)

## Magia contínua ou resposta à estocada

As quatro tentativas começaram a partir do mesmo save de maga da R24, a 92 px do mesmo guardião e do mesmo grupo. A ficha tinha 19 patentes mágicas, 63 pontos investidos em Inteligência, cajado meteórico, 100 PV e 140 mana. Barreira Arcana estava preparada em todas. Os atalhos ofensivos eram Fagulha Ígnea, Corrente Relâmpago e Nuvem Tóxica. O controle contínuo usou essas três assim que disponíveis, mantendo a posição. A segunda tática conjurou barreira, esquivou lateralmente diante do sinal do guardião e usou a mesma ordem ofensiva quando a defesa dele abriu. Ambas usaram teclas do jogo.

| Tática e tentativa | Conjurações pagas | Mana gasta / final | Dano ao chefe | PV finais da maga / chefe | Tempo |
|---|---:|---:|---:|---:|---:|
| Contínua 1 | 4 | 64 / 90 | 132 | 0 / 438 | 5,78 s |
| Contínua 2 | 4 | 64 / 90 | 132 | 0 / 438 | 5,81 s |
| Barreira e abertura 1 | 9 | 150 / 17 | 570 | 18 / 0 | 11,70 s |
| Barreira e abertura 2 | 8 | 141 / 46 | 341 | 0 / 229 | 10,18 s |

Fagulha custou 11 mana e causou 39 no escudo, contra 115 na abertura. Corrente custou 22 e passou de 38 para 113; a Nuvem custou 20 e somou 11 nos controles, contra 107 nos pulsos da primeira nuvem de cada tentativa tática. A Barreira consumiu 22 e as esquivas consumiram vigor. A coluna de mana gasta soma os débitos no momento de conjurar; a mana final também reflete a recuperação durante a luta.

Cada controle parado recebeu 55 da estocada. As duas tentativas laterais evitaram esse impacto, mas só uma terminou em vitória. Na derrota, as últimas Fagulhas e a última Corrente atingiram outros inimigos, e os acompanhantes cercaram a maga. O histórico conserva o alvo, a mana, o dano imediato e os pulsos de cada conjuração. [Medições por conjuração](maga-medidas.json) · [Eventos das quatro tentativas](maga.json)
