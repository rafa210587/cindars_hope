# As 14 duplas do herói

Execute `node prototipo/testes/balanco-duplas.cjs`. São 3.360 lutas de até 60 s. Cada combinação e patente enfrenta dois alvos em 20 sementes de 713 a 732, com e sem o preparo equipado. O controle equipa uma das duas técnicas por vez. O par usa as duas técnicas normalmente. Cada célula mostra **par / controle**.

Herói de nível 50, dez pontos de força, destreza e inteligência cada. Uma ação por segundo, primeiro a abertura, depois a resposta, depois um ataque leve de espada. Ossário começa com três ecos e pode repor com Toque do Véu. A arena troca armas básicas automaticamente e repõe as posições a cada segundo. A semente altera a distância inicial, o desvio lateral e a pressão de 4 a 6 de dano físico a cada três segundos. Sem reposição artificial de recursos.

Ambos os alvos têm 909 PV e nível 50 no andar 50. O guardião usa espécie e vida do mundo 713. O morcego serve para isolar o comportamento sem imunidades de chefe. Postura interrompida e projéteis roteirizados limitam a leitura de movimento, controle, vizinhos e quebra de postura. As vitórias são sobre esses alvos de teste, sem reproduzir a luta completa da campanha.

Vitórias em 20 tentativas. Segundos até a derrota do alvo somente nas vitórias. As demais medianas incluem derrotas e limite de tempo. Dano final limitado à vida inicial. Consumo bruto de mana, vigor e flechas. PV do herói ao fim. Janelas contam respostas lançadas com preparo disponível, sem garantir benefício extra no alvo.

## Guardião do andar 50 • enemy_cindershard_wyrm

