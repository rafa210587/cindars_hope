# Vaalara • Escolas, armas e companheiros

Plano de design para o protótipo. Substitui a proposta anterior para planejamento. Nenhuma mudança de campanha aprovada por este documento. [Revisão das 75 ativas existentes](revisao-patentes-elementos.md) · [Comparação individual dos 30 companheiros](kits-companheiros-vaalara.md)

## Decisão

Expandir de cinco para nove árvores. Na tela, oferecer três entradas, **Armas** (pesado, leve e distância), **Magia** (quatro escolas) e **Jornada** (sobrevivência e ofício). Mostrar uma árvore por vez e permitir buscar pelo que o jogador quer fazer, como congelar, proteger ou invocar. Clicar em uma reação leva às técnicas compatíveis, inclusive nas outras árvores.

**A escola diz como se joga. O elemento diz com o que a técnica interage.** Uma onda que empurra é Evocação. Uma criatura de água que intercepta golpes é Conjuração. Um escudo de água é Abjuração. Assim um mago de água pode experimentar três escolas e um evocador consegue combinar água, gelo e raio sem sair da sua.

| Árvore | Ativas | Passivas | Decisão principal em combate | Suprema |
|---|---:|---:|---|---|
| Combate pesado | 10 | 6 | Segurar posição ou comprometer a guarda para romper postura | Juramento de Kanthor |
| Combate leve | 10 | 6 | Entrar, flanquear e escolher a saída antes do golpe | Baile de Selen |
| À distância | 15 | 9 | Selecionar a presa, o ângulo e a distância | Três Luas de Alihana |
| Evocação | 8 | 4 | Preparar o terreno e descarregar no instante certo | Chuva de Meteoros |
| Conjuração | 8 | 4 | Posicionar uma criatura, mover a luta e dar uma ordem | Caçada de Telisandra |
| Necromancia | 8 | 4 | Colher ecos, gastá-los ou reservá-los para sobreviver | Silêncio Final de Nyx |
| Abjuração | 8 | 4 | Prever o golpe e decidir quem proteger | Alvorada de Anya |
| Sobrevivência | 15 | 9 | Montar o terreno, sustentar a dupla e escapar | Sopro de Telisandra |
| Ofício | 15 | 9 | Usar materiais e máquinas para preparar cadeias | Forja Viva de Thoren |
| **Total** | **97** | **55** | **152 nós, antes 120** | **9** |

São 22 novas ativas (17 magias e 5 técnicas de arma) e 10 passivas novas. As 14 magias preparadas com F continuam separadas. Preservar os quatro atalhos, uma suprema equipada, os 50 pontos por níveis e os bônus de história. Com as preparadas, são 111 ações do herói. As 4 escolas oferecem 32 ativas contra 15 na antiga árvore de Magia.

## O que é de Vaalara e o que é criação nova

Base de lore consultada em Vaalara / Voltando ao Começo / Deuses / Deuses_de_Vaalara.md. Nyx é ligada ao silêncio final e à origem dos necromantes, Senya ao caos, Alihana aos mistérios, Selen às formas, Kanthor à ordem, Kaand à guerra, Thoren à forja, Anya à cura, Thandra aos bosques e Telisandra à natureza selvagem. As novas técnicas, títulos e associações abaixo são propostas de gameplay. A ligação de água com Anya vem da Fonte no jogo.

Usar os retratos em Deuses como referência de silhueta, adereço e paleta. Manter as 19 manifestações existentes. Na III de uma técnica que leva nome divino, desenhar a presença uma vez atrás do herói. Separar o gesto de lançamento da aura que continua durante um benefício. Reservar os grandes gestos para a III. Nenhuma aparição pausa a luta, oculta a mira ou altera colisão. Unificar a grafia Tandra/Thandra no texto após confirmar a intenção, mantendo IDs.

## Redistribuição sem perder investimento

Cada nó atual tem um único destino. Códigos novos neste plano são identificadores de trabalho. Os antigos mantêm custo já pago, armazenamento, patentes, usos, atalhos, variantes e recargas. Os códigos servem também de índice para os kits.

