# Revisão das patentes e dos elementos

Proposta de design, sem mudanças de regras. A patente I mantém o uso atual. A tabela reúne comportamentos já úteis e mudanças candidatas para II e III. Cada célula descreve o resultado desejado. Os valores são hipóteses para a arena.

## Diagnóstico do protótipo

No catálogo de grimorio.js, 28 das 29 técnicas em areas têm raio igual nas patentes II e III. Chuva de Meteoros é a exceção. O raio de dispersão de uma chuva é diferente do raio de cada impacto. Aumentar a dispersão pode reduzir os acertos na presa central. O multiplicador de dano comum passa de 1,25 para 1,52, ganho de 21,6% antes dos arredondamentos. Passagem de Cinza atravessa até 91 unidades nas três patentes. A recarga passa de 7 para 5 e 4 s.

A contagem usa offensiveElement em Grimorio.actions e AventuraDados.spells. Não inclui munição, óleos, passivas, reações ou aliases de treinos antigos. As duas versões de Bola de Fogo ocupam entradas distintas.

| Elemento ofensivo | Árvore Magia | Preparadas | Outras árvores |
|---|---:|---:|---:|
| Fogo | 3 | 3 | 0 |
| Gelo | 3 | 1 | 0 |
| Raio | 2 | 0 | 1 |
| Veneno | 1 | 0 | 0 |
| Água | 0 | 0 | 0 |
| Arcano | 0 | 3 | 0 |
| Sem classificação ofensiva | 6 | 7 | 59 |

Espinho de Gelo está classificado como arcano. Laço de Gelo, Rajada Gélida e Orvalho de Thandra aplicam molhado. A Estaca Condutora prepara descargas. Frasco de Breu prepara ignição. Reparo Incandescente não tem fogo próprio. Conferir resistências antes de trocar classificações.

## Primeira rodada para comparar na arena

Começar por M05, M10, M23, C10, C15, D23, S08 e O08. Medir contra uma presa, três agrupadas, três dispersas e chefe resistente. Comparar dano total, alvos únicos, interrupções, custo e leitura em movimento. Preservar um crédito por ativação, o teto de mana e as seis duplas. Proibir recursão de reações e crédito extra nos golpes secundários. Retorno de M16 exige mesmo andar e origem ainda livre. Respeitar paredes, imunidades e ataques especiais de chefe. Ajustar o dano direto quando houver pulsos adicionais. Ampliar o raio de 54 para 62 já cobre 32% a mais de chão.

## Efeitos visíveis durante os benefícios

O relógio da campanha e a reserva de barreira controlam o desenho. Separar o gesto de conjuração da aura que acompanha o personagem. Mostrar no máximo um efeito nos pés e um no tronco. Preservar a leitura dos ataques inimigos e da roupa. Reduzir movimento conforme a preferência do jogador. Apagar ao expirar, quebrar ou consumir o benefício, inclusive após carregar uma partida.

| Benefício | Sinal contínuo | Sinal de consumo |
|---|---|---|
| Juramento de Kanthor | Arcos dourados nas ombreiras | A luz recolhe para o escudo |
| Forja Viva de Thoren em combate | Brasas alaranjadas na arma e nos punhos | Últimas fagulhas se apagam |
| Passo de Nyx | Rastro violeta nos pés em movimento | A sombra alcança o corpo |
| Cordão de Vida | Fio esmeralda pulsando no peito | Pulso discreto a cada cura |
| Sopro de Telisandra | Dois olhos âmbar atrás do herói | Fecham ao salvar o herói |
| Guarda Elemental | Fragmentos de cristal orbitais | Desaparecem conforme a barreira cai |
| Unguento Antídoto | Gotas verdes subindo pelo braço | Brilho ao repelir veneno |
| Selo de Eficiência | Pequena runa de cobre na ferramenta | Acende ao poupar vigor |
| Aceleração | Linhas curtas nos tornozelos | Dissipam quando a velocidade volta ao normal |

## Patentes por árvore

### Corpo a corpo

