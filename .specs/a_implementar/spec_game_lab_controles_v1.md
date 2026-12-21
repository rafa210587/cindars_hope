# Game Lab · campanha pelos controles normais

**Etapa 1 encerrada por decisão do usuário. Autonomia completa pausada.** A [rotina de simulação](../../prototipo/testes/SIMULACOES.md#rotina-de-validação) continua em vigor. Os pedidos de continuação abaixo registram o histórico. Permanecem pendentes a vitória desde a fazenda, a evolução para materiais superiores, a comparação de classes inferidas e a campanha integral. A spec permanece aberta sem promoção.

## Academia · mundos, fabricação e percurso até o primeiro chefe

Continuação autorizada. Medir a estratégia em novas sementes, fabricar e evoluir equipamento pelas interfaces disponíveis, treinar classes ou estilos realmente acessíveis na Unity e percorrer da fazenda ao primeiro portão pelos comandos habituais. Separar arena de percurso contínuo, verificar vitória, sobrevivência e portão. Não alterar balanceamento, conceder recursos, manipular saves ou retomar a campanha completa.

### Evidência de mundos e equipamento

Em PlayMode, o treino isolado do andar 15 confirmou uma derrota do chefe por partida, portão aberto e personagem vivo. A montagem da arena começa junto à saída. O percurso começa na fazenda preparada, entra pelo Atlas e atravessa os andares em ordem na mesma semente. Somente o segundo exercício conta como vitória desde a fazenda.

| Sessão | Quadros no último treino isolado | Vida final | Acertos no chefe |
|---|---:|---:|---:|
| expedicaoFinal | 2758 | 28 | 25 |
| mundos01 | 2869 | 100 | 27 |
| mundos02 | 7009 | 57 | 39 |

As gravações iniciais dos dois mundos novos esgotaram o tempo. O treino corrige a aproximação após ataques sem dano e usa X quando E acionaria uma interação. Os registros de percurso incluem estratégias em desenvolvimento. O melhor andar de cada estilo não mede a taxa de vitória da versão atual.

**Percurso em aberto.** Em 37 tentativas não houve vitória desde a fazenda. A espada chegou cinco vezes ao andar 15 em expedicaoFinal, com a mesma vida (48) e durabilidade (55) na entrada. O personagem ainda cai sob fogo do arqueiro e ataques do grupo antes de atingir o chefe. A tentativa seguinte deve medir exposição aos disparos e acesso à cobertura no trecho entre a entrada e o primeiro corredor. A tela de morte agora encerra a tentativa mesmo quando a vida já foi restaurada durante uma ação.

Em mundos02, o jogador comprou dois minérios, fabricou uma espada, preservou a inicial e equipou a instância fabricada pelo inventário no andar 2. A produção aumenta a durabilidade total disponível. As duas espadas usam a mesma arma de ferro. A evolução para material superior permanece em aberto.

Foram preparados arco, lança, adaga, magia e espada com reserva. A árvore de treino é mantida mesmo após acabar a munição. A Unity registrou a compra de `ranged_steady_hand` e `melee_iron_grip` em partidas distintas. Os personagens continuaram como Colono. A inferência exige no mínimo seis pontos na árvore dominante, ao menos 40% do total e liderança sem empate.

Consultar [entradas e comandos](../../prototipo/testes/SIMULACOES.md#mundos-forja-e-percurso-contínuo) e [resultados por execução](../../prototipo/evidencia/game-lab/unity/academia/mundos.txt).

## Academia · expedição preparada

Continuação autorizada pelo usuário. Planejar compras e evolução do equipamento com o saldo e estoque reais, equipar e preparar magia pelos menus, avaliar prontidão e enfrentar o primeiro chefe pelos controles normais até obter vitória verificável. Preservar o exercício sem preparação e o mesmo save. Somente a montagem isolada do andar 15 usa a infraestrutura da academia. Exigir jogador vivo, dano real, evento de derrota e portão aberto, gravação, replay e novo treino. Sem campanha completa, ajustes de balanceamento ou concessões de recursos.

### Resultado da expedição

A primeira gravação vitoriosa incluiu a ida à loja na mesma execução. A volta à caverna apresentou variação na assinatura dos inimigos. A preparação agora termina com um segundo save pelo menu da fazenda. O exercício confirma o estado do equipamento após carregar essa cópia. Ver [comandos](../../prototipo/testes/SIMULACOES.md#expedição-preparada) e [registros](../../prototipo/evidencia/game-lab/unity/academia/expedicao.txt).

O jogador começou com 100 de ouro, chegou à transação com 110 e pagou 35 por uma unidade de `item_shop_armor_leather` no estoque de Brumdar. Voltou com 75, equipou a armadura com defesa 6 e manteve a espada de ferro. Preparou Cura Menor. A condição para conjurar passou a exigir distância segura e a luta final não usou cura. Não houve fabricação, concessão de itens nem modificação de atributos.

No mesmo mapa do andar 15, com a mesma assinatura inicial dos inimigos, a expedição venceu em 2758 quadros (55,16 s), com 28 de vida e 70 de durabilidade na arma. O jogador acertou 25 golpes no chefe, confirmou uma derrota do chefe e abriu o portão. Gravação, repetição e novo treino autônomo passaram na Unity. A referência anterior sem armadura e com ataques rápidos continua reproduzindo a derrota. Os exercícios combinam diferenças de preparo e tática, portanto não isolam o efeito da armadura. O orçamento do novo exercício é de 180 segundos. Aos 45 segundos ainda restavam 218 de vida ao chefe. A campanha, os outros portões e os perfis de fases permanecem fora desta validação.

## Academia · ampliação autorizada

Acrescentar cerco, corredor estreito e chefe aos exercícios isolados da Unity, com gravação, repetição e treino. Exigir evidência de ameaças por lados diferentes, saída pelo extremo oposto de passagem estreita e contato efetivo com o chefe oficial. Separar o cenário controlado de chefe da progressão de campanha. Não conceder dano, vitória, equipamento ou recompensa. Preservar regras, balanceamento e saves pessoais. Campanhas completas pausadas. Preparação de expedições e evolução de equipamentos ficam para a etapa seguinte.

### Simulações de encontros

Com a mesma partida temporária e controles normais, a primeira ameaça por lados opostos surgiu no quadro 822 a 126,9°. O jogador rompeu o cerco no quadro 1156 com 45 de vida. No corredor de largura 3 e comprimento 8, entrou em (14, 39) e saiu em (14, 31) no quadro 233 com 100 de vida. O treino autônomo repetiu ambos os resultados. Ver [registros de PlayMode](../../prototipo/evidencia/game-lab/unity/academia/encontros.txt).

O exercício de chefe monta o andar 15 perto da saída em memória. Não comprova progressão pelos andares anteriores. Os seis portões de 15 a 90 usam o mesmo ID de chefe. Só o primeiro foi exercitado. A cena não associa o registro de fases e o exercício preserva essa configuração.

Antes da correção, o corpo de `enemy_meteor_ooze_king` estava em `Default`, fora da máscara `Enemy` da espada. Em 28 ataques o chefe permaneceu com 1102 de vida. Corrigida a camada na criação do corpo, a espada de ferro acertou 32 vezes, causou 360 de dano e deixou o chefe com 742 de vida. O agente morreu no quadro 1987. O portão continuou fechado. O abate registrado foi de um inimigo comum. Essa tentativa sem preparação continua registrada como derrota.

Na primeira importação, as assinaturas dos inimigos divergiram em 20 quadros de cerco e 8 de chefe. O relógio agora alinha o início a um tick inteiro da Unity. O cerco exigiu nova gravação com as mesmas 1156 máscaras de teclas. A original permanece em `cerco-anterior.json`. O chefe manteve a gravação feita após corrigir a camada. Com as referências atuais, os sete replays passaram em PlayMode (6595 quadros). Na sessão academiaFinal, os três treinos autônomos também igualaram os estados amostrados das referências. O treino do chefe falhou na meta de vitória, como registrado no XML.

## Reprodução e academia na Unity · continuação autorizada

Campanhas completas pausadas. Preservar balanceamento e saves pessoais. Primeiro capturar uma partida em diretório temporário pelos comandos do jogo. Preservar o save, a semente, o andar e o snapshot. Carregar cópias independentes, registrar ações e resultados e identificar o primeiro desvio entre repetições. A mesma semente sozinha não comprova reprodução.

Criar exercícios curtos com controles normais, orçamento de tempo, critérios de êxito e métricas. Começar pela navegação, combate e retirada. Distinguir a repetição de comandos de uma nova decisão autônoma no mesmo cenário. Reter também tentativas malsucedidas. Não iniciar aprendizado adaptativo nem comparações de balanceamento nesta etapa.

### Validação da academia · 21/12/2026

Unity 6000.5.7f1, PlayMode, Windows, Direct3D 11. O jogador iniciou na fazenda, visitou o primeiro andar, retornou e salvou pelo menu de pausa. Em processos independentes, a academia carregou cópias temporárias do mesmo save com espada de ferro, 100 de vida, 100 de vigor, 100 de fome e 100 de ouro. A primeira comparação identificou variação na posição de patrulha dos inimigos. O início das simulações passou a usar a mesma fase do relógio de física. As gravações e os replays importados passaram com as amostras a seguir. Ver [comandos](../../prototipo/testes/SIMULACOES.md#academia-e-reprodução-na-unity) e [resultados](../../prototipo/evidencia/game-lab/unity/academia/resultados.txt).

| Exercício | Quadros conferidos | Resultado |
| --- | ---: | --- |
| Combate | 1199 | 2 ataques, 1 abate, vida 100 |
| Travessia | 193 | 10,05 unidades, vida 100 |
| Retirada | 1194 | 3 de dano e retorno à fazenda com vida 97 |
| Grupo | 633 | 2 inimigos próximos, 9 ataques, 2 abates, vida 75 |

O treino autônomo de grupo igualou a referência em duração, dano e abates. Em outro mundo, a travessia limitada a 10 quadros falhou conforme previsto. Repetir reproduziu o mesmo fracasso. Trocar a primeira máscara de teclas de 34 para 33 em uma cópia da travessia de referência alterou a posição no segundo quadro. O comparador rejeitou a sequência apesar da chegada no mesmo tempo.

Os quatro exercícios iniciais cobrem os trechos gravados a partir da reentrada na caverna. A comparação não cobre estados internos não amostrados, frames de renderização, retrocesso arbitrário, situações anteriores sem save preservado ou outra versão da Unity. A campanha contínua permanece pausada.

## Navegação e estratégia de exploração · 21/12/2026

Continuação autorizada para priorizar navegação, decisões de expedição e a campanha sem alteração de balanceamento. Manter os marcos de aceite abaixo. Ver [execuções de navegação](../../prototipo/evidencia/game-lab/unity/navegacao.txt).

- A revisita em visita1 fez o mesmo inimigo ressurgir na terceira entrada sem mudar de andar ou jornada. Ao atualizar a vida, preservar registros de inimigos derrotados que a cena já deixou de materializar. Em visita2 as duas revisitas conservaram um único registro e o inimigo permaneceu ausente.
- O agente consulta o traçado do andar, calcula o custo dos caminhos e aciona as teclas de movimento. A memória de bloqueios pertence ao andar e à jornada. Colisões, golpes, cura, desgaste e os bloqueios de chefe continuam a cargo do jogo. O acesso ao traçado interno é uma vantagem de percepção do simulador.
- Em trilha2 a expedição alcançou o andar 5 com 96 de vida e encerrou no andar 6 com 92. A última saída da fazenda teve o primeiro abate no quinto andar. A partida era independente das missões. Não conta como campanha concluída.
- Em ferreiro8 o balcão de Brumdar reconheceu a presença do ferreiro. O jogador reparou a mesma espada de 99 para 100, com débito de 1 ouro. O teclado permite selecionar a aba de equipamento, escolher a arma com R e confirmar o orçamento com Enter. A validação visual do painel continua pendente.
- Em campanha9 houve quatro entregas na mesma partida, incluindo Eco da Água. O jogador recuperou a espada de 17 para 100 por 25 de ouro. A missão O Guardião da Água ficou no quinto andar após quatro retiradas sem abates nessa etapa. A revisão seguinte prioriza a descida enquanto a profundidade está pendente, usa o caminho de volta do Atlas ao cumprir os objetivos locais e aguarda a resolução da cura mesmo se houver dano por fome.

- Em campanha10, em outro mundo, o agente voltou pelo Atlas no quinto andar, entregou Eco da Água e chegou ao décimo andar com 74 de vida. Na missão O Guardião da Água houve dois abates, três recuos e nenhuma morte. O último recuo começou com 33 de vida e o registro mostra 26 ocorrências de dano por fome até a falha na entrada da ferraria. O agente agora descansa antes das compras, leva em conta a madrugada, consulta a política da porta e espera a presença do comerciante.
- O treino de quebra reproduziu a mão vazia mesmo depois do reparo em quebra3 e quebra4. O inventário deve desfazer o vínculo da instância quebrada ao receber ItemBrokenEvent. Uma arma solta na mochila só pode ser guardada como reserva pelo agente quando já há uma arma na mão.

- Em quebra5, o vínculo foi removido na quebra, o jogador aguardou a abertura da ferraria e reparou a mesma espada de 0 para 100 por 30 de ouro. Voltou a equipá-la com armadura de couro e saldo de 45. A regressão complementar em EditMode passou nos 133 casos selecionados.

### Campanhas contínuas e limite atual

Cada execução usa um mundo novo. Mudaram tanto as estratégias quanto as sementes. As diferenças entre as partidas não medem o efeito isolado de uma mudança.

| Partida | Entregas | Maior andar | Limite observado |
| --- | --- | --- | --- |
| campanha11 | 4 | 6 | Três retornos sem progresso no Guardião da Água |
| campanha13 | 2 | — | O caminho até o Arquivo foi perdido depois da conversa com Maelor |
| campanha14 | 3 | 3 | A tentativa de dormir ativou a entrada da caverna |
| campanha15 | 4 | 8 | Dois abates na missão, sete recuos |
| campanha16 | 4 | 8 | Três abates, profundidade insuficiente |
| campanha17 | 7 | 11 | Ato 1 entregue e primeira missão do Ato 2 entregue. A rota para Vaelrion parou junto a WallTile_17_52 com 80 de vida |
| campanha18 | 4 | 8 | Quatro retomadas da rota. Seis retiradas sem abates na missão O Guardião da Água. As três últimas não fizeram progresso |

O agente preserva rotas para portas fixas e tenta outra aproximação se a malha do Atlas não alcançar o destino. Confere a cama em foco antes de usar E. A busca na caverna atribui custos aos locais de dano, evita repetir passos bloqueados e volta a planejar após se afastar do obstáculo. Espaço em movimento passa pelo controlador de avanço rápido. Em campanha17 houve deslocamento de 3,95 unidades. Em campanha18 os quatro registros após Espaço mostraram distância zero.

Continua pendente atravessar grupos que cercam o jogador perto da entrada. A rota do andar 11 não foi repetida no mesmo mundo. Sem validação do restante do Ato 2, dos Atos 3 e 4, da escolha na Fonte ou da recarga final pelos controles em uma única partida. Sem confirmação de corrida. Não usar estas tentativas para ajustar o balanceamento.

## Continuação autorizada em 21/12/2026

Melhorar inteligência tática, preparação das expedições e reposição de equipamento com o ouro, lojas, mochila, entradas e regras reais da campanha. Conferir as compras e a proteção efetivamente equipada. Manter balanceamento e critérios de vitória.

### Critérios de prontidão

1. Preparação e recuperação. Registrar o saldo e o estoque em cada compra, conferir a instância equipada, guardar a reserva no baú e recuperá-la depois de duas derrotas sem resgate. Distinguir derrota, retirada, falha de rota e tempo esgotado.
2. Campanha pelos controles. Partir do título, atravessar os quatro atos na mesma partida, confirmar as 21 entregas, as quatro vitórias finais e o estado do mundo antes e depois da recarga. Uma partida interrompida contribui com evidência só até o último marco observado.
3. Comparação de perfis. Repetir a jornada com classes e personalidades em vários mundos. Preservar os resultados incompletos e registrar versão, perfil, mundo, tempo, andar, mortes, retiradas, consumo e causa da parada. Antes de atribuir diferenças ao balanceamento, separar dificuldades da estratégia, falhas de execução e variação entre mundos. A identificação atual da jornada não permite repetir o mapa por si só.

Resultados de 21/12 em [expedições](../../prototipo/evidencia/game-lab/unity/expedicoes.txt). Em forja2 o jogador comprou duas unidades distintas e vestiu o couro mantendo a arma original. Em reserva3 o agente deixou a segunda espada no baú, sofreu duas derrotas e equipou a mesma reserva sem ouro. Em couro1 a guarda foi ativada e as três retiradas foram registradas como derrotas pela mensagem final antiga. O contador atual registra cada desfecho separadamente. Falta validar o ciclo completo em campanha.

Pedido aprovado em 20/12/2026. Em Assets/_Game/Tests/PlayMode/Composition, criar cenário estrito separado do híbrido, documentação e evidência. Priorizar exploração física, combate, equipamento e recursos, NPCs, recuperação e repetição por perfis, nesta ordem. Somente controles expostos ao jogador, com progressão observada no jogo. Sem teleporte, presets, alteração de atributos, atalhos de serviço ou eventos sintéticos de progresso. Usar save temporário, partida nova, relógio normal. Preservar regras e balanceamento.

Aceite integrado em PlayMode com evidência da rota, encontros e bloqueios. Campanha completa exige as 21 missões, final efetivo e recarga em uma partida sem atalhos. Reportar separadamente os marcos demonstrados e os ausentes.

Para os controles IMGUI, compartilhar o leitor IPlayerKeyReader já usado pelo movimento e combate em menus que leem diretamente as teclas. Preservar o fallback padrão e as condições de interação. A entrada de campanha reutiliza o controlador do título. Nenhuma alteração de conteúdo, economia ou progressão para viabilizar o teste.

### Limite observado em 21/12

Em campanha8, o jogador entregou três missões e parou na expedição de Eco da Água com oito inimigos derrotados, cinco retiradas, nenhuma morte e três retornos consecutivos sem ultrapassar o segundo andar. Essa rodada antecede os desvios pelo teclado e a verificação de durabilidade.

Em desvio1 o jogador alcançou o andar 4 em uma partida independente. A espada quebrou e a estratégia ainda contava o item quebrado como disponível. Em duracao2 a quebra no andar 3 provocou uma retirada com 85 de vida. A estrada da cidade permitiu chegar ao baú, retirar a reserva e equipá-la. Houve 32 inimigos derrotados, seis retiradas e nenhuma morte. A meta de alcançar o andar 5 falhou por três retornos sem superar o andar 3. O log confirma a guarda. Falta confirmação da corrida em combate e do efeito das novas estratégias em campanha contínua.

## Histórico anterior à correção da espada e dos diálogos

Comandos e filtros em prototipo/testes/SIMULACOES.md. Extratos do log e resultados em prototipo/evidencia/game-lab/unity/controles.txt. Unity 6000.5.7f1, Windows, Direct3D 11, partidas novas. O áudio fica em zero durante cada cenário e o teardown restaura o volume anterior.

- FightAndDescend cumpriu a meta inicial no mundo de controles5. Seis inimigos derrotados, 16 ataques confirmados, segundo andar com 36 HP. A derrota foi observada em outras partidas e o botão de despertar trouxe o personagem de volta à fazenda. A interface de recuperação também aceita Enter quando o jogador já está diante dos pertences e o painel está aberto.
- MeetCorvus reproduziu a cama sem relógio em templo2. O serviço persistente de condições passou a religar os relógios ausentes ao carregar a cena, com desligamento da assinatura ao desativar. Em templo4 o dia mudou, o agente aguardou a disponibilidade de Corvus e a conversa deixou mq_act1_00 em ReadyToComplete. QuestLogPanelController oferece entrega somente para CivicQuests e a lista de Corvus em TownScene não inclui a missão inicial.
- O jogo híbrido e as remessas passaram novamente em hibridoSom. O híbrido usa serviços de domínio para entregar missões e não conta como vitória pelos controles.

Continua em implementação. Falta uma rota de entrega acessível ao jogador, a campanha contínua até o final com recarga, cobertura de perfis, munição e consumíveis. Nenhuma promoção da spec ou conclusão sobre balanceamento.

Na rodada cavernaSom houve três derrotas e duas recuperações confirmadas pelo jogo. A mão direita permaneceu vazia. CampaignStartingLoadout equipa InitialRightHandItemId como ID simples e os quatro StartingItems de VaalaraCampaignStart não incluem a espada. CaveDeathResolver.MoveEquipmentToCorpse ignora equipamento sem instância. A correção de inventário inicial e a compatibilidade dos saves ficam pendentes. O áudio voltou ao volume anterior inclusive na falha.

## Extensão aprovada pelo usuário em 20/12/2026

Corrigir a existência física da espada inicial e as entregas de campanha nos diálogos dos NPCs. Integrar na Unity os encontros e o final ausentes, preservando atributos, custos, tabelas e dificuldade. Permitir o primeiro diálogo com Nymirian no andar 60 com os pré-requisitos da missão cumpridos. Preservar os demais bloqueios e a progressão pelo jogo. Validar pelos controles normais, sem concessão de itens, flags ou vitórias pelo agente. O aceite completo continua exigindo todas as missões, final e recarga.

## Validação parcial da extensão

Em andamento. Ver [cenários e comandos](../../prototipo/testes/SIMULACOES.md) e [evidência de partidas independentes](../../prototipo/evidencia/game-lab/unity/campanha-controles.txt).

- Partida nova equipa a espada por instância. A mesma unidade voltou após uma morte com recuperação e sobreviveu à recarga no cenário de persistência. Saves antigos sem instância ficam sem migração. Nova morte antes do resgate pode deixar o jogador sem a arma anterior.
- Corvus recebeu a entrega inicial pelo diálogo. A campanha contínua também entregou as duas missões seguintes. Os cenários separados confirmaram conversa com Maelor, mineração com retorno e recarga pelo menu de pausa.
- A jornada historia6 sofreu quatro derrotas no segundo andar. A exploração cura2 chegou ao quarto em outra partida. Os limites de uma partida não representam a dificuldade média.
- Em historia7 o jogador voltou a entregar três missões e perdeu as tentativas no primeiro andar. Em recuo1 recuperou a espada nos andares 1 e 3 e chegou ao 4 com 82 de vida. Em recuo3, com pausa na marcha para conjurar, morreu três vezes no primeiro andar. Uma segunda morte antes de alcançar os pertences deixou o jogador desarmado. O agente ainda precisa saber repor a arma perdida e sobreviver a grupos que impedem o resgate.
- A compilação de recuo2 travou no Bee antes da partida. A repetição recuo3 executou em processo novo. Em hibridoFinal os dois cenários passaram, incluindo as 21 entregas e a recarga do final via simulação de domínio. Essa rodada não atende ao aceite pelos controles.
- Integrados os encontros de Vaelrion e Nymirian, a saída do andar 100, a sequência de guardiões e a escolha da Fonte. Faltam evidência de acesso, vitória e recarga do epílogo pelos controles. Os 80 casos de progressão em EditMode passaram em endgate1.
- Os dois visitantes usam temporariamente o sprite de viajante. Faltam revisão na câmera jogável e validação dos encontros finais com comportamento e apresentação específicos. Sem conclusão de balanceamento ou cobertura de todas as classes e perfis.
