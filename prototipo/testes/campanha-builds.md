# Campanha solo por build

A bancada histórica de duplas buscava o nível recomendado em cada andar. Nesta comparação, nenhum nível define a lista de encontros ou a decisão de descer. O teste termina no primeiro nocaute, na falta de recursos, no bloqueio da escada ou na integração do quarto fragmento. Não inclui as três escolhas de epílogo.

## Defesa contra chefes e minichefes

Comparação após a revisão de movimento. Cada linha parte de uma campanha nova por estratégia, com compras na loja e rota pela trilha. O primeiro roteiro tenta esquivar nos últimos 320 ms. O segundo tenta aparar varreduras nos últimos 100 ms e mantém a esquiva para os demais ataques. A tabela mostra o andar da derrota ou o nível final da vitória.

| Build | Semente | Esquiva | Esquiva e aparo |
|---|---:|---|---|
| Espada | 192 | Andar 100 | Vitória no nível 77 |
| Espada | 441 | Andar 62 | Andar 100 |
| Espada | 713 | Andar 100 | Vitória no nível 77 |
| Arco | 192 | Vitória no nível 77 | Vitória no nível 77 |
| Arco | 441 | Andar 76 | Vitória no nível 77 |
| Arco | 713 | Andar 100 | Andar 100 |
| Magia | 192 | Andar 100 | Vitória no nível 77 |
| Magia | 441 | Andar 62 | Vitória no nível 77 |
| Magia | 713 | Vitória no nível 77 | Andar 68 |

O roteiro com aparo venceu seis de nove e o de esquiva venceu duas de nove. Reproduza com `node prototipo/testes/campanha-builds.cjs C 192 loja trilha` e repita acrescentando `aparar`. O simulador conhece o instante do contato, avança em passos de 100 ms e abrevia os deslocamentos. As decisões mudam o andamento da campanha. A comparação mede os dois roteiros e não estima a precisão de jogadores.

Em `duelo-chefes.test.cjs`, a bancada controla a distância inicial em 18 px e adia o ataque de área. Contra o chefe goblin, a perda foi de 36 PV sem defesa, 18 com guarda frontal a 400 ms e zero com aparo a 100 ms. A esquiva a 550 ms perdeu 36 PV e a 150 ms evitou o dano. O teste no Chromium usa `PROTO_DUELO=1` com `node prototipo/testes/navegador.cjs` e captura quatro momentos do golpe.

## Histórico anterior à revisão de movimento

Os resultados a seguir documentam a revisão de poções e do Ancião em `9fd0f618`.

### Resultado por modo

| Modo | Rota | Espada | Arco | Magia |
|---|---|---:|---:|---:|
| loja | trilha | 1/6 | 1/6 | 4/6 |
| loja | atalho | 0/3 | 0/3 | 1/3 |
| base | trilha | 0/3 | 0/3 | 0/3 |
| desalinhado | trilha | 0/3 | 0/3 | 0/3 |
| sem-treino | atalho | 0/3 | 0/3 | 0/3 |

Nas sete vitórias, o herói enfrentou o Ancião nos níveis 73 a 76 e terminou a campanha nos níveis 76 a 78. Magia teve mais sucesso neste roteiro. Uma derrota no andar 100 pode vir antes do primeiro ataque ao chefe. A coluna Ancião registra o nível no início da primeira tentativa.

## Ancião e poções

Repetimos o atalho do arco com cinco pequenas, mantendo a estratégia anterior. Na semente 192 o arqueiro começava no 57 e saía vitorioso no 58. Na 441 começava e terminava no 59. Após o ajuste, os dois caíram na segunda fase, nos níveis 57 e 59. Um teste intermediário ainda permitiu uma vitória no 63 com outra estratégia de cura. Não há exigência de nível para vencer o Ancião.

A guarda fechada ganha 2,8 no denominador da defesa. Abrir a guarda, quebrar a postura ou expor o núcleo elimina esse adicional. O multiplicador de dano dos golpes do Ancião no andar 100 passou de 1,4 para 2,8 antes das defesas. Ao dormir, a vida do chefe vivo volta ao limite da fase atual, de 830, 547 ou 273 PV. Trocar de andar não recupera a vida dele.

