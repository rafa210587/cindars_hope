# Companheiros de Vaalara • comparação da IA

Executado com `node prototipo/testes/balanco-aliados.cjs`. Foram 9.000 lutas com parceiro e 100 controles solo. Os níveis 10, 25, 50, 75 e 100 usam 20 sementes de 713 até 1036, passo 17, nos três modos. Equipamento padrão do parceiro, herói de espada com a técnica de resposta disponível, sem atacar. A cada 5 segundos chega um projétil físico de 6 de dano. Um ou três morcegos com PV ampliados e postura interrompida, em oito direções.

Os números agregados são medianas das medianas de cada parceiro por nível e modo. Dano por alvo após 10 e 60 s. PV é a diferença de vida final em relação ao controle sem parceiro, incluindo cura e prevenção. Janelas contam a técnica de abertura preferida, mesmo se o herói não responder. A coluna de ações distintas é a união das técnicas usadas espontaneamente nas 20 sementes. As doze ações de cada parceiro são verificadas também em isolamento por `testes/escolas-aliados.test.cjs`.

A arena mede contribuição sob pressão fixa. Não estima chance de vencer chefes, consumo em uma campanha contínua ou qualidade de movimentação em corredores. Baixo dano de um suporte precisa ser lido junto da vida preservada e das aberturas.

| Nível | Modo | Dano 10 s | Dano 60 s | PV | Ações | Janelas |
|---|---|---:|---:|---:|---:|---:|
| 10 | Preparar dupla | 65,8 | 378,7 | 18,0 | 12,0 | 4,5 |
| 10 | Proteger | 65,6 | 376,0 | 20,5 | 12,0 | 3,8 |
| 10 | Pressionar | 66,5 | 403,7 | 18,0 | 12,0 | 0,0 |
| 25 | Preparar dupla | 64,7 | 407,9 | 19,0 | 13,0 | 5,0 |
| 25 | Proteger | 68,5 | 435,0 | 54,5 | 13,0 | 3,0 |
| 25 | Pressionar | 74,8 | 448,0 | 19,0 | 13,0 | 1,0 |
| 50 | Preparar dupla | 65,2 | 398,3 | 24,0 | 13,0 | 6,3 |
| 50 | Proteger | 65,7 | 414,1 | 55,5 | 13,0 | 4,0 |
| 50 | Pressionar | 71,4 | 436,1 | 24,0 | 13,0 | 3,0 |
| 75 | Preparar dupla | 61,2 | 348,7 | 26,5 | 14,0 | 6,0 |
| 75 | Proteger | 60,8 | 401,6 | 53,0 | 14,0 | 4,0 |
| 75 | Pressionar | 66,0 | 434,4 | 21,0 | 14,0 | 2,0 |
| 100 | Preparar dupla | 51,8 | 308,7 | 26,5 | 14,0 | 6,0 |
| 100 | Proteger | 51,9 | 353,0 | 53,5 | 14,0 | 4,0 |
| 100 | Pressionar | 60,3 | 407,7 | 21,0 | 14,0 | 2,0 |

## Nível 10

