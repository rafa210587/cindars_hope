# Refinamento · Amizade, romance, casa e família em Vaalara

> Estado — proposta para revisão do jogador. Inclui spoilers até o 101. Nenhuma cena nova deste documento está implementada ou aprovada como cânone.
>
> Escopo — protótipo web. Complementa [vida social e calendário](ref_vida_social_estacoes_vaalara.md) e [pedidos dos moradores](ref_missoes_moradores_e_eventos_v1.md).

**Objetivo.** Que o jogador reconheça a história que construiu com alguém pelo que essa pessoa faz quando volta a encontrá-lo. Uma amizade profunda merece seu próprio desfecho. Um casamento pode mudar a divisão do café da manhã sem tirar a pessoa do trabalho. A campanha precisa continuar possível sem nenhum dos dois.

## Base e decisões de partida

- [ENREDO](../../design/lore/ENREDO.md), especialmente as duas frentes do resgate, os segredos dos 28, a tigela de Maelor e as fitas. As pistas classificadas como novas continuam propostas. Uma cena abaixo que dependa delas só ocorre depois da revelação correspondente.
- [Direção social, seções 7 e 11–13](../../design/gameplay/social/SOCIAL_RELATIONSHIP_ROMANCE_DIRECTION.md). Onze adultos elegíveis. Mirela e Nimble, Gruta e Orlan, Mara e Tovin preservam os próprios casais. Pip é criança. Nymirian está fora deste elenco, à espera de conciliação do catálogo.
- [As chaves da casa de Pip](../../design/lore/AS_CHAVES_DA_CASA_DE_PIP.md) define o papel do tio e o cotidiano. [A última mentira de Liora](../../design/lore/A_ULTIMA_MENTIRA_DE_LIORA.md) discute uma morte fixa. Seguir o ENREDO vigente, que permite desfechos diferentes. Não prometer uma morte fixa nem uma ressurreição por casamento.
- Hoje [aldeia.js](../../../prototipo/aldeia.js) usa `deepen` para avançar após três conversas, um presente e outros requisitos. [Dimensões sociais](../../../prototipo/dimensoes-sociais.js) já guarda mágoas, falas ouvidas e atração correspondida. [Convites](../../../prototipo/convites-moradores.js) já reservam um compromisso pessoal. Manter esses registros. Substituir, em futura spec, o avanço automático de namoro por uma conversa e uma decisão explícita. Pontos podem graduar a familiaridade da fala. Sozinhos não contam uma experiência.
- [Ritmo](../../../prototipo/ritmo-campanha.js) separa os marcos 20, 50, 75 e 95 por pelo menos 28 dias. O final fica em 100–101. Verificar o acontecimento de fato registrado e quem o presenciou. O andar, a estação ou a fase ampla não comprovam uma revelação privada.

## A · Amizade e confiança

**A01.** Cada arco começa numa atividade já existente. A pessoa propõe algo que pode recusar, guardar para si ou pedir de volta. Uma escolha modifica um gesto posterior que o jogador consegue observar. Os 28 arcos podem atravessar vários anos. As cenas não vencem no fim do primeiro ano.

**A02.** Conversa cotidiana aproveita o turno. Confidência depende de experiência comum ou autorização da pessoa envolvida. Reparação depende de dano real. Uma recusa gentil, um turno perdido por conflito do jogo ou a ausência em um evento opcional não criam dívida. Não exigir uma visita aleatória antes de toda cena. Uma descoberta só entra no diário após uma fala ou ação vista.

**A03.** As linhas abaixo são propostas de continuação das missões existentes. O primeiro momento é a condição de entrada. A última coluna é o que torna a decisão perceptível.

