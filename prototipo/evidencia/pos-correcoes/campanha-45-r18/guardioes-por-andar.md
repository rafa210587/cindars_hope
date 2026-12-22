# Dificuldade por andar e reação ao jogador

## O bando podia impedir o próprio guardião de atacar

No andar 50, a primeira repetição com espada de aço, armadura bromeciana e cinco poções revelou que aumentar a vida podia mascarar um erro. O Cindershard Wyrm ficou vivo por **59,88 s** após o primeiro dano e não soltou um único movimento. Os inimigos menores ocupavam as vagas de atualização de IA. Na repetição com os mesmos 1.100 PV experimentais, o guardião teve prioridade entre os oponentes visíveis, completou sete ações e caiu em 40,31 s. Preparações já iniciadas pelos menores continuam podendo terminar. [Primeiro percurso](wyrm/duelo.json) · [Repetição após corrigir a prioridade](wyrm/duelo-com-prioridade.json)

Manter os 1.100 PV ali deixava o dragão do 50 mais resistente que o Ancião do 100. O protótipo agora calcula a vida de um novo guardião pela profundidade entre as referências da Rainha e do Ancião. Os dois marcos mantiveram os extremos de 49 e 830 PV. O 50 passa a ter 396 PV e o 60, 483. O nível do herói e a troca de bioma não entram nessa conta. O jogador continua podendo superar um andar antigo com um personagem treinado. A reabertura de um snapshot antigo com 62 de 124 PV conservou ambos os valores. [Teste de todos os marcos e do save antigo](../../../testes/wyrm-r18.test.cjs)

| Andar | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| PV de um guardião novo | 49 | 136 | 223 | 309 | 396 | 483 | 570 | 656 | 743 | 830 |

O Wyrm avisa o rugido, alterna garras e cauda, entra em voo aos 66% e sopra um cone cuja direção fica travada durante a preparação. Aos 33%, o pouso abre uma janela de quatro segundos. Concluir uma preparação em andamento antes de pousar evita que um golpe comum apague o sopro no último instante. O Wyrm é imune a fogo e queimadura. Gelo explora a fraqueza. Na versão final, com o herói do nível 63, o dragão teve tempo de rugir e soltar o sopro, e caiu em 6,43 s após o primeiro dano. O personagem saiu com 94 PV e quatro das cinco poções. É uma vitória rápida de um personagem treze níveis acima do marco. [Animação da luta](wyrm/sopro-e-pouso.webp) · [Percurso e ações](wyrm/sopro-e-pouso.json) · [Ficha original do Wyrm](../../../../Assets/_Game/Data/Enemies/Canonical/enemy_cindershard_wyrm.asset)

## Arco e reação a um disparo distante

No andar 95, um Draconic Ashspitter recebeu 65 de dano de uma flecha a 500 px. Mesmo depois do impacto, ele seguia a mesma patrulha de quando o jogador apenas selecionava seu nome. Atingir um sobrevivente visível agora dá à criatura quatro segundos para reagir mesmo fora do raio de detecção. Na repetição em corredor livre ele chegou a 33 px em três segundos. Apenas selecioná-lo o deixou a 498 px. A bancada isolou os demais inimigos em cópias do save e mediu um único disparo. [Antes](alcance/antes.json) · [Depois](alcance/depois.json) · [Controle repetido no Chromium](alcance/chromium.json)

## Ithryndor após usar a Fonte

A rota de Usar terminou em 3,75 s de combate na R14, com 405 PV no último dragão. Um novo encontro completo agora tem 1.590 PV, e cada fase apresenta primeiro seu movimento característico. O ramo Selar continua sendo um duelo cerimonial de 32 PV e Proteger concede a aliança. [Registro anterior](../campanha-45-r14/resultado.md)

Repeti Usar a partir do mesmo save anterior à escolha. O machado de pedra negra do personagem de nível 60 chegou à terceira fase e caiu com o chefe em 610 PV. Em outra cópia, o arqueiro do nível 59 saiu da Fonte com 68 poções. Ele venceu com o arco básico em **83,13 s** desde o primeiro dano, gastou 19 poções e terminou com 66 PV. Ithryndor completou 20 ações, incluindo garra, sopro, salto e abalo. Os 12.000 XP foram creditados uma vez durante o duelo e reabrir a campanha confirmou o desfecho. As diferenças de equipamento, provisões e atributos influenciam a comparação entre as armas. [Machado](ithryndor/ithryndor.json) · [Arco, ações e recarga](ithryndor/ithryndor-arco.json) · [Quarta fase](ithryndor/ithryndor-arco-fase-4.webp)

Na repetição com o **mesmo arqueiro**, mantive o checkpoint, equipamento e política de combate e limitei o consumo a cinco poções. O dragão completou nove ações e venceu com 499 PV após 37,13 s desde a chegada. Com estoque livre, a vitória exigiu 19 poções. Esse par mostra quanto o preparo pesou para essa maneira de lutar. [Arqueiro com limite de cinco poções](ithryndor/ithryndor-arco-cinco.json)
