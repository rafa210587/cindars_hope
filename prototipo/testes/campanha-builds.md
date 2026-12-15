# Campanha solo por build

## Combate com atraso e erro de reação

| Distribuição e rota | Perfil | Espada | Arco | Magia |
|---|---|---:|---:|---:|
| 2 ofensivos para 1 Constituição · trilha | 200–400 ms | 2/6 | 1/6 | 1/6 |
| 2 ofensivos para 1 Constituição · trilha | 300–500 ms | 0/6 | 1/6 | 0/6 |
| 1 ofensivo para 1 Constituição · trilha | 200–400 ms | 2/6 | 0/6 | 4/6 |
| 2 ofensivos para 1 Constituição · atalho | 200–400 ms | — | 0/3 | — |
| 2 ofensivos para 1 Constituição · atalho | 300–500 ms | — | 0/3 | — |

Os perfis são hipóteses de teste. O simulador amostra a cada 100 ms os eventos de animação do alvo em linha de visão. O controlador recebe início ou execução, identificação da animação e tipo de golpe. Não recebe o relógio de impacto, duração, quadro futuro, posição futura ou semente da próxima ação. Os eventos são dados do jogo usados pelo renderizador. Não há reconhecimento de imagem. As reações usam uma sequência pseudoaleatória reproduzível, com atrasos de 2 a 4 passos ou de 3 a 5 passos, mais prováveis no centro. Há 6% ou 12% de chance de perder o aviso. Um golpe ignorado não ensina o ritmo ao controlador.

Para prever quando agir, o controlador usa uma estimativa inicial por tipo de ataque e depois faz a média entre a estimativa aprendida e a última preparação observada. Acrescenta erro de −200 a +100 ms e respeita o atraso mínimo daquele comando. O tempo de reação é o mínimo para responder, não o tempo entre aviso e comando em todos os casos. A coluna Atrasos conta execuções vistas antes do comando planejado, inclusive disparos que ainda vão viajar. Não representa acertos recebidos.

O plano de guarda dura cinco passos e a esquiva tenta sair lateralmente. O mago procura distância entre conjurações. Ao voltar a enfrentar o mesmo chefe ainda próximo e visível, o herói mantém a posição. Para beber em pleno combate, espera 300 ou 400 ms. O roteiro abstrai caminhadas entre encontros, seleção de alvos, compras e uso de habilidades. O teste não mede reflexos de pessoas, latência do dispositivo ou a chance real de um jogador concluir a campanha. A primeira derrota encerra a partida.

Para reproduzir, use `node prototipo/testes/campanha-builds.cjs C 192 loja trilha humano` e substitua os parâmetros pelos da linha desejada. C representa espada, D arco e M magia. Os testes de atalho usam só o arqueiro nas sementes 192, 441 e 713. As sementes foram reutilizadas durante o ajuste, portanto esta é uma checagem de regressão. Os modos antigos sem perfil continuam disponíveis para comparação histórica.

