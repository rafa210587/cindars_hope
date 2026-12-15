# Campanha com os 30 companheiros

Semente 713, herói mago a partir de uma partida nova. Cada formação atravessou os 101 andares, integrou quatro fragmentos e recarregou o save da Fonte para proteger, selar e usar. Cada dupla levou um único companheiro com espada de ferro e armadura de couro. O teste prepara os requisitos sociais, usa os comandos de recrutamento e abrevia o deslocamento até encontros, escadas e prédios. Os encontros usam o relógio de combate em passos de 0,1 s. O herói troca fogo por eletricidade contra o dragão imune quando já aprendeu a técnica.

O nível do herói e os inimigos derrotados são medidos antes da escolha. O tempo soma os passos simulados nas lutas e nas saídas para descanso, incluindo os três desfechos. Os PV perdidos somam as quedas líquidas de vida por passo. Chefes soma o tempo mirando os 15 guardiões da descida. Usar mede o confronto após escolher usar a Fonte. As quantidades de inimigos derrotados variam porque o roteiro limita tentativas por andar. Os tempos não representam duração de jogo manual nem dano por segundo.

Para reproduzir, execute `node prototipo/testes/grimorio-duplas.cjs ferraria` e `node prototipo/testes/grimorio-duplas.cjs`. Na primeira variante, a cada descanso com cinco pontos de durabilidade ou menos o herói tenta pagar o reparo no balcão. A segunda permite apenas reparos das próprias técnicas da dupla.

## Com acesso à ferraria

| Formação | Derrotados | Nível | Descansos | PV perdidos | Tempo (s) | Chefes (s) | Usar (s) | Reparos pagos |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Herói sozinho | 506 | 34 | 270 | 17686 | 2121,2 | 553,5 | 184,4 | 2 |
| Ser Alaric Veyr | 595 | 36 | 198 | 12371 | 1865,7 | 408,9 | 138,8 | 2 |
| Brumdar Ferro-Quieto | 705 | 40 | 160 | 8095 | 1620,2 | 189,9 | 14,4 | 0 |
| Padre Corvus | 600 | 36 | 201 | 14769 | 1927,9 | 406,8 | 160,6 | 2 |
| Dagna Rocha-Morna | 654 | 38 | 151 | 8643 | 1572,6 | 220,9 | 28,3 | 0 |
| Eiran Valeclaro | 625 | 37 | 207 | 13773 | 1899,3 | 383 | 169,5 | 2 |
| Gruta Panela-Funda | 660 | 39 | 133 | 8361 | 1563,6 | 198,3 | 29,5 | 0 |
| Gurd Carvalho-Torto | 689 | 39 | 143 | 7561 | 1565,2 | 168,3 | 24,8 | 0 |
| Hess Couro-Fundo | 680 | 39 | 145 | 7548 | 1608,8 | 209 | 31,2 | 0 |
| Hund Carvalho-Torto | 626 | 37 | 219 | 14860 | 1967,3 | 418,1 | 152,6 | 2 |
| Liora Canta-Rio | 604 | 37 | 208 | 15074 | 1957,5 | 407,7 | 165,8 | 2 |
| Maelor Cinza | 635 | 38 | 196 | 11423 | 1939,7 | 397,3 | 125,7 | 2 |
| Mara Vellum | 583 | 36 | 218 | 14195 | 1928,3 | 398,7 | 179,9 | 2 |
| Mella Forno-Quente | 634 | 38 | 139 | 7917 | 1570,7 | 187,2 | 23,6 | 0 |
| Mirela dos Laços | 698 | 39 | 134 | 7691 | 1618,6 | 170 | 28,2 | 0 |
| Nimble Galhobaixo | 683 | 39 | 141 | 7681 | 1602,9 | 191,7 | 22,9 | 0 |
| Orlan Pouso-Curto | 648 | 39 | 139 | 7681 | 1622,3 | 212,6 | 15,5 | 1 |
| Ozzra Fumacazul | 622 | 37 | 215 | 13606 | 1879,9 | 351,8 | 125,6 | 2 |
| Pip Semente-Solta | 608 | 37 | 209 | 13183 | 1867,7 | 403,5 | 147,5 | 2 |
| Renko Três-Sorrisos | 606 | 37 | 194 | 11981 | 1839,1 | 359,4 | 141,8 | 2 |
| Sael Maré-Quieta | 622 | 37 | 206 | 13703 | 1904 | 379,8 | 160 | 2 |
| Savra Escama-Verde | 638 | 37 | 211 | 14155 | 1930,8 | 375,3 | 159,1 | 2 |
| Sylveth | 579 | 36 | 228 | 15331 | 1830,2 | 392,6 | 162,1 | 2 |
| Thalindra Véu-de-Lua | 651 | 38 | 201 | 12568 | 1768,3 | 324,6 | 120,1 | 2 |
| Tibbet Vela-Torta | 613 | 38 | 211 | 14812 | 1830,8 | 396,2 | 161,2 | 2 |
| Tovin Mãos-de-Selo | 670 | 39 | 135 | 6969 | 1594,9 | 201,8 | 15,5 | 0 |
| Peregrino de Vaalara | 619 | 36 | 230 | 15145 | 1959,8 | 423,2 | 180,2 | 2 |
| Nymirian | 643 | 38 | 201 | 14066 | 1967,3 | 400,2 | 149,8 | 2 |
| Ancião Velorin | 591 | 37 | 186 | 12136 | 1891 | 413,3 | 149,1 | 2 |
| Yael Noite-Mansa | 627 | 37 | 212 | 13915 | 1863 | 380,6 | 139,7 | 2 |
| Zrix das Estradas | 579 | 35 | 231 | 15771 | 1875,7 | 422,3 | 167,3 | 2 |
| **Mediana das duplas** | 626,5 | 37,0 | 201,0 | 12875,5 | 1864,3 | 380,2 | 140,8 | 2,0 |

