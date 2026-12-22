# Dois encontros comuns no andar 18

O mesmo personagem de nível 13 usou espada de ferro na incursão 5. Cada par carregou duas cópias idênticas de um save orgânico, na mesma posição e com os mesmos inimigos vivos. O controle parado repetiu o ataque básico. O controle combinado também tentou guarda, disparo mágico, habilidade e recuo conforme ameaça e recursos. Ambos jogaram pelo teclado do navegador e terminaram no último abate ou na derrota, sem usar poções.

| Ponto de partida | Controle | Inimigos abatidos | PV inicial → final | Dano recebido | Tempo de jogo |
|---|---|---:|---:|---:|---:|
| Seis orcs, 7 de vigor | [Parado](bando-esgotado-parado.json) | 6/6 | 59 → 4 | 55 | 24,68 s |
| Seis orcs, 7 de vigor | [Combinado](bando-esgotado-normal.json) | 2/6 | 59 → 0, derrota | 59 | 27,64 s |
| Quatro amálgamas de esporos, 100 de vigor | [Parado](bando-descansado-parado.json) | 4/4 | 100 → 100 | 0 | 2,46 s |
| Quatro amálgamas de esporos, 100 de vigor | [Combinado](bando-descansado-normal.json) | 4/4 | 100 → 100 | 0 | 1,71 s |

O primeiro encontro veio do encerramento da campanha original. Os seis orcs já estavam feridos, entre 1 e 41 PV. O segundo ponto foi alcançado voltando à superfície, dormindo e caminhando desde a reentrada até o bando na mesma incursão. Três amálgamas tinham 44 PV cada, outra tinha 8 PV e uma quinta já estava morta antes de salvar. Os dois pares começaram com a posição e os PV dos alvos registrados antes do primeiro tick. As amostras de proximidade durante o combate não registraram inimigos visíveis de outros bandos a menos de 140 pixels. [Save após o descanso](bando-descansado-save.json)

Um personagem descansado pôde ficar imóvel e eliminar os quatro amálgamas com seis comandos de ataque, sem sofrer dano. Contra os orcs, a derrota ocorreu justamente no controle que tentou defender e recuar com pouco vigor. Esses casos confirmam tanto um encontro fácil quanto um encontro perigoso no mesmo andar. Mudaram o bando, a posição, a vida das criaturas e os recursos entre os pares. A amostra não determina quanto dessa diferença se deve ao descanso, nem uma taxa geral de derrota.

### Por que os amálgamas não acertaram

Na repetição com ataque parado, os quatro começaram entre 76 e 127 px do personagem. O alcance para preparar contato é 48,64 px. Três morreram ainda a 50, 60 e 76 px. O quarto chegou a 45 px no fim da aproximação e morreu antes de iniciar a preparação. O combate durou 2,43 s e nenhum dos quatro chegou a telegrafar. A ficha da espécie prevê avanço lento e seu especial de lentidão também exige contato. [Registro de distâncias por inimigo](bando-descansado-diagnostico-parado.json)

No mesmo save, deixando o jogador imóvel e sem apertar ataque, a primeira amálgama começou a preparar o especial a 46 px, aos 1,15 s. A lentidão entrou aos 1,75 s. Em 10,15 s, o bando alternou ataques de contato e especiais e tirou 8 PV. O caso observado decorre da aproximação e da velocidade com que os golpes da espada eliminam os alvos. A verificação preservou alcance, antecipação e vida da espécie. [Controle sem ataque](bando-descansado-observar.json)