| Destino | Ativas existentes | Passivas existentes | Novas ativas | Novas passivas |
|---|---|---|---|---|
| Pesado | C03 C08 C10 C13 C15 C16 C20 C23 C24 | C07 C09 C14 C19 C22 | P1 | PP1 |
| Leve | C01 C05 C06 C11 C18 C21 | C02 C04 C12 C17 | L1 L2 L3 L4 | LP1 LP2 |
| Evocação | M01 M03 M05 M08 M10 M18 M24 | M09 M14 M19 M22 | E1 | — |
| Conjuração | M16 M20 M21 M23 | M02 M12 | J1 J2 J3 J4 | JP1 JP2 |
| Necromancia | M11 | — | N1 N2 N3 N4 N5 N6 N7 | NP1 NP2 NP3 NP4 |
| Abjuração | M06 M13 M15 | M04 M07 M17 | A1 A2 A3 A4 A5 | AP1 |
| Demais | Todas D, S e O | Todas D, S e O | — | — |

Preservar o efeito transversal dos talentos antigos, inclusive Fio Arcano, Pegada de Ferro e Ritmo de Batalha. O local no menu não restringe o que eles já afetam. Manter as exigências de armas antigas. Técnicas novas pesadas aceitam martelos, machados e armas de duas mãos compatíveis. Leves aceitam adaga e espada de uma mão. Espada com escudo mantém acesso à postura defensiva. Exibir equipamento necessário antes da compra.

## 22 novas ativas

Mana ou vigor e recarga em segundos são valores iniciais de teste para a I. Permanecem constantes salvo indicação. O ganho de cada coluna incorpora a anterior. Em ataques com vários acertos, repartir o orçamento de dano da conjuração. Toda duração abaixo usa tempo de combate.

| ID e técnica | Custo / recarga | I | II | III | Leitura visual e animação |
|---|---|---|---|---|---|
| P1 • Falha de Kaand | 12 vigor / 8 | Golpe no chão abre uma linha de terra por 3 m | 4 m e mais postura no centro | A ponta se divide em dois braços, um acerto por alvo | O herói finca a arma, o machado de Kaand desce e as pedras sobem em sequência |
| L1 • Riposta de Alihana | 7 vigor / 5 | Aparar em 0,25 s abre contra-ataque | Janela de 0,35 s | Aparar dispara um crescente de luz contra o agressor | Pulso no punho, lua branca fecha sobre a lâmina |
| L2 • Corte de Brisa | 8 vigor / 4 | Corte em arco de vento | Arco passa de 75° a 110° | A borda desvia um projétil comum | Giro de quadril, duas fitas seguem a ponta da arma |
| L3 • Agulha de Nyx | 9 vigor / 6 | Golpe sombrio de flanco marca a presa | Marca de 3 para 5 s | Golpe pelas costas consome a marca e interrompe um ataque comum | A lâmina some e uma linha violeta fecha sobre a sombra |
| L4 • Baile de Selen | 20 vigor / 24 | Dois avanços entre alvos visíveis | Terceiro avanço opcional | Uma máscara repete o trajeto por 1 s e distrai sobreviventes | Máscaras e cordas da lira desenham o percurso, Selen encerra o gesto |
| E1 • Maré da Fonte | 9 mana / 5 | Onda de água molha por 3 s e empurra | Leque de 70° a 100° | A onda recua e traz inimigos comuns até a borda da poça | Espuma avança pelo piso e volta em filetes, sem mover o herói |
| J1 • Lobo de Thandra | 10 mana / 10 | Lobo persegue a presa por 5 s | 7 s e troca de alvo no abate | Ordem de cercar conduz inimigos comuns para o lado oposto | Folhas formam patas, corpo e focinho. Thandra aponta a presa |
| J2 • Vigia da Maré | 12 mana / 12 | Espírito de água intercepta um projétil por até 5 s | Intercepta dois | Ao se desfazer deixa uma poça que molha | Serpente translúcida mergulha e salta na trajetória do tiro |
| J3 • Sentinela de Thoren | 15 mana / 14 | Autômato de pedra segura um corredor por 6 s | Pés firmes por 8 s e um golpe de postura | Ordem de bater no solo produz onda de terra | Blocos encaixam de baixo para cima sob o martelo de Thoren |
| J4 • Caçada de Telisandra | 30 mana / 24 | Uma pantera espectral investe por 6 s | Persegue duas presas em sequência | Duas sombras fecham a fuga por 1 s sem dano independente | Olhos âmbar, salto baixo, silhueta de Telisandra entre as árvores |
| N1 • Toque do Véu | 6 mana / 3 | Dano sombrio, gera um eco ao acertar | Até 3 m em vez de 2 m | Se já tiver três ecos, cura 4% dos PV perdidos | Um fio escuro volta com uma centelha azul |
| N2 • Ossário | 9 mana / 7 | Gasta um eco para prender uma presa por 1 s | Prende por 1,5 s | Fragmentos retêm um vizinho por 0,75 s | Costelas emergem em pares e quebram para fora |
| N3 • Febre Pálida | 10 mana / 7 | Aplica veneno por 4 s | Cinco pulsos em 5 s | No abate passa o tempo restante a uma presa, sem cascata | Pétalas doentes formam uma marca verde-acinzentada |
| N4 • Servo de Cinzas | 12 mana / 12 | Gasta um eco para erguer um servo por 6 s | Guarda o flanco por 8 s | Ordem de sacrifício absorve um golpe no lugar do herói | Silhueta de cinza toma forma ao redor de uma brasa fria |
| N5 • Dívida de Sangue | 12 mana / 10 | Marca por 4 s e devolve parte do dano como cura, teto de 6% dos PV máximos | Teto de 8% | Ao gastar um eco divide a cura com o aliado ferido | Um fio rubro pulsa só ao recuperar PV |
| N6 • Névoa Fúnebre | 14 mana / 12 | Zona de sombra enfraquece tiros inimigos por 3 s | Raio de 2 para 2,5 m | Com um eco, a borda envenena na primeira travessia | Névoa rente ao chão, borda descontínua e marcas de passagem |
| N7 • Silêncio Final de Nyx | 28 mana / 24 | Um eco cria eclipse de 3 s que reduz dano inimigo | Dois ecos ampliam a área e a duração para 4 s | Três ecos cancelam uma preparação comum por inimigo. Chefes recebem postura | Lua oculta, foice e um instante de som abafado sem silenciar alertas |
| A1 • Selo de Kanthor | 8 mana / 6 | Protege por 1 s e revida parte de um golpe | Proteção de 1,5 s | Bloqueio preciso projeta luz que abala postura | Pratos da balança se alinham e o escudo devolve o brilho |
| A2 • Véu da Fonte | 10 mana / 8 | Reduz o próximo dano de fogo por até 5 s | Também apaga queimadura | O vapor molha inimigos adjacentes | Água sobe em espiral e evapora no contato |
| A3 • Prisma de Alihana | 12 mana / 10 | Desfaz um projétil comum em até 3 s | Janela de 4 s | Devolve um raio de luz com dano limitado pelo poder do herói | Prisma gira no ombro, a lua de Alihana refrata o tiro |
| A4 • Círculo da Trégua | 15 mana / 14 | Reduz dano recebido dentro do círculo por 4 s | Raio de 2 para 2,6 m | A primeira entrada de cada aliado remove lentidão | Glifos se acendem sob cada participante |
| A5 • Alvorada de Anya | 30 mana / 24 | Dois pulsos de cura em 4 s | Terceiro pulso em 6 s | O último pulso faz do excesso uma barreira por 4 s, até 12% dos PV máximos | Anya ergue o cristal e o lótus abre uma camada por pulso |