| Ativa | II | III |
|---|---|---|
| C01 · Avanço de Aço | Avanço 20% maior | Se encostar no alvo, permita esquiva lateral com metade do custo por 1 s |
| C03 · Guarda de Travessia | Mais absorção | Bloquear no primeiro meio segundo devolve postura |
| C05 · Corte Giratório | Raio de 40 para 54 | Raio 63 e onda externa que só empurra |
| C06 · Corte Cruzado | Segundo corte perpendicular visível | Na interseção, aplique sangramento uma vez |
| C08 · Desafio de Kaand | Provocação por 3 s | Por 4 s, cada atacante provocado que acertar a guarda perde postura |
| C10 · Martelo da Muralha | Onda de choque mais larga | Crie uma segunda onda de postura em anel |
| C11 · Arrancada de Combate | Guarda de 0,9 s | Ao bloquear durante o avanço, pare e contra-ataque |
| C13 · Salto Devastador | Impacto mais amplo | Deixe rachaduras que retardam a travessia por 2 s |
| C15 · Sentença do Pomo | Concentre a pressão num alvo | Quebrar a postura abre uma execução com o próximo ataque básico |
| C16 · Investida Quebra-Guarda | Mais alcance de investida | Impacto contra parede quebra mais postura, sem atravessá-la |
| C18 · Segundo Ímpeto | Reduza o intervalo entre golpes | Se ambos acertarem, o próximo básico atinge também um vizinho |
| C20 · Ruptura de Kaand | Três impactos | O último abre uma fissura à frente que só atinge quem ficou fora do círculo |
| C21 · Lâminas do Vendaval | Atração mais forte | O giro final interrompe a preparação de inimigos comuns |
| C23 · Muralha de Kanthor | Barreira maior | Intercepte um golpe dirigido ao aliado próximo, usando a mesma reserva |
| C24 · Juramento de Kanthor | Mais dano e duração | O primeiro bloqueio preciso projeta um escudo na direção do atacante |

### À distância

| Ativa | II | III |
|---|---|---|
| D01 · Presa de Tandra | Bônus da marca de 12% | 16% e transfira o tempo restante ao vizinho na morte da presa |
| D03 · Disparo Carregado | Concentrar o disparo aumenta o alcance | Acertar durante a abertura do inimigo restitui uma flecha comum |
| D05 · Tiro Triplo | Leque mais amplo | As flechas laterais convergem em inimigos que tentam flanquear |
| D06 · Flecha Sangrante | Mais um pulso de sangramento | Mover-se faz a presa sangrar antes, sem aumentar o total de pulsos |
| D08 · Linha Perfurante | Perfure quatro presas | Perfure cinco e quebre a guarda da última se atravessar três |
| D10 · Chuva da Lua Nova | 20 quedas | Mantenha a dispersão e faça as últimas quatro mirarem inimigos distintos na área |
| D11 · Tiro de Recuo | Recuo maior | Deixe uma armadilha de corda no ponto de partida |
| D13 · Pino da Caçada | Lentidão por 3 s | Prenda ao chão por 1 s se houver uma parede logo atrás do alvo |
| D15 · Flecha de Sino | Distração por 2 s | Uma segunda badalada atrai os inimigos comuns para o ponto de impacto |
| D16 · Ricochete Lunar | Quatro saltos | O último ricochete prioriza a presa marcada sem repetir alvos |
| D18 · Eclipse de Nyx | Eclipse prolonga a marca | A escuridão corta a mira de um atirador comum |
| D20 · Constelação de Flechas | Alargue o leque | Os cinco disparos procuram alvos diferentes em toda a meia-lua frontal |
| D21 · Flecha Solar | Feixe mais largo | O último alvo em linha irradia luz que revela ameaças próximas |
| D23 · Órbita Lunar | Anel maior | Intercepte um projétil comum que cruzar o anel |
| D24 · Três Luas de Alihana | Três disparos mais fortes | Se a presa morrer, redistribua os disparos restantes |

### Magia

| Ativa | II | III |
|---|---|---|
| M01 · Fagulha Ígnea | Explosão em até dois vizinhos | A primeira vítima em chamas solta uma fagulha para uma quarta presa |
| M03 · Laço de Gelo | Lentidão por 3 s | Congele brevemente uma presa já molhada |
| M05 · Bola de Fogo | Raio de 40 para 54 | Raio 62 e chão em brasa por 2 s, com dano direto redistribuído |
| M06 · Guarda Elemental | Mais barreira | Ao quebrar, libere o elemento do último golpe absorvido em um anel |
| M08 · Rajada Gélida | Leque maior | Empurre inimigos molhados até a borda da rajada |
| M10 · Corrente Relâmpago | Quinto salto | Bifurque no primeiro alvo molhado, até seis presas distintas |
| M11 · Poça de Veneno | Poça maior | Deixe um rastro tóxico curto no primeiro inimigo que sair |
| M13 · Sigilos Lentificantes | Sigilos duram mais | Um projétil hostil comum também desacelera ao cruzar o círculo |
| M15 · Sopro de Anya | Cura maior | Remova uma queimadura ou toxina e preserve a sinergia com M06 |
| M16 · Passagem de Cinza | Recarga de 5 s | Recarga de 4 s e uma janela de 1 s para voltar à origem livre |
| M18 · Tempestade de Senya | Cinco pulsos | Último raio salta para até dois inimigos molhados fora do círculo |
| M20 · Vórtice Arcano | Área maior | Mantenha a sucção por 1 s em três puxões curtos |
| M21 · Mísseis Arcanos | Cinco mísseis | Redirecione os restantes após o abate, sem elevar dano concentrado |
| M23 · Muralha de Gelo | Parede mais extensa | Intercepte dois projéteis comuns e estilhace ao quebrar |
| M24 · Chuva de Meteoros | 14 quedas em 6 s | Preserve as 20 quedas em 8 s e sinalize a última com cratera |

