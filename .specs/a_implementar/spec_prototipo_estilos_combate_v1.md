# Estilos de combate e mobilidade em Vaalara · v1

**Escopo aprovado por Rafa nesta sessão** — protótipo de navegador e campanha. Complementa spec_prototipo_navegador_integral_v1 e spec_habilidades_previa_vaalara_v1. Aplicar progression-curve-design e combat-build-audit. A aprovação cobre o sistema proposto. Coeficientes complementares são hipóteses de balanceamento sujeitas ao playtest.

## Objetivo e decisões

### Combate em grupo · revisão solicitada após a campanha do nível 1

Parâmetros do protótipo de navegador

- Bola de Fogo preparada usa raio de 72 px e dano secundário de 72% a 36% da potência conforme a distância. Espinho de Gelo usa 44 px e 50% a 25%. Uma conjuração paga um custo e compartilha o crítico. O centro é a posição da presa na resolução. Fagulha II atinge até dois vizinhos a 40 px com 40% da potência inicial. Projétil Arcano continua preciso.
- Espada, machado, martelo e maça acertam até três criaturas no ataque leve. Espada grande e mangual atingem quatro. Lança e adaga atingem duas em abertura menor. O pesado acrescenta uma vaga e 10° de cada lado. Distância e ângulo reduzem o dano secundário.
- Em aproximação comum o passo usa 82% do ritmo individual e perde o impulso de grupo. Lentidão, duelos, investidas especiais e resposta a provocação além de 200 px conservam o tratamento próprio. Com dois oponentes visíveis mais próximos a até 58 px do herói, outro atacante comum de contato tende a flanquear a 76 px. Avisos já iniciados terminam normalmente.

Validação automatizada em `impacto-real.test.cjs` e `taticas-inimigos.test.cjs`. Em arena controlada do Chromium com três goblins, os danos central e vizinhos foram 20, 11 e 13 para fogo e 18, 6 e 7 para gelo. Suíte do protótipo com 1.163 testes aprovados. Sensação em campanha completa com o novo ritmo ainda depende de playtest.

Aplicar dano ao redor do impacto da Bola de Fogo preparada e dos estilhaços do Espinho de Gelo. A Fagulha Ígnea II alcança vizinhos próximos. Preservar o centro das explosões, a mira de projéteis de precisão, a linha de visão e o custo único. A Bola de Fogo M05 já cobre uma área e não deve explodir duas vezes.

Golpes físicos de contato cobrem um setor frontal no instante da animação. O alvo principal recebe o golpe habitual. Os vizinhos recebem dano reduzido conforme a distância e a direção, sem multiplicar Sifão ou atordoamento. Preservar a trajetória dos disparos. Reduzir o avanço de criaturas comuns e limitar a pressão simultânea de vários bandos, mantendo os tempos dos duelos de chefes. Validar oito direções, distância, obstáculos e custos.

### Revisão aprovada · identidade de combate e forja

- **Espada de uma mão com Sifão** recupera 1,5% do dano efetivo. Crítico, golpe pesado ou guarda aberta restauram a taxa de 3% uma única vez. Sem cura por vitória.
- **Arco e besta** ignoram 35% da parcela de defesa de profundidade em presa marcada a mais de 105 unidades do disparo ou em chefe marcado com guarda aberta a qualquer distância. Nessa abertura o bônus de dano cresce linearmente de 0% no nível 10 do inimigo até 35% no 100. Abertura inclui recuperação, núcleo exposto e quebra de postura.
- **Movimento** após tiro leve em alvo marcado, a penalidade dura 0,12 s. Nos dois segundos após disparar, com alvo marcado visível e arma utilizável, esquiva lateral ou para trás percorre até 81 unidades de base em vez de 54. Aplicar peso e colisão, conservar custo e 0,35 s de proteção. Usar o maior multiplicador entre crise e reposicionamento.
- **Validação** em [ritmo de combate](../../prototipo/testes/ritmo-combate.md) e [campanhas individuais](../../prototipo/testes/ritmo-combate.csv). DEFERRED_TO_FINAL_HUMAN_VALIDATION para diversão e leitura da marca.