### Regras próprias

- **Invocações**. Uma criatura temporária por lançador, incluindo N4. Apertar novamente dá a ordem indicada sem pagar a conjuração de novo, uma vez por criatura. Para as demais invocações, a ordem é mudar o alvo. A recarga começa na criação. Trocar de criatura encerra a anterior sem detonar efeitos de sacrifício. Usar navegação existente, sem bloquear portas, interações ou o companheiro. Ao mudar de andar, encerrar a invocação. Ao recarregar, preservar duração e ordem gasta.
- **Ecos**. Limite de três por lançador. N1 gera um por ativação bem-sucedida. M11 gera um na primeira aplicação de veneno se o herói tiver aprendido N1. Limpar na saída do andar. A luta contra chefe sem lacaios continua viável. Sem cadáver persistente, saque extra ou uso de NPCs mortos. Mostrar o custo antes de ativar e consumir só após confirmação. N7 aceita um eco em todas as patentes e usa os demais disponíveis até o limite da patente.
- **Passivas novas**. Cada valor A/B representa I e II. PP1 Base de Cerco dá 8/16% de postura extra após 1 s parado. LP1 Passo Circular reduz em 10/20% o custo da primeira esquiva após flanquear. LP2 Pulso Firme acrescenta 0,04/0,08 s à riposta. JP1 Chamado Longo estende a invocação por 1/2 s. JP2 Voz do Guia amplia a distância de ordem em 1/2 m. NP1 Memória Fria devolve 1/2 de vigor ao gastar eco. NP2 Costela Firme acrescenta 0,2/0,4 s de retenção a Ossário. NP3 Vigília prolonga a marca de Dívida em 1/2 s. NP4 Cinza Protetora dá barreira de 2/4% dos PV máximos ao gastar três ecos, uma vez por conjuração. AP1 Guarda Serena estende em 0,25/0,5 s a janela do Prisma e do Selo.

