# Entradas e interações de Cindar’s Hope

## Correções verificadas após o levantamento

- O registro de Mara e a licença de Tovin abrem no móvel correspondente. O teste de celular pagou 100 e 200 moedas, respectivamente, e retomou a cópia com o documento adquirido. A licença habilita a opção de venda na feira.
- Os pontos de conversa acompanham a posição atual dos moradores. No teste do armazém, a lista de pontos fixos ficou estável com Renko em movimento. Feira, oficinas, quadro e santuário passaram a exigir uma aproximação pelo piso livre.
- A agenda da praça conduz o jogador ao morador ou ao endereço. O banho funciona na banheira e a diária na cama de hóspedes. O teste no navegador confirmou os dois gastos e a abertura dos estoques de Gruta e Mella em seus balcões.
- O Cartório, o Arquivo e a Prisão receberam soleiras de pedra. A circulação foi revista na casa de Sylveth, no Curral, no Solar, na casa de Dagna e no armazém de Renko. O circuito percorreu os 33 destinos com moradores ativos. As 24 portas passaram pelo teste de entrada e saída. [Entradas dos anexos](degraus-dos-anexos.webp) · [Caminhada nas cinco soleiras](soleiras-circulacao.webp).

O levantamento abaixo descreve a versão anterior às correções.

Auditoria do protótipo de navegador, em 29 de novembro de 2026. O circuito contínuo atingiu as 24 fachadas, os oito pontos de interação externos e a saída para a fazenda com moradores ativos. No teste de toque em Chromium a 412 × 780, o personagem começou a cerca de 68 pixels físicos de cada destino. O primeiro toque na folha levou à abertura e o segundo levou ao interior correto nos 24 endereços, em horário permitido. O teste pelo teclado confirmou abertura, entrada e retorno pela mesma soleira nos 24 casos.

[Prancha com as 24 fachadas](fachadas-24-auditoria.webp) · [Mapa do circuito](circuito-da-cidade.webp)

## Onde intervir primeiro

1. **Restabelecer as ações dos dois móveis de documentação.** O registro de fazenda de Mara no Cartório e a licença de barraca de Tovin abrem um painel cujo único botão é “Anotar esta situação”. O roteamento de móveis reconhece o prefixo genérico de profissão antes de identificar as duas ações específicas. Conferir os efeitos de 100 e 200 moedas e o estado salvo após corrigir.
2. **Eliminar os alvos antigos dos moradores.** A lista de interações de cada interior fica em cache e recebe cópias das posições dos NPCs a cada quadro. No armazém, os alvos de Renko passaram de 2 para 64 em um segundo com o jogador parado. Isso deixa posições antigas selecionáveis e aumenta o trabalho de desenho e busca. A perda de desempenho em sessões longas não foi medida.
3. **Dar uma entrada reconhecível aos anexos e espaço às soleiras mais apertadas.** Começar por Sylveth e Curral para circulação e por Cartório, Arquivo e Prisão para leitura visual. A tabela abaixo identifica os outros endereços.
4. **Vincular atendimentos que dependem de presença ao local e ao NPC corretos.** Houve conversa com ganho de amizade à distância, troca indevida de atendente e serviços corporais executados na rua. A aba de compra injeta armas e magia no catálogo da padaria, mesmo ao escolher Mella. O calendário de festivais também funciona à distância, mas esse atalho tem cobertura explícita nos testes atuais e merece uma decisão de design separada.

## Fachada por fachada

As três folgas são o deslocamento possível do centro dos pés a partir da soleira, em pixels da pintura, para esquerda, direita e frente. A medição considera o tamanho da sola e vai até 30 pixels por direção; 30+ indica o limite da medição. A largura é a da folha desenhada na tela de 412 pixels. A interação junto à soleira tem tolerância adicional. A coluna de móveis conta os objetos que expõem uma ação própria e exclui planta, porta, moradores e avisos de privacidade.

| Endereço | Folha na tela | Folga esq. / dir. / frente | Móveis com ação | Leitura da entrada ou do atendimento |
|---|---:|---|---:|---|
| Templo da Fonte | 46,4 px | 30+ / 23 / 30+ | 1 | Porta e escadaria legíveis. |
| Câmara do conselho | 55,7 px | 30+ / 30+ / 30+ | 0 | Porta principal legível. |
| Cartório | 32,5 px | 26 / 30+ / 30+ | 2 | O alvo parece uma janela da Câmara. O móvel de registro abre um painel vazio. |
| Arquivo de Thalindra | 32,5 px | 24 / 30+ / 15 | 2 | O alvo parece uma janela lateral do templo. |
| Estalagem Panela-Funda | 39,5 px | 30+ / 30+ / 30+ | 7 | Porta legível. O balcão de Gruta permite trocar para Orlan à distância. |
| Carvalho Torto | 34,8 px | 28 / 30+ / 30+ | 0 | O alvo parece uma janela iluminada ao lado da Estalagem. |
| Ferraria | 41,8 px | 30+ / 30+ / 30+ | 3 | Porta junto à forja. |
| Laboratório de alquimia | 37,2 px | 23 / 23 / 23 | 3 | Porta legível junto à oficina. |
| Mercado coberto | 30,2 px | 30+ / 23 / 30+ | 1 | O alvo fica sob o toldo de uma banca. A transição para um edifício é inesperada. |
| Padaria | 32,5 px | 23 / 30+ / 30+ | 1 | Os dois fornos e o balcão dominam a fachada. Falta uma entrada distinguível. |
| Casa de Pip | 30,2 px | 30+ / 30+ / 25 | 0 | Porta frontal legível. |
| Casa de Tovin | 30,2 px | 30+ / 23 / 30+ | 2 | Porta frontal legível. O móvel de licença abre um painel vazio. |
| Solar | 34,8 px | 30+ / 6 / 30+ | 0 | A cerca limita a virada à direita. |
| Casa de Dagna | 30,2 px | 30+ / 30+ / 9 | 0 | Pouca profundidade para recuar da porta. |
| Curtume | 32,5 px | 30+ / 30+ / 30+ | 1 | O acesso parece um trecho cercado junto ao curral. |
| Curral da cidade | 34,8 px | 9 / 7 / 30+ | 0 | O vão é visível. Postes e cercas apertam os dois lados. |
| Peixaria | 27,9 px | 30+ / 14 / 29 | 0 | O novo cais dá espaço para virar. O interior ainda não tem ação específica de pesca. |
| Oficina | 32,5 px | 29 / 30+ / 23 | 2 | Há uma folha visível à esquerda da forja. |
| Casa de Sylveth | 34,8 px | 7 / 6 / 16 | 0 | Menor folga lateral do conjunto. Prioridade para alargar. |
| Armazém de Renko | 30,2 px | 10 / 30+ / 11 | 1 | Pouco espaço entre soleira, horta e rua no lado esquerdo. |
| Casa de Mirela | 32,5 px | 30+ / 30+ / 18 | 2 | O alvo se confunde com janela e vegetação. |
| Casa de Savra | 32,5 px | 30+ / 30+ / 30+ | 0 | O alvo parece uma janela atrás da cerca. |
| Prisão | 32,5 px | 30+ / 23 / 30+ | 0 | O alvo parece outra janela da Câmara. |
| Posto do Guardião | 41,8 px | 27 / 23 / 30+ | 0 | O posto e a estrada dividem visualmente o mesmo vão. |