| Morador | Momento e escolha | O que muda depois |
|---|---|---|
| Pip | Ao encontrar o escaninho vazio, oferecer companhia ou esperar do lado de fora. | Da próxima vez ele pede a mão ou entrega a mochila para guardar. Só toca no assunto de Nela após saber a verdade. |
| Gruta | Depois da conversa com Pip, perguntar se quer ensaiar uma resposta ou falar com ele sozinha. | Ela chama o jogador para a mesa ou põe dois pratos e fecha a porta. O menino decide se fica. |
| Orlan | Ao consultar o livro de Iria, oferecer uma cópia das lacunas ou devolver o original sem transcrever. | Na leitura pública, ele preserva os vazios. A cópia, se autorizada, fica acessível ao jogador. |
| Nimble | No inverno, oferecer ajuda com a tábua da casa de Pip ou deixar que faça o serviço em silêncio. | Na próxima visita há duas marcas de serra ou só uma. Ele pede licença antes de mostrar por que a tábua cresceu. |
| Mirela | Quando o forro de uma roupa precisar de reparo, perguntar antes de ler um nome ou apenas segurar a linha. | Ela deixa o dono mostrar a costura ou cobre os nomes. Ninguém ganha uma lista de benfeitores pelo diário. |
| Hess | Depois do pedido da correia, esperar o agradecimento na porta ou perguntar se pode acompanhar. | Ele deixa um banco ao lado ou entrega a peça na soleira. Só chama Liora para ajustar a correia se ela estiver presente. |
| Eiran | Após perceber as pegadas no estábulo, oferecer a Savra uma descrição ou, com permissão, acompanhá-la até o animal. | Eiran ensina a reconhecer dor pelo passo ou conduz a próxima visita junto. O esconderijo continua privado. |
| Savra | Ao ver o relatório alterado, ajudar a contar casos por rua ou oferecer o próprio depoimento. | Ela usa o mapa ou pede nova autorização antes de citar o nome. A investigação principal permanece acessível. |
| Brumdar | Depois de descobrir as iniciais sob o cabo, perguntar à aprendiz como quer o crédito antes de sugerir uma placa. | A marca que ela autorizou aparece na bancada ou fica na ferramenta. Dagna respeita a decisão ao devolver o martelo. |
| Dagna | Depois de conhecer a troca de turno, acompanhar a inspeção ou conferir as contas com ela. | Ela ensina a escutar uma escora ou mostra qual reparo pagou. A cidade não recebe uma confissão inventada. |
| Hund | Depois de ele falar de Bento, perguntar o que pode contar a Pip ou oferecer-se para ficar junto. | Hund escolhe as palavras e o jogador pode testemunhar. A pergunta de Pip não é respondida pelo jogador em nome do guarda. |
| Gurd | Ao treinar a abertura de uma passagem, dar o sinal de parada ou deixar Hund fazê-lo. | Na próxima prática, ele espera o sinal combinado. A peça de bonecos só entra após as permissões da família. |
| Alaric | Após descobrir a situação da patente de Pip, ajudar a pedir uma retificação ou acompanhá-lo à inspeção. | Ele assume a assinatura. Pip continua podendo entregar cartas e decide se quer usar o distintivo. |
| Sylveth | Num envelope de sementes, pedir licença para anotar a procedência ou plantar sem perguntar. | No Plantio seguinte ela traz a etiqueta autorizada ou pede para reconhecer o broto pelo toque. |
| Tibbet | Quando ele confiar a chave, perguntar onde pôr as flores ou deixar que faça a visita sozinho. | Se a confiança foi quebrada, ele mantém a chave e aceita flores no portão. Nenhuma menção pública à lua escondida. |
| Corvus | Após a denúncia, ouvir os nomes com Mara ou pedir que a família seja consultada em particular. | Ele espera do lado de fora da casa até receber permissão. A água da comunidade continua disponível. |
| Velorin | Depois de a ata ser conhecida, pedir que explique o voto ou ceder a vez a quem morava no ramal. | Na sessão seguinte, o primeiro lugar do banco está reservado para quem ficou sem voz. |
| Zrix | Diante do trecho apagado, pedir um caminho seguro de volta ou discutir quem pode consultar a rota. | O mapa público preserva o vazio. Zrix entrega indicações privadas se houver autorização. |
| Sael | Ao crepúsculo, esperar junto à pedra ou deixar o pescador sozinho. | Ele reparte a leitura da maré ou deixa uma marca no cais. A origem dele não é revelada por dedução. |
| Ozzra | Ao descobrir a origem da amostra, oferecer ajuda para retificar o caderno ou acompanhar a devolução. | Ela lê a correção para o jogador ou mostra o recibo. O templo só comenta o que presenciou. |
| Mella | Na manhã de uma fornada dupla, ajudar a embalar ou fazer a entrega sem perguntar por quê. | Ela separa um pão para dividir ou deixa o cesto no balcão. Não fixar a data da perda do marido. |
| Renko | Após identificar quem pagou a próxima fornada, combinar recibo anônimo ou pedir permissão para agradecer. | O apelido permanece no livro. Só há agradecimento público se ele permitir. |
| Yael | Depois da confissão, acompanhar uma visita ou esperar que cada família responda por escrito. | A Câmara recebe somente o que foi autorizado. Uma família pode aceitar a conversa e recusar a divulgação. |
| Mara | Após ouvir Lina, acompanhar Mara à horta ou oferecer-se para guardar o papel até ela querer reler. | Ela entrega ao jogador uma estaca ou pede o papel de volta. Nenhuma reprodução da voz ocorre por iniciativa alheia. |
| Tovin | Após o testemunho, ajudar a separar o relato dos prontuários ou revisar com ele uma via sem nomes. | Mara recebe um depoimento utilizável. Se houve exposição, ele exige uma retificação antes de confiar outra pasta. |
| Thalindra | Após o livro ser aberto, aceitar receber uma cópia autorizada ou pedir outra pessoa na sala. | Ela volta com a testemunha combinada. Gruta conserva o direito de recusar uma visita mesmo se o jogador perdoou. |
| Liora | Antes da crise, acompanhar a música do peixe ou guardar o ritmo batendo na mesa até Orlan interromper o último verso. | Se a história foi compartilhada, o jogador estranha o final perfeito e pode repetir o ritmo que ouviu. As assinaturas de Mara mantêm a alternativa no 101. |
| Maelor | Após o registro da travessia e a tigela na soleira, abrir a mesa a Sael e Yael. Pip só participa se estiver presente. | Maelor conta uma história de Cindar sem morte. A amizade pode terminar a noite plenamente ali. |

