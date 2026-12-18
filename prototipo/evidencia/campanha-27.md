# Travessias controladas das 27 especializações

Foram executados 2727 ensaios no mundo 713, com 3532.8 × 2355.2 pixels por piso e 106.4 criaturas em média. Houve 2494 descidas, 190 derrotas, 40 limites de tempo, 2 bloqueios de saída e 1 vitória final registrada.

Cada ficha percorreu os pisos 1 a 101 com o gerador, movimentação, colisões, armadilhas e IA do protótipo. Cada piso foi iniciado de forma independente na entrada, com recursos restaurados, para medir também os andares posteriores a uma derrota. Esta simulação não comprova acesso contínuo à Fonte nem representa uma partida sem mortes. A sequência de missões, a economia, a coleta dos fragmentos e a evolução orgânica não foram executadas.

As fichas de balanco-especializacoes.cjs começam no nível 50 para poder usar a especialização e as quatro técnicas III desde o primeiro combate. Depois do piso 50 o nível segue a profundidade até 100, com 60% dos pontos extras no atributo primário e o restante em Constituição. Evoluções A nos ímpares e B nos pares. Armas e armadura média concedidas, com troca no 75. Três poções médias por tentativa, sem aliado.

O piloto escolhe a rota por células livres, procura o chefe ativo e avança até a saída. Enfrenta os inimigos próximos que consegue ver e tenta as técnicas na ordem dos atalhos a cada 0,4 s. Movimento via PisoCaverna.move a 121 px/s antes dos modificadores, com atualização de 0,2 s. A rota verifica passagens entre células, evita quinas obstruídas e tenta esquiva em caso de travamento. O piloto automatizado pode cometer erros de movimento e mira. Limite de 90 s por piso. Um limite pode indicar dificuldade de navegação ou combate prolongado. A duração mediana considera apenas descidas. Derrotas são contabilizadas mesmo quando o chefe já caiu. No 100, chegar à saída com o guardião morto ainda pode produzir bloqueio de porta por falta do Fragmento da Vida, ausente na ficha isolada. O piso 101 é avaliado também pelo número de guardiões derrotados.

| Especialização | Desceu | KO | Limite | Porta | Chefes | Abates | Técnicas | Tempo mediano (s) | Guardiões no 101 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Alquimista | 80 | 21 | 0 | 0 | 3/15 | 915 | 2398 | 31 | 0/3 |
| Assassino de Nyx | 92 | 9 | 0 | 0 | 7/15 | 838 | 1350 | 25.4 | 0/3 |
| Bastião da Fonte | 96 | 0 | 5 | 0 | 12/15 | 393 | 2095 | 36.9 | 1/3 |
| Espadachim Arcano | 82 | 19 | 0 | 0 | 5/15 | 1177 | 1457 | 34.5 | 0/3 |
| Cavaleiro de Sangue | 99 | 1 | 1 | 0 | 13/15 | 1364 | 1428 | 31 | 2/3 |
| Dançarino de Lâminas | 94 | 7 | 0 | 0 | 7/15 | 941 | 1332 | 25.5 | 0/3 |
| Druida de Thandra | 93 | 1 | 7 | 0 | 5/15 | 503 | 1865 | 34.4 | 0/3 |
| Duelista | 89 | 12 | 0 | 0 | 4/15 | 751 | 1365 | 26.6 | 0/3 |
| Caçador de Tandra | 95 | 6 | 0 | 0 | 8/15 | 1094 | 2661 | 27.6 | 0/3 |
| Mago Glacial | 96 | 5 | 0 | 0 | 12/15 | 1882 | 3019 | 35.2 | 1/3 |
| Mestre dos Mortos | 90 | 11 | 0 | 0 | 11/15 | 1269 | 2575 | 36.2 | 1/3 |
| Médico de Campo | 91 | 1 | 9 | 0 | 5/15 | 356 | 2227 | 35.4 | 0/3 |
| Monge de Selen | 96 | 1 | 4 | 0 | 10/15 | 368 | 2287 | 36.6 | 1/3 |
| Arqueiro Lunar | 93 | 8 | 0 | 0 | 9/15 | 1646 | 2307 | 27.4 | 1/3 |
| Mestre das Feras | 91 | 10 | 0 | 0 | 12/15 | 1902 | 1544 | 36.4 | 1/3 |
| Paladino de Kanthor | 99 | 0 | 1 | 1 | 13/15 | 1261 | 1443 | 33.6 | 1/3 |
| Arauto da Peste | 93 | 8 | 0 | 0 | 10/15 | 1349 | 2603 | 36.6 | 0/3 |
| Sacerdote de Anya | 96 | 1 | 4 | 0 | 12/15 | 390 | 2283 | 36.6 | 1/3 |
| Piromante | 93 | 8 | 0 | 0 | 10/15 | 2167 | 3166 | 34.6 | 1/3 |
| Berserker de Kaand | 99 | 0 | 1 | 1 | 14/15 | 1247 | 1424 | 31.4 | 2/3 |
| Ceifador do Véu | 90 | 11 | 0 | 0 | 9/15 | 1225 | 2572 | 36.1 | 0/3 |
| Tecelão de Fendas | 95 | 5 | 0 | 0 | 12/15 | 2122 | 1541 | 37.8 | 3/3 |
| Engenheiro de Cerco | 87 | 14 | 0 | 0 | 5/15 | 1369 | 1735 | 31.4 | 0/3 |
| Ferreiro de Thoren | 88 | 13 | 0 | 0 | 5/15 | 1392 | 2051 | 31.4 | 0/3 |
| Atirador Solar | 91 | 10 | 0 | 0 | 8/15 | 1628 | 2305 | 27.6 | 1/3 |
| Senhor das Tempestades | 94 | 7 | 0 | 0 | 12/15 | 2747 | 2398 | 34.9 | 2/3 |
| Sentinela do Bosque | 92 | 1 | 8 | 0 | 5/15 | 341 | 2217 | 35.5 | 0/3 |