## Elementos, especializações e auras

Manter a [matriz anterior de 75 ativas](revisao-patentes-elementos.md) como parte deste plano. Ela cobre 28 técnicas de área que hoje repetem o raio entre II e III, além de melhorias sem dano. A escola nova muda o lugar do nó. A melhoria de patente continua valendo. Para D01 e S08 manter o vínculo visual com Thandra. Em M21 testar redirecionamento sem mais dano contra uma única presa. No teste anterior, Mísseis III já tirou 785 de 1.814 PV do guardião imóvel do andar 100.

| Elemento | Hoje entre as 89 ações | Proposta entre as 111 | O que muda |
|---|---:|---:|---|
| Fogo | 6 | 6 | O06 passa a preparar ignição no básico, sem trocar o tipo do reparo |
| Água | 0 | 1 | E1 causa dano direto. J2, A2 e O05 molham |
| Gelo | 4 | 5 | Espinho de Gelo deixa de ser arcano após conferir resistências |
| Raio | 3 | 3 | Mais condutores e água criam novas oportunidades de salto |
| Veneno | 1 | 2 | N3 soma-se a M11. N6 só aplica estado na III |
| Arcano | 3 | 4 | Reclassificar M20 e M21 e remover Espinho de Gelo desta categoria |
| Terra | 0 | 2 | P1 e golpe de J3 |
| Vento | 0 | 2 | L2 e Lâminas do Vendaval C21 |
| Sombra | 0 | 3 | L3, N1 e Eclipse de Nyx D18 |
| Luz | 0 | 3 | A1, A3 e Flecha Solar D21 |
| Sem elemento ofensivo fixo | 72 | 80 | Inclui físico, suporte e controle |

Contar uma vez por ação com dano elemental próprio, inclusive o golpe da criatura vinculada. Excluir estados secundários, munição, óleo e reações. As quatro novas categorias precisam de resistências e indicadores na ficha antes da troca. Evitar imunidades universais ou empilhar fraquezas de arma e técnica no mesmo golpe.

**Buffs visíveis**. Aplicar o quadro de auras da revisão anterior, inclusive brasas de Thoren na arma, ombreiras douradas de Kanthor e sombra nos pés de Nyx. Acrescentar água helicoidal de A2, prisma de A3 que se desfaz no bloqueio, fios de N5 e até três centelhas de eco. A ação I deve ser reconhecível pela silhueta, a II pela mudança da área ou do ritmo e a III pela nova interação. Limitar sobreposição a um contorno e um efeito de pés, indicar os demais no HUD. Priorizar o efeito pronto para consumo, apagar no instante da quebra e reconstruir pelo tempo salvo. Não confundir fogo benéfico na arma com queimadura no corpo.

## Progressão do herói

Cada ativa custa três pontos para completar e cada passiva dois. Uma escola mágica completa custa 32, uma escola corpo a corpo 42 e uma das três árvores mantidas 63. Com 50 pontos de nível há espaço para completar uma escola mágica e investir 18 pontos em outra especialidade, ou completar um estilo de luta e gastar oito em utilidade. O objetivo é viabilizar escolhas com quatro atalhos. Completar todas as árvores custaria 401 pontos.

| Nível | Pontos por nível acumulados | Exemplo de decisão |
|---:|---:|---|
| 1 | 0 | Ataque inicial e magia preparada disponíveis conforme origem |
| 5 | 2 | Combinar duas raízes |
| 10 | 5 | Acessar a segunda fileira e experimentar uma reação |
| 25 | 12 | Definir estilo e preparar o acesso à suprema |
| 28 | 14 | Primeira suprema possível sem bônus da história |
| 50 | 25 | Duas escolas com quatro ativas treinadas |
| 75 | 37 | Escola mágica completa e cinco pontos livres |
| 100 | 50 | Completar especialização ou manter caminhos híbridos |

