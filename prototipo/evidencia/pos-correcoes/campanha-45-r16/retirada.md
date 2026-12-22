# Retirada, poção e resgate no andar 95

Partida final R15 copiada para o slot de testes do Chromium. Na data 706, o personagem guardou o núcleo de guardião, comprou duas poções por 80 moedas e tomou a primeira na cidade. Entrou com 59 PV e 4.340 moedas. A trilha de combate encontrou uma criatura e o primeiro dano deixou 56 PV. A partir desse instante, retomamos três cópias do mesmo estado. Cada ação da campanha foi acionada pela interface.

| Escolha | Resultado observado depois da correção |
|---|---|
| Mapa → Fazenda | O personagem continuou no andar com uma criatura a 36 px. Chegou à escada com 42 PV. O botão de superfície o levou à fazenda por zero moedas. Dormir avançou um dia e recuperou 100 PV. |
| Poção | 56 → 91 PV sem abandonar o andar ou avançar o dia. Uma unidade de 40 moedas consumida. A recarga conservou 91 PV e a pilha vazia. |
| KO e Anya | Carteira zerou. O corpo conteve as 4.340 moedas e 36 tipos de itens. O personagem acordou na cidade com 100 PV. A incursão passou de 24 para 25 e manteve 22 marcos. A recuperação na fonte devolveu 4.290 moedas, eliminou o corpo e persistiu após recarga. |

Antes da correção, o mesmo clique transferia o personagem para a fazenda no instante do primeiro dano, com uma criatura a 39 px. O percurso custava zero PV. A FASE9J, D9 e §12, exige sair por um ponto de saída ou um item de retorno. O comando do mapa agora encontra o caminho até a escada já presente no andar e a interação exige proximidade. O teste de domínio também rejeita a saída remota pelo comando da escada. Na revisita ao andar 95, o layout, as nove mortes e os 517 PV de ferimentos dos inimigos vivos foram preservados.

O resgate por 50 custa dez moedas além de uma poção e recomeça a incursão. O preço representa 1,15% da carteira nesse save de fim de jogo. O ensaio não estabelece o impacto em personagens de nível baixo. A pedra de retorno sugerida na FASE9J não consta no catálogo web consultado. Esta correção exercitou a saída física existente.

Evidências de Chromium em `recuo-antes.json` e `recuo.json`. O teste de regressão de saída e banho está em `testes/recuo-estalagem.test.cjs`. A suíte web passou em 388 de 388 testes na revisão registrada em `regressao-recuo.txt`.