## Andares com mais derrotas

| Andar | Descidas | KO | Limite | Porta | Chefes derrotados |
|---|---:|---:|---:|---:|---:|
| 100 | 0 | 24 | 1 | 2 | 3 |
| 101 | 0 | 17 | 9 | 0 | 19 |
| 80 | 8 | 16 | 3 | 0 | 13 |
| 50 | 9 | 15 | 3 | 0 | 15 |
| 70 | 6 | 15 | 6 | 0 | 9 |
| 75 | 6 | 15 | 6 | 0 | 13 |
| 90 | 6 | 15 | 6 | 0 | 15 |
| 84 | 16 | 11 | 0 | 0 | 0 |
| 93 | 20 | 7 | 0 | 0 | 0 |
| 98 | 21 | 6 | 0 | 0 | 0 |

## Comparação antes e depois dos ajustes

Os valores à esquerda foram medidos com o piloto corrigido antes dos ajustes das especializações. Os da direita vêm da nova bateria integral, com o mesmo piloto, nas mesmas condições e nos mesmos andares 15, 30, 45, 60, 75, 85, 90, 95, 100 e 101. Cada coluna compara totais de dez tentativas por ficha. A amostra é de uma semente e não permite generalizar taxas de vitória. No piso 95, 27 fichas chegaram ao próximo andar. O bloqueio observado no primeiro ensaio era de navegação do piloto. [Controle anterior](campanha-27-revisao.json).

| Especialização | Descidas | KO | Chefes derrotados | Abates |
|---|---:|---:|---:|---:|
| Alquimista | 4 → 4 | 6 → 6 | 1 → 1 | 58 → 58 |
| Assassino de Nyx | 6 → 6 | 4 → 4 | 4 → 4 | 80 → 80 |
| Bastião da Fonte | 6 → 6 | 0 → 0 | 7 → 7 | 41 → 42 |
| Espadachim Arcano | 4 → 5 | 6 → 5 | 2 → 2 | 77 → 92 |
| Cavaleiro de Sangue | 8 → 8 | 1 → 1 | 7 → 7 | 166 → 161 |
| Dançarino de Lâminas | 7 → 7 | 3 → 3 | 4 → 4 | 94 → 92 |
| Druida de Thandra | 5 → 5 | 1 → 1 | 2 → 2 | 59 → 59 |
| Duelista | 4 → 5 | 6 → 5 | 1 → 2 | 43 → 66 |
| Caçador de Tandra | 8 → 7 | 2 → 3 | 5 → 4 | 81 → 77 |
| Mago Glacial | 8 → 8 | 2 → 2 | 6 → 6 | 145 → 145 |
| Mestre dos Mortos | 7 → 6 | 3 → 4 | 6 → 6 | 119 → 117 |
| Médico de Campo | 4 → 4 | 1 → 1 | 2 → 2 | 58 → 58 |
| Monge de Selen | 6 → 6 | 1 → 1 | 5 → 5 | 46 → 45 |
| Arqueiro Lunar | 6 → 6 | 4 → 4 | 5 → 5 | 132 → 132 |
| Mestre das Feras | 6 → 6 | 4 → 4 | 6 → 6 | 175 → 175 |
| Paladino de Kanthor | 8 → 8 | 0 → 0 | 7 → 7 | 149 → 149 |
| Arauto da Peste | 7 → 7 | 3 → 3 | 5 → 5 | 128 → 128 |
| Sacerdote de Anya | 6 → 6 | 1 → 1 | 6 → 6 | 43 → 42 |
| Piromante | 5 → 5 | 5 → 5 | 5 → 5 | 172 → 172 |
| Berserker de Kaand | 8 → 8 | 0 → 0 | 8 → 8 | 136 → 136 |
| Ceifador do Véu | 7 → 6 | 3 → 4 | 4 → 4 | 119 → 121 |
| Tecelão de Fendas | 6 → 6 | 3 → 3 | 6 → 6 | 199 → 198 |
| Engenheiro de Cerco | 5 → 4 | 5 → 6 | 2 → 2 | 88 → 100 |
| Ferreiro de Thoren | 4 → 5 | 6 → 5 | 2 → 2 | 85 → 103 |
| Atirador Solar | 6 → 6 | 4 → 4 | 5 → 5 | 139 → 136 |
| Senhor das Tempestades | 7 → 7 | 3 → 3 | 7 → 7 | 254 → 254 |
| Sentinela do Bosque | 5 → 5 | 1 → 1 | 2 → 2 | 40 → 40 |
| **Total** | 163 → 162 | 78 → 79 | 122 → 122 | 2926 → 2978 |

