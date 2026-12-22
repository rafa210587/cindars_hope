# Escorpião de Brasa · Andar 45

A campanha principal enfrentou três escorpiões no andar 45. Para repetir o mesmo ataque, carregamos uma cópia do checkpoint da cidade que preservava o andar. Isolamos o escorpião vivo `115-45-e21`, com os seus 56 PV, e posicionamos o herói a 34 px dele, com 100 PV e vigor. O herói manteve a espada de aço, a armadura e o escudo bromecianos da partida. Antecipamos a próxima investida em todos os controles. O combate ocorreu no Chromium, com teclado, fora do cronômetro principal. [Partida de origem](origem.json) · [Preparação do controle](../../../../testes/escorpiao-r21.cjs) · [Vídeo de 14 s, 0,58 MB](escorpiao-em-combate.mp4)

O bestiário descreve uma carga em linha, um ferrão que queima por três segundos e uma fraqueza a gelo que expõe o abdômen. A ação de combate do Unity verifica os alvos ao longo do segmento e aplica um impacto por alvo. No protótipo, a sequência de três golpes buscava de novo a posição do herói. O escorpião virava durante a investida, perseguia o passo lateral e aplicava quatro segundos de queimadura a cada novo contato. A Nova de Gelo tirava 19 PV, mas a investida continuava. [Ficha da espécie](../../../../../Assets/_Game/Scripts/Combat/Bestiary/CanonicalBestiaryCatalog.BandFire.cs) · [Ação autorada](../../../../../Assets/_Game/Data/Enemies/Actions/action_ember_scorpion_special.asset) · [Execução da investida](../../../../../Assets/_Game/Scripts/Enemy/EnemyActionRunner.cs) · [Controle do passo lateral antes](antes-flanco.json) · [Controle com gelo antes](antes-gelo.json)

A preparação dura 0,9 s. A faixa no chão agora mostra a linha que será percorrida. A investida pode começar a quatro quadrados, e o corpo tem 0,6 s de recuperação. Acertar gelo durante a preparação interrompe a carga e expõe o abdômen durante essa recuperação, aplicando a vulnerabilidade já existente de 30% ao golpe seguinte.

| Resposta à mesma preparação | Resultado observado |
| --- | --- |
| Receber o golpe | Um contato e três segundos de queimadura. Com a armadura da partida, o impacto tirou 1 PV. |
| Erguer o escudo cedo e manter a guarda | O dano direto ficou no mínimo de 1 PV e o ferrão ainda aplicou queimadura. |
| Erguer o escudo no contato | A defesa precisa evitou o impacto e a queimadura. O herói terminou com 100 PV. |
| Andar para o lado ou esquivar | As duas respostas preservaram os 100 PV. O passo lateral saiu da faixa e a investida seguiu a marca original. |
| Nova de Gelo e espada | A Nova tirou 19 PV e abriu a janela de 0,6 s. A espada retirou os 37 PV restantes 0,16 s depois. |

[Parado](depois-parado.json) · [Guarda mantida](depois-guarda.json) · [Defesa precisa](respostas-defesa-precisa.json) · [Passo lateral](depois-flanco.json) · [Esquiva](respostas-esquiva.json) · [Nova e espada](respostas-contra-ataque.json)

Quatro regressões verificam o limite de quatro quadrados, o contato único da investida, o desvio lateral, a fraqueza a gelo, a restauração da janela de recuperação e o comportamento das preparações antigas. Também cobrem o Carrapato de Brasa, que compartilha os dados do golpe do escorpião. A suíte integral passou em 534 testes. [Regressões da espécie](../../../../testes/escorpiao-r21.test.cjs) · [Suíte](regressoes.txt)
