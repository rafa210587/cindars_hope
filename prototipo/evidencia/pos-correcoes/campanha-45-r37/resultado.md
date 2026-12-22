# Rodada 37 — do canteiro ao Ancião Dracônico

O piloto retomou o save da fazenda e jogou 45min00s ativos no Chromium. Avançou do nível 79 ao 81, ganhou 85.215 XP, fez 173 abates e terminou sem derrota. A espada chegou ao 96. O arco chegou a pé ao 100 e venceu o Ancião Dracônico, com 9.000 XP de recompensa. A luta começou com 830 PV no chefe, passou por três fases e quatro retiradas, com gasto de 970 moedas no intervalo. O cajado encerrou o percurso no 97. O save final reabriu na mesma incursão 189 com 113 PV e 5.402 XP no nível 81. [Frentes](frentes.json) · [Reabertura](reabertura-atributos.json)

| Janela | Abates | Poções usadas | Retiradas vivas |
|---|---:|---:|---:|
| Espada | 91 | 35 | 22 |
| Arco | 24 | 49 | 14 |
| Cajado | 58 | 82 | 22 |

Todos os 58 recuos chegaram à superfície. O saldo passou de 212.756 para 258.516 moedas. A compra de 155 poções custou 6.200 moedas. Em 65 duelos completos, a mediana foi 8,696 s e o P90 foi 21,15 s. Os três estilos percorreram combates diferentes na campanha. [Caixa](resumo-financeiro.json) · [Duelos](resumo-confrontos.json)

## Momento de recuar

Em seis cópias do mesmo encontro com 11 poções, recuar após a primeira dose preservou oito ou nove frascos nas três tentativas. Esperar pela nona dose permitiu uma vitória antes do limiar. Nas outras duas, o arqueiro escapou usando a última dose. Não houve KO. Nas cinco reentradas, cada inimigo manteve a vida que tinha na saída. Este resultado explica como um personagem rico sustenta tentativas sucessivas. Falta comparar a mesma rota com menos provisões e uma ficha especializada em arco. [Condições e percursos](retirada/resultado.md)

## Fazenda, cidade e festival

No canteiro 4, o personagem plantou e regou cenoura no dia 1969 e colheu duas no 1974. O solo voltou a ficar arado e livre. A colheita de uvas rendeu duas unidades. Conversar com Alaric e presenteá-lo com uma uva elevou a amizade de 48 para 51. [Ações da campanha](fazenda-e-relacao.json)

Numa cópia independente, a rebrota adubada forneceu três uvas douradas. Entregar uma no Festival da Colheita rendeu 80 moedas e 90 XP. A relação com Sylveth chegou a 3. Duas reaberturas conservaram a amizade, os itens, as uvas restantes e a conclusão sem repetir o prêmio. [Festival e capturas](social/resultado.md)

## Golpes e controles

O Pulso de Corrupção e o Hino do Medo anunciam um raio de 80 pixels a partir do inimigo. No teste parado, o pulso custou 37 PV e somou um ponto de corrupção. O aviso de 1,4 s permite reagir em meio a outras preparações do grupo. O hino custou 8 PV e aplicou três segundos de medo, sinalizados na moldura dos atributos. A opção de movimento reduzido conserva a moldura estática. Sair da área evitou os dois ataques usando teclado e direcional por eventos de toque no Chromium, em 390×844 e 844×390. Falta a conferência em aparelho físico. [Vídeo](pulso-e-hino.mp4) · [Pulso](pulso/navegador.json) · [Hino](hino/navegador.json)

Passaram 622 testes de regressão, incluindo a borda do golpe, o save no meio do preparo e a sobreposição de ataques após um guardião. O roteiro integrado do navegador também passou. Fable 5.2 retornou HTTP 429 por falta de créditos.