| Combinação | Patente | Vitórias | Tempo (s) | Dano 10 s | Dano final | Mana | Vigor | Flechas | PV | Janelas |
|---|---|---|---|---|---|---|---|---|---|---|
| Circuito da maré (E1 → M10) | I | 14 / 14 | 50,2 / 50,2 | 188 / 188 | 909 / 909 | 170 / 170 | 256 / 256 | 0 / 0 | 12,5 / 12,5 | 8 / 0 |
| Circuito da maré (E1 → M10) | II | 20 / 20 | 42,8 / 42,8 | 218 / 218 | 909 / 909 | 151 / 151 | 220 / 220 | 0 / 0 | 25 / 25 | 7 / 0 |
| Circuito da maré (E1 → M10) | III | 20 / 20 | 35,2 / 35,2 | 252 / 252 | 909 / 909 | 123 / 123 | 184 / 184 | 0 / 0 | 35 / 35 | 6 / 0 |
| Cerco do bosque (J1 → S20) | I | 0 / 0 | — / — | 135 / 135 | 757,5 / 757,5 | 60 / 60 | 427 / 427 | 0 / 0 | 0 / 0 | 5 / 0 |
| Cerco do bosque (J1 → S20) | II | 7 / 7 | 56,4 / 56,4 | 158 / 158 | 896 / 896 | 60 / 60 | 419 / 419 | 0 / 0 | 0 / 0 | 5 / 0 |
| Cerco do bosque (J1 → S20) | III | 13 / 13 | 52,4 / 52,4 | 172 / 172 | 909 / 909 | 60 / 60 | 395 / 395 | 0 / 0 | 10 / 10 | 5 / 0 |
| Gume da falha (P1 → L2) | I | 0 / 0 | — / — | 138 / 138 | 701 / 701 | 0 / 0 | 436 / 436 | 0 / 0 | 0 / 0 | 7 / 0 |
| Gume da falha (P1 → L2) | II | 0 / 0 | — / — | 154 / 154 | 793,5 / 793,5 | 0 / 0 | 436 / 436 | 0 / 0 | 0 / 0 | 7 / 0 |
| Gume da falha (P1 → L2) | III | 7 / 7 | 58,2 / 58,2 | 172 / 172 | 886,5 / 886,5 | 0 / 0 | 436 / 436 | 0 / 0 | 0 / 0 | 7 / 0 |
| Reflexo solar (L1 → D21) | I | 0 / 0 | — / — | 161 / 161 | 772 / 772 | 0 / 0 | 445 / 445 | 5 / 5 | 25 / 25 | 3 / 0 |
| Reflexo solar (L1 → D21) | II | 2 / 2 | 57,2 / 57,2 | 181 / 181 | 851,5 / 851,5 | 0 / 0 | 445 / 445 | 5 / 5 | 25 / 25 | 3 / 0 |
| Reflexo solar (L1 → D21) | III | 20 / 20 | 50,5 / 50,5 | 230 / 230 | 909 / 909 | 0 / 0 | 391 / 391 | 5 / 5 | 40 / 40 | 3 / 0 |
| Estilhaço de osso (N2 → C10) | I | 0 / 0 | — / — | 118 / 118 | 771,5 / 771,5 | 108 / 108 | 368 / 368 | 0 / 0 | 0 / 0 | 0 / 0 |
| Estilhaço de osso (N2 → C10) | II | 3 / 3 | 59,4 / 59,4 | 130 / 130 | 872 / 872 | 108 / 108 | 368 / 368 | 0 / 0 | 0 / 0 | 0 / 0 |
| Estilhaço de osso (N2 → C10) | III | 13 / 13 | 53,4 / 53,4 | 142 / 142 | 909 / 909 | 102 / 102 | 336 / 336 | 0 / 0 | 7,5 / 7,5 | 0 / 0 |
| Balança de guerra (A1 → C20) | I | 0 / 0 | — / — | 144 / 144 | 790 / 790 | 80 / 80 | 426 / 426 | 0 / 0 | 5 / 5 | 1 / 0 |
| Balança de guerra (A1 → C20) | II | 20 / 20 | 45,3 / 45,3 | 186 / 186 | 909 / 909 | 64 / 64 | 339 / 339 | 0 / 0 | 55 / 55 | 2 / 0 |
| Balança de guerra (A1 → C20) | III | 20 / 20 | 36,2 / 36,2 | 222 / 222 | 909 / 909 | 48 / 48 | 276 / 276 | 0 / 0 | 60 / 60 | 2 / 0 |
| Travessia de gelo (J2 → M03) | I | 20 / 20 | 39,2 / 39,2 | 214,5 / 214,5 | 909 / 909 | 132 / 132 | 192 / 192 | 0 / 0 | 35 / 35 | 0 / 0 |
| Travessia de gelo (J2 → M03) | II | 20 / 20 | 34,2 / 34,2 | 249,5 / 249,5 | 909 / 909 | 106 / 106 | 176 / 176 | 0 / 0 | 40 / 40 | 0 / 0 |
| Travessia de gelo (J2 → M03) | III | 20 / 20 | 29,4 / 29,4 | 282,5 / 282,5 | 909 / 909 | 99 / 99 | 144 / 144 | 0 / 0 | 50 / 50 | 0 / 0 |
| Sangue febril (N3 → D06) | I | 13 / 13 | 52,2 / 52,2 | 156,5 / 156,5 | 909 / 909 | 70 / 70 | 328 / 328 | 12 / 12 | 10 / 10 | 7 / 0 |
| Sangue febril (N3 → D06) | II | 20 / 20 | 45,2 / 45,2 | 178 / 178 | 909 / 909 | 70 / 70 | 292 / 292 | 10 / 10 | 20 / 20 | 6 / 0 |
| Sangue febril (N3 → D06) | III | 20 / 20 | 40,2 / 40,2 | 200 / 200 | 909 / 909 | 60 / 60 | 262 / 262 | 9 / 9 | 30 / 30 | 6 / 0 |
| Olho da tempestade (M20 → M18) | I | 20 / 20 | 39,7 / 39,7 | 225 / 225 | 909 / 909 | 128 / 128 | 240 / 240 | 0 / 0 | 30 / 30 | 0 / 0 |
| Olho da tempestade (M20 → M18) | II | 20 / 20 | 28,7 / 28,7 | 290 / 290 | 909 / 909 | 90 / 90 | 180 / 180 | 0 / 0 | 48 / 48 | 0 / 0 |
| Olho da tempestade (M20 → M18) | III | 20 / 20 | 23,2 / 23,2 | 338,5 / 338,5 | 909 / 909 | 78 / 78 | 144 / 144 | 0 / 0 | 55 / 55 | 0 / 0 |
| Caçada solar (D01 → D21) | I | 0 / 0 | — / — | 114 / 114 | 666 / 666 | 0 / 0 | 386 / 386 | 6 / 6 | 0 / 0 | 6 / 0 |
| Caçada solar (D01 → D21) | II | 0 / 0 | — / — | 131 / 131 | 770,5 / 770,5 | 0 / 0 | 386 / 386 | 6 / 6 | 0 / 0 | 6 / 0 |
| Caçada solar (D01 → D21) | III | 6 / 6 | 53,5 / 53,5 | 150 / 150 | 884,5 / 884,5 | 0 / 0 | 362 / 362 | 6 / 6 | 0 / 0 | 6 / 0 |
| Revanche (C23 → C20) | I | 0 / 0 | — / — | 140 / 140 | 659 / 659 | 0 / 0 | 454 / 454 | 0 / 0 | 81 / 81 | 1 / 0 |
| Revanche (C23 → C20) | II | 0 / 0 | — / — | 177 / 177 | 742 / 742 | 0 / 0 | 454 / 454 | 0 / 0 | 92 / 92 | 1 / 0 |
| Revanche (C23 → C20) | III | 0 / 0 | — / — | 192 / 192 | 779,5 / 779,5 | 0 / 0 | 454 / 454 | 0 / 0 | 100 / 100 | 1 / 0 |
| Trilha de brasas (M16 → M05) | I | 0 / 0 | — / — | 72 / 72 | 459 / 459 | 200 / 200 | 296 / 296 | 0 / 0 | 0 / 0 | 6 / 0 |
| Trilha de brasas (M16 → M05) | II | 0 / 0 | — / — | 72 / 72 | 459 / 459 | 208 / 208 | 296 / 296 | 0 / 0 | 0 / 0 | 9 / 0 |
| Trilha de brasas (M16 → M05) | III | 0 / 0 | — / — | 60 / 60 | 447 / 447 | 212 / 212 | 288 / 288 | 0 / 0 | 0 / 0 | 8 / 0 |
| Combustão tóxica (M11 → M05) | I | 13 / 0 | 53,4 / — | 150 / 128 | 909 / 813 | 186 / 212 | 248 / 272 | 0 / 0 | 10 / 0 | 8 / 0 |
| Combustão tóxica (M11 → M05) | II | 20 / 13 | 44,4 / 55,2 | 170 / 147 | 909 / 909 | 160 / 194 | 216 / 264 | 0 / 0 | 22,5 / 5 | 7 / 0 |
| Combustão tóxica (M11 → M05) | III | 20 / 13 | 40,2 / 50,4 | 189 / 160 | 909 / 909 | 142 / 176 | 200 / 240 | 0 / 0 | 30 / 10 | 6 / 0 |
| Águas protetoras (M15 → M06) | I | 0 / 0 | — / — | 72 / 72 | 528 / 528 | 180 / 180 | 336 / 336 | 0 / 0 | 100 / 100 | 9 / 0 |
| Águas protetoras (M15 → M06) | II | 0 / 0 | — / — | 72 / 72 | 528 / 528 | 180 / 180 | 336 / 336 | 0 / 0 | 100 / 100 | 9 / 0 |
| Águas protetoras (M15 → M06) | III | 0 / 0 | — / — | 72 / 72 | 528 / 528 | 180 / 180 | 336 / 336 | 0 / 0 | 100 / 100 | 9 / 0 |