| Parceiro | Dupla 10 s | Dupla 60 s | Pressão 60 s | PV ao proteger | Ações distintas nos 3 modos¹ | Janelas em dupla |
|---|---:|---:|---:|---:|---|---:|
| Ser Alaric Veyr | 67,7 | 436,0 | 436,0 | 61,0 | 4 / 4 / 4 | 6,0 |
| Brumdar Ferro-Quieto | 85,3 | 540,5 | 538,0 | 0,0 | 4 / 4 / 4 | 3,0 |
| Padre Corvus | 56,0 | 326,7 | 326,7 | 72,0 | 4 / 3 / 4 | 0,0 |
| Dagna Rocha-Morna | 70,0 | 438,3 | 438,3 | 0,0 | 4 / 4 / 4 | 6,0 |
| Eiran Valeclaro | 56,7 | 329,2 | 329,2 | 30,0 | 4 / 4 / 4 | 6,0 |
| Gruta Panela-Funda | 56,0 | 326,7 | 326,7 | 66,0 | 4 / 4 / 4 | 0,0 |
| Gurd Carvalho-Torto | 77,0 | 469,2 | 469,2 | 0,0 | 4 / 4 / 4 | 0,0 |
| Hess Couro-Fundo | 67,7 | 429,3 | 429,3 | 62,0 | 4 / 4 / 4 | 0,0 |
| Hund Carvalho-Torto | 78,3 | 472,0 | 472,0 | 62,0 | 4 / 4 / 4 | 0,0 |
| Liora Canta-Rio | 56,3 | 291,0 | 267,0 | 72,0 | 4 / 4 / 3 | 0,0 |
| Maelor Cinza | 56,0 | 326,7 | 326,7 | 18,0 | 3 / 3 / 3 | 0,0 |
| Mara Vellum | 60,7 | 354,7 | 382,7 | 0,0 | 2 / 4 / 1 | 6,0 |
| Mella Forno-Quente | 58,0 | 338,7 | 362,7 | 72,0 | 4 / 4 / 3 | 6,0 |
| Mirela dos Laços | 56,0 | 326,7 | 326,7 | 63,0 | 4 / 4 / 4 | 2,0 |
| Nimble Galhobaixo | 75,7 | 445,3 | 445,3 | 0,0 | 4 / 4 / 4 | 0,0 |
| Orlan Pouso-Curto | 59,7 | 337,7 | 330,0 | 44,0 | 3 / 4 / 3 | 6,0 |
| Ozzra Fumacazul | 79,3 | 498,0 | 493,5 | 0,0 | 3 / 3 / 3 | 6,0 |
| Pip Semente-Solta | 70,7 | 414,7 | 502,7 | 0,0 | 2 / 4 / 1 | 6,0 |
| Renko Três-Sorrisos | 51,7 | 357,7 | 374,7 | 0,0 | 3 / 3 / 2 | 6,0 |
| Sael Maré-Quieta | 79,3 | 443,3 | 446,5 | 21,0 | 3 / 3 / 3 | 0,0 |
| Savra Escama-Verde | 80,7 | 454,0 | 454,0 | 64,0 | 4 / 4 / 4 | 0,0 |
| Sylveth | 60,7 | 384,7 | 408,7 | 0,0 | 3 / 3 / 3 | 6,0 |
| Thalindra Véu-de-Lua | 64,8 | 362,7 | 362,7 | 18,0 | 3 / 3 / 3 | 6,0 |
| Tibbet Vela-Torta | 67,3 | 394,7 | 428,7 | 72,0 | 4 / 3 / 2 | 0,0 |
| Tovin Mãos-de-Selo | 68,3 | 432,0 | 433,3 | 20,0 | 4 / 4 / 3 | 6,0 |
| Peregrino de Vaalara | 56,0 | 326,7 | 326,7 | 18,0 | 4 / 4 / 4 | 0,0 |
| Nymirian | 53,3 | 310,7 | 302,7 | 60,0 | 4 / 4 / 2 | 0,0 |
| Ancião Velorin | 60,7 | 350,0 | 373,3 | 66,0 | 3 / 3 / 2 | 6,0 |
| Yael Noite-Mansa | 73,3 | 420,0 | 429,3 | 0,0 | 3 / 3 / 3 | 6,0 |
| Zrix das Estradas | 66,7 | 372,7 | 398,7 | 0,0 | 3 / 3 / 3 | 6,0 |

## Nível 25