Reduzir o sustento da espada de uma mão com Sifão ao repetir golpes comuns. Valorizar críticos, golpes pesados e janelas de vulnerabilidade. Preservar a pressão de postura da Força. Recompensar o arqueiro que marca a presa, abre distância e ataca durante a recuperação do alvo. Manter os bônus próprios de esquiva da Destreza e de magia com foco. Sem alterar os PV, as fases e a força dos ataques dos chefes, a experiência ou o custo de cura. Repetir as quatro distribuições e as três híbridas vitais com o mesmo controlador humano e as sementes do ensaio de críticos. Comparar custos, desempenho e riscos por estilo.

### Críticos aprovados · herói

Destreza determina a chance de crítico de ataques físicos e magias ofensivas. Fôlego determina o multiplicador físico e Vontade o mágico. Força e Inteligência continuam na potência base. Interpolar linearmente os pontos investidos, com saturação em 75.

| Pontos | Chance base com DES | Dano com FÔL ou VON |
|---|---|---|
| 0 | 5% | 150% |
| 10 | 8% | 160% |
| 20 | 11% | 170% |
| 30 | 14% | 180% |
| 50 | 19% | 195% |
| 75 | 25% | 210% |

Aplicar aos golpes e técnicas diretas do herói. Limitar a chance final a 50% e o multiplicador total a 300% com os modificadores existentes. Não transferir atributos do herói a companheiros, dano periódico ou cura. Preservar o sorteio compartilhado nas magias preparadas que atingem vários alvos. Atualizar ficha e prévias. Validar as quatro distribuições anteriores e híbridas físicas e mágicas com reação humana simulada.

As técnicas físicas e mágicas recebem a chance integral. Aplicar o multiplicador uma vez ao dano depois da defesa, antes de limitar pela vida disponível. A runa Precisão acrescenta três pontos percentuais de chance nas magias com cajado ou varinha funcional. A ficha mostra valores sem bônus condicionais do alvo. Sem equipamento, testando um atributo por vez com todos os pontos disponíveis, os níveis 1, 50 e 100 dão 5%, 18,75% e 25% de chance ou 150%, 194,25% e 210% de dano, respectivamente.

Ver [comparação de builds](../../prototipo/testes/criticos-builds.md) e [dados por semente](../../prototipo/testes/criticos-builds.csv). Passaram 1.042 testes isolados, 1.103 na pasta compartilhada e a ficha em 360 e 1.280 px no Chromium. Validação manual pendente no navegador. Conferir na ficha a transição de 29 para 30 pontos investidos em DES, FÔL e VON, equipar Precisão, alternar golpes e magia e reabrir o save. A chance passa de 13,7% para 14% e o multiplicador de 179% para 180% antes da runa. Estado DEFERRED_TO_FINAL_HUMAN_VALIDATION.

### Regra vigente aprovada por Rafa · desafio e recursos

Esta revisão substitui todas as regras de recompensa de recursos por vitória descritas abaixo. Um abate por si só concede zero vida, mana, vigor ou barreira, inclusive com um cajado ou varinha comum. Recuperações de combate vinculadas a talentos, magias, efeitos de equipamento e ações deliberadas mantêm seus gatilhos e custos. Preservar a regeneração temporal independente de vitórias, consumíveis, sono e as janelas de vulnerabilidade dos chefes. Retirar da ficha e do combate a indicação de recuperação automática.

Reforçar os PV dos chefes de marcos novos e os encontros finais. Preservar minichefes, monstros comuns, snapshots e fases de andares já visitados. Conferir abates com e sem foco, continuidade de save e campanhas com reação simulada. As medições anteriores são históricas.

