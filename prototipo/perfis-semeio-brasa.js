// Perfis públicos por ordem do calendário. As falas seguem as fases de EncontrosMoradores.
(()=>{
  'use strict';
  const profiles={
    npc_pip:{
      description:['Mensageiro da taverna. Já está na esquina quando você termina de dizer o endereço.','The tavern’s messenger. He’s around the corner before you finish giving the address.'],
      goal:['Aprender um atalho para cada porta.','Learn a shortcut to every door.'],
      inspiration:['O tilintar do troco no bolso de Hund.','The jingle of change in Hund’s pocket.'],
      color:['Vermelho de lacre','Sealing wax red'],hex:'#c34239',
      birthday:[
        ['Hoje é meu aniversário. Já conferi todas as cartas dos outros. Falta um escaninho.','It’s my birthday. I’ve checked everyone else’s letters. One pigeonhole left.'],
        ['Com a febre, o correio atrasou. Pode ser que a minha ainda venha, né?','The fever slowed the post down. Mine might still come, right?'],
        ['Todo ano eu espero uma carta da minha mãe. Hoje queria companhia pra ir olhar.','Every year I wait for a letter from my mother. Today I’d like someone to come and check with me.']],
      visit:['Acompanhar Pip até o escaninho','Go with Pip to check the post'],
      result:['Orlan abre o escaninho antes que Pip peça. Está vazio. Pip segura sua mão no caminho de volta.','Orlan opens the pigeonhole before Pip can ask. It’s empty. Pip holds your hand on the way back.']
    },
    npc_velorin:{
      description:['O ancião viu a cidade nascer. Ainda chama as ruas pelos nomes de quem morava nelas.','The elder saw the town take shape. He still calls streets by the names of their first residents.'],
      goal:['Dar a cada vizinho uma vez de falar na Câmara.','Give every neighbor a turn to speak in council.'],
      inspiration:['O primeiro banco comprido do acampamento.','The first long bench at camp.'],
      color:['Carvalho antigo','Old oak'],hex:'#966442',
      birthday:[
        ['Um ano a mais. Quantas casas você acha que havia aqui quando eu tinha a idade do Pip?','Another year. How many houses do you think stood here when I was Pip’s age?'],
        ['Quando eu era pequeno, o cheiro de pão chegava a todas as casas. Éramos tão poucos.','When I was little, the smell of bread reached every home. There were so few of us.'],
        ['Hoje quero ouvir como foi o seu primeiro dia aqui. Eu já contei o meu tantas vezes.','Today I want to hear about your first day here. I’ve told my own story so many times.']],
      visit:['Descrever a primeira rua que viu','Describe the first street you saw'],
      result:['Velorin desenha no ar as janelas que havia ali.','Velorin traces the old windows in the air.']
    },
    npc_sylveth:{
      description:['Prepara para Pip envelopes de sementes misturadas. Reconhece cada variedade pelo toque.','She packs mixed seeds for Pip and knows each variety by touch.'],
      goal:['Fazer florir um canteiro em cada quintal.','Bring a bed of flowers to every yard.'],
      inspiration:['As rosas brancas de Tibbet, apesar do tamanho do vaso.','Tibbet’s white roses, despite the size of the pot.'],
      color:['Verde de broto','Sprout green'],hex:'#82ae50',
      birthday:[
        ['Todo ano escolho uma flor pro meu dia. Desta vez estou entre duas.','Every year I pick a birthday flower. This time I’m torn between two.'],
        ['Hoje contei as pétalas duas vezes. Deu diferente. Quer desempatar?','I counted the petals twice today. Got two different numbers. Care to settle it?'],
        ['Este ano vou deixar uma flor dar semente. Quero ver onde ela faz aniversário.','This year I’ll let a flower go to seed. I want to see where it spends its birthday.']],
      visit:['Sugerir uma flor para o concurso','Suggest a flower for the contest'],
      result:['Sylveth mede com os braços o vaso que faria Tibbet protestar.','Sylveth stretches her arms to show how big a pot would make Tibbet protest.']
    },
    npc_eiran:{
      description:['Cuida dos animais do estábulo e reconhece cada um pelo passo.','He tends the stable animals and knows each one by its stride.'],
      goal:['Ensinar a guarda a ler rastros antes de sair em caça.','Teach the guard to read tracks before setting out to hunt.'],
      inspiration:['As orelhas da cabra quando Hund se aproxima.','The way the goat’s ears turn when Hund approaches.'],
      color:['Mel de campo','Wildflower honey'],hex:'#d99e45',
      birthday:[
        ['A cabra me cantou parabéns. Uma nota só, bem comprida.','The goat sang me a birthday song. One very long note.'],
        ['Desde aquele cheiro de pão, todo focinho quer saber o que tem no meu bolso.','Since that smell of bread drifted in, every nose wants to know what’s in my pocket.'],
        ['Este ano aprendi a ficar quieto por mais tempo que a cabra. Por pouco.','This year I learned to stay quiet longer than the goat. Just barely.']],
      visit:['Imitar um cabritinho','Imitate a kid goat'],
      result:['Eiran responde com um balido tão sério que a voz falha de tanto rir.','Eiran gives such an earnest bleat that his voice cracks with laughter.']
    },
    npc_mirela:{
      description:['Costureira de festa e de estrada. Vê um bolso prestes a ceder do outro lado da rua.','She sews for dances and long journeys. She can spot a failing pocket across the street.'],
      goal:['Cortar roupas de festa em que se possa correr.','Cut party clothes you can run in.'],
      inspiration:['O movimento das fitas quando Liora toma fôlego.','The sway of ribbons as Liora draws breath.'],
      color:['Rosa de fita','Ribbon pink'],hex:'#dd7996',
      birthday:[
        ['Hoje eu queria uma dança pra testar a barra nova.','I could use a birthday dance to try out this new hem.'],
        ['Farinha na barra outra vez. Hoje vou dizer que é renda.','Flour on my hem again. Today I’ll call it lace.'],
        ['Soltei a barra um dedo este ano. Experimente dar um passo bem grande.','I let the hem down a finger’s width this year. Try taking a great big step.']],
      visit:['Ensaiar um giro com Mirela','Try a twirl with Mirela'],
      result:['Mirela conta três tempos e inventa um quarto para a reverência.','Mirela counts three beats and adds a fourth for a bow.']
    },
    npc_liora:{
      description:['Cantora da taverna. Sabe fazer uma sala inteira respirar no mesmo compasso.','The tavern singer can make a whole room breathe in time.'],
      goal:['Ouvir a plateia continuar sozinha quando faz uma pausa.','Hear the crowd carry the tune when she pauses.'],
      inspiration:['Gruta pedindo a mesma canção pela terceira vez.','Gruta asking for the same song a third time.'],
      color:['Azul de rio','River blue'],hex:'#449fc4',
      birthday:[
        ['Hoje é minha vez de desafinar nos parabéns. Você começa?','Today it’s my turn to sing off key. Will you start the birthday song?'],
        ['A pá do forno bate em dó. Passei a manhã procurando uma rima pra pão.','The bread peel taps a C. I spent the morning hunting for a rhyme for bread.'],
        ['Este ano quero escolher a última nota. Segura a primeira pra mim?','This year I want to pick the last note. Will you hold the first for me?']],
      visit:['Cantar os parabéns bem devagar','Sing a slow birthday song'],
      result:['Liora estica a última vogal até vocês dois perderem o fôlego.','Liora draws out the last vowel until you both run out of breath.']
    },
    npc_savra:{
      description:['Cuida dos doentes e ensina a colher ervas sem arrancar a raiz.','She cares for the sick and teaches people to pick herbs without pulling up the roots.'],
      goal:['Ter um vizinho em cada rua que saiba quando chamar ajuda.','Have someone on every street who knows when to call for help.'],
      inspiration:['O primeiro par de folhas depois da poda.','The first pair of leaves after pruning.'],
      color:['Verde de sálvia','Sage green'],hex:'#7b9877',
      birthday:[
        ['Meu pedido de aniversário? Uma xícara de chá que eu consiga terminar quente.','My birthday wish? A cup of tea I get to finish while it’s hot.'],
        ['Passei a manhã tomando pulso. Hoje queria que alguém perguntasse pelo meu.','I spent the morning taking pulses. Today I wish someone would ask about mine.'],
        ['Aprendi uma coisa este ano. Se eu sentar, às vezes quem veio me ver senta também.','I learned something this year. If I sit, sometimes my visitors sit down too.']],
      visit:['Fazer uma pausa com Savra','Take a break with Savra'],
      result:['Savra espreguiça os dedos, um por um. Você acompanha.','Savra stretches her fingers one by one. You follow along.']
    },
    npc_brumdar:{
      description:['Ferreiro de poucas palavras. Escuta a ferramenta antes de perguntar como quebrou.','A smith of few words. He listens to a tool before asking how it broke.'],
      goal:['Fazer um martelo que aguente todas as galerias de Dagna.','Forge a hammer that can take every gallery Dagna works in.'],
      inspiration:['A nota limpa de uma bigorna fria.','The clear ring of a cold anvil.'],
      color:['Laranja de forja','Forge orange'],hex:'#df7236',
      birthday:[
        ['Uma batida por ano? Vai cansar o braço.','One strike for every year? Your arm will tire.'],
        ['Até o forno da padaria entrou no ritmo. Ouvi daqui.','Even the bakery oven joined the beat. I heard it from here.'],
        ['Este ano quero ouvir o intervalo entre duas pancadas. Fica por perto.','This year I want to hear the gap between two blows. Stay close.']],
      visit:['Marcar o ritmo da forja com os pés','Tap out the forge rhythm'],
      result:['Brumdar acompanha com o calcanhar e deixa o último tempo pra você.','Brumdar joins in with his heel and leaves the last beat to you.']
    },
    npc_sael:{
      description:['Pescador do cais. Lê a altura da água nas marcas dos pilares.','A dockside fisherman who reads the water level from marks on the pilings.'],
      goal:['Ensinar Pip a prever a hora de recolher as redes.','Teach Pip to tell when the nets are ready to haul in.'],
      inspiration:['O desenho que a espuma deixa na madeira.','The pattern foam leaves on wood.'],
      color:['Verde de maré','Tide green'],hex:'#378d87',
      birthday:[
        ['Hoje deixo o primeiro peixe crescer mais um ano comigo.','Today the first fish gets to grow another year with me.'],
        ['Hoje anotei a hora da maré até na manga. Só faltava esquecer meu próprio dia.','I even wrote the tide time on my sleeve today. Imagine forgetting my own birthday.'],
        ['Mais uma volta das águas. Hoje quero contar o tempo em ondas pequenas.','Another turn of the tides. Today I want to measure time in little waves.']],
      visit:['Aprender um nó de rede','Learn a net knot'],
      result:['Sael repete o laço nos dedos até você acertar de olhos fechados.','Sael loops his fingers again and again until you can do it with your eyes shut.']
    },
    npc_renko:{
      description:['Comerciante de três sorrisos. Reserva o mais largo para uma boa pechincha.','A merchant with three smiles. He saves the widest for a good bargain.'],
      goal:['Encontrar freguês até para a última peça da prateleira.','Find a buyer for the very last thing on the shelf.'],
      inspiration:['A fila que Mella consegue antes de abrir a porta.','The line Mella draws before she even opens the door.'],
      color:['Cobre polido','Polished copper'],hex:'#bf754b',
      birthday:[
        ['Hoje aceito elogios em vez de troco. Capriche.','Today I take compliments in lieu of change. Make them good.'],
        ['Estou de aniversário e o forno ganha toda a atenção. Quanto vale esse cheiro?','It’s my birthday and the oven gets all the attention. What’s that smell worth?'],
        ['Fechei as contas do ano. Ainda me devem uma boa gargalhada.','I closed the books for the year. I’m still owed a good laugh.']],
      visit:['Pechinchar o preço de um sorriso','Haggle over the price of a smile'],
      result:['Renko mostra os três pelo preço de um aceno.','Renko flashes all three for the price of a wave.']
    },
    npc_zrix:{
      description:['Cartógrafo das estradas. Confere cada curva com quem gastou as botas nela.','A road mapmaker who checks every bend with the people who wore out their boots there.'],
      goal:['Dar a todo viajante um jeito de voltar para casa.','Give every traveler a way home.'],
      inspiration:['A poeira de outra cor na bota do Peregrino.','The different shade of dust on the Wanderer’s boot.'],
      color:['Ocre de estrada','Road ochre'],hex:'#bc8a38',
      birthday:[
        ['Todo aniversário escolho um rumo no escuro. Aponte sem olhar.','Every birthday I pick a heading blind. Point without looking.'],
        ['Segui o cheiro de pão e dei duas voltas no quarteirão. Nem no meu dia o vento ajuda.','I followed the smell of bread twice around the block. Even on my birthday the wind plays tricks.'],
        ['Este ano vou medir distâncias em boas paradas. Você acaba de virar a primeira.','This year I’ll measure distance in good stops. You just became the first.']],
      visit:['Traçar um caminho na palma da mão','Trace a route on your palm'],
      result:['Zrix acha uma serra no seu polegar e dá a volta pelo pulso.','Zrix finds a ridge on your thumb and goes around by way of your wrist.']
    },
    npc_yael:{
      description:['Negocia depois que escurece. Conta o troco sem perder o fio da conversa.','She trades after dark and counts change without losing the thread of a conversation.'],
      goal:['Fazer cada encomenda chegar às mãos certas.','Get every parcel into the right hands.'],
      inspiration:['A paciência de Maelor diante de uma pergunta difícil.','Maelor’s patience with a difficult question.'],
      color:['Violeta de noite','Night violet'],hex:'#80589b',
      birthday:[
        ['Gosto de fazer anos à meia-noite. Tenho o dia inteiro pra mudar de pedido.','I like turning a year older at midnight. I get all day to change my wish.'],
        ['Passei o dia conferindo datas. Quase deixei a minha passar.','I spent all day checking dates. Nearly missed my own.'],
        ['Já decidi meu pedido deste ano. Guarda um instante de silêncio pra mim?','I’ve settled on this year’s wish. Will you keep a moment of silence for me?']],
      visit:['Fazer um pedido em silêncio','Make a silent wish'],
      result:['Yael fecha os olhos. É você quem sorri primeiro.','Yael closes her eyes. You smile first.']
    },
    npc_dagna:{
      description:['Mineira que escolhe pedra pelo som. Ela e Gurd disputam quem ensinou quem.','A miner who picks stones by ear. She and Gurd argue over who taught whom.'],
      goal:['Reconhecer uma escora cansada antes que a madeira ceda.','Hear a worn brace before the wood gives way.'],
      inspiration:['A vibração de um veio na ponta dos dedos.','The hum of a vein of ore under her fingertips.'],
      color:['Cinza de ardósia','Slate gray'],hex:'#647386',
      birthday:[
        ['Pedi uma pedra que cante mais afinado que o Gurd. Pode ser qualquer uma.','I wished for a stone that sings better than Gurd. Any stone will do.'],
        ['O forno estala feito pedra quente. Até a padaria me canta parabéns.','The oven cracks like hot stone. Even the bakery sings to me on my birthday.'],
        ['Cada ano ouço uma nota nova na mesma pedra. Chegue mais perto.','Every year I hear a new note in the same stone. Come closer.']],
      visit:['Tentar repetir a nota de Dagna','Try to match Dagna’s note'],
      result:['Dagna baixa o tom até as duas vozes vibrarem juntas.','Dagna lowers her pitch until both voices hum together.']
    }
  };
  globalThis.PerfisSemeioBrasa=profiles;
  if(typeof module!=='undefined') module.exports=profiles;
})();