| Parceiro | Dupla 10 s | Dupla 60 s | Pressão 60 s | PV ao proteger | Ações distintas nos 3 modos¹ | Janelas em dupla |
|---|---:|---:|---:|---:|---|---:|
| Ser Alaric Veyr | 89,0 | 513,3 | 569,8 | 55,0 | 4 / 5 / 4 | 6,0 |
| Brumdar Ferro-Quieto | 94,8 | 568,5 | 564,2 | 0,0 | 5 / 5 / 5 | 4,0 |
| Padre Corvus | 48,0 | 303,3 | 310,7 | 58,0 | 6 / 4 / 6 | 7,0 |
| Dagna Rocha-Morna | 75,5 | 452,7 | 452,7 | 0,0 | 6 / 6 / 6 | 6,0 |
| Eiran Valeclaro | 56,7 | 336,7 | 336,7 | 32,0 | 6 / 6 / 6 | 4,0 |
| Gruta Panela-Funda | 48,0 | 296,0 | 296,0 | 65,0 | 3 / 3 / 3 | 0,0 |
| Gurd Carvalho-Torto | 93,5 | 520,2 | 520,2 | 0,0 | 5 / 5 / 5 | 0,0 |
| Hess Couro-Fundo | 86,0 | 480,0 | 480,0 | 65,0 | 5 / 6 / 5 | 0,0 |
| Hund Carvalho-Torto | 68,0 | 418,0 | 450,8 | 61,0 | 6 / 4 / 6 | 5,0 |
| Liora Canta-Rio | 52,0 | 298,0 | 292,0 | 71,0 | 6 / 6 / 6 | 0,0 |
| Maelor Cinza | 47,3 | 326,0 | 326,0 | 21,0 | 2 / 2 / 2 | 0,0 |
| Mara Vellum | 60,0 | 373,3 | 454,7 | 58,0 | 4 / 4 / 3 | 7,0 |
| Mella Forno-Quente | 58,7 | 350,7 | 432,7 | 54,0 | 4 / 3 / 4 | 7,0 |
| Mirela dos Laços | 48,0 | 310,7 | 310,7 | 63,0 | 6 / 3 / 6 | 1,0 |
| Nimble Galhobaixo | 75,2 | 472,0 | 472,0 | 61,0 | 6 / 6 / 6 | 0,0 |
| Orlan Pouso-Curto | 60,0 | 344,0 | 331,0 | 48,0 | 3 / 5 / 4 | 7,0 |
| Ozzra Fumacazul | 80,0 | 519,0 | 505,3 | 72,0 | 5 / 5 / 5 | 7,0 |
| Pip Semente-Solta | 61,3 | 397,8 | 468,2 | 0,0 | 4 / 4 / 4 | 7,0 |
| Renko Três-Sorrisos | 61,3 | 375,5 | 445,2 | 0,0 | 5 / 4 / 4 | 7,0 |
| Sael Maré-Quieta | 80,8 | 474,8 | 483,2 | 18,0 | 4 / 4 / 4 | 0,0 |
| Savra Escama-Verde | 92,5 | 518,3 | 518,3 | 58,0 | 4 / 5 / 4 | 0,0 |
| Sylveth | 79,3 | 470,7 | 546,2 | 0,0 | 5 / 5 / 5 | 7,0 |
| Thalindra Véu-de-Lua | 69,0 | 423,0 | 423,0 | 21,0 | 5 / 5 / 5 | 5,0 |
| Tibbet Vela-Torta | 58,7 | 350,7 | 432,7 | 60,0 | 5 / 5 / 2 | 5,0 |
| Tovin Mãos-de-Selo | 75,5 | 436,7 | 436,7 | 0,0 | 4 / 4 / 4 | 6,0 |
| Peregrino de Vaalara | 48,0 | 296,0 | 296,0 | 60,0 | 6 / 6 / 6 | 5,0 |
| Nymirian | 47,3 | 292,0 | 289,3 | 72,0 | 6 / 5 / 3 | 0,0 |
| Ancião Velorin | 60,0 | 365,7 | 431,7 | 60,0 | 4 / 5 / 3 | 7,0 |
| Yael Noite-Mansa | 87,2 | 460,7 | 493,5 | 3,0 | 5 / 5 / 4 | 7,0 |
| Zrix das Estradas | 77,8 | 451,7 | 483,3 | 0,0 | 5 / 5 / 5 | 7,0 |

## Nível 50