## Expedição contínua anterior aos ajustes

Em um ensaio separado, o piloto desceu com a mesma ficha até derrota ou limite de tempo. A simulação preservou PV, XP, recursos, inventário e desgaste entre andares. Investiu pontos de atributo ao descer e tentou reparar arma e proteção abaixo de 25% de integridade. Cada personagem iniciou no nível 50 com equipamento intermediário, evoluções A, 20 poções médias, 15 kits padrão e, no caso dos arqueiros, 600 flechas. Não houve retorno à cidade, reposição externa ou troca de arma. Os testes começaram com inventário concedido.

A mediana da última tentativa foi o andar 30. Houve 8 derrotas e 19 limites de 90 s. Em 19 desses limites, a arma terminou sem durabilidade. O travessão indica que o equipamento já não constava na ficha após o KO. [Dados por andar](campanha-27-continua.json).

| Especialização | Último piso | Motivo | Nível ao entrar | Abates | Durabilidade ao fim |
|---|---:|---|---:|---:|---:|
| Alquimista | 30 | KO | 50 | 306 | — |
| Assassino de Nyx | 48 | KO | 50 | 593 | — |
| Bastião da Fonte | 30 | 90 s | 50 | 193 | 0 |
| Espadachim Arcano | 30 | KO | 50 | 521 | — |
| Cavaleiro de Sangue | 60 | 90 s | 50 | 727 | 0 |
| Dançarino de Lâminas | 47 | KO | 50 | 621 | — |
| Druida de Thandra | 30 | 90 s | 50 | 382 | 0 |
| Duelista | 44 | KO | 50 | 457 | — |
| Caçador de Tandra | 30 | KO | 50 | 377 | — |
| Mago Glacial | 37 | KO | 50 | 546 | — |
| Mestre dos Mortos | 30 | 90 s | 50 | 396 | 0 |
| Médico de Campo | 30 | 90 s | 50 | 320 | 0 |
| Monge de Selen | 30 | 90 s | 50 | 194 | 0 |
| Arqueiro Lunar | 20 | 90 s | 50 | 440 | 0 |
| Mestre das Feras | 30 | 90 s | 50 | 617 | 0 |
| Paladino de Kanthor | 60 | 90 s | 51 | 756 | 0 |
| Arauto da Peste | 30 | 90 s | 50 | 422 | 0 |
| Sacerdote de Anya | 20 | 90 s | 50 | 192 | 0 |
| Piromante | 30 | 90 s | 50 | 597 | 0 |
| Berserker de Kaand | 50 | 90 s | 50 | 713 | 0 |
| Ceifador do Véu | 30 | 90 s | 50 | 384 | 0 |
| Tecelão de Fendas | 30 | 90 s | 50 | 646 | 0 |
| Engenheiro de Cerco | 40 | KO | 50 | 591 | — |
| Ferreiro de Thoren | 15 | 90 s | 50 | 203 | 0 |
| Atirador Solar | 20 | 90 s | 50 | 445 | 0 |
| Senhor das Tempestades | 30 | 90 s | 50 | 674 | 0 |
| Sentinela do Bosque | 30 | 90 s | 50 | 325 | 0 |

