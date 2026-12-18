# Jogar Cindar’s Hope

[Durabilidade, defesas das criaturas e 27 duplas em campanha](evidencia/recursos-duplas.md)

[Novo piloto, ajustes das especializações e dos pisos 100 e 101](evidencia/balanco-tatico.md)

[Grupos mistos, apoio entre monstros e comparação das 27 builds](evidencia/cooperacao-hostil.md)

[Vídeo e revisão visual das habilidades, buffs e poderes dos monstros](evidencia/identidades-vaalara.md)

[Animações, grimório e teste das 27 builds](evidencia/vaalara-combate.md)

[Especializações, evoluções de patente III, armas e cavernas](evidencia/resultado-especializacoes.md) · Pressione **U** para abrir o grimório.

## Prontidão e pulo

O herói e os companheiros combatentes assumem a postura da arma durante o confronto. Após quatro segundos sem ameaça a postura relaxa. Aos sete segundos o herói começa a guardar o equipamento.

Pressione **B** para pular parado ou em movimento. O pulo dura 0,56 s e mantém a colisão no chão. Ele não dá invulnerabilidade. **Espaço** continua acionando a esquiva ou o impulso conforme o local.

## Fazenda de Vaalara · V5 a V13

Use **M → Fazenda · organizar, produzir e ampliar**. A tecla **T** abre as ferramentas. Na caixa de remessas, consulte encomendas e o diário anual. O acesso ao Vale Sul fica na estrada ao sul da sede.

[Ano lunar e custo do rebanho](evidencia/ANO-LUNAR.md) · [Semeio a pé](evidencia/SEMEIO-NAVEGADOR.md) · [Brasa e estufa ampliada](evidencia/BRASA-NAVEGADOR.md) · [Véu e retorno da ala oeste](evidencia/VEU-NAVEGADOR.md) · [Livro de safras e vídeos](evidencia/safras.html) · [Campanhas, economia e limites da validação](evidencia/FAZENDA-V5-V13.md)

## Equipamento e forja no navegador

Abra **Personagem → Forja e encantamentos** ou selecione uma peça na mochila. Confira a prévia, o preço e o saldo antes de confirmar. Os novos modelos estão na loja de armas e armaduras e com Brumdar, sujeitos ao horário e aos desbloqueios. Cada campanha registra as melhorias por modelo, inclusive ao trocar, perder ou readquirir a peça. A cor acompanha a roupa do personagem.

Os dez pontos são compartilhados entre reforço, elemento e runas. Reforçar a arma aumenta o dano base em 3% por ponto. Fogo e veneno ocupam dois pontos, gelo ocupa três e eletricidade ocupa quatro. Precisão, Agilidade, Sifão e Eco custam respectivamente um, dois, três e quatro pontos. Remover libera pontos sem devolver moedas. A progressão simples de +0 a +10 custa 325 moedas. As magias do grimório mantêm os próprios elementos.

O personagem usa o equipamento visual em repouso, locomoção, esquiva, defesa e ataques normais. Ferramentas, magias, técnicas especiais e reações mantêm a roupa e os acessórios. A queda lê as peças registradas na derrota. A arma permanece em mãos por 20 segundos de jogo após atacar. Gestos que exigem mão livre prendem a arma às costas durante a ação.