| Parceiro | Dupla 10 s | Dupla 60 s | Pressão 60 s | PV ao proteger | Ações distintas nos 3 modos¹ | Janelas em dupla |
|---|---:|---:|---:|---:|---|---:|
| Ser Alaric Veyr | 70,3 | 500,2 | 532,7 | 44,5 | 6 / 7 / 6 | 6,0 |
| Brumdar Ferro-Quieto | 80,8 | 525,3 | 532,2 | 0,0 | 8 / 8 / 8 | 4,5 |
| Padre Corvus | 44,0 | 278,7 | 286,0 | 58,0 | 7 / 5 / 8 | 7,0 |
| Dagna Rocha-Morna | 80,8 | 564,7 | 565,8 | 0,0 | 5 / 5 / 5 | 6,0 |
| Eiran Valeclaro | 49,2 | 296,5 | 296,5 | 60,0 | 10 / 8 / 10 | 4,0 |
| Gruta Panela-Funda | 44,0 | 271,3 | 271,3 | 61,0 | 5 / 5 / 5 | 7,0 |
| Gurd Carvalho-Torto | 93,7 | 518,0 | 523,8 | 44,0 | 8 / 8 / 7 | 0,0 |
| Hess Couro-Fundo | 74,3 | 445,0 | 492,0 | 62,0 | 8 / 5 / 7 | 6,0 |
| Hund Carvalho-Torto | 72,3 | 448,2 | 487,7 | 53,0 | 5 / 6 / 5 | 6,5 |
| Liora Canta-Rio | 47,7 | 280,5 | 267,7 | 58,0 | 6 / 5 / 7 | 7,0 |
| Maelor Cinza | 45,3 | 389,2 | 389,2 | 42,0 | 4 / 5 / 4 | 0,0 |
| Mara Vellum | 52,5 | 327,2 | 405,3 | 58,0 | 7 / 7 / 6 | 7,0 |
| Mella Forno-Quente | 51,3 | 308,7 | 364,7 | 58,0 | 4 / 4 / 4 | 7,0 |
| Mirela dos Laços | 44,0 | 278,0 | 278,0 | 63,0 | 7 / 4 / 7 | 1,0 |
| Nimble Galhobaixo | 71,3 | 548,2 | 613,5 | 49,0 | 9 / 10 / 9 | 6,0 |
| Orlan Pouso-Curto | 64,5 | 335,0 | 337,7 | 40,0 | 6 / 8 / 7 | 7,0 |
| Ozzra Fumacazul | 69,3 | 464,7 | 451,0 | 72,0 | 6 / 6 / 6 | 7,0 |
| Pip Semente-Solta | 56,0 | 373,0 | 474,7 | 0,0 | 7 / 7 / 7 | 7,0 |
| Renko Três-Sorrisos | 52,7 | 325,7 | 440,0 | 0,0 | 7 / 7 / 6 | 7,0 |
| Sael Maré-Quieta | 66,5 | 450,2 | 461,8 | 12,0 | 7 / 7 / 7 | 0,0 |
| Savra Escama-Verde | 94,7 | 516,2 | 541,5 | 59,0 | 5 / 6 / 6 | 0,0 |
| Sylveth | 76,3 | 426,3 | 534,7 | 0,0 | 7 / 6 / 7 | 7,0 |
| Thalindra Véu-de-Lua | 65,8 | 424,7 | 424,7 | 40,0 | 8 / 9 / 8 | 5,0 |
| Tibbet Vela-Torta | 51,3 | 308,7 | 368,0 | 60,0 | 6 / 6 / 3 | 5,0 |
| Tovin Mãos-de-Selo | 71,3 | 472,3 | 472,3 | 58,0 | 8 / 8 / 8 | 7,0 |
| Peregrino de Vaalara | 44,0 | 271,3 | 271,3 | 65,0 | 8 / 6 / 10 | 6,0 |
| Nymirian | 47,0 | 271,7 | 278,7 | 63,5 | 5 / 6 / 3 | 4,0 |
| Ancião Velorin | 52,5 | 319,7 | 397,2 | 60,5 | 6 / 7 / 5 | 7,0 |
| Yael Noite-Mansa | 77,7 | 407,5 | 432,2 | 3,0 | 7 / 8 / 8 | 7,0 |
| Zrix das Estradas | 74,8 | 422,8 | 483,5 | 0,0 | 8 / 8 / 8 | 7,0 |

## Nível 75

