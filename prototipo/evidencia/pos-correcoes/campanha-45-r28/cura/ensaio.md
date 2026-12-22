# Intervalo de cura contra o guardião do andar 80

Aumentar o intervalo de cura para quatro segundos encurtou uma das quatro lutas controladas. Oito segundos encurtaram três. Na quarta sequência, a maga caminhou, só precisou da primeira poção aos 25,35 s e aguentou 202,95 s sob as três regras. Nenhuma das sequências derrotou o chefe.

## Resultados

Todas as linhas começam com 146 PV, 101 de mana, 40 de barreira e doze poções. O guardião inicia com 594 PV restantes. Cada poção recuperou 53 PV. A barreira inicial absorveu 40 de dano em todos os casos. A coluna de dano recebido soma os PV efetivamente perdidos após a mitigação, incluindo efeitos do andar. O JSON mantém também os eventos de impacto e desvio que chegaram à personagem.

| Movimento | Intervalo entre comandos ofensivos | Intervalo de cura | Sobrevivência | Poções | Cura total | PV perdidos | Dano ao guardião | PV finais do guardião |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Parada | 0,15 s | Livre | 67,05 s | 12 | 636 | 782 | 158 | 436 |
| Parada | 0,15 s | 4 s | 67,05 s | 12 | 636 | 782 | 158 | 436 |
| Parada | 0,15 s | 8 s | 10,05 s | 1 | 53 | 199 | 123 | 471 |
| Parada | 0,30 s | Livre | 61,95 s | 12 | 636 | 782 | 228 | 366 |
| Parada | 0,30 s | 4 s | 10,95 s | 2 | 106 | 252 | 123 | 471 |
| Parada | 0,30 s | 8 s | 9,45 s | 1 | 53 | 199 | 123 | 471 |
| Andando | 0,15 s | Livre | 121,50 s | 12 | 636 | 782 | 123 | 471 |
| Andando | 0,15 s | 4 s | 121,50 s | 12 | 636 | 782 | 123 | 471 |
| Andando | 0,15 s | 8 s | 31,95 s | 2 | 106 | 252 | 123 | 471 |
| Andando | 0,30 s | Livre | 202,95 s | 12 | 636 | 782 | 291 | 303 |
| Andando | 0,30 s | 4 s | 202,95 s | 12 | 636 | 782 | 291 | 303 |
| Andando | 0,30 s | 8 s | 202,95 s | 12 | 636 | 782 | 291 | 303 |

## Como reproduzir

O checkpoint da R25 tem SHA-256 `2b71476e6e2d2eaa96a3016fb51b6bbade0509cd0091dd619904d8696336ac6e`. A maga está no nível 66, com robe e cajado meteóricos, na incursão 147 de semente 1492271417. O ensaio restaura todo o andar, inclusive o grupo e as posições do save.

Execute `PROTO_CURA_R28=1` pelo runner de navegador. O ensaio roda o motor no Chromium em passos controlados de 0,15 s. Grava a sequência de direções e ataques produzida com cura livre para cada combinação de movimento e cadência. Cada variante recebe exatamente a mesma sequência até o último passo em que permanece viva. O piloto móvel usa a velocidade, a colisão, os gatilhos e as habilidades do jogo. Essa execução acelerada não mede latência de teclado, tela ou toque. O piloto tenta o atalho de poção ao chegar a 85 PV ou menos e aplica o intervalo apenas depois de uma dose consumida. Não há edição de cooldown no jogo.

Cada uma das doze condições foi executada duas vezes, com igualdade verificada para todo o registro, incluindo movimentos, impactos e consumos. Os quatro arquivos `entradas-*.json` preservam os comandos. O `resultado.json` registra o hash da sequência usada em cada linha, os segundos de cada dose e o estado final. São quatro sequências de uma mesma luta, com repetição determinística. O tempo simulado fica fora da campanha oficial.