**A04 · Cena piloto de reparação.** Se o jogador expôs a confidência de Tibbet, a entrega seguinte acontece no portão. Ele diz “Pode deixar as flores. A chave fica comigo.” O jogador pode ouvir, oferecer-se para corrigir a história com quem a ouviu ou ir embora. A correção só ocorre se Tibbet escolher o destinatário. Na próxima visita ele pode voltar a abrir o portão sem entregar a chave. Preservar o fato passado e o limite atual em registros distintos. Reduzir ressentimento não equivale a devolver permissão. Se não houve traição, pular todo esse trecho.

## B · Interesse e namoro

**B01 · Quem dá o próximo passo.** Depois da experiência de amizade, um convite a sós pode continuar como amizade. Antes de um gesto romântico, quem toma a iniciativa pergunta pelo encontro explicitamente. O outro aceita, pede tempo ou prefere amizade. Um sim vale para aquele encontro. Em outra ocasião, ambos decidem se querem namorar. Conservar requisitos individuais da cadeia pessoal para assumir compromisso. Presentes e repetições de conversa não respondem por ninguém.

**B02 · Limites.** Quem pediu tempo pode retomar o assunto quando quiser. Quem disse não é a única pessoa que pode voltar a manifestar interesse, por decisão própria. Se foi o jogador, há uma fala discreta em particular. Se foi o morador, só uma nova cena escrita por iniciativa dele pode reabrir o assunto, sem garantia. Tirar a ação de insistir. Uma negativa definitiva encerra essa possibilidade. Nem aniversário nem virada de ato apagam o limite. Confidências, missões e finais de amizade seguem disponíveis.

**B03 · Onze convites possíveis.** A última coluna só entra se houver acordo de vida em comum. Um detalhe íntimo só pode ser recordado por quem o viveu. Se o exemplo usa um segredo, aguardar a descoberta de A03.

