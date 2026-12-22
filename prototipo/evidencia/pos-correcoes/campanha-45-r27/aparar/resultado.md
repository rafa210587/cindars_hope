# Veilkin Blademaster no andar 92

O catálogo de ataques descreve uma punição ao terceiro golpe idêntico. O bestiário também pede a reflexão de um projétil a cada nove segundos. O protótipo executava o corte básico e a Flurry de três contatos. Não havia memória dos golpes recebidos nem devolução de projétil.

O duelista agora reconhece contatos por arma e estilo, ergue a lâmina após dois golpes iguais e apara o terceiro. A cruz branca aparece sobre a lâmina, seguida pelo corte rápido na direção anunciada. A preparação dura os mesmos 0,4 s do corte básico autorado e a execução visual dura 0,2 s. Um ataque no ar preserva a contagem. Um ataque diferente muda o padrão. Uma Nova de Gelo alcança o duelista mesmo com a defesa preparada. Quando o inimigo está atordoado por quebra de postura, não consegue aparar.

A reflexão devolve um projétil pela trajetória anunciada e preserva seu elemento. Durante os nove segundos de recarga, a próxima flecha atravessa a defesa. A Flurry alcança 35,2 px à frente do espadachim e compromete sua direção até o quarto corte. Sequências em andamento de saves anteriores preservam os contatos já marcados.

## Duelo controlado

Os ensaios usaram uma cópia do primeiro checkpoint do 92, com personagem de nível 67. O primeiro Veilkin foi isolado para atribuir os impactos. A posição inicial da personagem ficou a 22 px para a adaga de cobre e a 80 px para o arco básico. Ambos pertenciam à personagem. Os PV iniciais eram 139 para a personagem e 130 para o duelista. Somente o controle da magia de área recebeu 100 de mana para permitir a conjuração.

| Entrada | Resultado observado |
|---|---|
| Três leves com a adaga | 31, 31 e 0 de dano. O duelista ficou com 68 PV e a resposta tirou 38 dos 139 PV da personagem equipada. |
| Leve, pesado, leve | 31, 55 e 44 de dano. O terceiro golpe derrotou o duelista. |
| Terceiro leve seguido de guarda perfeita ou esquiva | O terceiro golpe foi aparado. A resposta causou 0 PV nas duas tentativas. |
| Flecha refletida | O impacto na personagem tirou 20 PV. Com guarda frontal, tirou 6 PV. Com esquiva, 0 PV. |
| Outra flecha durante a recarga | Causou 42 PV ao duelista. Após nove segundos, ele conseguiu devolver novamente. |
| Flurry em contato | Quatro perdas reais de 1 PV em 0,65, 0,97, 1,30 e 1,62 s, com a armadura do checkpoint. |
| Guarda ou saída após o primeiro corte | A guarda perfeita anulou o segundo contato. A esquiva lateral deixou passar os três seguintes. |

Os valores da tabela vêm dos impactos atribuídos ao ataque. O checkpoint ainda executava efeitos ambientais, por isso a perda total de PV de algumas tentativas foi ligeiramente maior. A armadura reduziu cada corte da Flurry a 1 PV nesta ficha. O contragolpe após o terceiro leve usa o dano físico autorado da lâmina, o acréscimo pelo andar e o multiplicador 1,05 já usado pelo Combo do Montante. Com a armadura bromeciana, ele causou 38 PV (27,3% dos PV iniciais). Retirar somente a armadura aumentou a perda para 57 PV. Erguer a guarda logo no início reduziu a perda para 11 PV e acertar a janela de guarda perfeita ou esquiva a reduziu a zero.

O JSON contém dezoito cenários executados no Chromium. As imagens mostram a leitura do segundo toque e a preparação do terceiro. O disparo pela tecla X após restaurar a leitura de dois golpes também foi validado no jogo. O relógio foi pausado durante a segunda captura para registrar a pose de 0,4 s. Os ensaios usam tempo independente da campanha.

## Antes e depois da riposta pesada

| Resposta ao terceiro toque | Antes | Depois |
|---|---:|---:|
| Receber o contragolpe com armadura bromeciana | 1 PV | 38 PV |
| Guarda perfeita de frente | 0 PV | 0 PV |
| Esquiva lateral | 0 PV | 0 PV |
| Preparação da riposta | 0,20 s | 0,40 s |

Os dois arquivos de duelos no Chromium preservam os resultados anteriores e posteriores. O controle adicional sem a peça de armadura perdeu 57 PV. A guarda frontal antecipada perdeu 11 PV. A preparação usa o tempo do ataque básico da espécie e preserva a execução rápida da lâmina. Sequências antigas já comprometidas com 0,20 s preservam a força que tinham no save.

Em uma tela emulada de 844 × 390, os botões Atacar e Guarda receberam eventos de toque. O contragolpe foi aparado. O instante do toque e o do impacto estão em `guarda-touch.json`. O combate compara a janela de guarda com o instante anunciado da riposta, inclusive quando o avanço de uma atualização ultrapassa esse instante. Erguer a guarda depois do impacto custou os mesmos 38 PV. A emulação mede a resposta do jogo, e não a reação de uma pessoa no aparelho.