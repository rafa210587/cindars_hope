# Rodada 34 · cura, retirada e custo por encontro

A campanha retomou o andar 75 e registrou 45min00,554s ativos sequenciais em 62,26 minutos de relógio. Os testes controlados e a ferraria rodaram em cópias e ficam fora desse tempo. Foram 277 abates sem derrota.

| Janela | Andares de combate | Abates | Poções | XP ganho |
|---|---|---:|---:|---:|
| Espada | 75–80 | 130 | 17 | 31.285 |
| Arco | 70–72 | 32 | 34 | 4.870 |
| Cajado | 75–80 | 115 | 61 | 29.351 |

A espada e o cajado percorreram a pé do 75 ao 80 na mesma incursão, em momentos distintos. O arco venceu o Guardião Dracônico no 70 e recebeu 748 XP. O personagem subiu do nível 74 ao 75. O ponto de Inteligência elevou o atributo de 23 a 24 e o dano mágico projetado de 46 a 47. A reabertura confirmou o andar 80, 117 PV, 28.163 XP e 224.520 moedas. As 157 movimentações reconciliaram a queda de 5.551 moedas. Na medição de 108 duelos elegíveis, a mediana foi de 9,16 s e o percentil 90, de 21,76 s.

O piloto passou a beber poção abaixo de 66% de PV; o limite da R33 era 76%. A variação líquida média entre as leituras de PV de cada uso passou de 43,02 (143 usos) para 52,84 (112 usos). Ela inclui eventuais impactos no mesmo intervalo. A rodada teve 48 retornos/tentativas de retirada. A composição dos encontros mudou entre rodadas, e a ausência de derrotas nesta rodada não basta para atribuir a melhora ao novo limiar de cura. [Medições por arma](frentes.json) · [Uso de poções](ganho-por-pocao.json) · [Retiradas](abastecimento-e-retiradas.json) · [Reabertura](reabertura-atributos.json)

## Recuperação de vigor no mesmo encontro

Em cópias do save do 75, o piloto manteve a mesma maga, equipamento, estoque, rotação e objetivo em cada par. Quando o vigor baixava, uma estratégia abria espaço dentro do andar e outra subia à superfície. Ambas retomavam o ataque ao chegar a 60 de vigor. Nenhuma comprou itens. Os combates continuaram em tempo real, com variação entre repetições.

| Objetivo | Recuo dentro do andar | Volta à superfície |
|---|---|---|
| 16 inimigos junto à entrada | Uma derrota em 74,1 s e uma vitória em 77,3 s. Foram 17 e 11 poções. | Duas vitórias, em 57,8 e 35,7 s, usando 10 e 5 poções. Duas saídas em cada tentativa. |
| Seis Ninrorin na sala distante | Duas vitórias, em 48,4 e 43,3 s, usando 12 e 8 poções. | Duas vitórias, em 46,9 e 50,4 s, usando 8 e 6 poções. Duas saídas em cada tentativa. |

Na sala distante, a primeira fuga exigiu 1.037–1.202 px de caminhada sob ataque, levando 9,7–12,2 s. O grupo manteve os PV após a reentrada. A estratégia de superfície venceu com menos poções em ambas as salas. O tempo de conclusão só mostrou uma vantagem clara na entrada. O percurso até a escada, os dois segundos de proteção na volta e o limiar de 60 de vigor influenciam esses resultados. As salas tinham formações distintas; cada comparação é válida dentro da própria sala. [Grupo da entrada](estrategias/resultado.md) · [Percurso até a sala distante](estrategias/longe/resultado.md)

## Criaturas do andar 75

O Elemental de Sombra de Nyx usava confusão genérica, sem o efeito visual de cegueira descrito no catálogo. O Agarrar de Sombra agora anuncia um arco frontal de 48 px. Em cheio, o mago perdeu 11 PV e teve a visão periférica reduzida por dois segundos. Um passo curto de cerca de 10 px ainda ficou dentro do arco; o movimento pelo lado livre evitou o ataque. O centro da tela permanece legível durante o efeito. O teste de captura passou a carregar o terreno da partida antes de escolher uma lateral livre. [Contato e desvio](sombra/navegador.json) · [Passo curto](sombra/passo-curto.json)

O predador do Rift herdava uma mordida e o agarrão de outra criatura. Agora alterna garras e Bote do Rift. O salto marca o destino antes de sair e verifica novamente se ele está livre ao pousar. No ensaio do navegador, permanecer na área custou 28 PV e aplicou sangramento. O deslocamento durante a preparação de 0,86 s evitou os dois efeitos. A regressão confirmou que um inimigo ocupando o ponto anunciado impede o pouso. Nos dois duelos isolamos um exemplar do save da R33 e iniciamos em posições controladas. [Prova do bote](fenda/navegador.json) · [Quatro tomadas no navegador](andar-75-sombra-e-fenda.mp4)

## Amizade e reparo na ferraria

A partir de zero de amizade, o personagem entregou dez ferros no primeiro pedido de Brumdar e conversou e deu presentes ao longo de oito dias, chegando a 64 pontos. A bancada bloqueou o benefício com 36 e liberou o desconto permanente gratuito após atingir o requisito de 60. A cotação da mesma espada de mithril com integridade zero caiu de 160 para 112 moedas. O reparo elevou a integridade a 100 e descontou exatamente 112. A recarga manteve o saldo, a arma reparada e o benefício. A oferta passou a explicar o desconto antes do desbloqueio. A prévia de reparo passou a mostrar o custo e a variação de integridade. [Jornada, cotação e capturas](servico/resultado.md)

## Validação e cobertura restante

Passaram 616 testes automatizados e a validação integrada de plantio, missão, compra, venda, combate e recarga do Chromium em quatro ambientes e dois layouts. A consulta ao Fable 5.2 com os agregados permitidos retornou HTTP 429, credits_required. As comparações táticas usaram uma ficha de cajado e duas repetições por condição em cada grupo. O efeito do limiar de cura sobre o risco de derrota ainda pede um par controlado no mesmo grupo. [Regressões](regressoes.txt)