| Pessoa | Quando o interesse aparece | O que precisa ser combinado | Um costume em casa |
|---|---|---|---|
| Sylveth | Ao separar dois envelopes misturados, guarda um vazio e pergunta o que os dois plantariam juntos. | Deixar a primeira tentativa fracassar em paz ou pedir ajuda. Ela escolhe se conta a história do envelope antigo. | Anotam a primeira falha da estação no verso do pacote. |
| Ozzra | Depois de medir a maré, deixa o caderno fechado e convida para ver a água baixar. | Pergunta antes de anotar uma experiência pessoal. O jogador pode pedir que uma noite fique fora do caderno. | Vira o vidro de amostras de boca para baixo para avisar que terminou o expediente. |
| Zrix | Devolve o mapa com uma estrada apagada e convida para percorrê-la juntos. | Aceitar ir sem registrar o caminho ou escolher um ponto público. | Guarda no mapa da casa apenas os trechos que os dois autorizam. |
| Yael | Depois de devolver um depoimento, oferece uma caminhada sem perguntas. | O jogador escolhe o que pode ser repetido. A confiança das outras testemunhas exige autorização delas. | Na volta do turno noturno, deixa duas xícaras ou uma, conforme o combinado. |
| Thalindra | Pede companhia depois de admitir a montagem dos três ensaios, mesmo que a conversa seja difícil. | Perdoá-la em particular não autoriza tocar a música. Gruta pode continuar recusando. | Antes de registrar uma voz em casa, pergunta e espera resposta. |
| Dagna | Propõe um encontro na saída da mina depois que a colega a rende. | Se faltar cobertura, escolher outro dia sem cobrar que abandone o turno. | Deixa as botas do lado de fora e marca na porta o próximo turno livre. |
| Alaric | Depois do julgamento de brincadeira, pergunta se pode voltar sem a farda para dividir a torta. | Decidir se jantam tarde ou se cada um come no seu horário. | Quem chega antes embrulha uma fatia para o outro. |
| Eiran | Quando o animal ferido aceita ficar sozinho, oferece companhia na volta. | Manter o abrigo reservado. O encontro pode acontecer longe dos animais. | Deixa a lamparina baixa na noite em que há filhote dormindo. |
| Liora | Ao propor ir ao cais, representa em silêncio o fim da história do assado e pergunta se aquilo pode ser um encontro. | O jogador pode preferir ouvir o ensaio como amigo. A canção continua inteira. | Duas batidas da colher avisam que o ensaio vai começar. À noite, ela faz mímica para deixar a casa dormir. |
| Savra | Depois de uma ronda na chuva, propõe acampar sob o teto da varanda. | Pergunta se o cheiro das folhas incomoda e se a pessoa quer companhia ou descanso. | Pendura as folhas perto da janela escolhida pelos dois. |
| Maelor | Só depois de sq_maelor_3, na fase tardia e com interesse mútuo, pergunta na varanda se o jogador vai estar em casa amanhã. | É possível ficar à mesa com os amigos. A primeira visita à luz do dia é uma exceção escolhida por ele. | Pede licença para riscar alturas no batente. A lembrança de Lina pertence a Dário e não serve como prova do casal. |

**B04 · Uma cena com três saídas.** Depois do assado, Liora faz uma reverência para o peixe imaginário. “Se eu te convidar pro cais, você vai querer ouvir o resto da história ou vai querer sair comigo?”

- “Quero ouvir o resto.” No cais ela entrega ao jogador o papel do peixe. Na taverna, Gruta pergunta se o peixe aprendeu a falar. A canção pode vir pela amizade.
- “Quero sair com você.” Ela larga o peixe imaginário no banco. “Então esse aqui fica.” No encontro seguinte ela pergunta se querem repetir. Namoro continua por decidir.
- “Hoje eu só quero ir pra casa.” Ela se despede. Quando se reencontram, faz o gesto do peixe com a mão. Não reservar o cais nem repetir a pergunta automaticamente.

## C · Compromisso, casamento e convivência

