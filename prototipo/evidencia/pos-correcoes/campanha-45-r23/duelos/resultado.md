# Minichefes dos andares 60–70

No checkpoint final da rodada 22, a run 128 pôs o Acólito Lich no andar 68 (480 PV) e o Golem de Guerra Gnomo no 70 (483 PV). A faixa do catálogo permite o golem do 66 ao 70 e o lich do 68 ao 70. A presença varia com a semente.

## Seis condições de combate

O herói de nível 64 usou a túnica meteórica e os mesmos acessórios, vida inicial, mana, atributos e patentes do save. Espada de aço, arco meteórico e cajado meteórico já tinham durabilidade positiva. No protótipo, a espada de aço e a meteórica têm o mesmo dano base, custo e recarga. A árvore do herói tinha mais investimento em arco do que nas outras duas. Magia combinou Espinho de Gelo e Fagulha, com ataques comuns quando faltou mana. Cada par de arma e minichefe começou de uma cópia nova na mesma posição do seu andar. O encontro do lich manteve os 56 inimigos do piso, com sete outros inimigos a até 224 px; o do golem manteve 57, com três próximos. A aproximação inicial foi controlada. Esses duelos não contam tempo de campanha.

Na primeira estratégia o controlador priorizou atacar e só avançava para alcançar com a espada. Na segunda escolheu o caminho pela distância aos atacantes e tentou esquivar durante a preparação. Todos os comandos de luta e caminhada passaram pelo navegador, sem consumo de poções.

| Minichefe | Arma | Ataque direto, após correção | Com deslocamento e esquiva |
|---|---|---|---|
| Lich 68 | Espada | Derrota em 5,46 s, lich com 334 PV | Vitória em 4,72 s, herói com 78 PV |
| Lich 68 | Arco | Vitória em 3,87 s, herói com 17 PV | Vitória em 4,45 s, herói com 78 PV |
| Lich 68 | Magia | Derrota em 6,00 s, lich com 291 PV | Derrota em 11,18 s, lich com 319 PV |
| Golem 70 | Espada | Vitória em 5,53 s, herói com 58 PV | Derrota em 9,29 s, golem com 262 PV |
| Golem 70 | Arco | Vitória em 3,22 s, herói com 70 PV | Vitória em 3,71 s, herói com 73 PV |
| Golem 70 | Magia | Derrota em 6,36 s, golem com 307 PV | Derrota em 14,46 s, golem com 351 PV |

O movimento poupou vida do arqueiro no 68. Para a espada, o mesmo controlador abriu distância demais do golem em momentos de ataque e perdeu contato. Com a carga de magia disponível, os ataques do lich receberam 23–32 PV por acerto mágico na estratégia direta, contra 70–84 PV de uma flecha não letal. Conservar distância prolongou a sobrevivência do mago, mas nem sempre manteve o minichefe na linha de tiro. Uma tentativa válida por célula; o resultado não estima taxa de vitória ou equilíbrio de uma árvore de magia especializada.

[Antes](antes.json) · [Ataque direto após correção](depois.json) · [Com deslocamento e esquiva](tatica-conferida.json). As duas explorações preliminares com nomes tatica e tatica-final continham uma falha de instrumentação quando a arma era desequipada por derrota. A matriz usa a repetição conferida, com leitura do estado terminal.

## Acólito Lich

No código anterior, a conjuração de ossos podia se repetir após 12,50 s no teste e a primeira flecha letal já concedia a recompensa. O acólito agora começa a erguer três shamblers, respeita a recarga de 20 s dessa ação e continua a lançar raios enquanto ela recarrega. O teto de inimigos do andar continua aplicável a invocações adicionais.

O filactério menor fica perto do acólito, com linha de visão. Sua localização permanece no snapshot, inclusive depois de quebrado. Com o objeto intacto um golpe fatal consome a proteção uma única vez. Num teste isolado com o lich a 1 PV, a primeira flecha deixou o monstro vivo, o save reabriu com a carga consumida e a seguinte matou. Na outra cópia, apertar E perto do filactério o destruiu e a primeira flecha matou; o contador de abates aumentou exatamente uma vez.

[Filactério visto no navegador](filacterio.webp) · [Primeiro golpe negado e recarga](teclado-atacar.json) · [Interação pela tecla E](teclado-quebrar.json)

## Golem de Guerra Gnomo

O ciclo anterior de 60 s só alternava pancadas e a salva de três projéteis. Agora o golem também ameaça com uma investida de vapor em linha e superaquece a cada 25 s de combate ativo. A caldeira solta vapor e a carcaça fica exposta por quatro segundos. No navegador observamos o início aos 25,01 s e a recuperação aos 29,06 s (relógio do primeiro ensaio visual). O teste determinístico mediu janelas de 25–29 s e 50–54 s. Para observar um ciclo inteiro sem interferência, isolamos o golem e suspendemos o dano ao herói somente nesse controle.

[Caldeira no navegador](caldeira-aberta.webp) · [Ciclo no Chromium](teclado-caldeira.json) · [Simulação anterior](ciclos-antes.json) · [Simulação final](ciclos-depois.json)

Os 557 testes do protótipo passaram, incluindo persistência do objeto e da proteção, abate sem duplicação, ciclo da caldeira e regressões dos golpes do Artífice e da Besta Rúnica. [Resultado dos testes](regressoes.txt)