Comparação com a versão anterior nas quatro partidas da trilha vencidas nas duas versões, com a mesma classe e semente.

| Build e semente | Poções antes → agora | Noites antes → agora | Gastos antes → agora |
|---|---:|---:|---:|
| Espada 192 | 430 → 340 | 86 → 85 | 18541 → 22567 |
| Arco 441 | 551 → 436 | 112 → 105 | 35511 → 39898 |
| Magia 441 | 532 → 415 | 109 → 101 | 24538 → 28786 |
| Magia 713 | 556 → 440 | 113 → 107 | 25398 → 30252 |

Foram 21,2% menos doses e 22 noites a menos no total. O gasto conjunto com compras e reparos subiu 16,8%. A dependência de cura ainda é alta. As rotas percorridas podem divergir quando mudam as decisões de cura.

## Método e limites

O teste tem 45 partidas nas sementes 192, 441 e 713, mais nove na trilha com compras nas sementes 305, 528 e 907. O nível do herói afeta atributos, talentos, XP e o primeiro acesso ao andar 101. O dano dos monstros escala pela profundidade.

O simulador acumula uma noite por andar e duas adicionais por guardião. Essa restrição vale só para o teste. Sem saldo e abaixo de 40% de vida, recua. Pode vender materiais, repor flechas e reparar equipamento sem dormir. Até o andar 9 tenta levar cinco pequenas de 40 moedas. A partir do 10 tenta repor três médias de 70 e uma pequena na banca de Renko. Entre encontros usa uma média abaixo de 45% de vida ou 55% diante de chefes. Caso contrário, usa uma pequena se estiver abaixo de 65% e tiver estoque. A média recupera 60% da vida máxima e a pequena 35% antes de modificadores. O jogador escolhe quando beber no jogo. A coluna Médias está incluída em Poções. Flechas conta compras.

A trilha seleciona monstros que nasceram a até 185 pixels do segmento entre as escadas, o atalho até 75. A posição de entrada define a ordem. Os guardiões são obrigatórios. Não há meta de XP ou nível para avançar. O relógio soma passos de 0,1 s de combate e saídas, com deslocamentos abreviados e posicionamento em lugar livre com visão do alvo. O arqueiro recua entre disparos e reserva a marca para chefes. As lutas usam a lógica de dano do jogo. O roteiro não mede a duração de uma campanha manual nem a taxa de vitória de jogadores.

No modo loja, o herói compra couro e tenta trocar a arma inicial por aço ou carvalho. Base mantém a arma inicial e dispensa armadura. O arqueiro compra o arco básico e a munição em todos os modos. Treino investe dois pontos de atributo no principal para cada ponto em Constituição. Desalinhado investe em atributo ofensivo de outra escola. Sem treino não investe em atributos ou talentos. Estes dois últimos modos também usam a loja.

## Reprodução

Execute `node prototipo/testes/campanha-builds.cjs C 713 loja trilha`. Substitua C por D ou M para arco ou magia. Para o controle com a estratégia anterior, use `node prototipo/testes/campanha-builds.cjs D 192 loja atalho pequenas` e repita com 441.

