(()=>{
  const rows={
    npc_pip:{
      base:[
        ['Aposto que chego lá antes do meu assobio. Quer ver?','Bet I can beat my whistle there. Wanna see?'],
        ['Tem um cachorro que já sabe a minha rota. Ele faz ao contrário pra me ver duas vezes.','One dog knows my route. He goes the other way so he gets to see me twice.'],
        ['Já tentou dobrar uma carta de luva? Fica parecendo um bolinho.','Ever folded a letter with gloves on? Comes out like a dumpling.'],
        ['Descobri um atalho! Demora um pouco mais, mas tem amoras.','Found a shortcut! Takes a bit longer, but there are blackberries.'],
        ['Qual pé você põe no chão primeiro quando dispara? Agora eu esqueci o meu.','Which foot do you start a sprint on? Now I’ve forgotten mine.'],
        ['A melhor parte da entrega é ouvir alguém gritar “chegou!” lá pra dentro.','Best part of a delivery is hearing someone yell “It’s here!” into the house.'],
        ['Tô treinando bater na porta com o cotovelo. O joelho assusta.','I’m practicing knocking with my elbow. The knee scares people.'],
        ['Se eu parar quieto, dá pra ouvir o trigo chacoalhando no bolso. Ó!','If I hold still you can hear the wheat rattling in my pocket. Listen!'],
        ['Tem gente que escreve “urgente” até em convite pra daqui a um mês.','Some folks put “urgent” on invitations for a month from now.'],
        ['Passei tão rápido por uma galinha que ela saiu correndo junto. Ganhou.','I ran past a hen so fast she joined in. She won.']
      ],
      rain:['Por baixo da camisa as cartas ficam sequinhas. Eu é que fico com as letras na barriga.','Letters stay dry under my shirt. I get writing on my belly.'],
      late:['De tardinha eu ando devagar pra ver as janelas acenderem, uma por uma.','At dusk I walk slowly to see the windows light up one by one.'],
      close:['Posso andar um pouco com você? Sem entrega nem nada. Só pra ir junto.','Can I walk with you a bit? No delivery or anything. Just for company.'],
      water:['Cronometrei a volta da Fonte. Uma volta dá dois baldes e meio!','I timed a lap around the Fountain. Two and a half buckets!'],
      memory:['Tem endereço que eu esqueço se pensar muito. Aí deixo os pés irem na frente.','Some addresses slip away if I think too hard. So I let my feet take the lead.'],
      life:['Nasceu uma folhinha na sola da minha bota velha. Agora ela fica na janela.','A little leaf sprouted in the sole of my old boot. It lives on the windowsill now.'],
      peer:['npc_sylveth','A Sylveth adivinha a semente pelo barulho do pacote. Vou misturar duas.','Sylveth can tell seeds by the sound of the packet. I’m gonna mix two kinds.'],
      choices:{
        'sq_pip_1:ler':['Da próxima vez que cair uma coisa minha, me chama. Eu pego.','Next time I drop something, tell me. I’ll pick it up.'],
        'sq_pip_1:devolver':['Você devolveu a ficha virada pra baixo. Eu reparei.','You gave the card back face down. I noticed.']
      }
    },
    npc_sylveth:{
      base:[
        ['Cheire os dedos depois de colher tomate. Até de olhos fechados dá pra ver o verão.','Smell your fingers after picking tomatoes. You can see summer with your eyes closed.'],
        ['Tenho um vaso só de mato. Quero ver quem ganha.','I keep a pot full of weeds. I want to see who wins.'],
        ['Prefere a cenoura bem doce ou com aquele gostinho de terra?','Do you like carrots sweet or with a hint of earth?'],
        ['Uma abelha dormiu dentro da flor que eu ia cortar. Deixei as duas em paz.','A bee fell asleep in a flower I meant to cut. I left them both in peace.'],
        ['A hortelã passou por baixo da cerca. Agora o vizinho também toma chá.','The mint slipped under the fence. Now my neighbor has tea too.'],
        ['Quando a muda se inclina, eu me abaixo pra ver de onde vem a luz.','When a seedling leans, I crouch to see where the light comes from.'],
        ['Toda vez que compro uma cesta bonita acabo plantando alguma coisa nela.','Every time I buy a pretty basket I end up planting something in it.'],
        ['Quem deu nome à erva-cidreira devia ter provado o talo também.','Whoever named lemon balm should have tasted the stem too.'],
        ['Ainda me custa arrancar os brotos que nascem juntos demais.','I still hate pulling up sprouts that grow too close together.'],
        ['Guardo os cabos das enxadas quebradas. Dão ótimas estacas.','I save broken hoe handles. They make fine stakes.']
      ],
      rain:['Que chuva boa. Dá tempo de a terra beber entre uma gota e outra.','Lovely rain. The soil has time to drink between drops.'],
      late:['É a hora em que o perfume do jardim passa por cima do muro.','This is when the scent of the garden drifts over the wall.'],
      close:['Se eu te der uma muda e ela morrer, pode me contar. Já perdi até hortelã.','If I give you a plant and it dies, you can tell me. I’ve even killed mint.'],
      water:['Deixei um pires com água da Fonte e pedrinhas pras abelhas pousarem.','I set out a saucer of Fountain water with pebbles for the bees to land on.'],
      memory:['Minha mão ainda mede um palmo entre as covas. Queria lembrar quem me ensinou.','My hand still leaves a span between holes. I wish I remembered who taught me.'],
      life:['Thandra há de rir. Passei semanas cuidando do vaso e a flor nasceu na rachadura.','Thandra must be laughing. I tended the pot for weeks and the flower came up in a crack.'],
      peer:['npc_pip','O Pip me trouxe uma semente presa na meia. Veio perguntar se precisava voltar a pé pra plantar.','Pip brought me a seed stuck to his sock. He asked if he had to walk it all the way back to plant it.'],
      choices:{
        'sq_sylveth_1:envelopes':['Agora, quando vejo a sua letra, sinto vontade de abrir um canteiro novo.','Now when I see your handwriting I want to start a new garden bed.'],
        'sq_sylveth_1:ouvir':['Sabe aquele feijão pintado? Separei os grãos mais cheios pra você.','Remember that speckled bean? I set aside the plumpest seeds for you.']
      }
    },
    npc_dagna:{
      base:[
        ['Dá pra saber quem usou a minha pá pela altura da lama no cabo.','I can tell who used my shovel by how far the mud goes up the handle.'],
        ['Odeio bolso raso. A gente abaixa e lá se vai a coleção.','I hate shallow pockets. Bend over and there goes the collection.'],
        ['Olha a risca branca nessa pedra. Dá a volta inteira.','See the white stripe on this stone? Goes all the way around.'],
        ['Depois de um turno comprido, até colher de sopa pesa.','After a long shift even a soup spoon feels heavy.'],
        ['Ganhei um pente fino. Ótimo pra tirar areia das juntas da lanterna.','Got a fine comb as a gift. Great for getting grit out of lantern hinges.'],
        ['Qual é a primeira coisa que você tira quando chega em casa? Eu solto o cinto na rua mesmo.','What comes off first when you get home? I loosen my belt out in the street.'],
        ['Levo duas meias a mais pra mina. Uma pra cada pé, antes que pergunte.','I take two spare socks down the mine. One for each foot, before you ask.'],
        ['Marquei minha caneca com um prego. Agora todo mundo quer uma igual.','Scratched my mug with a nail. Now everyone wants one just like it.'],
        ['O cobre mais bonito que achei cabe debaixo da unha.','Prettiest bit of copper I ever found fits under a fingernail.'],
        ['Gosto de pegar o primeiro turno. Ainda tem estrela quando eu saio de casa.','I like the early shift. Stars are still out when I leave home.']
      ],
      rain:['Barro vermelho. Vou ter que lavar a bota antes de descobrir de que cor ela era.','Red mud. I’ll have to wash my boots to find out what color they were.'],
      late:['O pessoal troca de turno e fica meia hora contando caso. Podiam trocar de banco também.','The crews change shifts and spend half an hour swapping stories. Wish they’d give up the bench too.'],
      close:['Se eu cochilar no meio da conversa, continua. Gosto da sua voz.','If I nod off halfway through, keep talking. I like your voice.'],
      water:['Enchi o cantil na Fonte. Ainda levanto ele contra a luz por hábito.','Filled my flask at the Fountain. Still hold it up to the light out of habit.'],
      memory:['Voltou o apelido de um colega de turno. Agora falta lembrar o nome de batismo.','A crewmate’s nickname came back to me. Still missing his given name.'],
      life:['Vi uma raiz rachar pedra da grossura do meu braço. Leva tempo, mas que força.','Saw a root split a rock as thick as my arm. Takes time, but what strength.'],
      peer:['npc_brumdar','O Brumdar jura que reconhece meu martelo de longe. Vou emprestar pra outro bater.','Brumdar swears he knows my hammer from a mile off. I’ll let someone else swing it.'],
      choices:{
        'sq_dagna_1:som':['Lembra do som curto? Às vezes eu encosto a pedra no queixo pra sentir melhor.','Remember that short note? Sometimes I hold the stone against my chin to feel it better.'],
        'sq_dagna_1:entregar':['Oito pedras, uma entrega, sem enrolação. Bom trabalhar assim.','Eight stones, one delivery, no fuss. That’s how I like to work.']
      }
    },
    npc_gruta:{
      base:[
        ['Se for elogiar a sopa, raspa o fundo. Da cozinha eu ouço.','Want to compliment the soup? Scrape the bowl clean. I can hear it from the kitchen.'],
        ['Tem quem peça pouco alho. Nunca entendi quanto é isso.','Some folks ask for just a little garlic. Never figured out how much that is.'],
        ['Pão amanhecido com manteiga na chapa. Quem foi que disse que ontem não presta?','Day-old bread grilled in butter. Who says yesterday’s no good?'],
        ['A mesa do canto manca de novo. Alguém leu o calço.','Corner table wobbles again. Somebody read the shim.'],
        ['Me conta uma coisa. Você também abre a tampa toda vez que passa pela panela?','Tell me something. Do you lift the lid every time you walk past a pot too?'],
        ['Fui ensinar uma receita e me pediram medida. Tive que emprestar minha caneca.','Tried teaching a recipe and they wanted measurements. Had to lend them my mug.'],
        ['Já vi briga acabar porque chegou a sobremesa. Faço duas por garantia.','I’ve seen a fight end when dessert arrived. I make two just in case.'],
        ['O primeiro bolinho sai torto. Esse é meu.','First fritter comes out crooked. That one’s mine.'],
        ['Gosto de mesa cheia. Só não gosto de cotovelo dentro da travessa.','I love a crowded table. Could do without the elbows in the platter.'],
        ['Uma pitada de sal no doce e todo mundo pergunta que fruta é.','A pinch of salt in the pudding and everyone asks what fruit I used.']
      ],
      rain:['Dia de chuva todo mundo quer o lugar perto do fogo. Eu queria cinco minutos longe dele.','Rain brings everyone to the fire. I’d like five minutes away from it.'],
      late:['Daqui a pouco começa o coro de “já comi” com a mão na cesta de pão.','Soon they’ll all be singing “I’ve eaten” with a hand in the bread basket.'],
      close:['Tem dia que eu queria chegar e ver a mesa posta pra mim. Até prato lascado servia.','Some days I’d like to come home to a table set for me. Even a chipped plate would do.'],
      water:['Provei a água da Fonte pura. Agora sei que o gosto de ferro era da panela.','Tasted the water straight from the Fountain. Turns out the iron taste was my pot.'],
      memory:['Me veio o cheiro de uma cozinha inteira. Até a cebola queimada. E eu morrendo de saudade.','The smell of a whole kitchen came back to me. Burnt onions and all. How I miss it.'],
      life:['Botei a ponta da cebola num copo e já tem verde pra picar por cima do caldo.','Put an onion end in a cup and there’s already green to snip over the broth.'],
      peer:['npc_liora','Se a Liora esticar mais uma nota, dá tempo de virar a fornada antes do aplauso.','If Liora holds one more note I can turn the tray before the applause.'],
      choices:{
        'sq_gruta_1:verdade':['A sua história ficou boa cantada. Eu quase deixei passar o ponto do assado.','Your story made a fine song. I nearly overcooked the roast.'],
        'sq_gruta_1:peixe':['Agora toda vez que sirvo peixe alguém pergunta se ele é casado. Culpa sua.','Now whenever I serve fish someone asks if it’s married. Your fault.']
      }
    },
    npc_renko:{
      base:[
        ['Qual dos três sorrisos eu uso pra pedir um favor? É pra um amigo.','Which of my three smiles should I use to ask a favor? Asking for a friend.'],
        ['Um freguês pediu desconto por levar a caixa toda. Só tinha uma maçã.','A customer wanted a discount for taking the whole crate. There was one apple in it.'],
        ['Gosto de moeda velha. Já passou por muita mão pra ter tanta vergonha de sair da sua.','I like old coins. They’ve changed hands too often to be shy about leaving yours.'],
        ['Sabe o que mais me custa na loja? O barbante. Faço laço demais.','Know what costs me most at the shop? Twine. Too many bows.'],
        ['Tenho uma prateleira só pra coisas que alguém jurou que ia voltar pra buscar.','I have a whole shelf for things people swore they’d come back for.'],
        ['Já reparou que o preço parece menor escrito a lápis?','Ever notice how a price looks smaller in pencil?'],
        ['O melhor negócio que fiz foi comprar um banco alto. Meus joelhos agradecem.','Best deal I ever made was buying a tall stool. My knees thank me.'],
        ['Quanto vale uma tarde de folga? Ainda tô juntando.','What’s an afternoon off worth? I’m still saving up.'],
        ['Meu lápis sumiu de novo. Olha atrás da minha orelha pra mim?','Lost my pencil again. Check behind my ear for me?'],
        ['Aceito conselho de graça. Se for bom, a gente discute o preço do próximo.','I take free advice. If it’s good we’ll negotiate the price of the next bit.']
      ],
      rain:['Devia vender capa na porta e toalha no fundo da loja.','I should sell raincoats at the door and towels at the back of the shop.'],
      late:['A melhor hora pra contar o caixa é depois que passa a vontade de comprar doce.','Best time to count the till is once the craving for sweets passes.'],
      close:['Quando você passa só pra conversar, até esqueço de oferecer alguma coisa. Quase.','When you drop by for a chat I forget to sell you anything. Almost.'],
      water:['Fiquei vendo as moedas no fundo da Fonte. Cada uma vale um pedido inteiro.','I was looking at the coins in the Fountain. Each one’s worth a whole wish.'],
      memory:['Lembrei de uma dívida antiga. Antes de abrir o livro eu torcia pra ser o credor.','Remembered an old debt. Before I opened the ledger I was hoping I was the lender.'],
      life:['Brotou uma batata no estoque. Resolvi investir em terra. Um vasinho.','A potato sprouted in my stockroom. I decided to invest in land. One little pot.'],
      peer:['npc_mella','A Mella me paga em pão às vezes. O lucro vai sumindo pelo caminho.','Mella sometimes pays me in bread. The profit dwindles on the walk home.'],
      choices:{
        'sq_renko_1:pote':['Você tem olho bom pra pote escondido. Ainda bem que escolheu a lavoura.','You’ve got an eye for hidden jars. Good thing you went into farming.'],
        'sq_renko_1:calar':['Aquele arredondamento na sua conta foi de propósito. Só pra constar.','For the record, I rounded that bill down on purpose.']
      }
    },
    npc_liora:{
      base:[
        ['Que palavra você gosta de dizer só pelo som? A minha é “redemoinho”.','What word do you like saying just for the sound? Mine’s “whirlpool”.'],
        ['Ouvi uma roda de carroça desafinar na curva. Deu uma valsa linda.','Heard a wagon wheel go out of tune on a bend. Made a lovely waltz.'],
        ['Tem gente que canta de olho fechado e acerta cada mesa com o quadril. Eu.','Some people sing with their eyes shut and bump every table with their hip. Me.'],
        ['Gosto quando alguém puxa o refrão cedo demais. Dá pra ouvir a vontade.','I love it when someone starts the chorus too early. You can hear how much they want it.'],
        ['Fiz uma cantiga pra espantar mosquitos. Eles sabem a segunda voz.','I wrote a tune to chase mosquitoes away. They know the harmony.'],
        ['Você bate o ritmo com a ponta do pé ou com o calcanhar?','Do you keep time with your toes or your heel?'],
        ['Uma vez pediram bis do intervalo. Até hoje eu rio.','Once they asked for an encore of the intermission. Still makes me laugh.'],
        ['Tem palavra que só cabe na música se eu engolir metade.','Some words only fit a tune if I swallow half of them.'],
        ['Quando esqueço a rima, aponto pra plateia. Sempre sai alguma coisa.','When I forget a rhyme I point at the crowd. They always come up with something.'],
        ['Já tentou cantar sorrindo? O som fica mais claro. Até em canção triste.','Ever tried singing with a smile? Brightens the sound. Even in a sad song.']
      ],
      rain:['Cada telhado toca uma parte. O de lata quer fazer o solo.','Each roof plays a part. The tin one wants a solo.'],
      late:['A essa hora minha voz desce um pouquinho. Gosto de passear pelas notas graves.','My voice drops a little around now. I like wandering among the low notes.'],
      close:['Com você eu posso parar no meio da música e contar por que escolhi uma palavra.','With you I can stop halfway through a song and explain why I chose a word.'],
      water:['Cantei junto com a Fonte até ficar sem fôlego. Ela ganhou fácil.','I sang along with the Fountain till I ran out of breath. It won easily.'],
      memory:['Voltou um refrão de infância. Que atrevimento eu cantar aquilo na frente dos adultos!','A childhood chorus came back to me. The nerve I had to sing that in front of grown-ups!'],
      life:['Um passarinho aprendeu meu assobio. Mudou o final. Ficou melhor.','A bird learned my whistle. Changed the ending. It’s better now.'],
      peer:['npc_gruta','A Gruta diz que não canta. Escuta quando ela amassa o pão.','Gruta says she doesn’t sing. Listen when she kneads the bread.'],
      choices:{
        'sq_liora_1:inventar':['Tentei melhorar nosso verso. Uma tristeza. Voltei pro ruim mesmo.','I tried polishing our verse. Miserable thing. Went back to the awful one.'],
        'sq_liora_1:anotar':['Deixei aqueles três compassos no papel. Por enquanto me basta saber onde estão.','I left those three bars on paper. For now it’s enough to know where they are.']
      }
    },
    npc_maelor:{
      base:[
        ['Você reconhece alguém pelo passo? Eu me engano quando trocam de botas.','Can you tell people by their footsteps? New boots fool me.'],
        ['Tenho duas chaves iguais. Só uma abre a porta. Sempre tento a outra primeiro.','I have two identical keys. Only one opens the door. I always try the other first.'],
        ['Um gato me acompanha na ronda. Na volta, sou eu que acompanho o gato.','A cat joins me on my rounds. On the way back I follow the cat.'],
        ['Prefiro o chá frio. Esqueço dele até ficar do meu gosto.','I prefer cold tea. I forget about it until it’s just right.'],
        ['Há uma janela na praça que reflete o céu até debaixo de um toldo.','There’s a window on the square that reflects the sky even under an awning.'],
        ['Quando alguém abaixa a voz, todo mundo para de mastigar. Repare.','When someone lowers their voice everyone stops chewing. Watch.'],
        ['Meu casaco tem um bolso costurado por dentro. Um dia vou descobrir por quê.','My coat has a pocket sewn shut on the inside. One day I’ll find out why.'],
        ['Já sonhou com uma rua e depois passou o dia procurando a esquina?','Ever dreamt of a street and spent the day looking for the corner?'],
        ['Gosto de varrer. Por alguns instantes sei exatamente quem passou por ali.','I like sweeping. For a few moments I know exactly who’s been through.'],
        ['Descobri onde a escada range. Agora sinto falta do aviso.','I found the creaky step. Now I miss the warning.']
      ],
      rain:['Com chuva dá pra ouvir o tamanho de um beco de olhos fechados.','In the rain you can hear the size of an alley with your eyes shut.'],
      late:['Na troca da luz, as sombras dos passantes entram nas casas antes deles.','As the light turns, people’s shadows enter their homes ahead of them.'],
      close:['Fico à vontade quando você se cala. Com os outros eu começo a fazer contas.','I’m at ease when you fall silent. With others I start counting.'],
      water:['Joguei uma folha na Fonte. Dei a volta pra esperar do outro lado. Chegamos juntos.','I dropped a leaf in the Fountain and walked around to meet it. We arrived together.'],
      memory:['Lembrei de uma voz me pedindo segredo. Ainda bem que só voltou a voz.','I recalled a voice asking me to keep a secret. Luckily only the voice came back.'],
      life:['Uma mariposa pousou na minha mão. Fiquei com medo de espirrar.','A moth landed on my hand. I was terrified I’d sneeze.'],
      peer:['npc_corvus','Corvus sempre deixa uma porta destrancada. Temos opiniões diferentes sobre qual deveria ser.','Corvus always leaves one door unlocked. We differ on which it should be.'],
      choices:{
        'sq_maelor_1:falta':['Duas no céu, três na água. Foi um alívio ouvir a conta na sua voz.','Two above, three in the water. It was a relief to hear the count in your voice.'],
        'sq_maelor_1:tres':['Três de cada lado, você disse. Faz tempo que eu não ouvia uma conta tão tranquila.','Three on each side, you said. I hadn’t heard such a peaceful tally in a long time.']
      }
    },
    npc_corvus:{
      base:[
        ['Uma criança perguntou se Kanthor pesa os sonhos. Pedi até amanhã pra pensar.','A child asked if Kanthor weighs dreams. I asked for a day to think.'],
        ['O banco mais procurado do templo é o que pega sol nos pés.','The most popular pew in the temple is the one where the sun warms your feet.'],
        ['Já comecei uma oração com a lista das compras. Pelo menos lembrei do sal.','I once began a prayer with my shopping list. At least I remembered the salt.'],
        ['Há quem peça perdão por chorar. Deixo um lenço à vista.','Some ask forgiveness for crying. I keep a handkerchief in plain sight.'],
        ['Você prefere companhia ou sossego quando a cabeça pesa?','When your head feels heavy, do you prefer company or quiet?'],
        ['A cera sai da manga com paciência. Ainda estou aprendendo a segunda parte.','Wax comes out of sleeves with patience. I’m still learning the patience part.'],
        ['Gosto de ouvir a praça antes de abrir as portas do templo.','I like listening to the square before I open the temple doors.'],
        ['Dois pardais disputam o beiral. Já tentei mediar.','Two sparrows are fighting over the eaves. I’ve tried mediating.'],
        ['Que coisa pequena lhe deu alegria hoje? A minha foi uma pera madura.','What little thing brought you joy today? Mine was a ripe pear.'],
        ['Às vezes ensaio um sermão inteiro e acabo dizendo só a última frase.','Sometimes I rehearse a whole sermon and end up saying just the last line.']
      ],
      rain:['Deixo panos na entrada do templo. Já vi gente rezar na chuva por medo de sujar o chão.','I leave cloths at the temple door. I’ve seen people pray in the rain for fear of dirtying the floor.'],
      late:['Quando recolho as velas, gosto de deixar a menor queimar até o fim.','When I gather the candles I like to let the smallest burn all the way down.'],
      close:['Hoje eu agradeceria se você me contasse uma bobagem. Ando precisando rir.','I’d be grateful for a silly story today. I could use a laugh.'],
      water:['Vi duas mãos em concha na Fonte. Uma criança levando água pra um cão.','I saw two cupped hands at the Fountain. A child carrying water to a dog.'],
      memory:['Voltou uma prece que eu dizia pequeno. Eu errava sempre a mesma palavra.','A childhood prayer came back to me. I always stumbled over the same word.'],
      life:['Há um ninho junto à janela do templo. Meu sermão ganhou três vozes famintas.','There’s a nest by the temple window. Three hungry voices have joined my sermon.'],
      peer:['npc_maelor','Maelor sabe de cor as minhas orações. Descobri quando ele me corrigiu lá do fundo.','Maelor knows my prayers by heart. I found out when he corrected me from the back.'],
      choices:{
        'sq_corvus_1:esperar':['Aquela vela deitada me fez companhia. É mais fácil esperar quando alguém guarda o lugar conosco.','That candle on its side kept me company. Waiting is easier when someone saves a place with us.'],
        'sq_corvus_1:acender':['Saí pra ver a quinta vela da rua. Você escolheu bem a janela.','I went outside to see the fifth candle from the street. The window was a good choice.']
      }
    },
    npc_thalindra:{
      base:[
        ['A letra mais bonita do arquivo está numa reclamação sobre porcos.','The loveliest handwriting in the archive is in a complaint about pigs.'],
        ['Você marca a página com o quê? Já encontrei até uma meia.','What do you use as a bookmark? I once found a sock.'],
        ['Tenho uma gaveta de chaves sem etiqueta. É uma vergonha particular.','I have a drawer of unlabeled keys. A private disgrace.'],
        ['Gosto de ler as dedicatórias antes de decidir se levo o livro pra casa.','I read the inscriptions before deciding whether to take a book home.'],
        ['Quem inventou a letra miúda tinha olhos excelentes e pouca consideração.','Whoever invented fine print had excellent eyesight and little consideration.'],
        ['Copiei uma receita com tanto cuidado que copiei até a mancha de molho.','I copied a recipe so carefully I even copied the sauce stain.'],
        ['Qual foi a última pergunta que tirou seu sono? Tenho uma lista.','What was the last question that kept you awake? I have a list.'],
        ['Uma folha solta cai sempre com o lado recém-escrito pra baixo. Já contei.','A loose sheet always lands fresh ink down. I’ve kept count.'],
        ['Há três versões da mesma briga na praça. Em todas, o narrador chegou pra separar.','There are three accounts of the same fight in the square. Each narrator came to break it up.'],
        ['Meu livro preferido abre sozinho no capítulo do naufrágio.','My favorite book falls open at the shipwreck chapter.']
      ],
      rain:['Tempo úmido. As folhas incham e de repente já não há espaço na estante.','Damp weather. The pages swell and suddenly there’s no room on the shelf.'],
      late:['Quando começo a confundir seis com oito, é hora de fechar o livro.','When I start mistaking sixes for eights it’s time to close the book.'],
      close:['Posso te mostrar um rascunho qualquer dia? Ainda tem mais perguntas que respostas.','May I show you a draft sometime? There are still more questions than answers.'],
      water:['Anotei o alcance dos respingos da Fonte. Uma página de anotações bastou, infelizmente.','I recorded how far the Fountain splashes. One page of notes was enough, unfortunately.'],
      memory:['Lembrei de um verso e corri pra conferir. A minha versão rimava melhor.','I remembered a verse and ran to check. My version rhymed better.'],
      life:['Uma flor prensada deixou sementes na costura do livro. Plantei duas.','A pressed flower left seeds in the binding. I planted two.'],
      peer:['npc_yael','A Yael sabe por quantas mãos passou um livro só de olhar a lombada. Eu preciso da ficha.','Yael can tell how many hands a book has passed through by its spine. I need the lending card.'],
      choices:{
        'sq_thalindra_1:perguntar':['Você perguntou de quem era o peixe. A maioria quer saber que palavra faltava.','You asked whose fish it was. Most people ask which word was missing.'],
        'sq_thalindra_1:calar':['Agradeci seu silêncio naquela página do peixe. Hoje faria o mesmo.','I thanked you for your silence over the page with the fish. I’d do it again today.']
      }
    },
    npc_vaalara_wanderer_01:{
      base:[
        ['Se pudesse levar um cheiro de casa na mochila, qual seria?','If you could pack one smell from home, what would it be?'],
        ['Aprendi a costurar andando. Aprendi a descosturar sentado.','I learned to sew while walking. Learned to undo the stitches sitting down.'],
        ['Gosto de entrar numa cidade pelo lado das cozinhas.','I like to enter a town from the kitchen side.'],
        ['Já atravessei três vilas atrás do dono de um chapéu. Acabei ficando com ele.','I crossed three villages looking for the owner of a hat. Ended up keeping it.'],
        ['Quem diz “é logo ali” costuma estar a cavalo.','People who say “just down the road” tend to be on horseback.'],
        ['O travesseiro mais macio de Vaalara é uma camisa limpa bem dobrada.','The softest pillow in Vaalara is a neatly folded clean shirt.'],
        ['Você dá nome às subidas? As minhas têm nomes feios.','Do you name the hills you climb? Mine have rude names.'],
        ['Numa estrada vazia eu canto. Quando ouço outra voz, diminuo o passo.','I sing on an empty road. When I hear another voice I slow down.'],
        ['Troquei uma faca por uma colher. Tente comer caldo com faca e vai entender.','I traded a knife for a spoon. Try eating broth with a knife and you’ll know why.'],
        ['Às vezes fico mais um dia só pra ver onde vai dar uma conversa.','Sometimes I stay one more day just to see where a conversation goes.']
      ],
      rain:['Chuva no capuz faz tanto barulho que já pedi licença pra uma árvore.','Rain on my hood gets so loud I once said excuse me to a tree.'],
      late:['Que luxo ver a luz baixar sem precisar escolher onde estender a manta.','What a luxury to watch the light fade without having to pick a spot for my blanket.'],
      close:['Quando me perguntarem de Cindar’s Hope, vou começar por você.','When people ask about Cindar’s Hope, I’ll start with you.'],
      water:['A água da Fonte tem gosto de chegada. Vou sentir falta quando o cantil esvaziar.','The Fountain water tastes like arriving. I’ll miss it when my flask runs dry.'],
      memory:['Lembrei do nome de uma vila pelo jeito que amarram o pão aqui.','The way they tie up bread here brought back the name of a village.'],
      life:['Uma semente viajou na dobra da minha manta. Foi criar raiz bem aqui.','A seed traveled in a fold of my blanket. It put down roots right here.'],
      peer:['npc_zrix','Zrix mede caminho em distância. Eu conto quantos pães preciso levar.','Zrix measures roads in miles. I count how many loaves to pack.'],
      choices:{}
    }
  };
  globalThis.CotidianoPraca=rows;
  if(typeof module!=='undefined')module.exports=rows;
})();
