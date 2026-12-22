# Rodada 33 · recuperação de vigor e desafio por andar

A campanha retomou o andar 63 da R32 e jogou 45min00,102s ativos em 62,06 minutos de relógio. Os ensaios controlados e a mineração ocorreram fora dessa contagem. Foram 211 abates e uma derrota.

| Janela | Andares de combate | Abates | Derrotas | Poções | XP bruto |
|---|---|---:|---:|---:|---:|
| Espada | 65–72 | 120 | 0 | 30 | 15.863 |
| Arco | 55–61 | 19 | 0 | 33 | 875 |
| Cajado | 50 e 75 | 72 | 1 | 80 | 7.321 |

A espada avançou do 65 ao 72 e venceu o Guardião Dracônico no 70. Os ajustes de vigor, interface e criaturas entraram na campanha aos 14min57s, na reabertura do checkpoint antes do arco. No 58 o arqueiro passou a limpar o grupo que ocupava o trajeto e chegou ao 61. O cajado venceu o Cindershard Wyrm no 50 e seguiu para o 75. Até a chegada, foram 5min05s e 10 poções. Nos 9min55s restantes, o cajado fez 39 abates, consumiu 70 poções, gastou 2.920 moedas em compras e sofreu uma derrota que custou 26.694 XP. Uma retirada chegou à superfície com 6 PV.

O piloto recuperou vigor nos 216 passos de reposicionamento registrados. Em 192 manteve os PV e em 24 sofreu dano. A rodada teve 41 tentativas de retirada, igual à R32. Houve 40 retornos vivos e 14 visitas à cidade com compra. As faixas de andar e as formações diferiram entre as rodadas; a queda no gasto da carteira não isola a contribuição da estratégia.

O save reabriu no 75, na incursão 188, com 145 PV, nível 74 e 851 XP. As 186 movimentações de ouro reconciliaram de 232.720 para 230.071. Houve 169 duelos completos elegíveis, com mediana de 6,60 s e percentil 90 de 20,40 s. [Resultados por arma](frentes.json) · [Cajado por faixa](cajado-por-faixa.json) · [Vigor e retiradas](abastecimento-e-retiradas.json) · [Reabertura](reabertura-atributos.json)

## Vigor e custo da retirada

A partir do mesmo checkpoint e com a mesma reserva de poções, o personagem recuperou 9,89 de vigor em cinco segundos no corredor do andar 80, mas perdeu 26 PV. Na cidade o vigor antes ficava parado. Depois da correção, a mesma espera recuperou cerca de 75 pontos com o personagem alimentado. No circuito completo, voltar à superfície e retornar ao andar levou 18,7 s e custou 42 PV no caminho da fuga. O caixa e as poções ficaram intactos. A caverna continuou usando a própria curva de recuperação. A recuperação da superfície respeita fome, atraso após gasto e pausa. A enxada custou 3 de vigor, o painel e a recarga preservaram o saldo, e a regeneração começou após um segundo ativo.

O HUD arredondava para cima e exibia 6 com saldo de 5,10. A esquiva de custo 6 falhava. Depois da correção, 5,09 aparece como 5; com 6,28, a esquiva acontece e o HUD passa a mostrar 0. Andar por 0,42 s percorreu 50,4 px sem custo de vigor; usar a mesma direção e segurar Shift ativou guarda e percorreu 23,6 px. [Provas no Chromium](vigor/resultado.md)

## Criaturas e resposta aos golpes

No andar 80, o especial do Carrapato do Vazio herdava uma habilidade de autocura. Agora ele abre as mandíbulas, morde pela frente e drena 10 de vigor ao acertar, além de desgastar a arma. O impacto medido tirou 1 PV e 2 de durabilidade. A variação líquida de vigor no mesmo quadro foi −9,72 por causa da regeneração. O passo lateral evitou os efeitos. O Cuspidor do Vazio passou a anunciar e lançar três projéteis simultâneos nas direções marcadas. O projétil central custou 7 PV e 2 de durabilidade; sair do leque evitou todos.

No andar 70, a Sombra sem Juramento usava o grito de medo de outra espécie. Na cópia do encontro, o arqueiro feriu a sombra antes do Dreno de Juramento. O dreno tirou 6 PV e devolveu 3 PV à criatura. Quando o herói saiu do arco, não houve cura. O teste de regressão também cobriu o golpe absorvido pela barreira, a vida máxima e o dano limitado à vida restante do jogador. Os duelos usaram cópias dos andares e isolaram o atacante; o tempo deles ficou fora do relógio principal. [Seis tomadas de impacto e esquiva](ataques-e-esquivas.mp4) · [Mordida](sanguessuga/navegador.json) · [Leque](salva/navegador.json) · [Dreno](dreno/navegador.json)

## Mineração e venda

O último golpe na jazida de cristal do andar 63 aparecia disponível mesmo quando o material não cabia. A transação recusava o golpe e preservava a jazida. Corrigimos a previsão exibida pela interação, reaproveitando a regra de entrega. No mesmo ponto, zero ou uma vaga impediram a ação. Com duas vagas, a picareta de grau 5 liberou um cristal, uma pedra e 5 XP. A jazida parcialmente extraída e a jazida esgotada persistiram nas recargas. A remessa pagou 60 moedas pelo cristal e o pagamento persistiu. [Percurso da jazida à caixa de remessas](mineracao/resultado.md)

## Validação e cobertura restante

Passaram 614 testes automatizados e o teste integrado de compra, venda, plantio, combate e recarga em quatro ambientes e dois layouts do Chromium. O Fable 5.2 respondeu HTTP 429 com código credits_required. Para avaliar o efeito sobre o número total de retiradas, falta repetir uma rota completa com a mesma ficha, o mesmo grupo e estoques iniciais iguais, variando apenas a decisão de repousar ou continuar. [Regressões](regressoes.txt)
