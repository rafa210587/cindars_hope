# O alcance do montante

O Ninrorin do andar 86 usava o kit do Veilkin Void-Knight. Na prova isolada, o mesmo ataque dava três cortes e três aplicações de corrupção ao jogador parado, ao jogador que recuava para 64 px e ao que passava para trás do atacante. A ficha de combate descreve um combo de dois cortes. [Catálogo](../../../../../docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md) · [Resultados anteriores](antes.json)

Agora os dois cortes atravessam o semicírculo frontal de 1,1 tile (35,2 px). O cavaleiro firma os pés durante 0,85 s e executa o corte de volta 0,45 s depois. Ambos seguem a direção mostrada na preparação. Sair do arco entre os cortes evita o segundo impacto e a corrupção. A guarda frontal amortece os dois.

| Resposta no teste isolado do andar 88, a partir de 100 PV | Dano recebido | Corrupção |
|---|---:|---:|
| Permanecer à frente | 51 + 28 | 1 |
| Manter a guarda de frente | 26 + 14 | 1 |
| Manter a guarda de costas | 51 + 28 | 1 |
| Passar para trás do cavaleiro entre os cortes | 51 | 0 |
| Recuar para 64 px antes do primeiro corte | 0 | 0 |

No Chromium, duas cópias do mesmo personagem começaram com 82 PV, a 30 px do mesmo Ninrorin do andar 86. O ensaio isolou esse inimigo e selecionou a vez do combo. Com o equipamento da campanha, ficar parado custou 39 + 17 PV. Caminhar para trás durante a preparação conservou os 82 PV. [Vídeo para celular](combo-do-montante.mp4) · [Percursos](navegador.json) · [Regressão dos dois cavaleiros](depois.json)
