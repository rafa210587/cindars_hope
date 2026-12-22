# Primeira derrota no andar 95

O registro da incursão 159 mostra o último shambler atingindo 143 ms antes do retorno do montante. A regra do bando previa 380 ms entre contatos anunciados por atacantes distintos. O escalonamento reservava o primeiro corte do cavaleiro. Outro inimigo podia anunciar seu ataque sobre o segundo corte antes que esse retorno aparecesse como uma ação pendente.

| Tempo desde o primeiro impacto do trecho | Ataque registrado | Perda de PV | PV restantes |
|---:|---|---:|---:|
| 0,000 s | Especial do shambler | 9 | 73 |
| 0,450 s | Corte do Voidknight e2 | 15 | 58 |
| 0,901 s | Primeiro corte do montante do Voidknight e3 | 41 | 17 |
| 1,350 s | Especial de outro shambler | 9 | 8 |
| 1,493 s | Retorno do montante de e3 | 8 | 0 |

A personagem permaneceu na mesma posição durante esse trecho. O vigor variou de 1,77 a 4,75. A telemetria da campanha registra os impactos, a posição e a contagem de preparações. O arquivo não grava o instante de cada aviso individual.

## Reprodução da falha

O ensaio parte do save final da R27, que contém o mesmo andar e os mesmos IDs de cavaleiro. A montagem posiciona dois cavaleiros e um shambler invocado no ponto da queda, com 82 PV e 1,46 de vigor para o jogador. Um dos cavaleiros fica em espera para conservar a condição de bando com três presentes. O shambler recebe sua vez depois que o montante já começou a preparação. É uma reprodução controlada da disputa de horários: os outros oito inimigos próximos da campanha não fazem parte desse duelo.

| Passo da simulação | Impactos antes | Impactos depois | Intervalo mínimo shambler–montante depois |
|---|---|---|---:|
| 25 ms | Montante 0,900 s · shambler 1,300 s · retorno 1,375 s | Montante 0,900 s · retorno 1,375 s · shambler 1,800 s | 425 ms |
| 150 ms | Montante 1,050 s · shambler e retorno juntos em 1,650 s | Montante 1,050 s · retorno 1,650 s · shambler 2,250 s | 600 ms |

O escalonamento agora considera os cortes restantes da sequência antes de liberar um aviso novo. Também trata o caso inverso, quando uma nova sequência de cortes se aproxima de um contato já anunciado. O retorno conserva seu ritmo e a simulação reserva margem para o passo que entrega o contato. Os valores dos três impactos se mantiveram em 41, 18 e 9 PV. Parada, a personagem terminou com 14 PV; caminhar para cima logo após o aviso preservou os 82 PV. Erguer a guarda imediatamente no controle de baixo vigor terminou com 14 PV. A saída a pé foi testada nessa montagem específica.

Os arquivos `antes.json`, `depois.json` e `chromium.json` contêm os avisos, contatos, perdas, estado final e comandos. O teste das sequências antigas de bando continua cobrindo a reabertura entre dois avisos.