## Expedição contínua com reabastecimento após os ajustes

Em uma segunda expedição por ficha, o piloto preservou o personagem, o desgaste, a experiência e os recursos entre os pisos. A cada dez descidas, o teste completou as reservas até 15 kits padrão, 20 poções médias e, para arqueiros, 600 flechas. Na entrada de cada novo piso, o piloto tentou reparar arma e armadura abaixo de 65% até atingir esse patamar ou esgotar kits. A cura continuou a depender das ações normais do jogo. O estoque foi concedido pelo teste sem compra nem débito de ouro. Como também mudaram os ajustes das builds e a manutenção, a comparação não isola o efeito da reposição.

As 1404 tentativas terminaram em 15 derrotas e 12 limites de tempo. A mediana do último piso foi 50. Foram confirmados 1154 reparos em 1154 comandos de reparo. Cada confirmação exigiu aumento da durabilidade e consumo de exatamente um kit.

O valor de catálogo das reposições foi de 100362 moedas no conjunto, excluindo o estoque inicial. O cálculo usa 2 por flecha, 90 por poção e 50 por kit. Não estima os preços de compra do mercador. A durabilidade indicada é a da arma imediatamente antes da última atualização. [Registros de reparo e estoque](campanha-27-logistica.json).

| Especialização | Último piso sem → com reposição | Parada | Reparos | Valor reposto | Durabilidade |
|---|---:|---|---:|---:|---:|
| Alquimista | 30 → 50 | KO | 25 | 4410 | 54 |
| Assassino de Nyx | 48 → 53 | KO | 28 | 4000 | 64 |
| Bastião da Fonte | 30 → 50 | 90 s | 51 | 2000 | 0 |
| Espadachim Arcano | 30 → 30 | 90 s | 20 | 1220 | 0 |
| Cavaleiro de Sangue | 60 → 70 | 90 s | 43 | 3680 | 43 |
| Dançarino de Lâminas | 47 → 51 | KO | 26 | 3950 | 68 |
| Druida de Thandra | 30 → 30 | 90 s | 18 | 590 | 0 |
| Duelista | 44 → 60 | KO | 27 | 4740 | 58 |
| Caçador de Tandra | 30 → 70 | KO | 75 | 10924 | 31 |
| Mago Glacial | 37 → 51 | KO | 49 | 5860 | 54 |
| Mestre dos Mortos | 30 → 50 | KO | 51 | 3250 | 12 |
| Médico de Campo | 30 → 30 | 90 s | 21 | 730 | 0 |
| Monge de Selen | 30 → 70 | 90 s | 73 | 3050 | 0 |
| Arqueiro Lunar | 20 → 50 | 90 s | 60 | 6196 | 12 |
| Mestre das Feras | 30 → 50 | KO | 51 | 3840 | 0 |
| Paladino de Kanthor | 60 → 98 | KO | 57 | 4530 | 71 |
| Arauto da Peste | 30 → 51 | KO | 54 | 5970 | 60 |
| Sacerdote de Anya | 20 → 70 | 90 s | 78 | 3430 | 0 |
| Piromante | 30 → 50 | KO | 46 | 3100 | 48 |
| Berserker de Kaand | 50 → 70 | 90 s | 42 | 1650 | 28 |
| Ceifador do Véu | 30 → 50 | KO | 50 | 2890 | 38 |
| Tecelão de Fendas | 30 → 50 | KO | 51 | 3340 | 33 |
| Engenheiro de Cerco | 40 → 30 | 90 s | 11 | 840 | 5 |
| Ferreiro de Thoren | 15 → 30 | 90 s | 3 | 2670 | 0 |
| Atirador Solar | 20 → 60 | KO | 74 | 9302 | 0 |
| Senhor das Tempestades | 30 → 50 | KO | 50 | 3290 | 52 |
| Sentinela do Bosque | 30 → 30 | 90 s | 20 | 910 | 0 |

Para testar outra vez, executar `node prototipo/testes/campanha-27.cjs logistica` e gerar novamente o relatório.

Executar `node prototipo/testes/campanha-27.cjs` e depois `node prototipo/testes/relatorio-campanha-27.cjs`. O argumento `continua` do primeiro comando executa as expedições contínuas na versão instalada. O argumento `revisao` repete apenas os dez andares críticos e grava campanha-27-ajuste.json. Os resultados por ficha e andar constam no [arquivo de dados](campanha-27.json).