Dezoito folhas têm menos de 35 pixels de largura nesse enquadramento. Em 22 dos 24 endereços, as dimensões declaradas para a folha diferem das do recorte desenhado, embora o toque central tenha acertado o endereço em todos eles.

## Oito pontos externos

Todos abriram o painel correspondente tanto por toque no mapa jogável como pela tecla de interação.

| Ponto | Comportamento observado |
|---|---|
| Feira | Uma compra debitou 10 moedas. Na loja de Mella, a padaria também ofereceu arco, machados e Eco de Anya. A compra do Blackstone Axe debitou 35 moedas. O painel também abriu através de um trecho bloqueado junto às bancas. |
| Balcão da taverna | Foi possível pagar 50 moedas, dormir e acordar no dia seguinte na rua. |
| Moradores da praça | A agenda permitiu conversar com Brumdar enquanto ele estava dentro da ferraria e concedeu amizade. |
| Oficinas e serviços | O banho cobrou 50 moedas e restaurou a energia de 15 para 100 com o personagem na rua. O ponto também abriu do outro lado de um obstáculo. |
| Quadro de pedidos | Foi possível aceitar missão. O painel também abriu sem contornar um trecho bloqueado. |
| Companheiros | Foi possível atribuir atividade a Renko. |
| Santuário | O painel abriu do outro lado de um obstáculo. A aproximação física entre os dois pontos requer cerca de 62 pixels de caminhada, apesar de o toque agir imediatamente a 25 pixels em linha reta. |
| Distritos e endereços | A escolha da peixaria iniciou a caminhada, abriu a porta na chegada e permitiu entrar e voltar. |

**Como repetir o teste das barreiras.** Na pintura de 1250 × 833, posicione os pés em (329,5; 401,8) na feira, (957; 414,8) nas oficinas, (644,3; 447,8) junto ao quadro ou (439; 240,7) no santuário. Toque no marcador. Nos quatro casos o painel abriu com zero deslocamento, embora a reta até o marcador atravesse piso bloqueado.

## Interiores, moradores e calendário

- Nos 24 interiores, a planta e a saída funcionaram. O cálculo de rota alcançou os 77 destinos públicos de cômodo. Os 25 avisos de acesso reservado responderam ao teclado.
- Dos 366 móveis e elementos de cenário inventariados, 28 têm ação própria em 13 endereços. Os 28 responderam ao teclado na posição de uso e ao toque no móvel. Em 26 apareceu uma ação ou um requisito explícito. Cartório e casa de Tovin são as duas exceções. Entre os 11 interiores sem móveis acionáveis há residências e espaços públicos. Isso não torna todo objeto decorativo um defeito.
- Na Estalagem, o catálogo de Gruta oferece também “Negociar com Orlan”. A opção muda de balcão sem aproximar o personagem do outro atendente.
- Entre 29 moradores, a combinação de agenda e expediente deixou 14 ausentes disponíveis para contato ao meio-dia e 17 às 21h. O teste de interface confirmou o caso de Brumdar. Conversas locais e o ganho correspondente também passaram no teste com Renko e Dagna.
- Os oito festivais permitem resgatar benefícios pelo calendário fora da praça. O teste no navegador também confirmou o caminho físico até a barraca e o bloqueio da repetição do prêmio após recarregar.

## Alcance da verificação

As 1.056 combinações direcionais entre os 33 destinos alcançaram a coordenada final no cálculo de navegação. A varredura das rotas conferiu 578.024 amostras de piso. O circuito no navegador percorreu os 33 destinos em sequência. Os 172 testes automatizados existentes passaram.

Os testes de móveis verificaram o alvo, a abertura e as opções do painel. As compras, receitas e conversas com condições dependentes de progresso foram exercitadas por amostragem. O levantamento de horários contou a disponibilidade no estado do jogo; o navegador foi usado para reproduzir casos específicos. A tela de celular foi emulada no Chromium.
