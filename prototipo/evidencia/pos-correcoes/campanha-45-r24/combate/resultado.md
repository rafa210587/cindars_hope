# Rodada 24 · investimentos de atributo e duelos

No nível 64, um personagem de save anterior encontra **63 pontos de atributo disponíveis** na ficha. O jogador escolhe o destino de cada ponto. Ganhar um nível libera outra escolha. Comprar uma patente ou redistribuir a árvore na Fonte usa o saldo separado de habilidades. Os investimentos persistiram após fechar e reabrir o protótipo. [Ficha no celular](ficha-celular.webp) · [Ficha e reabertura da maga](ficha-fogo.json)

## Origem das fórmulas

O contrato de progressão define seis atributos iniciados em 1. Cada ponto investido em Inteligência adiciona 1 ao dano mágico antes dos multiplicadores. Vontade acrescenta 4 à mana máxima, Constituição 5 à vida máxima e Fôlego 2 ao vigor máximo. A versão web mantém as reservas iniciais de 100 e o dano mágico anterior ao primeiro investimento. A base de Inteligência do personagem já está incluída nesse valor inicial. A ficha e a ação usam o mesmo cálculo. [Spec de progressão implementada](../../../../../.specs/implementados/spec_fase9e_player_level_up_progression.md) · [Regras de pontos no Unity](../../../../../Assets/_Game/Scripts/Player/Progression/PlayerProgressionRules.cs)

Há uma divergência a tratar no porte. O Unity usa Inteligência e Vontade no golpe do cajado, mas o método `FinalSpellDamage` atualmente só recebe base, passivas, crítico e multiplicador. O protótipo segue a regra de Inteligência explicitamente descrita na spec de progressão. O tratamento por magia usa o dano autorado do feitiço. Cura e escudo mantêm suas próprias fórmulas. [Provedor de combate Unity](../../../../../Assets/_Game/Scripts/Combat/PlayerCombatStatsProvider.cs)

O protótipo agora combina seu perfil de dano por material, Força e os pesos do asset de cada arma. Conferimos os 30 assets de armas, incluindo 10 com pesos zerados. Retiramos o acréscimo físico automático de 41 pontos que existia no N64. Os quatro arcos têm multiplicador de velocidade 1 e passam a obedecer ao intervalo do asset, reduzido por Encaixe Rápido. No arco meteórico, o disparo básico tem intervalo de 0,80 s e chega a 0,608 s com as três patentes. O bônus de corpo a corpo com duas mãos passou a exigir arma corpo a corpo. [Teste cruzado dos 30 assets e efeitos](../../../../testes/atributos-investidos-r24.test.cjs) · [Arco meteórico](../../../../../Assets/_Game/Data/Combat/Weapons/weapon_bow_meteoric.asset)

## Vinte confrontos pareados no Chromium

Usamos cópias do personagem N64 da incursão 128, origem da rodada 23. Mantivemos a posição de partida, semente, armadura, acessórios, arma de cada formação e recursos. Na bancada colocamos o herói a uma distância livre já usada na rodada anterior, sem retirar ou reposicionar inimigos. O andar 68 continha 56 criaturas, com sete outras próximas do lich. O andar 70 continha 57, com três outras próximas do golem. Cada tentativa foi jogada com os comandos de movimento, esquiva e ataque da mesma rotina da rodada 23. Cada combinação teve uma tentativa. As durações variam com a execução dos comandos no navegador.

### Arco e espada

A formação original tem 19 patentes na árvore do arco, 14 em magia e 4 em corpo a corpo. Atribuímos os mesmos 31 pontos a Força e 32 a Destreza para as duas armas. A ficha da espada de aço passou de 21 para 80 de dano bruto e a do arco meteórico de 25 para 78. O mesmo tiro de arco na formação original da R23 usava o intervalo aproximado de 0,34 s. [Controle sem investimento](tatica-controle.json) · [Com investimento](tatica-investida.json)

| Andar e arma | Zero pontos investidos | 31 Força e 32 Destreza |
|---|---|---|
| 68 · espada | Derrota em 6,54 s. Lich com 480 PV | Derrota em 6,75 s. Lich com 480 PV |
| 68 · arco | Derrota em 6,55 s. Lich com 273 PV | Vitória em 5,50 s. Herói com 100 PV |
| 70 · espada | Derrota em 9,72 s. Golem com 384 PV | Derrota em 12,26 s. Golem com 327 PV |
| 70 · arco | Derrota em 15,71 s. Golem com 161 PV | Vitória em 5,81 s. Herói com 49 PV |

Na sala 68, a primeira rotina de espada morreu sem alcançar um golpe no lich nas duas tentativas. O teste adicional abaixo mede o efeito da aproximação, do uso de guarda e do treino.

### Magia

Usamos as mesmas 19 patentes mágicas, quatro habilidades e três magias preparadas da R23. Cada uma das seis tentativas de controle começou com 0 pontos de atributo investidos, 100 PV e 140 mana. Repetimos com todos os 63 pontos em Inteligência e os mesmos recursos iniciais. A distribuição extrema mede o efeito isolado do atributo. Com Fio Arcano e o amuleto de Senya, Bola de Fogo passou de 25 a 95 de dano bruto. [Controle sem investimento](controle/maga-segunda-passagem.json) · [Com investimento](maga-segunda-passagem.json)