- Escolas mágicas com 12 nós em seis fileiras de 2/2/3/2/2/1. Portas em 0/1/3/5/7/9 pontos locais. Pesado e leve com 16 nós em 2/3/3/4/3/1 e portas em 0/1/3/5/7/9. Exigir 13 pontos já investidos no conjunto de quatro escolas mágicas ou no conjunto pesado + leve, conforme a suprema. O 14º ponto compra a suprema. Para um mago puro de 12 nós, onze compras iniciais e duas melhorias passivas bastam. Cada fileira pede uma ligação da anterior, sem obrigar patente II de ativa. Manter portas de D/S/O. Não exigir que o jogador compre nós em escolas que não quer usar.
- Raízes sugeridas C03/P1, C01/L2, M01/E1, J1/M16, N1/N3 e M06/M15. Manter N1 acessível sem inimigos mortos. Preservar maestria acumulada de 40 e 100 usos, 3/8 nas restritas e 10/25 visuais nas duas preparadas divinas. Uma invocação útil vale no máximo um uso, mesmo com várias ordens. Intercepção conta ao bloquear. Proibir contar ataques no vazio e ações do companheiro.
- Medir em jornadas reais. A quatro ativações úteis por encontro, II/III levam 10/25 encontros. A uma ativação, 40/100. Se as supremas frequentes não alcançarem III em campanha, testar 10/25 só nelas antes de reduzir o requisito global. Respec preserva usos e mantém primeira troca gratuita e seguintes por 250 moedas. Sem alterar XP do herói.

## Sinergias que atravessam árvores

Preservar as seis atuais, inclusive Vórtice → Tempestade e Poça → Bola de Fogo. As novas exigem as duas equipadas. Mostrar o próximo atalho por até quatro segundos e consumir no primeiro uso válido. A reação natural de água com gelo ou raio funciona mesmo sem dupla.

| Preparo → resposta | Benefício adicional, além da reação básica |
|---|---|
| Maré da Fonte → Corrente Relâmpago | O primeiro salto busca um inimigo molhado fora do eixo da onda |
| Lobo de Thandra → Bosque de Espinhos | O lobo conduz a presa à borda, sem prendê-la permanentemente |
| Falha de Kaand → Corte de Brisa | A lâmina percorre a fissura e sai pela outra ponta |
| Riposta de Alihana → Flecha Solar | O clarão preserva a mira na troca para o arco. Só ativar se a troca couber na janela |
| Ossário → Martelo da Muralha | Ossos se rompem em cone de pressão, sem dano duplicado na presa central |
| Selo de Kanthor → Ruptura de Kaand | O primeiro bloqueio preciso concentra o abalo na direção do agressor |
| Vigia da Maré → Laço de Gelo | A poça congela numa faixa de lentidão, uma vez |
| Febre Pálida → Flecha Sangrante | Mover a presa antecipa um pulso de veneno e um de sangramento, sem aumentar o total |

## Companheiros com 12 técnicas utilizáveis

[As 30 fichas individuais](kits-companheiros-vaalara.md) detalham as mudanças. Hoje são seis ativas e três passivas. Proposta de **12 ativas + 3 passivas por NPC**. São 360 vagas ativas, 180 a mais, com 83 técnicas distintas distribuídas entre os 30 perfis. As três passivas de afinidade ficam fora das 12. Evitar dar supremas do herói aos aliados. As perícias de assinatura usam gesto ou cor do NPC, sem uma segunda manifestação divina.

| Grupo | Desbloqueios por nível do companheiro | Promoção para II |
|---|---|---|
| Seis ativas de base | 1, 6, 10, 22, 30, 55 | 5, 13, 18, 33, 44, 70 |
| Seis ativas adicionais | 8, 18, 26, 36, 48, 65 | 16, 28, 38, 50, 62, 80 |
| Três passivas | 3, 15, 40 | 9, 25, 56 |

Manter os nove índices históricos e anexar as seis novas vagas. A sequência cronológica intercala os blocos. A curva atual usa 12 × (nível − 1)² de XP acumulado. Nível 65 exige 49.152 XP e 80 exige 74.892. Preservar XP por NPC. Ao carregar save antigo, liberar as vagas já atingidas. A técnica trocada na mesma posição herda a patente do nível. Conservar o gatilho anterior de dupla como alternativa, nunca cumulativo. Uma ação inicial só abre sua janela se produzir o efeito útil.

**Decisão da IA.** Hoje o rodízio escolhe pela ordem. Em vez de sortear entre doze, separar prioridades por estado.

