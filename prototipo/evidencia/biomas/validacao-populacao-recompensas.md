# Encontros e recompensas na caverna

## Travessia com os bandos

Repetimos no Chromium a jornada da semente 713 a partir do save da fazenda depois da compra na feira. O personagem usou a rotina da gravação, com espada inicial, projétil arcano e cura menor abaixo de 74 PV. Entrou nos andares 1–5 com **100, 94, 43, 40 e 86 PV**, respectivamente. A gravação anterior terminava com 94 PV. A recuperação no último trecho mostra por que vale observar também os pontos intermediários.

Criaturas com ataques de contato agora se aproximam para golpear mesmo quando seu padrão de movimento é circular à distância. Perseguidores em bando conseguem alcançar o jogador. Os ataques causam mais dano e as criaturas comuns recém-geradas resistem mais aos primeiros golpes. O jogador reduz o passo brevemente ao golpear ou conjurar e pode esquivar durante o aviso.

No [simulador de travessias](../../ferramentas/caverna/comparar-travessias.cjs), a opção `--inicio` cobre os andares 1–4 nas sementes 45, 46 e 713. O arqueiro na rota direta recebeu em média 21,7 PV de dano acumulado por andar e precisou de três curas no total. Reagir aos avisos com guarda reduziu a média a 7,8 PV e dispensou as curas nas mesmas 12 travessias.

## Segunda rodada de balanceamento

A curva atual quase dobra a população da primeira rodada descrita abaixo. Nas mesmas 2.424 plantas (sementes 1–24 em cada andar), o primeiro andar passou a ter 30–33 criaturas, o andar 20 teve 43–45 e o 99 teve 61–70. Em uma das plantas, o espaço de combate disponível limitou o elenco antes de alcançar o orçamento. As escadas, os refúgios e a reserva dos chefes têm prioridade.

Na comparação com a primeira rodada, usando as mesmas três sementes, equipamento e destinos do simulador, o arqueiro encontrou em média 23,3 criaturas distintas na rota direta (antes 9,4) e 25,7 na rota do baú (antes 12,2), dentro do mesmo raio de medição de 256 px. A IA agora pode reagir a 384 px com visão e atualizar cinco oponentes na Pedra ou seis depois dela. Na rota do baú com arco automático, o dano somado nas 27 tentativas foi de 84 PV, ante zero. O arqueiro chegou às 27 descidas e abriu os 27 baús. Sem atirar, houve dez derrotas na rota do baú, ante cinco. Essa medição compara travessias até a escada e exclui a exigência de vencer o chefe para descer.

## Primeira rodada

As primeiras visitas dos andares 1 a 101 usaram a área alcançável e o percurso entre escadas para calcular o elenco. Em 24 sementes por andar, as 2.424 plantas tinham percurso entre os patamares e a quantidade de criaturas coincidiu com o orçamento. No andar 1 apareceram 15–16 criaturas, no 99 apareceram 31–36 e no 101 apareceram 14–17, incluindo os dois guardiões selados.

Na posição inicial, as duas tocas de Fogo e Abismo ficaram fora de visão uma da outra nas 720 plantas desses biomas. No Gelo, houve uma criatura a até 241 pixels do acesso ao lago nas 360 plantas. No Portão e no Arquivo, a menor distância entre chefe e escolta foi de 316 pixels.

## O que muda ao buscar o baú

O grau de risco considera o afastamento da rota principal e os vigias posicionados com visão do baú. A geração atribuiu 198 baús de risco baixo, 914 de médio e 1.312 de alto. A guarda efetiva é verificada ao abrir. O jogador pode derrotar o vigia, atraí-lo para além de 256 pixels do baú ou fazê-lo perder a linha de visão.

O baú entrega duas pedras e de 10 a 23 moedas antes dos bônus de equipamento. Entrega também uma amostra do melhor minério local compatível com a picareta, ou duas se o risco for alto. Quando a ferramenta ainda não alcança nenhum minério local, as amostras são de pedra. O mapa mostra o rendimento garantido. O baú registra um único resgate por andar e expedição.

## Travessias antes e depois

Foram 27 trajetos por estratégia e versão, combinando três sementes (45, 46 e 713) com o primeiro andar de cada um dos nove biomas. Cada par usou o mesmo arco de aço, 80 de durabilidade, cura menor e nível igual ao andar até o limite 100. O personagem tentou curar abaixo de 65 PV. A rota direta atirou em movimento. No ramal, uma estratégia correu sem atirar e a outra atirou durante o trajeto, podendo insistir até 15 segundos na abertura do baú. Todos os percursos tiveram limite de 120 segundos.

| Estratégia | Chegou à descida antes → depois | Abriu o baú antes → depois | Derrotas antes → depois | Tempo médio antes → depois |
|---|---:|---:|---:|---:|
| Direta com arco | 27 → 27 | — | 0 → 0 | 17,4 → 17,4 s |
| Ramal sem atacar | 21 → 19 | 23 → 1 | 4 → 5 | 38,9 → 40,1 s |
| Ramal com arco | 27 → 27 | 27 → 27 | 0 → 0 | 19,5 → 22,0 s |

A rota direta encontrou, em média, 9,4 criaturas distintas com visão a menos de 256 pixels, ante 11,7 antes. Na versão nova, quem correu até o baú sem atacar recebeu em média 113 PV de dano acumulado, incluindo perdas após usar cura. Três dessas tentativas atingiram o limite de tempo com o personagem vivo. Com o arco disparado assim que o alvo entrou em alcance, o personagem abriu todos os baús sem sofrer dano nas sementes avaliadas.

Esta medição verifica a travessia, o combate e a guarda do saque. Chegar à escada significa alcançar o patamar. Vencer a batalha obrigatória de um chefe e reproduzir a pontaria de uma pessoa no celular exigem outros cenários. A vantagem do arco automático sobre a guarda indica onde concentrar o playtest de dificuldade.

[População e exposição por andar após a implementação](populacao-medida-101-andares.csv) · [Resultados das 162 travessias](travessias-populacao.csv) · [Simulador usado nas duas versões](../../ferramentas/caverna/comparar-travessias.cjs)