## Sem visitas à ferraria

| Formação | Derrotados | Nível | Descansos | PV perdidos | Tempo (s) | Chefes (s) | Usar (s) | Reparos pagos |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Herói sozinho | 343 | 30 | 357 | 23309 | 2245 | 788,8 | 155,4 | 0 |
| Ser Alaric Veyr | 424 | 32 | 293 | 19622 | 2017,9 | 601,7 | 161,9 | 0 |
| Brumdar Ferro-Quieto | 705 | 40 | 160 | 8095 | 1620,2 | 189,9 | 14,4 | 0 |
| Padre Corvus | 471 | 33 | 256 | 18146 | 2183,8 | 588,2 | 146,4 | 0 |
| Dagna Rocha-Morna | 654 | 38 | 151 | 8643 | 1572,6 | 220,9 | 28,3 | 0 |
| Eiran Valeclaro | 481 | 34 | 295 | 19263 | 2180,2 | 602,5 | 178 | 0 |
| Gruta Panela-Funda | 660 | 39 | 133 | 8361 | 1563,6 | 198,3 | 29,5 | 0 |
| Gurd Carvalho-Torto | 689 | 39 | 143 | 7561 | 1565,2 | 168,3 | 24,8 | 0 |
| Hess Couro-Fundo | 680 | 39 | 145 | 7548 | 1608,8 | 209 | 31,2 | 0 |
| Hund Carvalho-Torto | 451 | 32 | 311 | 20827 | 2109,9 | 605,1 | 167,7 | 0 |
| Liora Canta-Rio | 424 | 32 | 282 | 19083 | 2069,6 | 609,1 | 168,5 | 0 |
| Maelor Cinza | 437 | 32 | 287 | 18698 | 2046,9 | 595 | 127,9 | 0 |
| Mara Vellum | 379 | 31 | 323 | 21633 | 2113,5 | 651,3 | 197,3 | 0 |
| Mella Forno-Quente | 634 | 38 | 139 | 7917 | 1570,7 | 187,2 | 23,6 | 0 |
| Mirela dos Laços | 698 | 39 | 134 | 7691 | 1618,6 | 170 | 28,2 | 0 |
| Nimble Galhobaixo | 683 | 39 | 141 | 7681 | 1602,9 | 191,7 | 22,9 | 0 |
| Orlan Pouso-Curto | 693 | 39 | 150 | 8570 | 1671,8 | 194,5 | 14,2 | 0 |
| Ozzra Fumacazul | 483 | 34 | 275 | 18190 | 1974,3 | 538,1 | 120,5 | 0 |
| Pip Semente-Solta | 496 | 34 | 299 | 19536 | 2177,6 | 551,8 | 171,2 | 0 |
| Renko Três-Sorrisos | 483 | 33 | 286 | 18514 | 2207,6 | 586,4 | 172,4 | 0 |
| Sael Maré-Quieta | 481 | 32 | 294 | 19319 | 2173,7 | 581,3 | 158,2 | 0 |
| Savra Escama-Verde | 448 | 32 | 274 | 18259 | 2133,4 | 601,2 | 151,8 | 0 |
| Sylveth | 473 | 33 | 309 | 20275 | 2089,6 | 559,3 | 175,4 | 0 |
| Thalindra Véu-de-Lua | 546 | 35 | 270 | 17282 | 2040,7 | 498,1 | 139,8 | 0 |
| Tibbet Vela-Torta | 447 | 32 | 284 | 18976 | 2072,3 | 636 | 159,5 | 0 |
| Tovin Mãos-de-Selo | 670 | 39 | 135 | 6969 | 1594,9 | 201,8 | 15,5 | 0 |
| Peregrino de Vaalara | 507 | 34 | 269 | 17419 | 2215,2 | 615,1 | 154,5 | 0 |
| Nymirian | 439 | 32 | 284 | 19533 | 2120,2 | 601,1 | 166,3 | 0 |
| Ancião Velorin | 389 | 31 | 302 | 19543 | 2134 | 680,4 | 176,6 | 0 |
| Yael Noite-Mansa | 448 | 32 | 310 | 19735 | 2150,3 | 585 | 140,9 | 0 |
| Zrix das Estradas | 458 | 32 | 279 | 17662 | 2076,3 | 568,8 | 143,5 | 0 |
| **Mediana das duplas** | 482,0 | 33,5 | 277,0 | 18224,5 | 2070,9 | 575,0 | 144,9 | 0,0 |