[Assista ao filactério e à caldeira em combate](filacterio-e-caldeira.mp4). O vídeo de 14,00 s reúne três tomadas do Chromium em cópias isoladas para tornar o objeto e o vapor visíveis no celular. O lich começou com 1 PV nos dois controles. As cenas rodam em velocidade normal; as imagens estáticas estão identificadas como pausa para leitura. Legendas em português brasileiro. MP4 H.264 Main, 640 × 640, 30 fps, 455.309 bytes. Os 420 quadros foram decodificados até o fim.

## Segunda formação, com redistribuição real

Reabrimos o checkpoint original da run 128 na cidade. O Fragmento da Memória já estava integrado. Pela Fonte de Anya selecionamos Redistribuir pontos e confirmamos a quinta redistribuição do personagem. A carteira passou de 23.129 para 22.879 moedas e 37 pontos voltaram ao saldo. Confirmamos 37 compras nos três menus de árvore. A distribuição passou de **19 arco / 14 magia / 4 corpo a corpo** para **19 magia / 14 arco / 4 corpo a corpo**, mantendo o nível 64. A reprodução usou a túnica e os acessórios originais, 100 PV, 100 vigor, 140 mana efetivamente regenerados no jogo e as mesmas posições e grupos de cada minichefe.

Pelo menu de preparo equipamos Fagulha Ígnea, Nuvem Tóxica, Corrente Relâmpago e Guarda Elemental. Comparamos Barreira Arcana, Ruptura de Senya e Bola de Fogo, todas já no grimório. O controlador usou as habilidades disponíveis, esquivou e admitiu ataque básico do cajado a curta distância quando não havia conjuração disponível. Nenhuma poção foi consumida. A ruptura tem conjuração de 1 s e alcance curto; a bola de fogo permite atirar de longe sem preparação; a barreira chegou a 40 pontos nos controles defensivos.

| Feitiço preparado | Lich, primeira passagem | Golem, primeira passagem |
|---|---|---|
| Barreira Arcana | Derrota em 6,76 s; restaram 357/480 PV | Derrota em 16,46 s; restaram 316/483 PV |
| Ruptura de Senya | Derrota em 10,89 s; restaram 211/480 PV | Ambos vivos aos 18,13 s do limite; maga com 24 PV, golem com 272/483 |
| Bola de Fogo | Derrota em 6,55 s; restaram 261/480 PV | Derrota em 14,65 s; restaram 299/483 PV |

O preparo com Ruptura acertou o lich por 103 PV no primeiro impacto mágico registrado. Em todas as três rotações, o conjunto de feitiços causou menos dano ao minichefe do que a sequência de arco da mesma posição. São comparações de encontros com bando e entradas reproduzíveis. [Compras e preparação](redistribuicao.json) · [Tela de preparo](preparo-da-maga.webp) · [Barreira e ruptura](maga-especializada.json) · [Bola de fogo](maga-fogo.json)

## O que a ficha atribui ao nível

A ficha de atributos do protótipo separa o golpe físico com o cajado e a conjuração. Para isolar o efeito do nível, calculamos a ficha com os mesmos 19 pontos mágicos, modificadores, acessórios e feitiço, variando somente nível e arma. O controle de nível 1 mantém os passivos para isolar a fórmula e não representa um personagem inicial obtenível.

| Configuração da ficha | Golpe leve no N1 | Golpe leve no N64 | Bola de Fogo nos dois níveis |
|---|---:|---:|---:|
| Cajado de aprendiz | 18 | 59 | 25 |
| Cajado meteórico | 19 | 60 | 25 |
| Arco meteórico | 29 | 70 | 25 |
| Espada de aço | 26 | 67 | 25 |

Os 41 pontos adicionais nos ataques básicos correspondem a floor(64 × 0,65). A fórmula web de conjuração usa dano autorado, patente, Fio Arcano e modificadores mágicos. A ficha manteve Bola de Fogo em 25 de dano bruto por 28 mana. O molde dos dois cajados Unity tem BaseDamage 8 e os mesmos pesos de atributos. O perfil de material do protótipo acrescenta apenas 1 ao golpe leve do meteórico neste controle.

O runtime Unity calcula ataque de arma a partir da base, dos atributos ponderados pela arma e dos bônus de ataque. Para feitiços, FinalSpellDamage usa a base do feitiço, o bônus mágico das passivas, o bônus específico do projétil arcano quando cabível e o multiplicador de dano. Não há nessas fórmulas uma constante autorada para acrescentar o nível diretamente a todo feitiço. A decisão de progressão pendente é reconciliar o bônus físico genérico do protótipo com o caminho de atributos usado no jogo e definir a contribuição de equipamentos mágicos antes de alterar dano global. [Ficha reproduzível](ficha-magia-e-nivel.json) · [Fórmulas de combate Unity](../../../../../Assets/_Game/Scripts/Combat/PlayerCombatStatsProvider.cs) · [Passivas derivadas](../../../../../Assets/_Game/Scripts/Player/DerivedStatsCalculator.cs)

### Repetição com limite ampliado

Reabrimos os seis casos com teto de 36 s e consultamos os comandos efetivamente disponíveis para o personagem no menu de combate antes de conjurar. As seis tentativas terminaram em derrota dentro do limite. No lich, Barreira/Ruptura/Bola de Fogo deixaram **285/283/228 PV** após **11,93/15,61/11,51 s**. No golem, deixaram **337/308/289 PV** após **14,36/12,41/20,51 s**. Somando as duas passagens válidas com 140 mana, foram onze derrotas e um controle encerrado com ambos vivos no limite anterior de 18 s. A repetição representa novos confrontos a partir da mesma posição, não a continuação daquele controle. A assimetria de progressão observada merece mais investigação, sem definir sozinha a dificuldade de toda a classe. [Seis repetições](maga-segunda-passagem.json)