| Parceiro | Dupla 10 s | Dupla 60 s | Pressão 60 s | PV ao proteger | Ações distintas nos 3 modos¹ | Janelas em dupla |
|---|---:|---:|---:|---:|---|---:|
| Ser Alaric Veyr | 61,0 | 444,0 | 503,3 | 41,5 | 8 / 9 / 6 | 6,0 |
| Brumdar Ferro-Quieto | 76,7 | 521,7 | 522,2 | 0,0 | 10 / 10 / 10 | 5,0 |
| Padre Corvus | 45,3 | 256,7 | 276,7 | 60,0 | 4 / 5 / 4 | 7,0 |
| Dagna Rocha-Morna | 76,7 | 572,3 | 571,0 | 0,0 | 7 / 7 / 7 | 6,0 |
| Eiran Valeclaro | 70,5 | 340,5 | 384,5 | 60,0 | 6 / 7 / 5 | 5,0 |
| Gruta Panela-Funda | 42,0 | 240,0 | 240,0 | 61,0 | 5 / 5 / 5 | 5,0 |
| Gurd Carvalho-Torto | 92,7 | 551,5 | 560,8 | 41,0 | 10 / 10 / 9 | 4,0 |
| Hess Couro-Fundo | 78,0 | 420,0 | 492,0 | 58,5 | 4 / 6 / 5 | 6,0 |
| Hund Carvalho-Torto | 64,0 | 408,7 | 465,5 | 40,5 | 6 / 7 / 6 | 6,5 |
| Liora Canta-Rio | 43,0 | 275,0 | 278,2 | 61,0 | 5 / 6 / 5 | 5,0 |
| Maelor Cinza | 38,0 | 318,2 | 381,2 | 43,5 | 5 / 5 / 5 | 5,0 |
| Mara Vellum | 55,3 | 324,3 | 408,7 | 57,0 | 8 / 8 / 8 | 7,0 |
| Mella Forno-Quente | 49,3 | 272,7 | 320,7 | 59,0 | 4 / 5 / 4 | 7,0 |
| Mirela dos Laços | 42,0 | 247,3 | 247,3 | 63,0 | 9 / 5 / 9 | 1,0 |
| Nimble Galhobaixo | 64,5 | 553,5 | 642,2 | 49,0 | 9 / 9 / 9 | 6,0 |
| Orlan Pouso-Curto | 66,2 | 323,8 | 320,8 | 69,0 | 7 / 10 / 9 | 7,0 |
| Ozzra Fumacazul | 66,0 | 519,5 | 530,2 | 72,0 | 8 / 8 / 7 | 7,0 |
| Pip Semente-Solta | 55,3 | 356,8 | 462,0 | 0,0 | 8 / 9 / 9 | 7,0 |
| Renko Três-Sorrisos | 52,0 | 317,7 | 432,2 | 3,0 | 8 / 8 / 7 | 7,0 |
| Sael Maré-Quieta | 55,3 | 325,2 | 371,8 | 15,0 | 8 / 8 / 7 | 4,0 |
| Savra Escama-Verde | 63,0 | 429,5 | 476,3 | 62,0 | 6 / 8 / 7 | 6,0 |
| Sylveth | 74,0 | 368,5 | 485,0 | 15,0 | 9 / 8 / 8 | 7,0 |
| Thalindra Véu-de-Lua | 64,0 | 449,5 | 449,5 | 43,5 | 9 / 10 / 9 | 5,0 |
| Tibbet Vela-Torta | 43,3 | 298,3 | 339,0 | 60,0 | 5 / 6 / 4 | 5,0 |
| Tovin Mãos-de-Selo | 61,3 | 532,2 | 587,8 | 49,0 | 8 / 9 / 9 | 6,0 |
| Peregrino de Vaalara | 41,3 | 235,3 | 243,3 | 63,0 | 7 / 7 / 8 | 5,0 |
| Nymirian | 51,0 | 286,5 | 309,2 | 60,0 | 6 / 7 / 4 | 4,0 |
| Ancião Velorin | 52,3 | 312,5 | 399,7 | 59,0 | 6 / 7 / 7 | 7,0 |
| Yael Noite-Mansa | 73,3 | 406,8 | 436,7 | 0,0 | 8 / 8 / 9 | 7,0 |
| Zrix das Estradas | 73,0 | 402,5 | 472,5 | 0,0 | 9 / 10 / 9 | 7,0 |

## Nível 100