## Morcego de referência

| Combinação | Patente | Vitórias | Tempo (s) | Dano 10 s | Dano final | Mana | Vigor | Flechas | PV | Janelas |
|---|---|---|---|---|---|---|---|---|---|---|
| Circuito da maré (E1 → M10) | I | 20 / 20 | 41,2 / 41,2 | 229 / 229 | 909 / 909 | 142 / 142 | 216 / 216 | 0 / 0 | 27,5 / 27,5 | 7 / 0 |
| Circuito da maré (E1 → M10) | II | 20 / 20 | 37,4 / 37,4 | 257 / 257 | 909 / 909 | 132 / 132 | 192 / 192 | 0 / 0 | 35 / 35 | 6 / 0 |
| Circuito da maré (E1 → M10) | III | 20 / 20 | 33,8 / 33,8 | 289 / 289 | 909 / 909 | 118 / 118 | 176 / 176 | 0 / 0 | 40 / 40 | 5,5 / 0 |
| Cerco do bosque (J1 → S20) | I | 20 / 20 | 45,2 / 45,2 | 207 / 207 | 909 / 909 | 50 / 50 | 348 / 348 | 0 / 0 | 20 / 20 | 4 / 0 |
| Cerco do bosque (J1 → S20) | II | 20 / 20 | 38,2 / 38,2 | 239 / 239 | 909 / 909 | 40 / 40 | 300 / 300 | 0 / 0 | 35 / 35 | 4 / 0 |
| Cerco do bosque (J1 → S20) | III | 20 / 20 | 34,9 / 34,9 | 255 / 255 | 909 / 909 | 40 / 40 | 276 / 276 | 0 / 0 | 37,5 / 37,5 | 4 / 0 |
| Gume da falha (P1 → L2) | I | 13 / 13 | 49,2 / 49,2 | 205 / 205 | 909 / 909 | 0 / 0 | 384 / 384 | 0 / 0 | 12,5 / 12,5 | 6 / 0 |
| Gume da falha (P1 → L2) | II | 20 / 20 | 45,2 / 45,2 | 223 / 223 | 909 / 909 | 0 / 0 | 360 / 360 | 0 / 0 | 20 / 20 | 5 / 0 |
| Gume da falha (P1 → L2) | III | 20 / 20 | 40,2 / 40,2 | 249 / 249 | 909 / 909 | 0 / 0 | 324 / 324 | 0 / 0 | 45 / 45 | 5 / 0 |
| Reflexo solar (L1 → D21) | I | 20 / 20 | 47,2 / 47,2 | 234 / 234 | 909 / 909 | 0 / 0 | 371 / 371 | 4 / 4 | 40 / 40 | 2 / 0 |
| Reflexo solar (L1 → D21) | II | 20 / 20 | 41,2 / 41,2 | 259 / 259 | 909 / 909 | 0 / 0 | 332 / 332 | 4 / 4 | 50 / 50 | 2 / 0 |
| Reflexo solar (L1 → D21) | III | 20 / 20 | 32,9 / 32,9 | 326 / 326 | 909 / 909 | 0 / 0 | 275 / 275 | 3,5 / 3,5 | 62,5 / 62,5 | 2 / 0 |
| Estilhaço de osso (N2 → C10) | I | 13 / 13 | 49,2 / 49,2 | 175 / 175 | 909 / 909 | 93 / 93 | 310 / 310 | 0 / 0 | 15 / 15 | 7 / 0 |
| Estilhaço de osso (N2 → C10) | II | 20 / 20 | 45,4 / 45,4 | 191 / 191 | 909 / 909 | 87 / 87 | 294 / 294 | 0 / 0 | 20 / 20 | 7 / 0 |
| Estilhaço de osso (N2 → C10) | III | 20 / 20 | 41,2 / 41,2 | 205 / 205 | 909 / 909 | 78 / 78 | 268 / 268 | 0 / 0 | 25 / 25 | 6 / 0 |
| Balança de guerra (A1 → C20) | I | 20 / 20 | 45,7 / 45,7 | 206 / 206 | 909 / 909 | 64 / 64 | 339 / 339 | 0 / 0 | 25 / 25 | 1 / 0 |
| Balança de guerra (A1 → C20) | II | 20 / 20 | 33,4 / 33,4 | 259 / 259 | 909 / 909 | 48 / 48 | 252 / 252 | 0 / 0 | 65 / 65 | 2 / 0 |
| Balança de guerra (A1 → C20) | III | 20 / 20 | 27,2 / 27,2 | 303 / 303 | 909 / 909 | 40 / 40 | 205 / 205 | 0 / 0 | 70 / 70 | 2 / 0 |
| Travessia de gelo (J2 → M03) | I | 20 / 20 | 45,2 / 45,2 | 194 / 194 | 909 / 909 | 146 / 146 | 224 / 224 | 0 / 0 | 40 / 40 | 4 / 0 |
| Travessia de gelo (J2 → M03) | II | 20 / 20 | 41,4 / 41,4 | 216 / 216 | 909 / 909 | 139 / 139 | 200 / 200 | 0 / 0 | 55 / 55 | 5 / 0 |
| Travessia de gelo (J2 → M03) | III | 20 / 20 | 36,2 / 36,2 | 238 / 238 | 909 / 909 | 113 / 113 | 184 / 184 | 0 / 0 | 55 / 55 | 4 / 0 |
| Sangue febril (N3 → D06) | I | 20 / 20 | 38,5 / 38,5 | 224,5 / 224,5 | 909 / 909 | 60 / 60 | 246 / 246 | 9 / 9 | 35 / 35 | 6 / 0 |
| Sangue febril (N3 → D06) | II | 20 / 20 | 33,5 / 33,5 | 254,5 / 254,5 | 909 / 909 | 50 / 50 | 216 / 216 | 8 / 8 | 40 / 40 | 5 / 0 |
| Sangue febril (N3 → D06) | III | 20 / 20 | 29,5 / 29,5 | 285 / 285 | 909 / 909 | 40 / 40 | 194 / 194 | 7 / 7 | 50 / 50 | 4 / 0 |
| Olho da tempestade (M20 → M18) | I | 20 / 20 | 32,4 / 32,4 | 275 / 275 | 909 / 909 | 116 / 116 | 192 / 192 | 0 / 0 | 45 / 45 | 3 / 0 |
| Olho da tempestade (M20 → M18) | II | 20 / 20 | 24,7 / 24,7 | 356 / 356 | 909 / 909 | 90 / 90 | 144 / 144 | 0 / 0 | 55 / 55 | 2 / 0 |
| Olho da tempestade (M20 → M18) | III | 20 / 20 | 21,4 / 21,4 | 406 / 406 | 909 / 909 | 78 / 78 | 128 / 128 | 0 / 0 | 60 / 60 | 1 / 0 |
| Caçada solar (D01 → D21) | I | 0 / 0 | — / — | 151 / 147 | 852 / 828 | 0 / 0 | 386 / 386 | 6 / 6 | 0 / 0 | 6 / 0 |
| Caçada solar (D01 → D21) | II | 13 / 11 | 53,5 / 55,2 | 170 / 164 | 909 / 909 | 0 / 0 | 362 / 362 | 6 / 6 | 10 / 5 | 6 / 0 |
| Caçada solar (D01 → D21) | III | 18 / 15 | 45,2 / 49,2 | 191 / 184 | 909 / 909 | 0 / 0 | 315 / 333 | 5 / 5 | 20 / 12,5 | 5 / 0 |
| Revanche (C23 → C20) | I | 13 / 13 | 53,2 / 53,2 | 207 / 207 | 909 / 909 | 0 / 0 | 421,5 / 421,5 | 0 / 0 | 81 / 81 | 1 / 0 |
| Revanche (C23 → C20) | II | 19 / 19 | 43,2 / 43,2 | 255 / 255 | 909 / 909 | 0 / 0 | 360 / 360 | 0 / 0 | 97 / 97 | 1 / 0 |
| Revanche (C23 → C20) | III | 20 / 20 | 41,2 / 41,2 | 279 / 279 | 909 / 909 | 0 / 0 | 340 / 340 | 0 / 0 | 100 / 100 | 1 / 0 |
| Trilha de brasas (M16 → M05) | I | 20 / 20 | 43,2 / 46,8 | 196 / 181 | 909 / 909 | 152 / 172 | 224 / 236 | 0 / 0 | 22,5 / 20 | 5 / 0 |
| Trilha de brasas (M16 → M05) | II | 20 / 17 | 39,2 / 46,2 | 227 / 191 | 909 / 909 | 160 / 192 | 192 / 240 | 0 / 0 | 30 / 15 | 8 / 0 |
| Trilha de brasas (M16 → M05) | III | 20 / 20 | 32,7 / 41,2 | 241 / 198 | 909 / 909 | 160 / 180 | 136 / 192 | 0 / 0 | 42,5 / 25 | 8 / 0 |
| Combustão tóxica (M11 → M05) | I | 20 / 20 | 31,2 / 33,4 | 263 / 256 | 909 / 909 | 106 / 124 | 160 / 160 | 0 / 0 | 45 / 40 | 5 / 0 |
| Combustão tóxica (M11 → M05) | II | 20 / 20 | 28,2 / 29,4 | 294 / 286,5 | 909 / 909 | 98 / 106 | 144 / 144 | 0 / 0 | 50 / 47,5 | 4 / 0 |
| Combustão tóxica (M11 → M05) | III | 20 / 20 | 23,4 / 25,4 | 340 / 330 | 909 / 909 | 80 / 88 | 120 / 128 | 0 / 0 | 55 / 55 | 4 / 0 |
| Águas protetoras (M15 → M06) | I | 0 / 0 | — / — | 108 / 108 | 792 / 792 | 180 / 180 | 336 / 336 | 0 / 0 | 100 / 100 | 9 / 0 |
| Águas protetoras (M15 → M06) | II | 0 / 0 | — / — | 108 / 108 | 792 / 792 | 180 / 180 | 336 / 336 | 0 / 0 | 100 / 100 | 9 / 0 |
| Águas protetoras (M15 → M06) | III | 0 / 0 | — / — | 108 / 108 | 792 / 792 | 180 / 180 | 336 / 336 | 0 / 0 | 100 / 100 | 9 / 0 |

## Alertas na patente III

Destacam-se medianas sem janela, diferença de pelo menos quatro vitórias ou variação de 15% no tempo ou dano final. O tempo considera somente sobreviventes. Uma vitória adicional lenta pode elevar essa mediana.

- Guardião • Estilhaço de osso — mediana sem janela de resposta.
- Guardião • Travessia de gelo — mediana sem janela de resposta.
- Guardião • Olho da tempestade — mediana sem janela de resposta.
- Guardião • Combustão tóxica — 20 / 13 vitórias, 40,2 / 50,4 s e 909 / 909 de dano final.
- Morcego • Trilha de brasas — 20 / 20 vitórias, 32,7 / 41,2 s e 909 / 909 de dano final.

O guardião resiste a deslocamento e controle e seus tiros ignoram o Vigia da Maré. Combustão tóxica concentra metade do dano dos pulsos pendentes em uma explosão venenosa. As duplas de área e defesa precisam também de cenários com grupos ou pressão variável.
