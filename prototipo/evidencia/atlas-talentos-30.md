# Cindar’s Hope · Atlas de talentos de Vaalara

**Estudo de design para revisão** · [Simular caminhos e consultar os companheiros](atlas-talentos.html)

A proposta preserva as cinco disciplinas, os quatro atalhos do herói, o limite de um aliado na caverna e três trabalhadores na fazenda. Todos os números novos abaixo são hipóteses de balanceamento. O simulador testa compras e pré-requisitos. Não executa combate, não demonstra animações novas e não escreve na campanha.

## 1. O que vale mudar primeiro

| Disciplina | Nós atuais | Com ação própria no catálogo | Proposta | O que o jogador deve aprender |
|---|---:|---:|---:|---|
| Corpo a corpo | 13 | 7 | 18 ativas + 12 passivas | Ler uma abertura e reagir com o corpo |
| À distância | 11 | 5 | 18 + 12 | Marcar, alinhar, reposicionar |
| Magia | 13 | 8 | 18 + 12 | Preparar uma condição e transformá-la |
| Sobrevivência | 15 | 6 | 18 + 12 | Reconhecer risco, salvar recursos e resgatar |
| Ofício | 14 | 5 | 18 + 12 | Converter materiais em escolhas de campo |
| **Total** | **66** | **31** | **90 + 60** | **84 nós a mais e saldo de 59 ações a mais** |

O campo `action` de [aventura-dados.js](../aventura-dados.js) mede ações vinculadas a nós. Não mede qualidade de animação nem inclui todo o grimório. A [captura da tela atual](arvores-habilidades-desktop.webp) mostra talentos em lista por grau. O jogador tem de abrir as fichas para descobrir dependências. O atlas mostra as relações antes da compra.

A [lógica de progressão](../aventura.js) atual abre cinco graus com 0, 5, 11, 18 e 26 pontos, concede um ponto a cada dois níveis até 100 e exige todos os predecessores indicados. A proposta troca a maior parte dessas ligações por alternativas e introduz duas convergências obrigatórias.

**Diagnóstico de movimento.** Em [magias-visuais.js](../magias-visuais.js), cinco das oito ativas mágicas usam o gesto `invoke`. Fagulha Ígnea e Chama Breve soltam aos 125 e 110 ms. Para distingui-las antes de sair a partícula, a primeira usa pinça e disparo de pulso, a segunda usa varredura de tronco. Em [oficio-visual.js](../oficio-visual.js), bomba e reparo compartilham `swing`. Separar o arremesso em arco da pancada vertical apoiada. Em [golpes-corporais.js](../golpes-corporais.js), preservar o contato sincronizado entre deslocamento, impacto e reação. Auditar na campanha depois do piloto. Este levantamento é de catálogo, código e capturas existentes.

## 2. Regras que tornam a escolha significativa

- Sete camadas. Uma compra custa um ponto. Patente I libera, II melhora um aspecto próprio da habilidade. Sem patente III neste estudo. O dobro se aplica ao investimento acumulado na mesma árvore, a partir do primeiro ponto. A primeira camada é livre.
- Cada sequência numérica de cinco contém três ações com gesto e efeito próprios e duas passivas. Nós 10, 20 e 30 são marcos, sempre ativos. A numeração é de catálogo, não a ordem obrigatória de compra.
- Para comprar 10, escolha qualquer predecessor indicado da camada 3. Para 20, tenha 10 **e** um dos outros caminhos da camada 4. Para 30, tenha 20 **e** um ramo da camada 6. Todas as outras ligações múltiplas aceitam um predecessor. Uma melhoria não dispensa o talento anterior.
- Mantenha quatro atalhos. Permita apenas uma técnica 30 equipada. Em Corpo a corpo e Magia, escolha a variante no descanso. Trocar a variante não renova a recarga. Reações de companheiros nunca ocupam os quatro atalhos.
- A segunda patente deve mudar uma decisão. Por exemplo, D13 permite trocar parte da duração por um segundo alvo próximo. M10 conserva um salto quando o primeiro inimigo morre. O05 amplia a largura se houver água suficiente. O detalhamento das 150 melhorias é trabalho posterior.

| Camada | Nós | Investimento prévio | Primeiro nível possível para comprar | Decisão |
|---|---|---:|---:|---|
| 1 | 01 | 0 | 2 | Experimentar uma ação imediatamente |
| 2 | 02–04 | 1 | 4 | Escolher uma direção |
| 3 | 05–09 | 2 | 6 | Aprender uma combinação |
| 4 | 10–15 | 4 | 10 | Primeiro marco |
| 5 | 16–21 | 8 | 18 | Segundo marco |
| 6 | 22–29 | 16 | 34 | Especialização com alternativas |
| 7 | 30 | 32 | 66 | Técnica final |

**O risco é o intervalo do nível 18 ao 66.** A distribuição dobra como solicitado, mas um especialista alcança 20 cedo. Dar à camada 6 assinaturas visuais próprias e testar se a espera ainda pesa. Se pesar, testar um requisito adicional de nível 30 para o marco 20, sem elevar o custo da final. Isso não está ligado no simulador.

**Duas rotas verificáveis.** A curta compra 01, 02, 03, 05, 06, 07, 10, 11, 12, 13, 16, 17, 20, 22, 23, 24 e melhora cada uma. Depois compra 30. São 17 habilidades aprendidas por 33 pontos. Uma rota ampla compra 01–29 e melhora três delas antes de 30. O especialista mantém 17 pontos para outra disciplina. Um híbrido pode gastar 25 e 25 e alcançar dois marcos 20, mas não uma final. Se três pontos iniciais forem gastos em outra disciplina, a primeira final passa ao nível 72.

## 3. Fantasia de D&D dentro de Vaalara

O guerreiro de Kanthor vence pelo instante da defesa. Kaand recompensa abrir a guarda para atacar. O caçador lê as Três Luas como fases de perseguição. A semente de Anya acolhe, a de Senya descarrega energia. Telisandra concede uma rota de fuga e Thoren dá forma a recursos materiais. A afinidade é uma escolha mecânica, sem exigir culto formal.

