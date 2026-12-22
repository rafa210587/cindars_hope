# Armas no mesmo encontro do andar 91

Treze confrontos de cerca de 12 segundos no Chromium partiram da mesma cópia do checkpoint de nível 72 da R30. A cópia conservou todo o mapa, o relógio, a progressão, os inimigos e suas posições. Onze criaturas estavam a até 250 px do herói. Os inimigos puderam agir e convocar reforços durante o combate. O herói começou com 137 PV, 21 pontos investidos em inteligência, 12 em força e 10 em destreza. O teste usou as três armas que ele já possuía, a mesma armadura média e a mão secundária livre. O piloto enviou os comandos pelo teclado e preservou todo o estoque de poções.

| Estratégia após a correção | Dano observado | PV finais | Flechas | Mana gasta nas ações | Guardas | Esquivas |
|---|---:|---:|---:|---:|---:|---:|
| Espada, ataques leves | 320 | 69 | 0 | 0 | 9 | 2 |
| Arco, ataques leves | 295 | 73 | 7 | 0 | 11 | 3 |
| Cajado, golpes e Nova de Gelo | 988 | 98 | 0 | 100 | 6 | 4 |
| Espada, repetição com as mesmas passivas | 321 | 49 | 0 | 0 | 8 | 2 |
| Arco, ativas disparadas assim que disponíveis | 161 | 69 | 6 | 0 | 10 | 2 |
| Cajado, Corrente Relâmpago, Nuvem Tóxica e Nova | 1.013 | 58 | 0 | 92 | 5 | 3 |
| Arco, alinhando a mira e recuando | 290 | 121 | 7 | 0 | 4 | 3 |

A espada fez oito contatos em oito ataques leves aceitos, com alcance de 40 px e intervalo de 0,32 s na ficha. O arco fez sete em sete, com alcance de 208 px e intervalo de 0,67 s. A Linha Perfurante atravessou quatro criaturas no disparo alinhado. Duas Flechas Sangrantes acertaram, e os efeitos periódicos somaram oito de dano em quatro pulsos. Os inimigos permaneceram livres para bloquear passagens e sair da trajetória. A tela atualizava em tempo real e a precisão entre repetições variou. Os números medem esse personagem e esse grupo.

Corrigi a Sangrante que seguia um alvo marcado atrás do arqueiro. Ela atinge o primeiro corpo na direção do disparo e conserva o custo em caso de erro. A Sangrante, o Leque e a Linha usavam alcance de 89,6 px por unidade de alcance. Agora cada tile equivale a 32 px e cada graduação de Mira Longa acrescenta meio tile antes do bônus lunar. Os limites base são 8, 7 e 10 tiles, respectivamente. O teste de regressão cobre um corpo atrás, um fora da trajetória, dois alinhados e o limite com e sem a passiva.

A sessão conserva a ficha mista da campanha. A árvore de espada tinha duas passivas e nenhuma técnica ativa da própria árvore. A ficha tinha 16 graduações na árvore de arco e 20 na de magia. A Nova de Gelo, a corrente e a nuvem tiveram várias oportunidades de atingir inimigos agrupados. A amostra mede gasto e retorno das estratégias no encontro e não estabelece equivalência entre as árvores.

[Medições resumidas](medidas.json) · [Seis encontros antes da correção](antes.json) · [Sete encontros após a correção](duelos.json)