Na raiz, execute `node prototipo/testes/piloto-protagonista.cjs --jogo --local --caverna` para testar a conjuração por teclado e o ataque. Com o servidor ativo, use `node prototipo/testes/piloto-protagonista.cjs --jogo --gestos` e, na pasta prototipo, `aseprite -b --script testes/gestos.lua` para reproduzir os [comparativos](evidencia/gestos-painel.png). O [ateliê](protagonista.html#brilho) é uma demonstração separada e gratuita. A [prévia dos níveis](evidencia/piloto-centelhas.gif) compara +0, +3, +6, +9 e +10.

Na raiz, rode `node --test prototipo/testes/*.test.cjs` e `node prototipo/testes/piloto-protagonista.cjs --jogo --local`. O teste de navegador usa perfil temporário, inicia a campanha, verifica as poses e efeitos, reforça a espada, recarrega e compra uma capa em uma cópia de teste. Veja a [ficha](evidencia/ficha-forja-pt.webp) e o [balcão](evidencia/heroi-loja.webp).

**[Abrir o jogo](index.html)**. A pasta funciona por duplo clique, com arte, scripts e som locais. Durante esta sessão, o jogo também está servido em [127.0.0.1:8785](http://127.0.0.1:8785/). Para continuar a mesma campanha, volte ao mesmo endereço e perfil de navegador. Cada origem tem seu próprio armazenamento.

No menu inicial, **Iniciar campanha** abre o prólogo e leva à fazenda. Quando há uma partida salva, **Continuar campanha** mostra o dia, a região e o nível. **Nova campanha** pede confirmação antes de substituir a anterior. Você pode percorrer o menu com as setas e confirmar com Enter.

Use **WASD ou as setas** para andar, **E** para interagir e **M** para ver o mapa. No mapa, “Caminhar até” leva o personagem até o marco escolhido. Também é possível clicar ou tocar diretamente no cenário. **Esc** volta um nível nos menus ou pausa o jogo. [Menu inicial](evidencia/titulo.webp) · [Pausa](evidencia/pausa.webp) · [Pausa em tela estreita](evidencia/pausa-412.webp).

**Ir direto para** prepara uma cópia separada da campanha. Experimente *Colheita e remessa*, *Armazém de Renko*, *Forja Viva*, *Poço Sem Lua de Nyx* ou *Escolha final na Fonte*. Em **Procurar no catálogo**, selecione um dos 751 registros das dez categorias por nome ou ID para experimentar aquela situação. **Voltar à campanha** retoma a partida principal.

| Para revisar | Onde encontrar |
|---|---|
| Cortes, tamanho dos controles e espaço livre na tela | Menu → Layout. Alterne entre barra inferior e painel lateral mantendo a situação atual. |
| Proporção de atores, cenário e animação | Caminhe, use ferramentas, converse ou lute. Menu → Comparar com o jogo exibe capturas reais da fazenda, cidade e caverna. O registro Unity do interior neste checkout é um ponteiro LFS. |
| Quadros redesenhados | Abra **Comparar animações** no título ou na pausa. Escolha entre 19 clipes de personagem, moradores, inimigos e ambiente. O botão pausa a reprodução, a barra permite examinar o contato e o seletor reduz a velocidade para metade ou um quarto. [Comparador em tela estreita](evidencia/comparador-412.webp). |
| Fluxo, custo ou resultado de uma ação | Abra o painel e use “Anotar esta situação”. As notas incluem local, ação e layout. |
| Inventário e habilidades | **I** abre a mochila, **K** a ficha e **U** as árvores. **1–4** usam as habilidades preparadas. A mochila permite atribuir itens a seis atalhos. |
| Combate | **WASD** move o personagem. Mire com o mouse ou o analógico direito, **X** ataca, **Q** dá um golpe pesado, **Shift** defende, **Espaço** esquiva na direção do movimento e **F** usa a magia preparada. [Comparação em vídeo](evidencia/Combate-Antes-e-Depois.mp4) |
| Missões e fabricação | **J** abre o diário e **C** a produção de bolso. As estações no mundo abrem as receitas da oficina. |
| Som | O primeiro clique ou tecla libera a trilha de abertura. Menu → Som e tela controla volume geral, música, efeitos e falas. O navegador lembra se o som foi desativado. |
| Vozes de combate | [Quatro duelos com chefes](evidencia/Gameplay-Guardioes-Vaalara.mp4) · [Ver os oito encontros de teste](evidencia/Gameplay-Elenco-Vaalara.mp4) · [Créditos e licenças](audio/elenco/Creditos.txt). Toca uma gravação por vez, com pelo menos nove segundos entre frases durante o combate. Desativar falas mantém os gritos e efeitos. |

## Maestria e sinergias

Abra **U → Habilidades** e use os botões **I, II e III** para comparar os efeitos. A [prévia da Tempestade de Senya](grimorio.html?tecnica=M18) abre direto na III sem mexer na campanha. [Ver nove manifestações em movimento](evidencia/aparicoes-divinas.webp).

Abra **U** para pesquisar 152 talentos. Armas reúne Combate pesado, Combate leve e À distância. Magia reúne Evocação, Conjuração, Necromancia e Abjuração. Jornada reúne Sobrevivência e Ofício. Veja as [animações](evidencia/escolas-efeitos.webp) e o [relatório dos ensaios](evidencia/resultado-escolas.md).

As 97 ativas do herói custam um ponto por patente. Conte 40 usos úteis para a segunda e 100 no total para a terceira. Ataques precisam acertar, curas precisam restaurar vida e escudos precisam absorver dano. Uma chuva inteira vale um uso. O progresso fica salvo mesmo após redistribuir pontos. Último Fôlego, Sopro de Telisandra e Forja Viva de Thoren usam os marcos de 3 e 8. Eco de Anya e Ruptura de Senya, preparadas com F, mudam de aparência aos 10 e 25 usos úteis sem gastar pontos.

Cada um dos 30 companheiros aprende 12 técnicas e 3 passivas. Na ficha, escolha Proteger, Preparar dupla ou Pressionar. Dê uma ordem à sua invocação repetindo o atalho enquanto ela estiver ativa. Para começar em Necromancia, aproxime-se e acerte Toque do Véu para obter um eco.

Para experimentar uma das 14 sinergias, equipe **Poça de Veneno** e **Bola de Fogo** em dois dos quatro atalhos. Lance a poça e acerte a área com a bola antes que a poça evapore. A explosão consome a poça e aplica veneno. A ficha mostra os pares e a ordem das ações. Uma estrela indica o próximo atalho disponível.

## Golpes e poderes

Abra **Ir direto para → Golpes e poderes** no título ou **Pausa → Golpes e poderes** durante a campanha. Escolha magia, habilidade, ataque leve, pesado ou golpe de criatura. O visor usa o desenho do jogo, permite pausar, arrastar a linha do tempo e reduzir a velocidade. A amostra visual roda separada do save.

Os grupos incluem as 30 armas mais o punho vazio, 10 magias, 31 habilidades ativas e os 362 golpes de criatura do catálogo. No grupo de criaturas, o texto identifica os movimentos sem espécie equipada. [Armas antes e depois](evidencia/armas-antes-depois.webp) · [Ataques de monstros](evidencia/golpes-inimigos-antes-depois.webp) · [Poderes em movimento](evidencia/poderes-em-movimento.webp) · [Visor no celular](evidencia/visor-golpes-412.webp)

O arqueiro tem 12 poses em cada uma das oito direções. Os quatro arcos variam em envergadura, pintura e perfil dos braços. O corpo e o equipamento têm arte separada, e a mão que puxa a corda determina a origem da flecha. [Comparar a puxada](evidencia/galeria-combate/arcos-puxada.png) · [Quatro arcos em campanha](evidencia/galeria-combate/arcos-na-caverna.webp) · [Galeria de armas, magias e habilidades](evidencia/galeria-combate/)

Na caverna, as 30 armas foram equipadas e testadas com caminhada, ataque leve, ataque pesado e retorno ao porte. As capturas mostram um exemplar de cada família. [Espada, adaga e machado](evidencia/galeria-combate/campanha-laminas.webp) · [Lança, martelo e pá](evidencia/galeria-combate/campanha-hastes.webp) · [Arco, cajado e varinha](evidencia/galeria-combate/campanha-distancia.webp).

## Cultivo livre e ferramentas

Na fazenda, abra **Ferramentas** com **T**. Escolha **1** enxada, **2** sementes, **3** regador, **4** adubo, **5** colheita, **6** machado, **7** pá, **8** muda, **9** cerca ou **0** capim. Use **E** na direção do personagem ou clique no alvo. No celular, toque para mirar e confirme com o botão de ação. Feche com **T** ou **Esc**.

Aproxime-se de uma clareira e procure o contorno verde. Em vermelho, a barra explica o bloqueio. A pá desfaz um sulco vazio. Os dez canteiros originais também continuam no menu.

No poço ao norte da horta, pressione **E** para escolher o cantil (uma medida de água para receitas) ou o regador (até cinco cargas). Clique no poço para caminhar até ele com a barra fechada. Com o regador equipado, mire no poço para recarregar diretamente. [Veja o abastecimento](evidencia/terreno-poco.webm).

Corte junto ao tronco para receber quatro madeiras. O toco rebrota em sete noites. Arranque-o com a pá para liberar o chão. Uma muda custa 12 de ouro e leva sete noites para crescer.

Semeie capim nas duas clareiras do pasto. Depois da expansão, estenda a cerca ao norte e semeie nos novos espaços. O capim leva duas noites para crescer ou se recuperar. Confira os [vídeos e controles](evidencia/TERRENO-LIVRE.md) e a [economia da temporada](evidencia/TEMPORADA-LIVRE.md).

## Construções e interiores

Na fazenda, abra **M → Construções** para comparar os oito projetos. O galinheiro custa 250 de ouro e 12 madeiras e leva duas noites. Reserve mais 80 para a primeira galinha e separe ração. Alimente a ave por três dias para que cresça e por mais um para o primeiro ovo. Entre no abrigo e use **E** junto à estação ou escolha o destino em **M**.

Para cozinhar em casa, contrate a cozinha por 800 de ouro e 24 madeiras e durma três noites. Use o fogão ou **M → Cozinha da casa**. A despensa amplia o baú de 24 para 48 tipos. Em partidas novas, queijo e vinho exigem as instalações próprias.

[Projetos e prazos](evidencia/FAZENDA-V2.md) · [Retorno das oito obras e diário de Semeio](evidencia/TEMPORADA.md) · [Animais em movimento](evidencia/REBANHO.md)

Os animais ficam no pasto e no terreiro das 6h às 18h e descansam no abrigo até o amanhecer. A partir das 21h dormem. Depois de criar vínculo, aproxime-se com ração antes de alimentar para ver a reação. O cuidado continua no comedouro.

Na cidade, a rotina de Renko pode ser acompanhada antes da abertura pelo lado do poço, das 8h às 9h. No armazém, a passagem lateral dá acesso ao posto de atendimento e ao estoque. [Ronda externa acelerada](evidencia/fachadas/renko-viela-dos-fundos.webp) · [Renko atrás da bancada](evidencia/fachadas/renko-balcao-e-estoque.webp).

Com PROTO_MORADORES=1, o teste de Chromium usa o botão de interação para conversar com o NPC presente, inclusive Dagna na ferraria durante sua visita. [Animações dos moradores](evidencia/cidade-animada/moradores.webp) · [Fonte e moinho](evidencia/cidade-animada/praca-moinho.webp).

Na rua e nos interiores, os moradores cedem espaço quando há piso livre. Ao clicar num morador, o protagonista se aproxima até a distância de conversa. O teste de Chromium com `PROTO_CORPOS=1` mede os apoios durante um cruzamento por teclado e uma aproximação por clique. Com `PROTO_CONTATO_CAMPO=1`, verifica o contato com uma vaca e uma investida na caverna. [Cruzamento na feira](evidencia/colisao/cruzamento-na-feira.webp) · [Comparação dos toldos](evidencia/fachadas/oclusao-toldos.webp) · [Travessia no pasto](evidencia/colisao/travessia-no-pasto.webp) · [Investida na caverna](evidencia/colisao/investida-na-caverna.webp).

A cidade inteira ocupa 2688 × 1792 pixels de mundo. As coordenadas dos saves continuam normalizadas. O protagonista, os moradores e os apoios de colisão conservam o tamanho físico. O terreno é montado em 25 setores e as 259 peças da pintura são desenhadas por profundidade. As portas têm endereço e fachada associada.

Abra **Mapa de viagem** e toque em uma peça ou selecione seu nome em **Inspecionar peças do mapa**. Desmarque **Mostrar no mapa** para ver o que fica por baixo. Essa inspeção é local ao mapa aberto. O teste de Chromium com `PROTO_COMPONENTES=1` seleciona o templo, verifica a camada isolada e captura a composição integral. [Mapa inteiro](evidencia/cidade-componentes/cidade-inteira.webp) · [Rua residencial](evidencia/cidade-componentes/rua-preservada.webp) · [Templo isolado](evidencia/cidade-componentes/templo-isolado.webp).

A circulação da praça até os 24 endereços foi verificada nos dois sentidos, com apoio de 16 × 8 px para os pés. [Três pessoas na feira](evidencia/ruas/feira-tres-lado-a-lado.webp) · [Ida e volta pelo cais da peixaria](evidencia/fachadas/peixaria-percurso-completo.webp). O teste de Chromium com `PROTO_PEIXARIA=1` compara a silhueta do protagonista antes e depois de desenhar os objetos em primeiro plano durante a caminhada.

O modo `PROTO_CIRCUITO=1` do teste de Chromium parte do portão sul e percorre as 24 soleiras, os oito pontos de interesse e a saída para a fazenda. O trecho da peixaria parte do quadro de endereços e atravessa a soleira. Os moradores continuam circulando durante o trajeto. A linha verde no mapa registra as posições do protagonista e os pontos claros marcam suas chegadas. [Mapa do percurso](evidencia/ruas/circuito-da-cidade.webp) · [Caminhada pelos bairros](evidencia/ruas/caminhada-pelos-bairros.webp).

Em tela vertical estreita, a câmera acompanha o protagonista mais de perto na cidade. Confira o [enquadramento da feira](evidencia/cidade-animada/escala-da-feira.webp), as [animações de Liora, Tibbet e Pip](evidencia/cidade-animada/moradores-na-rua.webp), o [relógio e os toldos](evidencia/cidade-animada/relogio-e-mercado.webp) e os [interiores do templo e da padaria](evidencia/fachadas/templo-e-padaria-comparacao.webp).

Nos oito festivais do calendário, a barraca azul da feira ganha um estandarte e aparece entre os destinos de **Mapa → Caminhar até**. Para experimentar o dia 7, abra **Ir direto para → Festa do Plantio**. O teste de navegador com `PROTO_FESTA=1` percorre o caminho entre o quadro de pedidos e a barraca nos dois sentidos e verifica o presente depois de recarregar. [Percurso no navegador](evidencia/cidade-animada/caminho-praca-feira.webp).

Na cidade, aproxime-se de uma porta e use **E** para abrir e **E** para atravessar. O mapa de viagem dentro da construção tem **Interior**. Ali é possível consultar a planta e mandar o personagem caminhar até uma sala pública. Os quartos particulares e as celas indicam acesso reservado. A soleira devolve o personagem ao ponto de entrada na rua. Na fazenda, entre na casa para usar a cama, ler a carta ou abrir o baú. A estufa construída dá acesso aos canteiros internos.

[Plantas dos 24 endereços](evidencia/plantas-24.webp) · [24 capturas em jogo](evidencia/casas-24.webp) · [Quatro interiores em jogo](evidencia/interiores-pilotos.webp) · [Planta de Renko no menu](evidencia/planta-renko.webp) · [Casa e estufa da fazenda](evidencia/fazenda-interiores.webp) · [Fila de correções e revisão Fable](FILA-DE-CORRECOES.md)

## Explorar os biomas da caverna

No título, abra **Ir direto para → Biomas da caverna**. Os oito biomas vão da Caverna de Pedra (1–10) ao Portão do Carcereiro (100). O Arquivo do Silêncio (101) é o epílogo. Cada destino abre diante de seu marco em uma cópia de teste.

Nos andares novos, a semente da expedição e o número do andar determinam o recorte das paredes, as fendas e os afloramentos. Cada andar recebe um marco, um baú, dois a quatro objetos quebráveis e um a três vestígios de seu bioma. Os andares já explorados em saves anteriores conservam seu piso e suas passagens.

Na **Pedra (1–10)**, siga o trilho iluminado até a descida ou explore as galerias laterais em busca de minério. No **Fúngico (11–25)**, o micélio atravessa câmaras pequenas e indica caminhos de volta pelos laços. No **Gelo (26–40)**, uma placa atravessa o lago e a margem oferece outro caminho. Ao andar pelo teclado sobre a placa, o personagem conserva brevemente o impulso quando você solta a direção. O toque percorre uma rota até o ponto escolhido. [Antes e depois da mina](evidencia/biomas/mina-comparacao.webp) · [Caminhada no celular](evidencia/biomas/mina-percurso.webp).

O roteiro de Chromium com `PROTO_MINA=1` entra na mina pela fazenda e chega à descida. Com `PROTO_FUNGOS_GELO=1`, examina os marcos dos andares 11 e 26, caminha até as escadas e verifica o save após recarregar.

Mordidas e garradas anunciam o ataque pela pose da criatura. No Wisp, as lascas de gelo se aproximam do núcleo durante o preparo. Golpes de área e saltos também desenham o alcance ou o ponto de aterrissagem no chão. O roteiro `PROTO_WISP=1` confirma a preparação e a execução sem abrir um aviso de texto. [Ataque do Wisp em tela de celular](evidencia/biomas/wisp-telegrafo.webp).

Use **E** ou toque para examinar um marco ou investigar um vestígio. Dois golpes de interação quebram os objetos menores e rendem material. O mapa **M → Pontos de interesse** permite caminhar até eles. Ao retornar, o andar restaura o relevo, os vestígios examinados e os objetos rachados ou destruídos.

O percurso de navegador com a variável de ambiente `PROTO_BIOMAS=1` abre os nove destinos, examina os marcos e quebra um geodo em tela de 412 px. [Visita aos biomas](evidencia/biomas/visita-aos-biomas.webp) · [Geodo em jogo](evidencia/biomas/geodo-em-jogo.webp).

Com `PROTO_RELEVO=1`, o roteiro abre o andar 41 nas sementes 45 e 46, caminha até um vestígio em cada uma e confere o terreno após recarregar. [Comparação das duas expedições](evidencia/biomas/comparar-sementes.webp).

A comparação entre versões do gerador C# traz plantas históricas, medidas por semente e a discussão das nove áreas com o Fable, usando o guia de Dornécia e as fontes de Vaalara. [Escala, arte e identidade de cada bioma](evidencia/revisao-fable/biomas-vaalara.md).

## O que foi verificado

Em 29/11/2026, **172 de 172 testes automatizados passaram**. O percurso do Chrome inclui menu inicial, confirmação e cancelamento de nova campanha, navegação de volta pela pausa, filtros das jornadas, abertura dos 19 clipes e controles de reprodução.

- No Chrome, a partir do título, o roteiro caminhou até o primeiro plantio, preparou a terra, plantou, regou, aceitou uma missão na cidade, vendeu um item, entrou em combate e recarregou a partida. Comparou posição, inventário, nível e snapshot da caverna salvos.
- O segundo percurso abriu estados de revisão, confirmou um final da Fonte, acessou as dez categorias, guardou uma nota e trocou o layout. As quatro cenas foram capturadas a **1280 × 800** e **412 × 780**. [Capturas e sequências animadas](evidencia/).
- Em 1280 × 800, o Chrome local registrou 90 intervalos entre callbacks de animação em cada ambiente. A mediana foi de 16,7 ms nas quatro cenas. Nas rodadas desta revisão, o percentil 95 variou entre 16,7 e 16,8 ms.
- A suíte de domínio exercita, entre outros, a safra até o pagamento, as 62 receitas, os objetivos pessoais, o romance, as festas, os 24 interiores, as marcas, o arsenal, as escolhas finais, a entrega de produção com a mochila cheia e o conflito entre duas sessões de save. O percurso automatizado dos 101 andares usa cura de bancada para isolar as regras de progressão.

Para reproduzir na raiz do repositório, execute `node --test prototipo/testes/*.test.cjs` e `node prototipo/testes/navegador.cjs`. O segundo comando usa um perfil temporário de Chromium e grava os quadros em `prototipo/evidencia/`. Para varrer os cinco grupos do visor em Chromium, use `PROTO_GOLPES=1` com o mesmo roteiro. Para reproduzir a passagem por todas as portas, defina `PROTO_CASAS=1` e rode o segundo comando em um processo separado. Em sistemas com instalação personalizada, defina `CHROME_PATH` para o executável.

## Referências e decisões de protótipo

A navegação direta, o save no navegador, as notas e a comparação de telas seguem a abordagem de Aelyndor’s King. A fazenda usa a composição aprovada do vale, a cidade recompõe a arte candidata v2 com peças independentes e os atores usam sprites do projeto. As capturas de referência vêm dos quadros 30, 150 e 540 de `Library/SessionVideo/frames`.

A economia e o combate têm parâmetros adaptados para sessões curtas de revisão. O equilíbrio de uma campanha inteira sem assistência, as janelas de animação por quadro e a fidelidade dos percursos e agendas de cada NPC dependem de playtest. A transcrição identifica fontes, adaptações e cobertura por sistema. [Consultar a matriz de funcionalidades](TRANSCRICAO_JOGO.md).
