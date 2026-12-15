# Estilos de combate e mobilidade em Vaalara · v1

**Escopo aprovado por Rafa nesta sessão** — protótipo de navegador e campanha. Complementa spec_prototipo_navegador_integral_v1 e spec_habilidades_previa_vaalara_v1. Aplicar progression-curve-design e combat-build-audit. A aprovação cobre o sistema proposto. Coeficientes complementares são hipóteses de balanceamento sujeitas ao playtest.

## Objetivo e decisões

Um herói pode combinar árvores, atributos e equipamento sem escolher uma classe. O custo de especializar é o ponto que deixa de ser gasto em outra área. Um ponto por nível a partir do segundo, até 99. A ficha mostra o valor inicial 1, as tabelas contam só investimentos. Preservar XP, desbloqueios, equipamentos, 120 talentos e os nove talentos fixos de cada companheiro. Não alterar geração da caverna, snapshots, dano dos inimigos ou regras de recrutamento.

Revisão aprovada em 15/12/2026. A caminhada ganha até 45% por Destreza. Fora da caverna, multiplicar a velocidade por 1,20 uma vez, inclusive sem investimento. Sem peso ou outros efeitos, o máximo de caminhada na superfície é 174% da base anterior. Preservar cadência, crítico, esquiva e curvas dos demais atributos. Comparar as três especializações com uma espada ágil nas mesmas sementes, com reação simulada.

| Destreza investida | Caminhada | Cadência de arma | Recarga base da esquiva |
|---:|---:|---:|---:|
| 0 | 0% | 0% | 1,20 s |
| 10 | 10% | 5% | 1,10 s |
| 20 | 19% | 9% | 1,00 s |
| 30 | 27% | 12% | 0,92 s |
| 50 | 37% | 16% | 0,82 s |
| 75–99 | 45% | 19% | 0,75 s |

Interpolar entre marcos. A precisão dá até 4,75 pontos percentuais de crítico nos ataques básicos com arma. A esquiva mantém 0,35 s de proteção e recarga mínima de 0,70 s com capa. Não empilhar bônus duas vezes. Aumentar a velocidade não atravessa raízes nem remove penalidades de guarda.

| Equipamento sem reforço | Caminhada | Distância da esquiva | Regeneração de vigor |
|---|---:|---:|---:|
| Sem armadura ou couro | 100% | 100% | 100% |
| Vestes | 105% | 110% | 110% |
| Médio | 92% | 90% | 90% |
| Pesado | 80% | 75% | 80% |
| Pesado com escudo torre | 70% | 65% | 70% |

Somar penalidades do escudo e da armadura. Manter redução de dano, bloqueio, recarga por peso e reforços já existentes. Conservar variações de velocidade ao atacar, recuar, defender e sofrer controle.

Para os cinco atributos restantes, usar a curva de cadência normalizada pelo ganho de 19%. Preservar os benefícios atuais e aplicar os seguintes tetos adicionais.

- Força aumenta a pressão de postura no corpo a corpo em até 30% e reduz o custo de ataques com armas pesadas em até 15%.
- Constituição concede +5 PV por ponto e até 20% de estabilidade contra perda de vigor ao defender e empurrão.
- Fôlego concede +2 vigor por ponto, até 30% de regeneração adicional e até 20% de economia em esquivas e golpes físicos.
  A economia inclui técnicas de corpo a corpo e de distância com custo de vigor. Arredondar o custo final para o inteiro mais próximo.
- Nas técnicas ofensivas de corpo a corpo com espada de uma mão ou adaga em boas condições, usar o maior valor entre Força e 80% da Destreza investida. Não somar os dois na parcela de atributo da técnica. Preservar a escala própria do equipamento, a pressão de postura da Força e as regras de barreira e cura.
- Inteligência mantém o dano de magias e cajados e reduz o custo de mana em até 15%.
- Vontade concede +4 mana por ponto, até 30% de regeneração de mana, 15% de mitigação elemental e 20% de duração adicional para vínculos, votos e retirada. Não aumentar invulnerabilidade.

## Exemplos de distribuição no nível 75