**C01 · Acordo.** Qualquer um pode propor conversar em particular sobre futuro, horários, privacidade e moradia. Namorar sem casar é um percurso completo. Se houver outros parceiros, verificar separadamente se cada pessoa aceita a configuração antes de mudar o vínculo. Aceitar uma relação aberta não cria atração entre os demais. Uma recusa mantém os acordos existentes. O protótipo limita a dois parceiros do protagonista. A direção prevê até três no total. Preservar o limite atual até validar compatibilidade e saves. Esse número não se aplica a filhos nem padrinhos.

**C02 · Pedido e data.** Retomar um objeto de B03 em vez de exigir uma compra rara. O casal pode propor uma data, deixar para depois ou desistir. Só reservar o horário escolhido após confirmar disponibilidade, turno e alternativa em caso de festa. Oferecer a próxima janela compatível ou uma lua futura. Alihana no dia 7, Senya no 14, Nyx no 21 e Convergência no 28 são opções de ambientação. Nenhuma concede vantagem. Uma celebração simples e privada sempre deve ser possível.

**C03 · Primeiro casamento proposto.** Gruta traz caldo e assado. Na praça Liora ergue a colher. O jogador pode bater duas vezes, se tiver aprendido o gesto, ou pedir que guardem a última estrofe para a cozinha. Na manhã seguinte o banco mudou de lugar para abrir passagem. Ela pergunta “Daqui te acordo?” e experimenta a primeira nota. A escolha muda onde ensaia. Se Gruta não puder ir, deixar o jantar a cargo do casal. Recordar o verso realmente tocado, com as testemunhas presentes.

**C04 · Morar junto.** Combinar noites em casa, espaço de trabalho e permanência da residência anterior antes de mudar a rotina. Preservar os turnos, os amigos e pelo menos uma forma de acesso a cada serviço essencial. Se não houver cobertura, mover a cena opcional. Ajuda doméstica cabe num orçamento comum, inclusive com vários parceiros. Manter um acompanhante de caverna por expedição. Nenhum voto dá imunidade à Fonte.

**C05 · Separação.** Qualquer pessoa pode encerrar o namoro ou casamento sem veto. Conversar sobre devolução das chaves, retirada de pertences, cuidado dos filhos e novos horários. Garantir acesso ao inventário, aos serviços e às missões individuais. Encerrar reservas românticas futuras. Manter lembranças compartilhadas, limites pessoais e paternidade. A primeira festa depois da separação usa a distância combinada, sem reconciliação automática ou punição coletiva.

## D · Família, perdas e retorno

**D01 · Filhos são opcionais.** A conversa sobre cuidar de uma criança acontece em casa, com espaço para sim, depois ou não. Só retomar a pedido de quem pediu tempo. Definir responsáveis, descanso e turnos antes de confirmar. Manter a possibilidade de vida a dois sem filhos e de uma rede de cuidado entre amigos. Não impor gravidez, contagem regressiva, gênero ou bônus exclusivo de campanha. A forma de chegada da criança ainda precisa de decisão de design.

**D02 · A outra ponta.** Na primeira ida à praça com a criança, Mirela traz a fita e Gruta pergunta quem segura a outra ponta. Pip, se presente, estende a mão. Pode segurar enquanto pensam. É o tio. Em outro dia, leva envelopes já pagos para que a criança possa escrever de volta. Se estiver ausente, a família pode guardar a fita e voltar depois. Não inventar uma lembrança dele para quem nunca o viu.

Cada criança pode ter um padrinho ou madrinha. Responsáveis combinam o convite, ouvem a criança quando ela puder opinar e o convidado pode recusar. Quem já responde pela criança participa como responsável. A família escolhe uma ajuda por estação entre as fitas aceitas. Visitas continuam livres. Registrar a escolha por família e estação para não duplicar recursos ao recarregar ou mudar de casa.

