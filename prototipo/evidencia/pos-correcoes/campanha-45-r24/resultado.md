# Rodada 24 · atributos, ritmo de ataque e magia em área

## Campanha contínua em Chromium

Foram 45 min e 0,244 s ativos, em 65 min e 7,5 s de relógio. O personagem desceu a pé até o 76 e depois usou o marco já descoberto do 80. O save reabriu no 80 com cajado meteórico, 128 PV, 15 mana e o guardião ainda vivo com 112 dos 656 PV.

| Etapa de 15 min | Percurso | Abates | Derrotas | Poções |
|---|---|---:|---:|---:|
| Espada de aço | Marco 70 até o 73 | 42 | 1 | 58 |
| Arco meteórico | Marco 70 até o 75 | 72 | 1 | 48 |
| Cajado meteórico | Marco 75 até o 76, depois marco 80 | 80 | 3 | 72 |

O guardião dracônico do 70 tinha 570 PV nas duas incursões. Entre o primeiro dano e a morte, passaram 145,67 s com a espada (21 impactos) e 11,40 s com o arco (12 impactos). A medida inclui manobras durante a luta. Na campanha, a passagem dos minutos por arma incluiu compras, viagens e retornos; as formações e as salas variaram.

Os 63 pontos de atributo acabaram distribuídos em 12 Força, 10 Constituição, 10 Destreza, 8 Fôlego, 13 Inteligência e 10 Vontade. A Fonte cobrou 250 moedas para redistribuir as 37 patentes de habilidades. O save preservou a distribuição e os quatro atalhos. Uvas e presente fizeram parte do percurso; a amizade de Alaric passou de 9 a 12.

Houve 194 abates e cinco derrotas. O nível permaneceu 64, com 367 → 15.348 XP; 76.113 XP ganhos e 61.132 perdidos. As 178 poções recuperaram 7.207 PV. A carteira passou de 16.268 a 65.064 moedas e os 246 lançamentos fecharam. A liquidação de 574 engrenagens rendeu 34.440 moedas: grande parte do saldo positivo veio de mercadorias acumuladas antes da rodada. [Caixa diário](caixa-diario.md) · [Etapas e derrotas](frentes.json) · [Progresso e restauração](resumo-jogabilidade.json) · [Checkpoint](partida-final.json)

Uma tentativa de caminhar contra um bando no 71 foi repetida do mesmo save. Atacar os inimigos que ocupavam a passagem abriu o caminho; 79,255 s de tentativas foram excluídos do relógio. O aviso de recarga também foi corrigido para distinguir um golpe ainda bloqueado na última fração de segundo de um golpe já disponível. Passaram 564 testes e a verificação geral em Chromium. O Fable retornou HTTP 429 por falta de créditos. [Regressões](regressoes.txt)

## Progressão e escolha de arma

A ficha agora permite investir um ponto de atributo por nível após o primeiro. Um save de nível 64 sem gastos anteriores recebe 63 pontos disponíveis. Atributos e patentes de habilidades têm saldos separados. A progressão segue a spec FASE9E: Inteligência acrescenta poder mágico, Vontade aumenta mana, Constituição aumenta vida e Fôlego aumenta vigor. Os ataques físicos usam os atributos correspondentes à arma. O arco meteórico respeita os 0,80 s de intervalo do seu asset, reduzidos a 0,608 s com três patentes de Encaixe Rápido. [Ficha em tela de celular](combate/ficha-celular.webp)

Nos ensaios pareados dos andares 68 e 70, houve dez derrotas em dez controles sem pontos de atributo investidos. Com os pontos distribuídos, o arco venceu os dois encontros e a formação mágica venceu quatro dos seis. Com as mesmas 19 patentes mágicas, 63 pontos em Inteligência levaram a Bola de Fogo de 25 a 95 de dano bruto com o amuleto usado. Isso mede o extremo de uma especialização. A fraqueza ao fogo permitiu vencer o lich em 2,64 s; gastar mana em uma conjuração demorada sob ataque ainda pode levar à derrota.

Os ensaios complementares de espada separaram a habilidade do controlador da construção do personagem. Com quatro patentes e uma aproximação que combinava guarda e esquiva, o espadachim já conseguiu vencer o lich. Com 19 patentes de corpo a corpo e usando as habilidades para encurtar distância ou quebrar a guarda, venceu o golem em 3,91 s com 65 PV, mas caiu deixando o lich com 4 PV. Uma tentativa por condição tática; o grupo e a posição inicial foram preservados. [Formações, contas de dano e duelos no Chromium](combate/resultado.md)

## Magias radiais

A Ruptura de Senya agora alcança todos os inimigos visíveis até 64 px do centro, e a Nova de Gelo até 96 px. Cada alvo recebe a potência completa e sua própria chance de status. O selo desenhado no chão usa o raio aplicado no combate. A prova com onze alvos e os testes de aproximação em Chromium separam uma conjuração interrompida de um lançamento concluído sem contato. [Comparação de alcance e impactos](nova/resultado.md)

Na campanha principal, no andar 75 da incursão 141, foram observadas duas Novas de Gelo concluídas com a Barreira Arcana ativa. Cada uma atingiu cinco criaturas e causou de 32 a 33 PV por alvo. Também houve tentativas de erguer a barreira interrompidas antes da resolução.

## O ponto do nível 65

Na incursão 140 a campanha chegou a 30.196 dos 30.720 XP exigidos para subir de nível e caiu no andar 76. Para verificar o que aconteceria ao atingir o limiar, uma cópia saiu do checkpoint anterior no 75 com 27.516 XP, logo após a derrota do guardião. Oito abates renderam 3.343 XP. Parte dos inimigos já estava ferida. A viagem alternativa terminou no nível 65 com 139 XP. Pela ficha, o jogador aplicou o novo ponto em Vontade, levando a mana máxima de 180 a 184. O save da cópia reabriu com o mesmo limite. Esse ponto e os 24,4 s do percurso pertencem apenas à cópia. [Percurso alternativo, capturas e save](nivel65/resultado.md)

## Produzir cura ou vender os materiais

Em uma cópia da partida anterior com a mochila cheia, o personagem vendeu pedra comum, comprou semente de baga de cristal, cultivou por quatro amanheceres e combinou a colheita com cogumelos e tendão recuperados da caverna. A poção média levou a vida de 48 a 100 no andar 65, e o consumo persistiu após recarregar. No caminho alternativo, a remessa dos ingredientes rendeu 110 moedas depois de um amanhecer. Duas poções pequenas custaram 80. A poção média concentra até 60 PV em um comando; as duas pequenas somam até 70 PV em dois usos.

Quando falta espaço, a mochila agora informa a impossibilidade de recolher o lote de saque e o canteiro considera a quantidade e a qualidade efetivas da colheita. A planta e os materiais permanecem disponíveis. [Percurso, receita e alternativa de venda](economia/resultado.md)
