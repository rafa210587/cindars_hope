# Vaalara em movimento

[Ver seis técnicas na patente III](grimorio-elementos.mp4) · [Abrir grimório](../grimorio.html?tecnica=M05) · [Consultar as 27 fichas](campanha-27.md)

## Direção visual

O movimento parte do material. O jogador precisa reconhecer o ataque pela silhueta no instante de contato, mesmo sem o nome da técnica. O herói continua legível atrás do efeito. Cada material tem uma forma própria de desaparecer.

- **Fogo**. Um núcleo claro se abre em labaredas irregulares. Brasas caem em arcos enquanto o volume escuro da fumaça sobe. A explosão tem 16 poses em grade de 80 × 80 e o pivô fica na base, em (40, 54). As cores de Supernova são mais claras. Inferno Persistente deixa focos de fogo. A mesma biblioteca atende Chuva de Meteoros, Bomba Improvisada, Bateria de Cerco e Minas em Cadeia com tempos diferentes.
- **Gelo**. Laço de Gelo fecha cristais em torno da presa, Rajada Gélida projeta lascas e Muralha de Gelo ergue placas. O brilho fica nas arestas. A quebra revela o alvo.
- **Água**. A Maré da Fonte levanta uma crista. O azul escuro concentra a massa por baixo da espuma e os respingos acompanham a direção da onda.
- **Terra**. Falha e Ruptura de Kaand levantam o piso em blocos. A parte central baixa permite acompanhar a posição do personagem.
- **Armadilhas**. O pavio solta fagulhas, a pedra abre os olhos, as estacas se erguem e a poça de ácido borbulha. O piso dispensa os anéis de alcance. O aviso antecede o dano e ainda permite sair da área. [Sequência das cinco armadilhas](armadilhas-escolas.png) e [ácido na câmera de jogo](armadilha-acido.webp).

Referências de ritmo e leitura consultadas para esta revisão incluem [Blazing Chrome, da JoyMasher](https://joymasher.com/blazing-chrome/), [Dead Cells](https://store.steampowered.com/app/588650/Dead_Cells/) e [Explosion Pack 2, de Ansimuz](https://ansimuz.itch.io/warped-explosion-pack-2). Os desenhos dos novos efeitos foram produzidos no próprio protótipo, sem importar sprites dessas obras.

O [grimório](especializacoes-grimorio.png) separa a escolha de escola, a árvore e a ficha animada. Na [versão móvel](especializacoes-mobile.png), o nome completo da técnica selecionada permanece na ficha quando a árvore precisa usar só ícones. As nove árvores foram conferidas em 390, 840, 1160 e 1440 px. O clipe de nove segundos mostra a prévia do grimório em 20 quadros por segundo, sem áudio.

## Caverna e contato

O mundo da caverna passou de 3.072 × 2.048 para 3.532,8 × 2.355,2 px. A expansão de 15% em cada dimensão corresponde a 32,25% de área adicional. A unidade de alcance de combate continua em 32 px. Andares salvos mantêm os objetos e as posições normalizadas, com a nova escala aplicada também ao espaço entre eles. O orçamento 25% maior vale na geração de andares novos.

Em 505 andares de cinco sementes, couberam 53.720 criaturas. A média foi de 106,4 por andar e a distância média entre grupos ficou em 140,7 px. A medição é reproduzida com `node prototipo/testes/densidade-escolas.cjs --atual`.

A separação em repouso evita empilhamento. O avanço de uma criatura pode deslocar o herói ou outro monstro até 3 px por impulso. A preparação de quem se moveu com o impacto pode ser interrompida. Uma janela de 1,2 segundo evita interrupções sucessivas. Guarda e esquiva protegem o jogador. Projéteis já soltos, pulsos já iniciados e conjurações do aliado são preservados.

## Equilíbrio

As [travessias e expedições](campanha-27.md) usam o mundo 713, nível inicial 50 e fichas de teste com equipamento concedido. As 2.727 tentativas de andar isolado cobrem os 101 pisos para cada especialização. Em paralelo, cada ficha fez duas expedições com continuidade de estado até a derrota ou o limite do piloto.

O Espadachim Arcano agora incorpora 40% da potência da arma corpo a corpo na fórmula de Conjuração. Reduzimos o custo de vigor de duas técnicas do Duelista e três do Alquimista em 20%. A parcela do martelo nas técnicas de Ofício passou de 45% para 52%. As mudanças foram verificadas em dez andares por especialização.

Duelista, Espadachim Arcano e Ferreiro conseguiram uma descida adicional cada. Engenheiro de Cerco perdeu uma. O Alquimista continuou com quatro descidas em dez. No total, foram 163 descidas antes e 162 depois. A diferença é pequena e houve variação até em fichas sem ajustes. O ensaio não demonstra melhora global.

Equipamento e provisões limitaram as expedições contínuas. Com reposição controlada a cada dez andares e reparo antecipado, o último piso mediano foi 50, ante 30 no ensaio inicial. Mudaram também as especializações entre esses ensaios. O Paladino chegou ao andar 98. O Tecelão de Fendas venceu a Fonte no ensaio isolado. Nenhuma ficha completou uma expedição contínua. A progressão desde o nível 1, a aquisição de provisões na vila e a conclusão orgânica continuam sem validação.