Curva linear de 110 PV no 10 a 1.080 no 100. No 101 aplicar 1,25 ao valor anterior antes do arredondamento, preservando o duelo cerimonial. [Relatório e reprodução](../../prototipo/testes/desafio-chefes.md) com 135 novas simulações. Passaram 1.038 testes isolados e 1.099 na pasta compartilhada. Pendente validação humana de dificuldade e ritmo. Verificar PV e mana antes e depois de um abate sem efeitos, repetir com Cura Menor deliberada, confirmar a ausência de bônus no abate e salvar e voltar durante uma fase do Ancião. Estado DEFERRED_TO_FINAL_HUMAN_VALIDATION.

### Histórico · sustentação do mago e duração de encontros

Regra removida na revisão de desafio. Vitória comum na caverna recuperava 45% dos PV máximos, com modificadores de cura e teto de 95%. Cajado ou varinha com durabilidade também recuperava 9 de mana até o máximo, mesmo com PV cheios.

Um foco em condições de uso permite à magia direta do herói ignorar 35% da parcela de defesa por profundidade. Contra chefe em recuperação, com postura quebrada ou núcleo exposto, o bônus de dano cresce linearmente de zero no andar 10 até 75% no 100, usando o nível da criatura. Não depende do nível recomendado do jogador. A ficha exibe o máximo. Preservados os PV, ataques, cadência e imunidades dos chefes.

Ver [medições e limites](../../prototipo/testes/mago-chefes.md) e [campanhas por semente](../../prototipo/testes/mago-chefes.csv). Para validação humana, substituir o cenário anterior de cura por vitórias a 40 e 90 PV de 100, esperando mais 45 e 5. Com mana em 60 de 100 e sem gastar magia, verificar ganho de 9 com foco utilizável, zero com foco quebrado. Comparar a abertura do Ancião com o período protegido e alternar o Projétil Arcano entre habilidades. Estado DEFERRED_TO_FINAL_HUMAN_VALIDATION.

Testar penetração parcial da defesa de profundidade para magia direta do herói com cajado ou varinha em condições de uso. Não atravessar as escamas do Ancião, imunidades ou barreiras. Excluir dano periódico e ataques de aliados.

Avaliar bônus de magia direta com foco durante a recuperação, quebra de postura ou exposição do núcleo dos chefes, sem alterar vida ou duração das fases. Separar a rotação que intercala a magia preparada da comparação principal.

Recalibrar a recuperação por vitória comum para reduzir simultaneamente doses e descansos. Permitir ao mago recuperar mana com foco mágico funcional. Preservar risco contra chefes e medir os segundos de combate por alvo, separando o grupo do andar 101, antes de rever PV. Repetir a rota humana nas quatro builds e comparar custos nas sementes que alcançam o andar 100 nas duas versões. Registrar o resultado, incluindo desistências e mortes.

### Histórico · espada e consumo de poções

Reduzir a vantagem da espada de Força e a dependência de cura consumível. Calibrar a parcela plana da Força na espada de uma mão e a recuperação de vida por vitória sobre inimigos regulares. Preservar progressão de XP, atributos das demais armas, tempos das poções e janelas de defesa. Excluir da recuperação duelos, ilusões, invocações e lutas de chefe. Comparar as mesmas 15 sementes das quatro distribuições da rodada G, reação humana simulada e sem alterar o controlador entre rodadas. Registrar chegadas, vitórias, consumo e descansos para identificar substituições de custo. Critério de aceite conjunto com os testes do protótipo e comparação das campanhas.

Um herói pode combinar árvores, atributos e equipamento sem escolher uma classe. O custo de especializar é o ponto que deixa de ser gasto em outra área. Um ponto por nível a partir do segundo, até 99. A ficha mostra o valor inicial 1, as tabelas contam só investimentos. Preservar XP, desbloqueios, equipamentos, 120 talentos e os nove talentos fixos de cada companheiro. Não alterar geração da caverna, snapshots, dano dos inimigos ou regras de recrutamento.