| Parceiro | Dupla 10 s | Dupla 60 s | Pressão 60 s | PV ao proteger | Ações distintas nos 3 modos¹ | Janelas em dupla |
|---|---:|---:|---:|---:|---|---:|
| Ser Alaric Veyr | 51,7 | 388,3 | 455,7 | 41,0 | 8 / 9 / 6 | 6,0 |
| Brumdar Ferro-Quieto | 70,8 | 490,2 | 490,8 | 0,0 | 10 / 10 / 10 | 5,0 |
| Padre Corvus | 38,0 | 213,3 | 245,3 | 60,0 | 4 / 5 / 4 | 7,0 |
| Dagna Rocha-Morna | 70,8 | 541,8 | 539,5 | 0,0 | 7 / 7 / 7 | 6,0 |
| Eiran Valeclaro | 64,8 | 300,8 | 349,5 | 60,0 | 6 / 7 / 5 | 5,0 |
| Gruta Panela-Funda | 32,7 | 186,7 | 186,7 | 59,0 | 5 / 6 / 5 | 5,0 |
| Gurd Carvalho-Torto | 86,5 | 515,8 | 526,0 | 40,5 | 10 / 10 / 9 | 4,0 |
| Hess Couro-Fundo | 70,0 | 364,0 | 442,7 | 58,0 | 4 / 6 / 5 | 6,0 |
| Hund Carvalho-Torto | 54,7 | 353,0 | 416,8 | 40,0 | 6 / 7 / 6 | 6,5 |
| Liora Canta-Rio | 37,3 | 238,8 | 248,0 | 61,0 | 5 / 6 / 5 | 5,0 |
| Maelor Cinza | 32,0 | 278,8 | 348,2 | 42,5 | 5 / 5 / 5 | 5,0 |
| Mara Vellum | 47,3 | 279,5 | 372,3 | 56,0 | 8 / 8 / 8 | 7,0 |
| Mella Forno-Quente | 42,0 | 229,3 | 289,3 | 59,0 | 4 / 5 / 4 | 7,0 |
| Mirela dos Laços | 32,7 | 194,7 | 194,7 | 66,0 | 9 / 5 / 9 | 2,0 |
| Nimble Galhobaixo | 56,2 | 509,5 | 607,5 | 51,0 | 9 / 9 / 9 | 6,0 |
| Orlan Pouso-Curto | 60,5 | 283,7 | 279,5 | 61,0 | 7 / 10 / 9 | 7,0 |
| Ozzra Fumacazul | 60,7 | 485,2 | 498,7 | 72,0 | 8 / 8 / 7 | 7,0 |
| Pip Semente-Solta | 48,0 | 316,5 | 431,2 | 0,0 | 8 / 9 / 9 | 7,0 |
| Renko Três-Sorrisos | 44,0 | 272,3 | 410,0 | 3,0 | 8 / 8 / 7 | 7,0 |
| Sael Maré-Quieta | 51,7 | 294,3 | 345,0 | 15,0 | 8 / 8 / 7 | 4,0 |
| Savra Escama-Verde | 53,7 | 375,8 | 431,2 | 61,0 | 6 / 8 / 7 | 6,0 |
| Sylveth | 65,0 | 323,8 | 450,8 | 12,0 | 9 / 8 / 8 | 7,0 |
| Thalindra Véu-de-Lua | 61,7 | 435,3 | 435,3 | 42,5 | 9 / 10 / 9 | 5,0 |
| Tibbet Vela-Torta | 37,3 | 269,0 | 324,3 | 60,0 | 5 / 6 / 4 | 5,0 |
| Tovin Mãos-de-Selo | 52,0 | 489,5 | 553,5 | 51,0 | 8 / 9 / 9 | 6,0 |
| Peregrino de Vaalara | 36,0 | 209,0 | 227,8 | 63,0 | 7 / 7 / 8 | 5,0 |
| Nymirian | 50,2 | 266,0 | 304,5 | 56,5 | 6 / 6 / 4 | 4,0 |
| Ancião Velorin | 44,3 | 266,3 | 364,2 | 63,0 | 6 / 7 / 8 | 7,0 |
| Yael Noite-Mansa | 68,7 | 373,2 | 405,3 | 0,0 | 8 / 8 / 9 | 7,0 |
| Zrix das Estradas | 63,5 | 358,5 | 432,5 | 0,0 | 9 / 10 / 9 | 7,0 |

¹ Ordem dos modos na coluna de ações distintas — preparar dupla, proteger, pressionar.

## Leitura de equilíbrio no nível 100

No ensaio inicial, Nimble e Tovin passavam de 610 de dano por alvo em Pressionar, enquanto Maelor ficava em 224. Ele tentava abrir distância e se aproximar para o toque no mesmo espaço. A revisão ajusta a posição de Maelor e Yael e cobra duas das seis cargas de campo para as técnicas de cerco. Sylveth agora alterna a abertura quando não recebe resposta.

Na rodada anterior, Gruta preservava todos os 72 PV da pressão fixa. Ela passa a reservar curas para quem está abaixo de 85% da vida ou precisa de purificação. Sylveth (532,8 de dano) e Zrix (484,2) passam a intercalar raízes e marca respectivamente em Pressionar, mesmo sem resposta do herói.

As listas abaixo sinalizam resultados acima de 115% da mediana do papel no nível 100. Para proteção usamos PV preservados em Proteger. Para ataque, dano aos 60 segundos em Pressionar. São alertas para testar em campo, sem corrigir diferenças de especialidade automaticamente.

- **Proteção e cura** — mediana de 60,0 PV. Sem valor acima da faixa.
- **Arco e flanco** — mediana de 410,0 de dano. Sem valor acima da faixa.
- **Ruptura e cerco** — mediana de 539,5 de dano. Sem valor acima da faixa.
- **Arcanistas** — mediana de 435,3 de dano. Sem valor acima da faixa.