### Sobrevivência

| Ativa | II | III |
|---|---|---|
| S01 · Instinto de Sobrevivência | Revelação por 14 s | Mostre a direção da ameaça oculta mais próxima |
| S03 · Isca de Pólen | Isca mais duradoura | Exploda em pólen quando a primeira criatura chegar |
| S05 · Bálsamo de Campo | Cura maior | Imunidade breve a novo sangramento |
| S06 · Sinal de Retirada | Retirada por 5 s | Compartilhe a redução do custo de fuga com uma esquiva adicional após virar |
| S08 · Raízes de Tandra | Raízes seguram a presa por 2 s | Alastre para dois vizinhos se a primeira presa continuar viva |
| S10 · Campo Seguro | Campo por 24 s | Pulsos de proteção ao aliado no círculo, com teto partilhado |
| S11 · Passo de Nyx | Retirada por 5 s | Deixe uma sombra de Nyx no lugar de partida que atraia um ataque |
| S13 · Unguento Antídoto | Proteção de 6 s | Converta o primeiro veneno evitado em vigor |
| S15 · Facho de Resgate | Revelação por 14 s | Mostre o próximo desvio livre rumo à saída, inclusive em curvas |
| S16 · Cordão de Vida | Vínculo por 6 s | Converta parte da próxima cura efetiva em proteção ao aliado |
| S18 · Último Fôlego | Mais vida e vigor | Desfaça também imobilização no momento do uso |
| S20 · Bosque de Espinhos | Área maior | Espinhos persistem e ferem quem atravessa a borda uma vez |
| S21 · Aurora de Anya | Quatro pulsos | O pulso final purifica um efeito negativo |
| S23 · Olho do Vendaval | Lentidão por 3 s | O vendaval desvia um projétil comum por lado |
| S24 · Sopro de Telisandra | Janela de 13 s | Ao evitar a morte, afaste inimigos comuns e dê passagem por 1 s |

### Ofício

| Ativa | II | III |
|---|---|---|
| O01 · Remendo de Campo | Mais reparo | O próximo golpe não consome durabilidade |
| O03 · Bomba Improvisada | Explosão maior | Estilhaços atravessam a borda, sem segundo acerto no mesmo alvo |
| O05 · Orvalho de Thandra | Cinco canteiros ou 5 s molhado | Oito canteiros ou 6 s molhado e uma poça condutora |
| O06 · Reparo Incandescente | Reparo maior | A arma reparada incendeia o alvo no próximo ataque básico |
| O08 · Grampo de Aço | Trave a presa por 2 s | Um cabo puxa a primeira presa pequena para perto do herói |
| O10 · Bigorna de Thoren | Mais reparo e barreira | Um bloqueio preciso restaura parte do desgaste da armadura |
| O11 · Frasco de Breu | Breu por 8 s | Breu deixa uma trilha inflamável curta |
| O13 · Estaca Condutora | Condução por 10 s | Uma descarga acende um arco até outra presa na área |
| O15 · Selo de Eficiência | Economia de 25% | 35% e realce do próximo canteiro elegível |
| O16 · Tela de Cobre | Mais barreira | Ao absorver um raio, armazene carga para o próximo ataque |
| O18 · Engenho de Cerco | Três pulsos mais fortes | O último pulso vira um cone de pressão voltado para o alvo |
| O20 · Bateria de Cerco | Cinco disparos | Último disparo prioriza o alvo de maior postura na área |
| O21 · Minas em Cadeia | Minas com gatilho maior | A última permanece armada por 3 s se não houver alvos |
| O23 · Bobina de Thoren | Quarto salto | A bobina fica no solo e repete uma descarga de controle após 1 s |
| O24 · Forja Viva de Thoren | Qualidade II ou bênção maior | Preserve os lotes de cinco e faça o primeiro bloqueio na caverna lançar faíscas |