| Build | Modo | Rota | Perfil | Semente | Andar | Nível | Abates | Noites | Poções | Avisos | Perdidos | Atrasos | Resultado |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Arco | loja | atalho | humano | 192 | 100 | 60 | 482 | 54 | 217 | 277 | 15 | 28 | KO |
| Arco | loja | atalho | humano | 441 | 100 | 58 | 491 | 55 | 209 | 251 | 16 | 27 | KO |
| Arco | loja | atalho | humano | 713 | 100 | 62 | 532 | 51 | 214 | 324 | 15 | 37 | KO |
| Arco | loja | atalho | lento | 192 | 30 | 19 | 167 | 5 | 15 | 44 | 5 | 5 | KO |
| Arco | loja | atalho | lento | 441 | 75 | 44 | 376 | 23 | 88 | 151 | 13 | 18 | KO |
| Arco | loja | atalho | lento | 713 | 70 | 42 | 380 | 15 | 60 | 161 | 15 | 28 | KO |
| Espada | loja | trilha | humano | 192 | 101 | 77 | 1676 | 84 | 338 | 1129 | 73 | 189 | KO |
| Espada | loja | trilha | humano | 305 | 100 | 76 | 1585 | 82 | 335 | 1120 | 65 | 199 | KO |
| Espada | loja | trilha | humano | 441 | 101 | 77 | 1650 | 90 | 360 | 1163 | 76 | 208 | KO |
| Espada | loja | trilha | humano | 528 | 101 | 78 | 1661 | 85 | 343 | 1147 | 72 | 186 | Vitória |
| Espada | loja | trilha | humano | 713 | 90 | 68 | 1392 | 66 | 267 | 997 | 55 | 199 | KO |
| Espada | loja | trilha | humano | 907 | 101 | 78 | 1526 | 84 | 338 | 1124 | 72 | 181 | Vitória |
| Arco | loja | trilha | humano | 192 | 100 | 75 | 1273 | 105 | 432 | 639 | 40 | 73 | KO |
| Arco | loja | trilha | humano | 305 | 1 | 2 | 10 | 1 | 0 | 3 | 0 | 0 | recuo por vida baixa |
| Arco | loja | trilha | humano | 441 | 80 | 60 | 1004 | 53 | 222 | 403 | 27 | 58 | KO |
| Arco | loja | trilha | humano | 528 | 100 | 75 | 1246 | 96 | 406 | 641 | 37 | 69 | KO |
| Arco | loja | trilha | humano | 713 | 101 | 77 | 1258 | 104 | 429 | 631 | 36 | 68 | Vitória |
| Arco | loja | trilha | humano | 907 | 75 | 56 | 878 | 41 | 170 | 327 | 26 | 39 | KO |
| Magia | loja | trilha | humano | 192 | 101 | 77 | 1590 | 81 | 325 | 1127 | 73 | 106 | Vitória |
| Magia | loja | trilha | humano | 305 | 90 | 69 | 1426 | 71 | 270 | 803 | 43 | 106 | KO |
| Magia | loja | trilha | humano | 441 | 100 | 75 | 1548 | 88 | 349 | 1021 | 69 | 91 | KO |
| Magia | loja | trilha | humano | 528 | 30 | 22 | 394 | 10 | 37 | 139 | 6 | 17 | KO |
| Magia | loja | trilha | humano | 713 | 1 | 1 | 3 | 1 | 4 | 6 | 0 | 1 | recuo por vida baixa |
| Magia | loja | trilha | humano | 907 | 90 | 68 | 1390 | 60 | 239 | 761 | 48 | 78 | KO |
| Espada | loja | trilha | lento | 192 | 90 | 68 | 1379 | 71 | 287 | 956 | 105 | 233 | KO |
| Espada | loja | trilha | lento | 305 | 30 | 22 | 396 | 10 | 43 | 292 | 34 | 66 | KO |
| Espada | loja | trilha | lento | 441 | 30 | 22 | 374 | 10 | 42 | 285 | 38 | 72 | KO |
| Espada | loja | trilha | lento | 528 | 100 | 76 | 1619 | 81 | 321 | 1106 | 138 | 248 | KO |
| Espada | loja | trilha | lento | 713 | 90 | 68 | 1435 | 63 | 261 | 985 | 113 | 234 | KO |
| Espada | loja | trilha | lento | 907 | 70 | 52 | 897 | 33 | 137 | 642 | 73 | 144 | KO |
| Arco | loja | trilha | lento | 192 | 30 | 22 | 386 | 5 | 28 | 102 | 13 | 11 | KO |
| Arco | loja | trilha | lento | 305 | 1 | 2 | 10 | 1 | 0 | 3 | 0 | 0 | recuo por vida baixa |
| Arco | loja | trilha | lento | 441 | 100 | 74 | 1296 | 105 | 420 | 581 | 73 | 99 | KO |
| Arco | loja | trilha | lento | 528 | 30 | 22 | 413 | 5 | 31 | 122 | 14 | 26 | KO |
| Arco | loja | trilha | lento | 713 | 101 | 77 | 1314 | 98 | 413 | 650 | 77 | 87 | Vitória |
| Arco | loja | trilha | lento | 907 | 100 | 75 | 1198 | 92 | 386 | 617 | 73 | 90 | KO |
| Magia | loja | trilha | lento | 192 | 75 | 57 | 1080 | 41 | 160 | 563 | 64 | 77 | KO |
| Magia | loja | trilha | lento | 305 | 80 | 60 | 1151 | 44 | 161 | 607 | 73 | 101 | KO |
| Magia | loja | trilha | lento | 441 | 75 | 57 | 1087 | 41 | 156 | 574 | 73 | 84 | KO |
| Magia | loja | trilha | lento | 528 | 50 | 38 | 672 | 22 | 83 | 321 | 40 | 37 | KO |
| Magia | loja | trilha | lento | 713 | 1 | 1 | 3 | 1 | 4 | 6 | 1 | 1 | recuo por vida baixa |
| Magia | loja | trilha | lento | 907 | 90 | 68 | 1384 | 61 | 235 | 766 | 80 | 125 | KO |
| Espada | vitalidade | trilha | humano | 192 | 100 | 76 | 1656 | 85 | 338 | 1201 | 74 | 212 | KO |
| Espada | vitalidade | trilha | humano | 305 | 100 | 76 | 1661 | 84 | 341 | 1206 | 70 | 202 | KO |
| Espada | vitalidade | trilha | humano | 441 | 100 | 75 | 1663 | 84 | 339 | 1237 | 79 | 205 | KO |
| Espada | vitalidade | trilha | humano | 528 | 101 | 78 | 1704 | 87 | 354 | 1280 | 81 | 210 | Vitória |
| Espada | vitalidade | trilha | humano | 713 | 101 | 77 | 1674 | 82 | 333 | 1226 | 69 | 227 | Vitória |
| Espada | vitalidade | trilha | humano | 907 | 100 | 75 | 1537 | 78 | 316 | 1164 | 76 | 189 | KO |
| Arco | vitalidade | trilha | humano | 192 | 100 | 75 | 1248 | 107 | 434 | 672 | 43 | 73 | KO |
| Arco | vitalidade | trilha | humano | 305 | 1 | 2 | 10 | 1 | 0 | 3 | 0 | 0 | recuo por vida baixa |
| Arco | vitalidade | trilha | humano | 441 | 100 | 74 | 1245 | 106 | 441 | 682 | 43 | 72 | KO |
| Arco | vitalidade | trilha | humano | 528 | 100 | 75 | 1224 | 96 | 412 | 673 | 39 | 73 | KO |
| Arco | vitalidade | trilha | humano | 713 | 70 | 52 | 835 | 34 | 150 | 360 | 17 | 60 | KO |
| Arco | vitalidade | trilha | humano | 907 | 100 | 74 | 1169 | 92 | 385 | 649 | 45 | 70 | KO |
| Magia | vitalidade | trilha | humano | 192 | 101 | 78 | 1669 | 95 | 368 | 1282 | 76 | 129 | Vitória |
| Magia | vitalidade | trilha | humano | 305 | 101 | 77 | 1579 | 89 | 348 | 1247 | 72 | 141 | Vitória |
| Magia | vitalidade | trilha | humano | 441 | 101 | 77 | 1586 | 92 | 360 | 1188 | 77 | 113 | Vitória |
| Magia | vitalidade | trilha | humano | 528 | 101 | 77 | 1598 | 91 | 353 | 1256 | 79 | 121 | Vitória |
| Magia | vitalidade | trilha | humano | 713 | 1 | 1 | 3 | 1 | 4 | 6 | 0 | 1 | recuo por vida baixa |
| Magia | vitalidade | trilha | humano | 907 | 100 | 75 | 1503 | 83 | 334 | 1061 | 67 | 113 | KO |

### Ajustes testados

O Ancião alterna saltos marcados com raios de 48 e 76 pixels. A defesa é mais forte na preparação do salto da segunda fase e a recuperação dura 1,05 s. O sopro cobre 48 pixels. A caudada prepara por pelo menos 0,85 s. O pulso de corrupção e a pancada do campeão orc passaram de 2,5 para 2 células de raio. A recuperação de fôlego continua arriscada perto de inimigos livres. Durante uma ação comprometida, o alvo não aplica outro golpe instantâneo de reação. Guarda Elemental II usa a absorção integral sem mudança no custo ou na recarga.

## Histórico com tempo de impacto conhecido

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