| Convite | Como a criança percebe a ajuda | Limite |
|---|---|---|
| Corvus | Depois de uma noite fora, há muitas pegadas junto aos canais. | A escala usa a ração disponível. Após a denúncia, Hund guarda a chave da porteira. A família decide acesso à casa e nova cerimônia. A água e a escala continuam pela comunidade. |
| Sylveth | Guarda parte da primeira colheita em saquinhos. | Uma devolução parcial por variedade na estação. |
| Eiran | Mostra como esperar que o filhote se aproxime. | Cuida dos mais jovens. |
| Gruta | Traz a panela de domingo e pergunta quem volta tarde. | Uma entrega semanal. |
| Hund | Percorre a cerca com a criança quando a tempestade já passou. | Reparo associado à tempestade, antes de soltar os animais. |
| Mella | Ensina a separar o cereal do pão dos próximos dias. | Usa a reserva autorizada. |
| Tibbet | No aniversário, propõe plantar uma roseira e levar a outra a alguém sem visitas. | A lua da avó só aparece depois da revelação. Recolhe sementes das flores que terminam de florir. |

**D03 · Crise no 95.** Savra descreve o risco de cada pessoa antes de autorizar a descarga. Permitir voltar aos preparativos. O tempo passado na fazenda não mata ninguém. A equipe pode conhecer o trabalho mesmo sem intimidade com o protagonista.

- **Válvula.** Mapa de Bento, horas nos envelopes de Nela, marés de Sael e roda consertada. Se faltarem pistas particulares, Hund e Sael reconstroem a rota. Hund opera a roda e Savra cuida de Pip. Se o jogador conhece os envelopes, reconhece a letra durante a explicação.
- **Arquivo.** Interromper a proposta de Vaelrion de reunir as vozes. Os originais de Thalindra permitem separá-las. Uma memória presenciada em casa ou um amigo identifica a voz. Se Thalindra estiver em risco, Mara abre o arquivo com outra testemunha. Não exigir confiança pessoal na pesquisadora.
- **Duas frentes.** Conferir que ninguém está escalado nos dois lugares. Ambas preparadas permitem salvar os dois. Uma frente desprotegida põe aquela pessoa em risco. Se faltarem ambas, Savra nomeia os dois riscos antes da decisão. Sem parceiro exposto, resolver Pip e a ameaça pública, sem fabricar cônjuge ou filho. Não escolher automaticamente um parceiro pelo maior valor de afinidade.

**D04 · Ausências.** Quem volta encontra a consequência do que aconteceu. Se ambos vivem, Pip pode reclamar da sopa de recuperação. Se só Pip morre, Hund traz a mochila. Se só o parceiro morre, Pip organiza refeições e noites no sofá. Se ambos morrem, combinar a entrega de Hund e o costume interrompido sem convocar Pip. Para Alaric, a fatia ainda embrulhada. Para Liora, Gruta fecha cedo e assume o segundo verso em Selar. No 101 preservar a pista das onze assinaturas de Mara e o desenho de Iria mesmo sem a canção. Distinguir ausência temporária de morte confirmada.

**D05 · Fonte.** Preservar [o retorno atual](../../../prototipo/retorno-fonte.js). A primeira interação é com uma testemunha entre Pip, Savra, Hund e Maelor. Aplicar presença, sobrevivência e fase antes do sorteio, evitar repetição quando houver alternativa e guardar a escolha por retorno. Se todos estiverem indisponíveis, propor um vestígio na borda da Fonte com a pista mínima da fase e adiar a conversa. Nunca bloquear a saída. Só depois cabe uma visita em casa. Ninguém comenta uma resposta que o jogo não registrou.

## Agenda e apresentação

**E01 · Liberar o horário.** Só um compromisso pessoal aceito por vez. Recusar libera a vaga sem custo. Adiar libera a vaga original e permite uma remarcação. Se ela também cair, retirar a reserva automaticamente. Um assunto duradouro vira um recado discreto no local de origem. Uma tarefa urgente pode ser concluída pelo morador e deixar outra interação. Exemplo proposto para Dagna, que já fez a inspeção quando o jogador chega e agora oferece mostrar a escora trocada. Não marcar presença, conceder prêmio nem registrar recusa. Um recado conserva o mesmo identificador e não gera um novo convite a cada leitura.