- Das [classes de D&D 2024](https://www.dndbeyond.com/sources/dnd/br-2024/character-classes), adaptar o esforço extra do guerreiro a um segundo gesto com custo, a marca do patrulheiro à perseguição e a escultura de magia do evocador a zonas seguras para o aliado.
- Das [escolas e duração de magias](https://www.dndbeyond.com/sources/dnd/br-2024/spells), usar abjuração para fechar formas de proteção, evocação para projetar energia e transmutação para mudar matéria. Propor apenas um campo sustentado por ator. Criar outro encerra o anterior com aviso no chão.
- Da [ação de ajuda em D&D](https://www.dndbeyond.com/sources/dnd/br-2024/playing-the-game), aproveitar a ideia de preparar o sucesso de outra pessoa. O companheiro produz uma oportunidade visível e o jogador decide quando explorá-la.
- Custos, números, escolhas de afinidade e ritmos de tempo real são propostas de Vaalara. Referências locais de [talentos](../../docs/design/gameplay/player/PLAYER_SKILL_TREES_DIRECTION.md), [companheiros](../../docs/design/gameplay/companions/COMPANIONS_DIRECTION.md) e [papéis](../../docs/design/gameplay/companions/COMPANION_ROLES_CATALOG_v1.0.md).

## 4. Direção de animação dos quinze marcos

Tempos de partida para o primeiro teste em milissegundos. As colunas indicam soltura, primeiro impacto e fim do gesto corporal desde o comando. Um efeito persistente pode sobreviver ao gesto. O impacto real de um projétil depende do percurso. Se a trajetória for interrompida, o efeito termina na colisão. Não travar o controle durante toda a duração de um bônus.

| Marco | Solta / atinge / termina | O que precisa ser legível |
|---|---|---|
| C10 | 250 / 380 / 720 | Onda frontal, peso nos joelhos e reação proporcional à postura |
| C20 | 110 / 150 / 350 | Silhueta de cobre termina o golpe anterior enquanto o herói troca o apoio |
| C30 | 380 / 540 / 960 | Escudo que fecha para Kanthor ou fenda que avança para Kaand |
| D10 | 240 / 580 / 780 | Sombras antecipam a chuva e a segunda salva segue a marca |
| D20 | 260 / 420 / 810 | As sombras da primeira seta retornam de lados opostos |
| D30 | 360 / 510 / 850 | Cada disparo posterior apaga uma lua. O terceiro converge |
| M10 | 185 / 215 / 740 | Manter o contato atual e espaçar os saltos em 80 ms |
| M20 | 330 / 480 / 850 | A forma de cada elemento chega por uma mão. A reação nasce na colisão |
| M30 | 430 / 650 / 1040 | Anya expande uma copa branca, Senya implode em pétalas violeta e ouro |
| S10 | 280 / 420 / 800 | Três pontos físicos definem o espaço seguro sem cobrir inimigos |
| S20 | 100 / 150 / 420 | Recuperação de emergência com leitura imediata e saída rápida |
| S30 | 190 / 300 / 670 | O vento mostra a direção da fuga e se rompe ao proteger |
| O10 | 300 / 510 / 930 | A bancada trava no chão antes de aceitar o uso |
| O20 | 250 / 440 / 880 | Cada pistão sinaliza um pulso de postura, sem triplicar o dano integral |
| O30 | 410 / 650 / 1050 | Marteladas ritmadas, braços de brasa e selo final sobre o objeto ou a dupla |

Ações comuns precisam de uma pose legível, uma origem corporal e um contato. No 10, a forma alcança o terreno. No 20, há uma transformação ou segundo tempo. No 30, o personagem passa a jogar por uma regra temporária diferente. A intensidade vem da função e da silhueta. Evitar simplesmente aumentar o tamanho de partículas. Não esconder os avisos de chefes. Reservar tremor leve para o impacto, com opção de desligar.

**Primeiro teste de balanceamento.** Para técnicas de dano imediato, usar a soma de todos os impactos contra o mesmo alvo. Medir contra um ataque básico do mesmo equipamento. Começar com 1,5× no 10, 2,2× no 20 e 3,5× distribuídos pela janela do 30. Experimentar recargas de 12, 24 e 75 s. Campo, resgate e produção têm orçamento próprio. S30 uma vez por expedição e O30 uma vez por dia, compartilhado entre suas variantes. Chefes convertem controle forte em pressão de postura. Sem recarga infinita, duplicação de loot ou efeito que reative a si mesmo.

## 5. Companheiros

As 30 combinações são distintas mesmo ignorando a ordem. Cada companheiro tem nove habilidades fixas, seis ativas e três passivas. Aprende automaticamente nos níveis 1, 3, 6, 10, 15, 22, 30, 40 e 55. São níveis do próprio NPC. O nível inicial acompanha a progressão do herói no recrutamento até o teto de 15. Proposta para evitar atraso permanente: cada jornada ou trabalho válido rende experiência, com recuperação acelerada abaixo do nível do herói. A curva exata ainda precisa de teste.

Os IDs são os mesmos do herói. A sequência autoral substitui pré-requisitos de compra para os NPCs. Não há redistribuição nem acesso à habilidade 30. O equipamento pode impedir um disparo. Mostrar o requisito incompatível antes de confirmar a troca. Para Pip, oferecer arco simples no primeiro convite e apresentar a marca como gesto de batedor disponível mesmo sem arco. A IA só tenta ações com alvo, alcance, recurso e equipamento válidos. Nunca gasta material do jogador sem autorização.

Uma ação por vez, prioridade para sobreviver, resgatar, responder ao alvo marcado e só então atacar. Uma combinação não dispara outra combinação automática. Propor 8 s de intervalo por dupla e um aviso de 2 s para aproveitar a oportunidade. Para um aliado comum, medir contribuição de 15–35% do dano do herói equivalente, menor em curandeiros. Não tornar um NPC obrigatório. Um estado como molhado pode vir de Sael, do irrigador ou do terreno.

**Primeiro recorte jogável sugerido.** Um corredor de pedra com água e três inimigos. Pip marca a primeira presa. O herói escolhe perfurar o alinhamento ou ligar os três com M10. Em outra passagem o jogador combina gelo e raio com M20. Por fim testa a mesma reação com M30 de Senya e a proteção de Anya em duas tentativas. Comparar também a travessia sem Pip. Repetir nas oito direções, perto de uma parede e com um chefe preparando ataque. O jogador precisa identificar preparação, contato, reação, área segura e término da janela sem abrir a ficha.

**Antes de alterar a campanha.** Preservar os identificadores antigos quando a função continuar igual. Mapear renomes e devolver pontos de patentes removidas. Tratar a Confluência que sai de passiva final para ativa como migração explícita. Não inserir automaticamente uma ação em um dos quatro atalhos ocupados. Salvar e recarregar uma distribuição antiga, uma nova e uma com equipamento incompatível. Validar respec e garantir que não sobrem descendentes sem caminho válido.

## 6. Catálogo proposto

Os códigos são de planejamento. Cada número só faz sentido dentro de sua disciplina. Uma barra indica alternativas. O sinal de adição exige os dois lados. [Dados estruturados do estudo](atlas-talentos.json).

### C · Corpo a corpo — Aço profundo

Ler a guarda, abrir uma brecha e escolher entre proteger e avançar.

| ID | Camada | Habilidade | Requisito | Ação ou efeito | Animação proposta |
|---|---:|---|---|---|---|
| C01 | 1 | Avanço de Aço | Raiz | Dê um passo até o alcance da arma e freie no primeiro alvo. | O pé dianteiro finca e a lâmina deixa um risco curto. |
| C02 | 2 | Pegada de Ferro | 1 | O primeiro ataque após uma esquiva custa menos vigor. | Passiva |
| C03 | 2 | Guarda de Travessia | 1 | Cubra um aliado próximo até o próximo impacto. | Deslize de lado e forme uma cunha azul com o antebraço. |
| C04 | 2 | Fluxo de Duas Lâminas | 1 | Alternar as mãos acelera a recuperação do segundo golpe. | Passiva |
| C05 | 3 | Corte Giratório | 2 | Afaste inimigos ao redor sem deslocar chefes. | Giro com pivô no calcanhar e meia-lua de poeira. |
| C06 | 3 | Corte da Mão Secundária | 2/3 | Interrompa uma preparação leve com a mão livre ou o pomo. | O tronco cruza a guarda e uma faísca pontual assinala a interrupção. |
| C07 | 3 | Base de Pedra | 3 | Manter a posição contra um impacto reduz a perda de postura. | Passiva |
| C08 | 3 | Grito de Desafio | 3/4 | Desvie para si a atenção de um agressor comum por 2 s. | O peito se abre e três ondas curtas alcançam a criatura. |
| C09 | 3 | Ímpeto de Duas Mãos | 4 | Acertar com a ponta do arco de uma arma pesada aumenta a quebra de postura. | Passiva |
| C10 | 4 | **Martelo da Muralha** | 5/6/7/8/9 | Golpeie o chão e rompa a postura em uma faixa frontal. Chefes acumulam desequilíbrio. | Erga a arma com os dois braços. A queda levanta placas de rocha em sequência. |
| C11 | 4 | Arrancada de Combate | 5 | Atravesse uma abertura e saia em guarda. | Inclinação baixa, dois apoios rápidos e uma freada lateral. |
| C12 | 4 | Treino de Esquiva | 5/6 | Esquiva precisa devolve parte do vigor gasto, uma vez por ataque. | Passiva |
| C13 | 4 | Salto Devastador | 6/7 | Salte para uma célula livre e empurre inimigos menores para fora do centro. | Agachamento, sombra no destino e aterrissagem assimétrica. |
| C14 | 4 | Postura Guardada | 7/8 | O primeiro bloqueio depois de parar recebe estabilidade extra. | Passiva |
| C15 | 4 | Sentença do Pomo | 8/9 | Ataque um inimigo vulnerável e prolongue a abertura uma vez. | Inverta a empunhadura e marque o ponto de choque com um losango. |
| C16 | 5 | Investida Quebra-Guarda | 11/12 | Atravesse a primeira defesa e detenha-se diante da segunda. | Ombro à frente, fragmentos de guarda voam para trás. |
| C17 | 5 | Ritmo de Batalha | 12/13 | Três acertos alternados preparam uma recuperação curta no golpe seguinte. | Passiva |
| C18 | 5 | Mesa Virada | 13/14 | Apare um projétil simples e devolva-o na direção da mira. | Incline a arma e mostre o desvio em dois traços unidos. |
| C19 | 5 | Sangue Frio | 14/15 | Uma aparada perfeita impede o próximo recuo leve. | Passiva |
| C20 | 5 | **Segundo Ímpeto** | 10 + (11/12/13/14/15) | Após acertar, encadeie outra técnica sem a recuperação da primeira. Não reinicia recargas. | A postura congela por um instante. Uma silhueta de cobre termina o gesto anterior enquanto o herói já mudou de apoio. |
| C21 | 5 | Círculo de Ferro | 15 | Faça guarda móvel em torno de um aliado por 3 s. | Desloque-se em arco com a arma atravessada entre os dois. |
| C22 | 6 | Fio Persistente | 16 | O último golpe de uma sequência rota deixa postura parcial no alvo. | Passiva |
| C23 | 6 | Fenda Ascendente | 16/17 | Levante um alvo leve e exponha o ponto fraco de um grande. | Ponta baixa, extensão dos joelhos e corte vertical âmbar. |
| C24 | 6 | Mestre do Compasso | 17 | Mudar de alvo no tempo certo preserva uma carga de ritmo. | Passiva |
| C25 | 6 | Passo do Guardião | 17/18 | Intercepte a próxima investida que cruzar a linha escolhida. | Pé de trás trava e uma barreira estreita inclina com o choque. |
| C26 | 6 | Cerco Curto | 18 | Imobilize a rota lateral de um inimigo com duas investidas oblíquas. | Dois passos desenham uma tesoura no piso. |
| C27 | 6 | Julgamento Sereno | 18/19 | Aparar durante uma abertura restaura vigor em vez de gerar mais dano. | Passiva |
| C28 | 6 | Quebra de Linha | 19/21 | Atravesse dois alvos já desequilibrados e una as brechas. | A capa acompanha o giro. Duas marcas se partem simultaneamente. |
| C29 | 6 | Fúria Contida | 21 | Guardas rompidas fortalecem a primeira pancada pesada, sem acumular. | Passiva |
| C30 | 7 | **Voto do Aço Profundo** | 20 + (22/23/24/25/26/27/28/29) | Por 8 s, Kanthor converte aparadas em proteção ou Kaand converte quebras em golpes extras. Escolha um voto no descanso. | Crave a arma, sele o voto e erga o corpo. Escudos azuis se fecham ou fissuras rubras avançam a cada golpe. |

### D · À distância — Três Luas

Marcar uma presa e usar a geometria do cenário para escolher o disparo.

| ID | Camada | Habilidade | Requisito | Ação ou efeito | Animação proposta |
|---|---:|---|---|---|---|
| D01 | 1 | Presa Marcada | Raiz | Marque um alvo visível por 8 s. O próximo disparo mostra o ponto de entrada. | Estenda dois dedos e feche um crescente sobre a presa. |
| D02 | 2 | Mira Longa | 1 | A mira estabiliza mais cedo se o arqueiro não se mover. | Passiva |
| D03 | 2 | Disparo Carregado | 1 | Segure para aumentar a penetração e solte antes de perder firmeza. | O cotovelo recua, a corda tensiona e o ombro cede ao soltar. |
| D04 | 2 | Encaixe Rápido | 1 | Após atingir uma marca, a próxima preparação de flecha é mais curta. | Passiva |
| D05 | 3 | Tiro Triplo | 2 | Abra um leque que só atinge cada inimigo uma vez. | Três penas se abrem na mão e os rastros se separam. |
| D06 | 3 | Flecha Sangrante | 2/3 | Aplique uma ferida que reage ao deslocamento do alvo. | Gire a haste e mostre dois cortes curtos no impacto. |
| D07 | 3 | Mão Firme | 3 | Tomar um golpe leve mantém parte da carga da mira. | Passiva |
| D08 | 3 | Linha Perfurante | 3/4 | Perfure até três inimigos alinhados, com dano decrescente. | Abaixe o centro de peso e solte um traço de ponta branca. |
| D09 | 3 | Passos de Caça | 4 | Caminhar lateralmente com a mira erguida custa menos vigor. | Passiva |
| D10 | 4 | **Chuva da Lua Nova** | 5/6/7/8/9 | Cubra uma área com duas salvas. A segunda segue a presa marcada dentro da zona. | Aponte para cima. Sombras pontilham o chão antes das duas quedas diagonais. |
| D11 | 4 | Tiro de Recuo | 5 | Salte um passo para trás e dispare ao aterrissar. | O pé empurra o chão e a corda solta quando o calcanhar toca o piso. |
| D12 | 4 | Olho de Trilheiro | 5/6 | A marca persiste por mais tempo ao perder visão, sem permitir tiro por paredes. | Passiva |
| D13 | 4 | Pino da Caçada | 6/7 | Prenda um inimigo leve ao chão. Grandes sofrem lentidão. | Um tiro baixo costura a sombra ao piso. |
| D14 | 4 | Afinação de Projétil | 7/8 | A primeira colisão reduz menos o dano de tiros perfurantes. | Passiva |
| D15 | 4 | Flecha de Sino | 8/9 | Atraia patrulhas para o impacto longe do grupo. | Uma ponta oca vibra e anéis curtos batem na parede. |
| D16 | 5 | Ricochete Lunar | 11/12 | Escolha uma superfície e faça um disparo com um único desvio visível. | Incline o arco. Uma prévia quebrada confirma o ângulo. |
| D17 | 5 | Foco da Águia | 12/13 | Acertar a marca sem sofrer dano recupera parte da precisão. | Passiva |
| D18 | 5 | Flecha de Bruma | 13/14 | Erga uma cortina que atrapalha tiros hostis de fora. | Um facho baixo se desfaz numa faixa de névoa rente ao chão. |
| D19 | 5 | Contagem de Penas | 14/15 | O último tiro de uma série retorna parte do vigor se atingir uma presa. | Passiva |
| D20 | 5 | **Eclipse de Caça** | 10 + (11/12/13/14/15) | Consuma uma marca para atingir três ângulos da mesma presa e espalhar marcas menores. | As três luas alinham-se. A primeira seta projeta duas sombras que retornam pelos lados. |
| D21 | 5 | Tiro de Cobertura | 15 | Interrompa a investida contra um aliado ou proteja a própria retirada. | Troque o apoio e solte pela lateral do corpo. |
| D22 | 6 | Pulso do Batedor | 16 | Tiros lançados após uma corrida curta recuperam estabilidade mais rápido. | Passiva |
| D23 | 6 | Corda de Resgate | 16/17 | Puxe o herói até um ponto seguro visível, sem atravessar terreno bloqueado. | Uma linha estica, o quadril acompanha e os pés deslizam ao chegar. |
| D24 | 6 | Olho do Vendaval | 17 | Alvos em movimento transversal recebem marcas mais duradouras. | Passiva |
| D25 | 6 | Ponta de Cristal | 17/18 | Quebre uma ponta no piso para revelar criaturas ocultas por um instante. | O cristal abre em pétalas baixas que iluminam pegadas. |
| D26 | 6 | Caçada em Espiral | 18 | Dispare em movimento contra até três presas já marcadas. | Três giros de ombro formam arcos independentes. |
| D27 | 6 | Geometria Lunar | 18/19 | Ricochete em alvo marcado preserva a marca uma vez. | Passiva |
| D28 | 6 | Disparo do Horizonte | 19/21 | Canalize uma flecha de longo alcance que atravessa uma fileira visível. | A câmera fica estável e o rastro afina à medida que avança. |
| D29 | 6 | Fôlego da Vigília | 21 | Derrubar uma presa recupera vigor com recarga interna. | Passiva |
| D30 | 7 | **Caçada das Três Luas** | 20 + (22/23/24/25/26/27/28/29) | Durante 8 s, três disparos contra a presa deixam ecos. O terceiro reúne os ecos em um impacto e transfere a marca se ela cair. | Três crescentes orbitam a presa e se apagam um por disparo. No fim, as órbitas fecham em um único ponto. |

### M · Magia — Sementes arcanas

Preparar um elemento e transformá-lo com o próximo feitiço ou proteger a dupla.

| ID | Camada | Habilidade | Requisito | Ação ou efeito | Animação proposta |
|---|---:|---|---|---|---|
| M01 | 1 | Fagulha Ígnea | Raiz | Acenda um foco de calor no primeiro alvo atingido. | Uma pinça dos dedos lança uma brasa com cauda quebrada. |
| M02 | 2 | Fio Arcano | 1 | Alternar elementos reduz o custo da próxima magia básica. | Passiva |
| M03 | 2 | Laço de Gelo | 1 | Prenda pés de inimigos leves e freie os maiores. | Puxe as mãos em sentidos opostos e feche cristais nos tornozelos. |
| M04 | 2 | Poço de Mana | 1 | Fora de perigo, a primeira pausa de canalização restaura mana. | Passiva |
| M05 | 3 | Chama Breve | 2 | Varra um cone curto que consome gelo para gerar vapor. | A mão varre de baixo para cima em três línguas de fogo. |
| M06 | 3 | Guarda Elemental | 2/3 | Erga um escudo do último elemento usado por 3 s. | Gire o pulso e dobre uma placa translúcida sobre o antebraço. |
| M07 | 3 | Canalização Rápida | 3 | Depois de dissipar um efeito, reduza o preparo do próximo feitiço. | Passiva |
| M08 | 3 | Rajada Gélida | 3/4 | Projete uma onda fria que desacelera a frente inimiga. | Abra os braços e faça lâminas de gelo inclinarem na direção do fluxo. |
| M09 | 3 | Domínio do Raio Arcano | 4 | Acertos consecutivos com o raio estabilizam seu custo. | Passiva |
| M10 | 4 | **Corrente Relâmpago** | 5/6/7/8/9 | Salte por até quatro alvos. Superfícies molhadas ampliam um salto, sem repetir alvos. | Dois dedos traçam um zigue-zague. Cada bifurcação nasce apenas quando a anterior atinge. |
| M11 | 4 | Nuvem Tóxica | 5 | Crie uma nuvem sustentada que contorna o herói e o aliado. | Quebre uma esfera na palma. A fumaça espirala ao redor de duas ilhas limpas. |
| M12 | 4 | Escultura Arcana | 5/6 | Áreas persistentes deixam uma pequena passagem de saída ao aliado. | Passiva |
| M13 | 4 | Sigilos Lentificantes | 6/7 | Coloque duas runas que formam uma faixa de lentidão. | Desenhe dois pontos com as mãos e una-os por linhas no piso. |
| M14 | 4 | Memória do Gelo | 7/8 | O degelo prolonga o estado molhado, sem repetir imobilização. | Passiva |
| M15 | 4 | Sopro de Anya | 8/9 | Consuma um foco elemental para curar o herói ou seu aliado ferido. | A mão recolhe uma luz do alvo e a abre como folha sobre a ferida. |
| M16 | 5 | Passagem de Cinza | 11/12 | Desloque-se para uma posição visível e deixe uma brasa no ponto de saída. | O manto fecha e reabre apontando para a nova direção. |
| M17 | 5 | Vontade Ancorada | 12/13 | O primeiro dano leve não quebra a concentração. | Passiva |
| M18 | 5 | Cúpula de Vidro | 13/14 | Sustente uma barreira frontal que armazena um projétil mágico simples. | Erga as palmas e revele o impacto como uma trinca circular. |
| M19 | 5 | Equilíbrio Térmico | 14/15 | Uma reação entre opostos devolve mana uma vez por alvo. | Passiva |
| M20 | 5 | **Confluência Elemental** | 10 + (11/12/13/14/15) | Combine os últimos dois elementos. Gelo e raio criam uma tempestade, fogo e gelo criam vapor, fogo e raio causam ruptura. | As mãos sustentam formas diferentes que colidem no chão e deixam um símbolo legível para cada reação. |
| M21 | 5 | Purificação da Fonte | 15 | Remova um efeito negativo e deixe um campo curto de resistência. | Ajoelhe e expulse manchas escuras por uma onda branca. |
| M22 | 6 | Raiz Serena | 16 | Ao concluir uma canalização, ganhe estabilidade contra interrupção. | Passiva |
| M23 | 6 | Lança de Aurora | 16/17 | Perfure uma linha e quebre proteções mágicas frágeis. | Junte as mãos acima do ombro e estenda uma ponta luminosa. |
| M24 | 6 | Eco de Senya | 17 | Consumir calor em um alvo vulnerável aumenta o próximo pulso. | Passiva |
| M25 | 6 | Ruptura de Cristal | 17/18 | Desfaça gelo próximo para lançar estilhaços em direção à mira. | Feche o punho e faça cada cristal se partir do centro para fora. |
| M26 | 6 | Véu de Anya | 18 | Compartilhe uma barreira com o aliado ou concentre-a em si. | Dois arcos verdes se unem por um fio de luz. |
| M27 | 6 | Pacto de Quietude | 18/19 | Manter um campo até o fim reduz o custo do próximo campo. | Passiva |
| M28 | 6 | Estrela Cadente | 19/21 | Marque uma célula e derrube nela um núcleo de energia após um aviso curto. | Dedo aponta para o piso. Uma sombra contrai antes do clarão vertical. |
| M29 | 6 | Reserva Astral | 21 | Gastar mana em sequência prepara um desconto, sem acúmulo infinito. | Passiva |
| M30 | 7 | **Semente Arcana** | 20 + (22/23/24/25/26/27/28/29) | Depois de gastar 35% da mana, invoque Anya para purificar e proteger ou Senya para amplificar e repetir a próxima reação. Escolha no descanso. | A semente cresce entre as mãos. Uma árvore branca cobre a dupla ou uma flor violeta implode sobre a área escolhida. |

### S · Sobrevivência — Trilha de Telisandra

Usar o ambiente para preparar passagem, resgatar e inverter uma emboscada.

| ID | Camada | Habilidade | Requisito | Ação ou efeito | Animação proposta |
|---|---:|---|---|---|---|
| S01 | 1 | Instinto de Sobrevivência | Raiz | Leia pegadas, perigos e um abrigo próximo no chão explorado. | Ajoelhe e toque o piso. As pegadas aparecem em ordem de passagem. |
| S02 | 2 | Pulmões da Caverna | 1 | Reduza a perda de vigor em corredores hostis. | Passiva |
| S03 | 2 | Isca Improvisada | 1 | Consuma uma isca para afastar inimigos distraíveis. | Jogue por baixo e mostre o quique seguido de círculos de cheiro. |
| S04 | 2 | Pele Dura | 1 | O primeiro contato com espinhos causa menos dano. | Passiva |
| S05 | 3 | Kit de Emergência | 2 | Consuma uma bandagem para estancar sangramento em si ou no aliado. | Aperte o pano e faça o nó acompanhar o membro ferido. |
| S06 | 3 | Sinal de Retirada | 2/3 | Chame o companheiro e ganhe um breve impulso de fuga. | Assobie, aponte para trás e abra uma seta de poeira. |
| S07 | 3 | Passo Seguro | 3 | Pisos instáveis demoram mais para punir o primeiro passo. | Passiva |
| S08 | 3 | Laço de Raízes | 3/4 | Prepare uma única armadilha vegetal que prende o primeiro perseguidor. | Estique um cordão e enterre as pontas. Raízes sobem só ao contato. |
| S09 | 3 | Rações Curtas | 4 | O primeiro alimento após um combate prolongado sustenta por mais tempo. | Passiva |
| S10 | 4 | **Campo Seguro** | 5/6/7/8/9 | Monte uma área sustentada que corta o primeiro efeito de terreno e acelera recuperação fora de combate. | Firme três estacas. O triângulo cresce no piso e apaga a borda contaminada. |
| S11 | 4 | Passo na Névoa | 5 | Escape de um cerco com uma esquiva que encobre a saída por 1 s. | O corpo rola e um leque de pó cobre as pegadas. |
| S12 | 4 | Hábito do Frio | 5/6 | Recupere velocidade mais cedo ao sair do gelo. | Passiva |
| S13 | 4 | Unguento Antídoto | 6/7 | Gaste um preparado para limpar veneno e deixar imunidade breve à reaplicação. | Quebre o lacre com o polegar e espalhe um traço verde. |
| S14 | 4 | Têmpera do Calor | 7/8 | O primeiro contato com calor intenso acumula menos exposição. | Passiva |
| S15 | 4 | Facho de Resgate | 8/9 | Ilumine uma rota curta até o aliado ou o último ponto seguro. | Erga uma luz baixa e faça fachos marcarem os apoios. |
| S16 | 5 | Cordão de Vida | 11/12 | Vincule-se ao aliado por 4 s para dividir uma cura. Sozinho, receba a segunda parte depois. | Um nó de luz acompanha a respiração e estica entre duas posições. |
| S17 | 5 | Senso Tóxico | 12/13 | Identifique o limite de gases antes de pisar neles. | Passiva |
| S18 | 5 | Cortina de Espinhos | 13/14 | Levante uma faixa que pune perseguição, sem bloquear a passagem do jogador. | Raspe o chão e desenrole os espinhos em fileira. |
| S19 | 5 | Recuperação Instintiva | 14/15 | Sair de uma zona hostil com esquiva precisa recupera vigor. | Passiva |
| S20 | 5 | **Último Fôlego** | 10 + (11/12/13/14/15) | Ao cair abaixo de 30% de vida, abra uma janela para quebrar a lentidão, recuperar vigor e escapar. Uma vez por encontro. | O corpo cede sobre um joelho, respira e ergue-se em uma coluna de vento prateado. |
| S21 | 5 | Refúgio de Musgo | 15 | Cultive um campo que absorve um pulso de dano ambiental e depois murcha. | Abra a mão no chão. O musgo perde cor à medida que absorve. |
| S22 | 6 | Olhos do Escuro | 16 | Ao apagar a luz, conserve por alguns segundos os contornos já vistos. | Passiva |
| S23 | 6 | Trilha Falsa | 16/17 | Deixe uma sequência de passos que atrai uma patrulha sem alerta. | Varra o solo com a bota e faça pegadas luminosas se afastarem. |
| S24 | 6 | Nascido da Caverna | 17 | A primeira armadilha revelada no andar concede resistência curta. | Passiva |
| S25 | 6 | Manto de Chuva | 17/18 | Apague fogo na dupla e encharque a área próxima. | Sacuda o manto e derrame arcos finos que se acumulam no piso. |
| S26 | 6 | Pulso da Mata | 18 | Consuma uma armadilha ativa para imobilizar perseguidores próximos. | O pulso percorre o cordão e abre raízes radialmente. |
| S27 | 6 | Vigília Conjunta | 18/19 | Quando o companheiro alerta para perigo, ganhe estabilidade. Sozinho, vale a primeira ameaça detectada. | Passiva |
| S28 | 6 | Volta pelo Fio | 19/21 | Refaça alguns passos recentes até terreno livre sem cruzar paredes ou sair do andar. | Uma linha desenrola para trás e cada pegada se apaga ao ser alcançada. |
| S29 | 6 | Sangue de Pedra | 21 | Durante a fuga em vida crítica reduza o primeiro dano contínuo. | Passiva |
| S30 | 7 | **Sopro de Telisandra** | 20 + (22/23/24/25/26/27/28/29) | Uma vez por expedição, abra por 10 s uma rota de resgate que limpa a dupla, reduz custos de fuga e protege contra um golpe fatal. Sem ressuscitar. | O herói finca o pé, uma espiral de folhas varre o caminho e duas asas de vento se desfazem ao absorver o golpe. |

### O · Ofício — Forja de Thoren

Transformar recursos da fazenda em soluções de campo sem fabricar itens de graça.

| ID | Camada | Habilidade | Requisito | Ação ou efeito | Animação proposta |
|---|---:|---|---|---|---|
| O01 | 1 | Remendo de Campo | Raiz | Gaste um retalho para recuperar parte da durabilidade fora de perigo. | Gire o equipamento e passe uma tira pelas duas partes danificadas. |
| O02 | 2 | Mãos Ágeis | 1 | A primeira troca de ferramenta depois de colher é mais rápida. | Passiva |
| O03 | 2 | Bomba Improvisada | 1 | Consuma uma carga e desestabilize inimigos em uma área pequena. | Lance por cima do ombro e marque o quique com uma centelha. |
| O04 | 2 | Olho de Material | 1 | Mostre o recurso abundante em um veio já examinado. | Passiva |
| O05 | 3 | Irrigador Portátil | 2 | Consuma água e molhe três canteiros contíguos ou um pequeno arco no chão da caverna. | Desdobre o tubo e regue em leque com três jatos. |
| O06 | 3 | Reparo Rápido | 2/3 | Consuma uma peça para restaurar um equipamento durante uma janela curta. | Prenda a peça e dê duas pancadas em tempos distintos. |
| O07 | 3 | Mochila Ordenada | 3 | A primeira retirada de um consumível após trocar de sala é mais rápida. | Passiva |
| O08 | 3 | Grampo de Aço | 3/4 | Fixe uma armadilha mecânica com uma carga e recolha-a se ainda não disparou. | Feche a mola e solte a trava com o calcanhar. |
| O09 | 3 | Cuidado no Reparo | 4 | Remendos feitos fora de combate preservam mais durabilidade. | Passiva |
| O10 | 4 | **Bigorna de Marcha** | 5/6/7/8/9 | Monte uma bancada temporária para reparar a dupla ou reforçar o próximo lote. Requer um kit e materiais. | Bata no estojo. Três pernas se abrem e uma bigorna encaixa com chuva de fagulhas. |
| O11 | 4 | Frasco de Breu | 5 | Cubra o chão com óleo que reduz velocidade e pode ser aceso uma vez. | Gire o frasco e espalhe uma mancha em forma de gota. |
| O12 | 4 | Foco de Bancada | 5/6 | Um lote sem interrupção conserva o ajuste da ferramenta para a próxima peça. | Passiva |
| O13 | 4 | Estaca Condutora | 6/7 | Crave um condutor que pode receber um salto de raio e descarregar no chão. | A estaca vibra e levanta um pequeno arco entre dois dentes. |
| O14 | 4 | Método de Salvamento | 7/8 | Desmontar material comum preserva melhor uma peça, sem duplicar valor. | Passiva |
| O15 | 4 | Marca de Eficiência | 8/9 | Marque o próximo serviço para poupar desgaste de uma ferramenta. | Risque a peça com giz e encaixe uma régua luminosa. |
| O16 | 5 | Tela de Cobre | 11/12 | Monte uma rede que absorve um projétil comum antes de cair. | Abra a armação em sanfona e tensione a malha. |
| O17 | 5 | Acabamento Durável | 12/13 | Equipamento finalizado na bancada ganha durabilidade adicional limitada. | Passiva |
| O18 | 5 | Tônico de Fornalha | 13/14 | Ative um preparado que acelera o próximo gesto pesado e depois exige recuperação. | Erga o frasco, expire vapor e firme os ombros. |
| O19 | 5 | Senso de Mercado | 14/15 | Mostre a margem líquida do lote antes de gastar material. | Passiva |
| O20 | 5 | **Engenho de Cerco** | 10 + (11/12/13/14/15) | Converta uma engenhoca montada em três pulsos de ruptura. Consome a montagem e respeita terreno. | Vire uma manivela, alinhe três pistões e descarregue em tempos alternados. |
| O21 | 5 | Extrator de Veio | 15 | Gaste uma broca para trabalhar dois pontos do mesmo veio, limitado à reserva existente. | Gire o punho e faça a broca saltar entre duas rachaduras. |
| O22 | 6 | Medida Justa | 16 | Ao fabricar consumíveis em lote, concentre o bônus nas primeiras unidades. | Passiva |
| O23 | 6 | Semeador de Roda | 16/17 | Plante até cinco espaços preparados, consumindo uma semente por parcela válida. | Empurre uma roda e abra as pás individualmente sobre os canteiros. |
| O24 | 6 | Tratamento Térmico | 17 | A primeira exposição a calor depois de um reparo desgasta menos o equipamento. | Passiva |
| O25 | 6 | Ponte de Faíscas | 17/18 | Una dois mecanismos por um cabo e conduza a próxima descarga uma única vez. | Desenrole um fio de cobre e deixe a luz viajar entre os pontos. |
| O26 | 6 | Prensa de Campo | 18 | Comprima materiais comuns em uma carga de emergência com receita e custo visíveis. | Feche duas alavancas e retire uma cápsula fumegante. |
| O27 | 6 | Mestre Artesão | 18/19 | Veja a consequência de qualidade de cada variante antes de fechar um lote. | Passiva |
| O28 | 6 | Autômato de Resgate | 19/21 | Ative um mecanismo de uso único que leva um kit ao aliado ou o traz ao herói. | Solte uma pequena aranha de latão que dobra as pernas ao entregar. |
| O29 | 6 | Economia de Calor | 21 | A primeira montagem após desmontar um engenho usa menos vigor. | Passiva |
| O30 | 7 | **Forja Viva de Thoren** | 20 + (22/23/24/25/26/27/28/29) | Uma vez por dia, escolha entre acabamento excepcional de um lote ou despertar um engenho para proteger a dupla e romper postura. Mesmo uso diário. | Martele três vezes. A bigorna se ergue como um colosso de brasas que sela a peça ou cobre o grupo com os braços. |

## 7. Os 30 conjuntos fixos

A ordem das colunas corresponde à aprendizagem. Use os códigos para procurar a descrição no catálogo acima.

| Companheiro | Função | N1 | N3 | N6 | N10 | N15 | N22 | N30 | N40 | N55 | Oportunidade para a dupla |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Ser Alaric Veyr | Guardião do portão | C03 | C02 | C01 | C08 | C14 | C10 | C21 | S27 | C25 | Intercepção expõe a guarda para o seu Martelo da Muralha. |
| Brumdar Ferro-Quieto | Ferreiro de ruptura | C01 | O04 | O06 | C10 | C09 | O10 | C16 | O17 | O20 | Quebra de postura dá tempo de armar sua Estaca Condutora. |
| Padre Corvus | Curandeiro do templo | M15 | M04 | S05 | M06 | M17 | M21 | S16 | S19 | M26 | A purificação deixa você sustentar sua próxima barreira sem interrupção leve. |
| Dagna Rocha-Morna | Prospectora | S01 | O04 | O21 | C10 | S24 | O13 | O03 | O24 | O20 | O veio revelado mostra um ponto de ruptura para seu golpe pesado. |
| Eiran Valeclaro | Vigia dos animais | S03 | S07 | S06 | D13 | S09 | S08 | S15 | D12 | S20 | O chamado puxa a dupla para fora da sua área de espinhos. |
| Gruta Panela-Funda | Cozinheira de campanha | S05 | S09 | O18 | S13 | O22 | S10 | S25 | S29 | S20 | A chuva de Gruta prepara sua Corrente Relâmpago. |
| Gurd Carvalho-Torto | Construtor de vanguarda | C01 | C09 | C05 | O06 | O17 | C10 | C13 | C19 | C20 | O salto reúne a atenção do grupo antes da sua Chuva da Lua Nova. |
| Hess Couro-Fundo | Coureiro defensivo | O01 | C07 | C03 | O08 | O09 | O16 | C18 | O17 | C25 | Uma defesa da rede dá a você a abertura para Disparo Carregado. |
| Hund Carvalho-Torto | Sentinela noturno | C03 | S07 | S01 | C08 | C14 | C18 | C15 | S22 | C25 | A provocação alinha o perseguidor à sua Linha Perfurante. |
| Liora Canta-Rio | Barda da Fonte | S06 | M04 | M15 | M06 | M17 | S16 | M21 | S27 | M26 | Cordão de Vida reparte a sua cura com Liora. |
| Maelor Cinza | Guia do Véu | S01 | M02 | M13 | S15 | S22 | M16 | D25 | M17 | M20 | A revelação remove a camuflagem antes de sua marca. |
| Mara Vellum | Coordenadora de rotas | S06 | O07 | D01 | O15 | O19 | S10 | O16 | S27 | D21 | A marca de Mara direciona o seu Tiro Triplo. |
| Mella Forno-Quente | Padeira de campo | S05 | S09 | M01 | O18 | O22 | S10 | S13 | S19 | M15 | O tônico antecipa a preparação do seu próximo golpe pesado. |
| Mirela dos Laços | Tecelã de proteção | O01 | O02 | S08 | M06 | O09 | S16 | O16 | M17 | M26 | A rede protege sua concentração ao preparar magia. |
| Nimble Galhobaixo | Engenheiro de bolso | O03 | O02 | O08 | O06 | O07 | O10 | O13 | O29 | O20 | Sua descarga percorre a estaca de Nimble uma vez. |
| Orlan Pouso-Curto | Mestre de provisões | S03 | S09 | O11 | S05 | O12 | O18 | S10 | O22 | S25 | Incendie o breu de Orlan com a sua Fagulha Ígnea. |
| Ozzra Fumacazul | Alquimista | M01 | M02 | O03 | M11 | S17 | S13 | O11 | M24 | M20 | A bruma e o breu delimitam onde sua chama pode se propagar. |
| Pip Semente-Solta | Explorador iniciante | D01 | S07 | S03 | S06 | D12 | D13 | S15 | S22 | D21 | Pip marca o alvo antes do seu primeiro disparo e sinaliza uma saída segura. |
| Renko Três-Sorrisos | Mercador de distrações | S03 | O07 | D15 | O03 | O19 | D11 | S23 | D22 | D21 | A flecha sonora conduz a patrulha até o seu Grampo de Aço. |
| Sael Maré-Quieta | Pescador do cais | D13 | D04 | S03 | D08 | S07 | O05 | D23 | S17 | D20 | O jato de água prepara seus feitiços de gelo e raio. |
| Savra Escama-Verde | Guardiã das escamas | C03 | C07 | M06 | C05 | S14 | M18 | S25 | C19 | C20 | A barreira absorve o primeiro tiro enquanto você fecha a distância. |
| Sylveth | Cultivadora e arqueira | D01 | D02 | D03 | S08 | D07 | D10 | S18 | D17 | D20 | As raízes mantêm o alvo dentro da sua nuvem. |
| Thalindra Véu-de-Lua | Arcanista do arquivo | M03 | M04 | M05 | M13 | M12 | M10 | M18 | M29 | M20 | Seu fogo transforma o gelo de Thalindra em vapor de cobertura. |
| Tibbet Vela-Torta | Zelador das velas | M01 | S22 | S15 | M15 | S09 | M21 | S10 | M27 | S20 | A luz do resgate denuncia a silhueta para seu tiro. |
| Tovin Mãos-de-Selo | Intendente | O15 | O04 | O01 | D01 | O19 | O10 | O16 | O12 | D21 | A proteção da rede permite completar um reparo sob pressão. |
| Peregrino de Vaalara | Guia das estradas | S01 | S07 | D15 | S06 | S12 | S23 | D23 | S22 | S28 | A trilha falsa compra tempo para você montar o Campo Seguro. |
| Nymirian | Memória da Fonte | M15 | M04 | M03 | M13 | M17 | S16 | M21 | M27 | M26 | A cura compartilhada renova a proteção da sua rota de fuga. |
| Ancião Velorin | Ancião estrategista | S06 | S09 | D01 | M06 | M12 | S10 | M21 | S27 | M26 | O ancião marca o primeiro agressor que entrar no seu campo. |
| Yael Noite-Mansa | Infiltrador lunar | D01 | D09 | D06 | C11 | S22 | D16 | D18 | D24 | D20 | A ferida reage quando seu giro empurra a presa. |
| Zrix das Estradas | Batedora das estradas | S01 | D02 | D01 | D08 | S07 | D10 | S23 | D17 | D26 | A marca destaca quem deve receber sua flecha perfurante. |