Revisão aprovada em 15/12/2026. A caminhada ganha até 45% por Destreza. Fora da caverna, multiplicar a velocidade por 1,20 uma vez, inclusive sem investimento. Sem peso ou outros efeitos, o máximo de caminhada na superfície é 174% da base anterior. Preservar cadência, esquiva e curvas de deslocamento. Comparar as três especializações com uma espada ágil nas mesmas sementes, com reação simulada.

| Destreza investida | Caminhada | Cadência de arma | Recarga base da esquiva |
|---:|---:|---:|---:|
| 0 | 0% | 0% | 1,20 s |
| 10 | 10% | 5% | 1,10 s |
| 20 | 19% | 9% | 1,00 s |
| 30 | 27% | 12% | 0,92 s |
| 50 | 37% | 16% | 0,82 s |
| 75–99 | 45% | 19% | 0,75 s |

Interpolar entre marcos. Usar a tabela de críticos acima. A esquiva mantém 0,35 s de proteção e recarga mínima de 0,70 s com capa. Não empilhar bônus duas vezes. Aumentar a velocidade não atravessa raízes nem remove penalidades de guarda.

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

## Histórico de calibração de espada e cura · 15/12/2026

Na espada de uma mão, os cinco primeiros pontos investidos em Força mantêm o bônus plano. Somar 35% do excedente, arredondado, à parcela inicial. Preservar a escala própria da arma. Com 50 pontos investidos, a espada de aço sem reforços passa de 99 para 70 de dano leve bruto. A espada pesada de pedra negra conserva o cálculo anterior.

Cada vitória comum na caverna concede 20% dos PV máximos, sujeitos a modificadores de cura e limitados a 80% da vida total. A cura nunca reduz a vida. A ficha mostra a quantidade e o teto, o número verde indica o ganho efetivo. Sem bônus em duelos, contra ilusões, invocações, chefes e minichefes ou enquanto houver um chefe ou minichefe com ataque pendente ou a até 280 unidades de distância. Sem alteração de save.

O [painel por semente](../../prototipo/evidencia/espada-e-pocoes.html) compara potG com bal6. O [CSV](../../prototipo/testes/espada-pocoes.csv) preserva a referência e 360 simulações novas. Usar os [comandos e limites da rota](../../prototipo/testes/controle-campanha.md). Cada rodada usa as mesmas 15 sementes, na ordem espada de Força, arqueiro, mago e espada ágil. As variantes bal1 a bal5 aplicam o redutor depois de 10 pontos. A primeira variante excluía o andar inteiro enquanto um chefe ou minichefe vivia. A partir de bal2, considera-se a ameaça próxima ou em preparação. De bal3 em diante aplicam-se também modificadores de cura.

| Rodada | Força excedente | Cura e teto | Vitórias por estilo |
|---|---|---|---|
| potG | 100% | sem cura | 10 / 4 / 3 / 4 |
| bal1 | 40% | 15% até 75% | 8 / 7 / 3 / 7 |
| bal2 | 25% | 30% até 90% | 8 / 2 / 3 / 10 |
| bal3 | 15% | 22% até 85% | 5 / 4 / 0 / 6 |
| bal4 | 25% | 25% até 85% | 8 / 2 / 1 / 7 |
| bal5 | 20% | 20% até 80% | 2 / 4 / 3 / 9 |
| bal6 | 35% após 5 | 20% até 80% | 3 / 4 / 3 / 4 |

Comparar doses e descansos apenas nos pares de mesma build e semente que chegaram ao andar 100 nas duas versões. As vitórias exigem integrar Esperança. A amostra usada na calibração não é uma validação independente. Na validação humana, comparar a espada de aço com 5 e 50 pontos, eliminar um inimigo comum a 40 e 75 PV de 100 e confirmar ganhos de 20 e 5 PV. Repetir com invocação de chefe e verificar ausência do bônus. Conferir a sensação de risco ao reservar as doses para os chefes. Mantido DEFERRED_TO_FINAL_HUMAN_VALIDATION.
