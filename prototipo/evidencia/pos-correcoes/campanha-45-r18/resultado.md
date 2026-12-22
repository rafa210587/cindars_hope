# R18 · Dificuldade na exploração e nos chefes

**Alguns encontros permitem vencer parado. A dificuldade sobe de forma brusca nos bandos tardios, e o estoque de cura muda o resultado de um mesmo duelo.** A prioridade de balanceamento é comparar elites e comuns do mesmo andar, com a mesma arma e provisão, e medir quantos chegam a soltar seu primeiro golpe. Nesta amostra as elites caíram mais depressa que os comuns.

## Campanha de 45 minutos

Foram 45 min e 0,035 s ativos no Chromium por comandos automatizados de jogo, em uma campanha sequencial. O personagem começou no nível 63, avançou ao 64 e terminou com 12.078 XP. Comprou 17 pontos de melhorias nas três árvores. O contador avançou 310 abates. Houve quatro derrotas no andar 80 e perda total de 22.196 XP. O checkpoint final reabriu no 80 com 400 dos 656 PV do guardião preservados. Em uma incursão anterior da mesma sessão, ele havia caído em 15,68 s, e o bando restante derrubou o jogador. As expedições paralelas e as pausas estão fora dos 45 minutos. [Travessia, talentos e limitações](travessia-e-talentos.md) · [Progressão e restauração](resumo-jogabilidade.json)

| Medida do primeiro dano à queda | Amostra | Mediana |
|---|---:|---:|
| Criaturas comuns | 230 | 3,53 s |
| Elites | 22 | 1,20 s |
| Combates com espada | 72 | 4,02 s |
| Combates com arco | 68 | 1,50 s |
| Combates com cajado e magia | 114 | 3,30 s |

As linhas por arma e por categoria descrevem os mesmos confrontos sob duas perspectivas. Das 309 mortes genuínas capturadas, 254 tinham vida cheia na primeira observação e acompanhamento contínuo. Nenhum minichefe teve uma medição completa. Profundidade, equipamento e composição dos bandos variaram. A contagem de abates sozinha esconde tanto o desgaste do grupo quanto a vantagem de atacar de longe. [Distribuição completa](resumo-confrontos.json) · [Confrontos por arma](armas-e-progressao.json)

O jogador usou 252 poções e 18 pães de trigo próprio. A carteira caiu de 57.072 para 45.340 moedas. Os 289 lançamentos fecharam com o saldo do save. Parte do movimento bruto da carteira corresponde a perder e recuperar pertences. [Caixa por dia](caixa-diario.md)

Os 447 testes automatizados do protótipo passaram. A consulta externa ao Fable recebeu HTTP 429 por falta de créditos e ficou sem parecer. [Testes](regressoes.txt) · [Resposta da consulta](fable-indisponivel.json)

## Quando o jogador corre perigo

No andar 18, um espadachim de nível 13 pôde ficar parado e eliminar quatro amálgamas em **2,46 s sem perder vida**. Três estavam com vida cheia. A lentidão de contato funciona quando elas alcançam o jogador, e a espada pôde acertá-las antes disso. No mesmo andar, seis orcs já feridos custaram 55 dos 59 PV iniciais ao personagem que atacou parado com pouco vigor. A segunda tentativa, usando guarda e recuo, terminou em derrota. Cada par repetiu o próprio checkpoint, e as diferenças de posição, criatura e recursos entre os bandos importam. [Quatro lutas e teste de alcance](inicio/bando.md)

No primeiro acesso ao andar 20, o mesmo personagem de nível 13 venceu o Patriarca nas duas tentativas. Com descanso, conseguiu atravessar a escada e chegou ao 21 com 10 PV. Sem descanso, matou o chefe com 2 PV e morreu no caminho até a saída. Aos 19, arco ou espada com Bola de Fogo chegaram ao 21 com 82 e 89 PV. A Rainha e o Patriarca agora invocam dois lacaios depois de um sinal visível no corpo e nos pés. [Entradas, capturas e controles](inicio/resultado.md)

No 50, o bando podia ocupar todas as vagas de IA e impedir o Wyrm de atacar. Corrigida a prioridade, um herói 13 níveis acima ainda o venceu em 6,43 s, mas enfrentou rugido e sopro. O Wyrm agora tem voo, pouso, imunidade ao fogo e uma abertura para atacar o núcleo. Os guardiões novos crescem de 49 PV no 10 até 830 no 100 pela profundidade. O jogo conservou a vida dos encontros já salvos. Inimigos atingidos à distância também passaram a reagir a um disparo visível fora da percepção passiva. [Curva, medições e animação](guardioes-por-andar.md)

No desfecho Usar a Fonte, o mesmo arqueiro do nível 59 enfrentou o mesmo Ithryndor. Com limite de cinco poções, caiu e deixou o dragão com 499 PV. Com o estoque que havia acumulado, usou 19, venceu em 83,13 s e ganhou 12.000 XP uma vez. O chefe completou 20 ações em quatro fases. O estoque de cura alterou o desfecho de maneira decisiva. [Duelo com cinco poções](ithryndor/ithryndor-arco-cinco.json) · [Vitória com estoque livre](ithryndor/ithryndor-arco.json)

## Armas e magia

Em controles isolados com três sementes, o Arquivista levou 10,5–14 s contra contragolpes carregados bem sincronizados. O mago puro de nível 63 precisou de 121 s mesmo reservando mana para a abertura da Litania. Contra o Elder, o mago perdeu as três tentativas na terceira fase. Esses ensaios expõem diferenças importantes entre personagens, equipamentos e rotações. Ainda falta comparar várias progressões de espada, arco e magia com orçamento semelhante desde o primeiro dia. [Matriz de duelos e animação da Litania](chefes/resultado.md)

O protótipo passou a aplicar o crítico básico de 5% aos ataques e às conjurações compatíveis, com um único sorteio por magia de área. A regeneração base de mana passou a dois pontos por segundo de jogo ativo. O teste no navegador incluiu pausa e retomada. A Nuvem Tóxica recebeu o alcance, raio e quatro pulsos previstos. A Bola de Fogo e o eco ígneo de Senya passaram a respeitar a imunidade do Wyrm no navegador. O asset Unity local ainda declara dano arcano e diverge do próprio gerador, que prescreve fogo. Também corrigimos a maestria do Projétil Arcano e a regeneração indevida de vida no instante de uma derrota. [Regressões do protótipo](regressoes.txt)

## Fazenda e cidade

A licença de Tovin custou 130 moedas e a banca pagou 66 pela lã de primeira e 40 pela comum. Os três pedidos de Gruta foram concluídos com uvas da fazenda, peixe do lago e banquete da feira. Na semente testada, a barbatana-espelho veio na 131ª captura, em três noites efetivas. Pescar com a mochila inteiramente sem espaço podia gastar todo o vigor. Corrigimos a verificação, a origem do banquete e as duas porções diárias da estalagem e confirmamos os efeitos das refeições após reabrir. [Percurso e recibos](vale/resultado.md)
