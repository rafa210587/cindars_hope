# Ruptura de Senya e Nova de Gelo contra bandos

O feitiço de Senya tem preparação de um segundo e raio autorado de dois metros, correspondentes a 64 px no protótipo. A Nova de Gelo cobre três metros (96 px). O executor Unity envia a mesma potência a cada inimigo no círculo. No protótipo, a Ruptura desenhava um selo de 166,4 px, atingia no máximo três inimigos e reduzia em 30% o dano dos alvos secundários. O selo de chão da Nova de Gelo também usava 166,4 px, embora o alcance efetivo fosse 96.

Na prova com onze kobolds de mesma defesa e posições fixas, a Ruptura antiga acertou três (55, 39 e 39 de dano), inclusive um a 110 px. Após a correção, cada um dos seis dentro do raio recebeu 55 e os cinco de fora ficaram ilesos. A Nova de Gelo alcançou os oito dentro de 96 px com 14 de dano cada. O efeito de chão e o cálculo de colisão agora recebem o mesmo raio. As duas provas usam uma única rolagem de crítico por lançamento. [Antes](raios-antes.json) · [Depois](raios-depois.json)

## Quando o jogador parece gastar mana sem acertar

Ao acertar o círculo, a chance autorada de aplicar queimadura é de 50% por inimigo, e a de aplicar frio é de 60%. Na mesma prova, quatro dos seis atingidos por Senya queimaram e cinco dos oito atingidos pela Nova receberam frio. A repetição com a mesma semente, lançamento e IDs preservou a distribuição.

Na cópia do mago cercado do andar 67 da R23, um golpe interrompeu a Ruptura antes da liberação. A mana voltou a 97 e nenhum dos seis inimigos visíveis no raio recebeu impacto. Em outra tentativa no mesmo save, a Barreira Arcana absorveu parte da sequência; ainda passou dano à vida, o que interrompeu a conjuração e devolveu a mana reservada. [Cercado](antes.json) · [Cercado com barreira](barreira.json)

No checkpoint real do arqueiro no 68, foi possível preparar a barreira antes de entrar no combate, selecionar a Ruptura no grimório, aproximar-se a pé e concluir o feitiço. O registro observou 78 de dano no inimigo dentro do círculo e 15 pontos de barreira restantes. As duas cenas esclarecem por que é preciso observar a liberação e o impacto para contar um acerto. O alvo exato da tentativa anterior na incursão 136 não pôde ser reconstituído. As cópias ficam fora dos 45 minutos. [Conjuração durante a aproximação](aproximacao.json)