Os nomes abaixo descrevem escolhas livres. Cada linha soma 74 pontos. A ordem é Força, Destreza, Constituição, Fôlego, Inteligência e Vontade.

| Estilo | Pontos | Prioridade e risco |
|---|---|---|
| Berserker | 54/5/10/5/0/0 | Dano pesado com pouca vida |
| Assassino | 8/44/7/15/0/0 | Críticos e esquiva com proteção leve |
| Sentinela | 34/0/35/5/0/0 | Torre e armadura pesada, regeneração lenta |
| Duelista | 20/28/12/14/0/0 | Aparo e contra-ataque, depende de execução |
| Caçador | 4/40/15/15/0/0 | Arco e retirada, precisa de espaço |
| Arquimago | 0/0/8/0/48/18 | Poder elemental, pouca vida |
| Paladino | 22/0/24/6/8/14 | Defesa e suporte, pouca agilidade |
| Espadachim arcano | 20/10/14/6/16/8 | Alterna magia e espada, divide investimentos |
| Monge | 9/23/10/32/0/0 | Vigor e esquiva, baixa proteção |
| Druida | 0/6/20/8/16/24 | Sobrevivência e suporte, menor pico de dano |

## Curva de referência

A saída de XP é a do protótipo. O tempo depende do roteiro, dos encontros e da atividade rural. A progressão de atributos não exige um relógio mínimo.

| Nível | XP seguinte | XP acumulado | Tempo esperado | Pontos liberados |
|---:|---:|---:|---|---:|
| 1 | 60 | 0 | início | 0 |
| 5 | 671 | 1022 | variável | 4 |
| 10 | 1897 | 6664 | variável | 9 |
| 25 | 7500 | 71287 | variável | 24 |
| 50 | 21213 | 413709 | variável | 49 |
| 75 | 38971 | 1149711 | variável | 74 |
| 100 | teto | 2370072 | variável | 99 |

## Contratos e tarefas

1. Em prototipo/aventura-dados.js definir marcos e tetos. Em aventura.js derivar bônus a partir de adv.attributes, sem gravar valores derivados. Compartilhar cálculos entre speed, strike, dodgeCost, dodgeDistance, dodgeRecovery, stats e actions. Projetar o efeito atual e o seguinte no painel de atributos em português e inglês.
2. Em grimorio.js receber o fator de duração pela API de aventura. Reusar a fórmula de custo de mana. Verificar em especial C04, C07, C12, C14, D09, S02, S06, S11 e M06. Não reescrever as árvores ou criar bloqueios entre elas.
3. Exercitar dados de atributos antigos e novos, todas as patentes e sobreposição com equipamento. Ajustar o simulador de campanha para usar o deslocamento real. Registrar testes e amostra no relatório de estilos.

## Aceite

- AC1. Testes em prototipo/testes verificam marcos e monotonicidade de 0 a 99, limites de esquiva e identidade de saves após carregar duas vezes.
- AC2. Conferir os cinco perfis de peso com e sem bônus. Defesa pesada deve superar couro. Atributos livres não contornam a regra de 99 pontos.
- AC3. Comandos devem debitar os custos projetados e aplicar as durações projetadas. Verificar aparo, controle e interação com pelo menos duas árvores na mesma build.
- AC4. Comparar espada, arco, magia e espada ágil no simulador com reação variável e registrar derrotas e limites. Exercitar a suíte de testes do navegador. Validação humana de sensação de controle permanece separada. Não promover automaticamente para Unity.

## Validação · 15/12/2026

Implementado no protótipo e na campanha de navegador. Critério conjunto de aceite para AC1–AC4 conforme [relatório de estilos](../../prototipo/testes/estilos-combate.md), com suíte de regressão sem falhas, investimento persistido nas duas larguras, comparação de campanhas e confirmação humana dos controles.

Passaram 1.047 testes na pasta compartilhada, 91 testes focados na cópia isolada e a ficha no Chromium. Das 120 campanhas finais, 25 venceram nos níveis 77 e 78. O consumo de poções, a dependência de Constituição, o valor de Vontade no suporte e a sensação de controle seguem em avaliação. Estado DEFERRED_TO_FINAL_HUMAN_VALIDATION. Sem promoção da spec. Unity fora do escopo.