| Classe | Semente | Modo | Rota | Andar | Ancião | Entrada 101 | Nível final | Abates | Noites | Poções | Médias | Flechas | Gastos | Segundos | Resultado |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Espada | 192 | base | trilha | 64 | — | — | 47 | 781 | 45 | 183 | 124 | 0 | 11396 | 1212.1 | KO |
| Espada | 441 | base | trilha | 76 | — | — | 58 | 1008 | 64 | 261 | 183 | 0 | 16220 | 1704.1 | KO |
| Espada | 713 | base | trilha | 63 | — | — | 47 | 795 | 47 | 194 | 125 | 0 | 11786 | 1272.8 | KO |
| Arco | 192 | base | trilha | 59 | — | — | 44 | 678 | 37 | 159 | 111 | 1870 | 13582 | 1349.3 | KO |
| Arco | 441 | base | trilha | 91 | — | — | 68 | 1023 | 113 | 466 | 330 | 4770 | 38445 | 3265.6 | recuo por vida baixa |
| Arco | 713 | base | trilha | 9 | — | — | 6 | 80 | 2 | 13 | 0 | 240 | 1053 | 154.2 | KO |
| Magia | 192 | base | trilha | 73 | — | — | 55 | 863 | 52 | 215 | 149 | 0 | 13625 | 2532.7 | KO |
| Magia | 441 | base | trilha | 66 | — | — | 49 | 766 | 44 | 181 | 126 | 0 | 11349 | 2325.7 | KO |
| Magia | 713 | base | trilha | 65 | — | — | 48 | 764 | 43 | 180 | 120 | 0 | 11171 | 2194.6 | KO |
| Espada | 192 | desalinhado | trilha | 87 | — | — | 66 | 1228 | 107 | 437 | 315 | 0 | 28566 | 2977.5 | recuo por vida baixa |
| Espada | 441 | desalinhado | trilha | 89 | — | — | 66 | 1218 | 109 | 438 | 315 | 0 | 28882 | 3055.3 | KO |
| Espada | 713 | desalinhado | trilha | 73 | — | — | 55 | 964 | 65 | 261 | 184 | 0 | 17223 | 2188.9 | KO |
| Arco | 192 | desalinhado | trilha | 64 | — | — | 46 | 702 | 39 | 165 | 111 | 2410 | 16561 | 1790.7 | KO |
| Arco | 441 | desalinhado | trilha | 88 | — | — | 64 | 904 | 108 | 459 | 322 | 5200 | 41904 | 3735.1 | recuo por vida baixa |
| Arco | 713 | desalinhado | trilha | 70 | — | — | 51 | 775 | 45 | 199 | 134 | 2860 | 19734 | 2143.3 | KO |
| Magia | 192 | desalinhado | trilha | 64 | — | — | 47 | 761 | 36 | 149 | 102 | 0 | 10427 | 2307.2 | KO |
| Magia | 441 | desalinhado | trilha | 96 | — | — | 71 | 1313 | 118 | 490 | 348 | 0 | 33358 | 5373.3 | recuo por vida baixa |
| Magia | 713 | desalinhado | trilha | 96 | — | — | 72 | 1290 | 118 | 486 | 345 | 0 | 33019 | 5138.8 | recuo por vida baixa |
| Espada | 192 | loja | atalho | 100 | 73 | — | 74 | 712 | 41 | 161 | 116 | 0 | 10865 | 1118.3 | KO |
| Espada | 441 | loja | atalho | 100 | 73 | — | 73 | 694 | 40 | 162 | 114 | 0 | 10596 | 1079 | KO |
| Espada | 713 | loja | atalho | 100 | 73 | — | 73 | 733 | 37 | 152 | 104 | 0 | 9975 | 1133.1 | KO |
| Arco | 192 | loja | atalho | 100 | 62 | — | 62 | 502 | 50 | 208 | 150 | 2230 | 18899 | 1512 | KO |
| Arco | 441 | loja | atalho | 100 | 60 | — | 60 | 496 | 47 | 190 | 137 | 2100 | 17441 | 1446.1 | KO |
| Arco | 713 | loja | atalho | 100 | 64 | — | 64 | 561 | 52 | 220 | 153 | 2310 | 19702 | 1595.1 | KO |
| Magia | 192 | loja | atalho | 80 | — | — | 53 | 402 | 29 | 118 | 81 | 0 | 8492 | 1430.7 | KO |
| Magia | 441 | loja | atalho | 70 | — | — | 41 | 335 | 19 | 75 | 51 | 0 | 5534 | 1100.1 | KO |
| Magia | 713 | loja | atalho | 101 | 73 | 74 | 76 | 728 | 58 | 235 | 165 | 0 | 16171 | 2846.3 | Fonte vencida |
| Espada | 192 | loja | trilha | 101 | 76 | 76 | 77 | 1635 | 85 | 340 | 246 | 0 | 22567 | 2408.9 | Fonte vencida |
| Espada | 305 | loja | trilha | 64 | — | — | 47 | 849 | 26 | 108 | 69 | 0 | 7020 | 1138 | KO |
| Espada | 441 | loja | trilha | 100 | 75 | — | 75 | 1610 | 77 | 316 | 225 | 0 | 20635 | 2378.1 | KO |
| Espada | 528 | loja | trilha | 100 | — | — | 75 | 1625 | 72 | 290 | 204 | 0 | 19100 | 2366.1 | KO |
| Espada | 713 | loja | trilha | 73 | — | — | 56 | 1018 | 38 | 155 | 101 | 0 | 10069 | 1424 | KO |
| Espada | 907 | loja | trilha | 100 | 75 | — | 75 | 1497 | 72 | 292 | 204 | 0 | 19197 | 2324.8 | KO |
| Arco | 192 | loja | trilha | 75 | — | — | 56 | 870 | 40 | 168 | 115 | 2420 | 16693 | 1779.5 | KO |
| Arco | 305 | loja | trilha | 100 | 75 | — | 75 | 1316 | 101 | 422 | 297 | 4890 | 39174 | 3446.9 | KO |
| Arco | 441 | loja | trilha | 101 | 74 | 75 | 77 | 1278 | 105 | 436 | 303 | 4970 | 39898 | 3515.4 | Fonte vencida |
| Arco | 528 | loja | trilha | 100 | — | — | 75 | 1304 | 96 | 405 | 281 | 4700 | 37397 | 3335.7 | KO |
| Arco | 713 | loja | trilha | 100 | 75 | — | 75 | 1308 | 97 | 420 | 291 | 4710 | 38236 | 3338 | KO |
| Arco | 907 | loja | trilha | 100 | 75 | — | 75 | 1223 | 90 | 379 | 263 | 4490 | 35196 | 3191.3 | KO |
| Magia | 192 | loja | trilha | 101 | 76 | 76 | 77 | 1605 | 113 | 465 | 335 | 0 | 31875 | 5640.5 | Fonte vencida |
| Magia | 305 | loja | trilha | 82 | — | — | 62 | 1178 | 54 | 227 | 156 | 0 | 15848 | 3451.2 | KO |
| Magia | 441 | loja | trilha | 101 | 74 | 75 | 77 | 1537 | 101 | 415 | 295 | 0 | 28786 | 5565.8 | Fonte vencida |
| Magia | 528 | loja | trilha | 101 | 75 | 75 | 77 | 1514 | 107 | 442 | 312 | 0 | 30433 | 5530.5 | Fonte vencida |
| Magia | 713 | loja | trilha | 101 | 75 | 76 | 78 | 1487 | 107 | 440 | 309 | 0 | 30252 | 5428.2 | Fonte vencida |
| Magia | 907 | loja | trilha | 90 | — | — | 68 | 1326 | 70 | 292 | 201 | 0 | 20104 | 4276.5 | KO |
| Espada | 192 | sem-treino | atalho | 40 | — | — | 22 | 133 | 28 | 61 | 40 | 0 | 4125 | 425.5 | KO |
| Espada | 441 | sem-treino | atalho | 30 | — | — | 18 | 120 | 22 | 47 | 29 | 0 | 2905 | 320.2 | sem reparo |
| Espada | 713 | sem-treino | atalho | 30 | — | — | 20 | 138 | 23 | 56 | 28 | 0 | 3611 | 350.9 | KO |
| Arco | 192 | sem-treino | atalho | 30 | — | — | 19 | 138 | 9 | 26 | 18 | 540 | 3179 | 447.9 | KO |
| Arco | 441 | sem-treino | atalho | 30 | — | — | 19 | 175 | 9 | 31 | 20 | 600 | 3825 | 487.9 | KO |
| Arco | 713 | sem-treino | atalho | 48 | — | — | 27 | 236 | 26 | 61 | 39 | 950 | 6656 | 786.2 | sem reparo |
| Magia | 192 | sem-treino | atalho | 15 | — | — | 8 | 30 | 14 | 15 | 1 | 0 | 630 | 256.8 | sem reparo |
| Magia | 441 | sem-treino | atalho | 16 | — | — | 10 | 39 | 20 | 17 | 7 | 0 | 959 | 388 | recuo por vida baixa |
| Magia | 713 | sem-treino | atalho | 25 | — | — | 16 | 92 | 31 | 41 | 21 | 0 | 2738 | 761 | recuo por vida baixa |