1. Interceptar perigo iminente, retirar veneno ou curar abaixo de 35% de vida. Não gastar cura com vida cheia ou substituir uma barreira maior.
2. Preparar a dupla quando o herói tem a resposta equipada, recurso e recarga disponíveis. Dar sinal visual por quatro segundos. Evitar que outra ação do aliado apague a oportunidade.
3. Impedir um ataque, recolocar o alvo ou proteger uma retirada. Não empurrar alvos para fora de áreas aliadas nem interromper um combo do jogador.
4. Aproveitar agrupamentos, resistências, arma e alcance. Em empate, usar a técnica há mais tempo sem uso. Sem alvo válido, manter ataque básico ou reposicionar. Exibir no painel por que uma habilidade está indisponível.
5. Respeitar uma única cadência de ação por aliado, com intervalo global mínimo de 3,6 s e recarga individual. Liberar mais opções não dobra ataques. Permitir preferência por **Proteger**, **Preparar dupla** ou **Pressionar**, sem o jogador precisar controlar doze teclas.

**Equipamento e recursos.** Arqueiros com lâmina secundária fazem uma troca visível antes de atacar perto. Validar munição, arma e alcance. Técnicas de ofício usam cargas próprias limitadas por encontro, sem consumir a mochila do jogador nem produzir itens grátis. Um aliado pode controlar apenas uma criatura. Não conceder XP extra por invocação, efeito periódico ou ordem. O aliado não usa as marcas de resgate, de forja diária nem os pontos de maestria do herói.

## Balanceamento e execução

1. **Antes de expandir** — Registrar dano, cura efetiva, postura, duração de controle, recursos por luta e tempo de vitória atuais. Testar níveis 10/25/50/75/100, presas isoladas, grupos de três e seis, corredores e chefes nos andares 10/50/100. Comparar sempre com a mesma semente e equipamento. Fazer uma rodada solo e uma com parceiro.
2. **Fatia jogável** — Implementar uma técnica de cada escola nova e de cada estilo (E1, J1, N1, A1, P1, L1). Incluir N2 como consumidor de ecos e testar Alaric, Sael e Maelor com 12 técnicas. Conferir mira, pose, entrada, impacto, benefício contínuo e fim em oito direções. Comparar a prévia e a câmera real com o herói em movimento, redução de clarões e controle.
3. **Expansão** — Completar os outros 15 poderes e as dez passivas. Atualizar as 75 ativas anteriores. Separar escola, ID, posição, patente máxima e marcador de suprema. Hoje índices fixos de cinco árvores, códigos CDMSO e a posição 24 comandam vários comportamentos em grimorio.js, grimorio-dados.js, grimorio-painel.js, app.js, aventura.js e nos efeitos. Migrar primeiro os consumidores, testar os 120 IDs antigos e manter o grau de Magia de Thalindra pela soma das quatro escolas. Não cobrar duas vezes nem rebaixar patentes. Uma antiga compra válida continua utilizável mesmo abaixo de uma nova porta até o respec.
4. **Elenco** — Validar os 30 kits e as 360 vagas em cenários que tornam cada ação útil. Conferir retirada, trocas, companheiro ausente, primeira e segunda patente, reentrada na caverna, recarga do save, combo antigo e novo. Separar afinidade do companheiro da posição da árvore. Usar a arma do próprio aliado.
5. **Ajuste final conjunto** — Medir pelo menos 20 sementes por estilo com o mesmo total de pontos. Comparar dano de 10 s e 60 s entre ofensivos, dano prevenido e controle entre suportes, e vitória, tempo e consumo em todos. Investigar se uma opção supera a mediana do seu papel em mais de 15% sem custo adicional ou se uma dupla reduz o tempo de chefe em mais de 25% frente à mediana das duplas. Estes são alertas propostos, sem assumir resultados. Reavaliar o multiplicador atual de 80–88% do aliado por técnica e a janela de +35% da dupla ideal contra +15% das demais. Não multiplicar procs ou permitir regeneração ilimitada. Respeitar o limite atual de 75% na devolução de mana.
6. **Aceitação** — Nenhuma compra impossível, nenhum dano duplo por recarga, nenhuma perda de XP, ponto ou prática. Verificar que o novato entende os dois níveis de melhoria sem ler código, reconhece o fim do buff e consegue descrever a diferença entre duas escolas. Só então fechar custos e durações.

Fontes locais da revisão — [catálogo e kits](../grimorio-dados.js), [regras e XP](../grimorio.js), [resistências e combate](../aventura.js), [equipamento de grupo](../grupo-campanha.js), [auditoria inicial](auditoria-grimorio.md). Números de expansão são metas de design, não resultados de playtest.