**E02 · Conflitos locais.** Conservar o espaçamento dos convites espontâneos de quatro dias e o intervalo de 28 para o mesmo morador. Não agendar a retomada de recado por cima de compromisso aceito. Casamento ocupa a data confirmada, sem impedir outros encontros até lá. Fonte interrompe o instante do retorno. Luto afeta os próximos, com sinal público discreto quando a notícia circulou. Cobrir serviço essencial por escala conhecida ou manter entrega no balcão e adiar a cena. Nunca substituir uma confidência por um funcionário. Evento anual permanece no calendário. Se Zrix faz aniversário no Festival das Luas, um cumprimento durante a festa conta uma vez e o encontro particular pode ficar para outro dia.

**E03 · O que aparece na tela.** Retrato, fala curta e respostas diretas. Sem listas suspensas, seções expansíveis ou barras que revelem atração oculta. Um recado aparece junto ao retrato no diário só depois de recebido. Mostrar o que foi dito sem antecipar a consequência. Exemplo para Tibbet, “Hoje deixei as flores no portão.” Não mostrar uma tarefa de recuperar a chave.

## Debate e decisões editoriais

Duas rodadas pelo agy CLI, com Gemini 4 Neon High e Claude Opus 5.5 High. A sessão do Claude CLI estava expirada. Na segunda rodada cada modelo recebeu as objeções ao primeiro desenho e a contraproposta. As decisões abaixo são propostas de design.

| Questão | Objeção | Decisão e motivo |
|---|---|---|
| Escala | Opus sugeriu 10 arcos longos, 12 médios e seis cenas únicas. Neon defendeu uma consequência para todos. | Cada arco curto tem uma decisão e uma resposta posterior incorporada ao turno. Reservar cenas adicionais para conflitos e revelações que as justifiquem. Não exigir completar 28 arcos em 112 dias. |
| Ordem | Neon propôs prioridade global do luto. Opus apontou o risco de a Fonte e os convites nunca chegarem. | Testemunha faz parte do retorno. Aplicar luto por vínculo e presença. A vila pode reconhecer a perda enquanto outras histórias continuam. |
| Cobertura | Opus sugeriu preservar 80% da jornada. Neon apontou o custo de fechar um posto crucial no dia errado. | Verificar acesso ao serviço em cada cena. Uma média não garante que o jogador consiga entregar algo naquele dia. |
| Adiamento | Ambos identificaram que minha proposta de manter uma única pendência podia bloquear toda a aldeia. Opus sugeriu trabalho concluído sem o jogador e Neon sugeriu um recado. | E01 usa as duas saídas conforme a urgência. A janela universal de sete dias foi descartada porque o calendário já tem conflitos obrigatórios. |
| Consentimento | Ambos rejeitaram tornar reparação e visitas requisitos universais. Opus pediu uma regra explícita para reabrir o assunto. | A02 e B02 separam confiança, reparação e iniciativa. Presentes não contornam limites. |

## Próximas specs candidatas e verificação

1. **SOC-01 · Agenda e memória.** E01–03 e D05. Simular 112 dias, cruzar festas, aniversário, Fonte, adiamento duplo e luto. Recarregar antes e depois de cada decisão. Verificar ausência de duplicação, vazamento de segredos e bloqueio da agenda.
2. **SOC-02 · Três histórias jogáveis**, depende de SOC-01. Pip sem romance, Tibbet com e sem exposição, Liora como amiga, interessada ou após recusa. Comparar os reencontros. Só então ampliar A03 e B03. Testar Maelor antes e depois da cadeia e da fase exigidas.
3. **SOC-03 · Vida em comum**, depende de SOC-02. Validar pedido adiado, cerimônia privada, conflito de turno, mudança, separação e partidas antigas já comprometidas. Preservar os vínculos existentes sem inventar falas passadas.
4. **SOC-04 · Família e crise**, depende de SOC-03 para cenas domésticas. Testar múltiplas fitas, Corvus afastado, ausência de filhos, os quatro desfechos de D04 e a rota sem parceiro. A campanha independente de romance deve ser testada desde SOC-01.

**Em aberto para aprovação.** Forma de chegada e crescimento dos filhos, incluindo adoção. Compatibilidade individual antes de ampliar para três parceiros. Critério narrativo de exposição na crise quando há mais de um vínculo. Cobertura nominal por serviço antes de publicar cada alteração de turno. Nenhuma dessas escolhas deve ser inferida pelos pontos de amizade.