| Andar e preparo | Zero pontos investidos | 63 Inteligência |
|---|---|---|
| 68 · Barreira | Derrota em 14,89 s. Lich com 252 PV | Derrota em 18,00 s. Lich com 261 PV |
| 68 · Ruptura | Derrota em 11,64 s. Lich com 318 PV | Derrota em 11,04 s. Lich com 480 PV |
| 68 · Bola de Fogo | Derrota em 8,79 s. Lich com 227 PV | Vitória em 2,64 s. Maga com 100 PV |
| 70 · Barreira | Derrota em 20,37 s. Golem com 322 PV | Vitória em 16,48 s. Maga com 37 PV |
| 70 · Ruptura | Derrota em 19,20 s. Golem com 215 PV | Vitória em 20,80 s. Maga com 25 PV |
| 70 · Bola de Fogo | Derrota em 26,68 s. Golem com 270 PV | Vitória em 13,35 s. Maga com 52 PV |

Contra o lich vulnerável ao fogo, a primeira Bola de Fogo causou 127, a Corrente causou 87 e a Centelha causou 121. A Nuvem também atingiu o alvo. O filactério impediu uma morte aos 1,44 s e o último impacto consumiu os 58 PV restantes aos 2,64 s. Essa sequência pode encerrar o combate antes de o grupo responder. A abertura de Ruptura na mesma sala deixou o lich intacto. Para avaliar o desafio desta combinação, vale repetir a rotação de fogo em outras sementes e comparar a janela efetiva de resposta dos acompanhantes.

**Validação.** A suíte do protótipo passou em 563 testes. A bancada utilizou perfis isolados do Chromium e seu tempo ficou fora do relógio da campanha principal. [Saída da suíte](suite-prototipo.txt)

## Mais seis duelos com espada, guarda e esquiva

A Fonte reembolsou 37 patentes por 250 moedas. Compramos pela interface 19 patentes de corpo a corpo, 14 de magia e 4 de arco, e preparamos Avanço de Aço, Investida Quebra-Guarda, Corte Giratório e Grito de Desafio. Usamos a mesma espada de aço, mão secundária vazia, robe, anel e amuleto. Os 31 pontos em Força e 32 em Destreza foram idênticos nos seis ensaios. A ficha passou de 80 a 82 de dano leve. As duas patentes extras em Punho de Ferro respondem por essa diferença. [Transações na Fonte e na árvore](espada/redistribuicao.json) · [Investimentos e reabertura](ficha-especialista-espada.json)

Em cada encontro aproximamos o personagem do alvo e reservamos guarda frontal ou esquiva para os preparos de ataque à sua volta. As três rotas abaixo começaram na mesma posição e com os mesmos inimigos. A coluna da guarda conta os intervalos em que o navegador confirmou guarda ativa durante a tecla pressionada. Um comando de guarda pode atravessar mais de um impacto ou terminar sem receber golpe.

| Formação e uso das investidas | Lich do 68 | Golem do 70 |
|---|---|---|
| 4 patentes de corpo a corpo | Vitória com 72 PV em 4,05 s. 4 guardas e 2 esquivas | Derrota em 7,63 s. Golem com 101 PV. 3 guardas e 1 esquiva |
| 19 patentes, aproximação com Avanço e Quebra-Guarda no intervalo da espada | Derrota em 6,64 s. Lich com 224 PV. 2 guardas e 2 esquivas | Derrota em 11,06 s. Golem com 312 PV. 4 guardas e 2 esquivas |
| 19 patentes, Avanço reservado para mais de 85 px e Quebra-Guarda para guarda inimiga | Derrota em 5,78 s. Lich com 4 PV. 5 guardas e 2 esquivas | Vitória com 65 PV em 3,91 s. 4 guardas e 1 esquiva |

No lich, Avanço de Aço atingiu por **17** e consumiu **22 de vigor**. Quebra-Guarda atingiu por **15** e custou **26**. Um golpe pesado da espada atingiu por **143** e custou **11**. Na tentativa que aplicou ambas as habilidades ofensivas, restavam menos de dois pontos de vigor na derrota nos dois andares. Guardar essas habilidades para a situação em que a aproximação ou a quebra de postura é necessária deixou o golem sem oportunidade de finalizar o jogador no ensaio de reserva. Na luta contra o lich, o grupo conseguiu os golpes finais com o chefe a 4 PV. O executor Unity consulta o dano de patente para essas habilidades. [Execução Unity](../../../../../Assets/_Game/Scripts/Skills/Runtime/Effects/MeleeStrikeSkillEffectExecutor.cs) · [Controle de 4 patentes](espada/espada-controle.json) · [Uso frequente](espada/espada-especialista.json) · [Uso situacional](espada/espada-reserva.json)

A aproximação e a defesa bastaram para a formação de quatro patentes vencer o lich que tinha ficado intacto na matriz inicial. A especialização abriu alternativas de movimento e postura, mas acionar habilidades de alto gasto perto do alvo reduziu o vigor disponível para a guarda e o ataque pesado. Cada célula representa uma tentativa. As diferenças de tempo incluem o deslocamento dos acompanhantes e a precisão dos comandos na execução real.
