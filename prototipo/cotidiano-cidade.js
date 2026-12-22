(()=>{
  const rows={
    npc_alaric:{
      base:[
        ["O sul é o único portão onde já me pediram pra revistar uma abóbora.","Only at the south gate have I ever been asked to search a pumpkin."],
        ["Se a correia pinça aqui, no ombro, ao fim da ronda você mal levanta o braço.","If the strap pinches here at the shoulder, you can barely lift your arm by the end of patrol."],
        ["Qual a primeira coisa que você procura ao chegar a uma cidade? Eu procuro a saída.","What do you look for first in a new town? I look for the way out."],
        ["Uma carroça sem carga faz um barulho dos diabos na descida.","An empty cart makes one hell of a racket going downhill."],
        ["Faço a barba pelo reflexo no elmo. Explica o corte, eu sei.","I shave by my reflection in my helmet. Explains the nick, I know."],
        ["Guardo a ponta do pão pro caminho. Aguenta o dia inteiro no bolso.","I save the heel of the loaf for the road. Keeps all day in a pocket."],
        ["Já vi dois homens discutirem a preferência na ponte até os cavalos resolverem por eles.","I once saw two men argue over right of way on a bridge until their horses settled it."],
        ["Você olha pra cima quando passa sob um arco? Hábito meu. Já caiu telha.","Do you look up when you pass under an arch? I do. Had a tile come down once."]
      ],
      rain:["Com essa chuva a capa pesa mais que a malha.","In this rain the cloak weighs more than the mail."],
      late:["À última luz, quem vem do sul vê a gente antes de ser visto.","At last light, anyone coming from the south sees us before we see them."],
      close:["Pode ficar aqui um pouco? Se eu pegar no sono em pé, me cutuque.","Stay a while? If I fall asleep on my feet, give me a nudge."],
      water:["Desde que a Fonte voltou, até os cavalos sabem onde parar.","Since the Fountain started flowing again, even the horses know where to stop."],
      memory:["Lembrei do primeiro rosto que vi de guarda no portão. Estava tão assustado quanto eu.","I remember the first face I saw on gate duty. Just as scared as I was."],
      life:["Capim novo entre as pedras do portão. Deixei um tufo pro cavalo da ronda.","Fresh grass between the stones at the gate. Left a tuft for the patrol horse."],
      peer:["npc_hund","Hund me ensinou a assinar de luva. Agora não tenho desculpa.","Hund taught me to sign with gloves on. There goes my excuse."],
      choices:{
        'sq_alaric_1:regularizar':["O soldo saiu do meu bolso. Pela primeira vez em meses, dormi até o toque.","That back pay came out of my pocket. First time in months I slept till the horn."],
        'sq_alaric_1:guardar':["A dobra daquele papel me espeta o peito toda vez que bato continência.","The fold in that paper digs into my chest every time I salute."]
      }
    },
    npc_gurd:{
      base:[
        ["Fiz um banco tão comprido que tive de tirar a porta pra pôr o danado pra dentro.","Made a bench so long I had to take the door off to get the blasted thing inside."],
        ["Segura o martelo lá na ponta. Se fosse pra pegar no meio, eu serrava o resto!","Grip the hammer at the end. If you were meant to hold it halfway up, I’d saw the rest off!"],
        ["Quer saber se o piso tá reto? Solta uma avelã.","Want to see if the floor’s level? Let a hazelnut roll."],
        ["Serragem na sopa de novo. Pelo cheiro, carvalho.","Sawdust in the soup again. Oak, by the smell."],
        ["Minha trena sumiu. Tô medindo tudo em palmos e rezando pra ninguém ter mão pequena.","Lost my tape. Measuring in handspans and praying nobody’s got small hands."],
        ["Gosto de levantar parede com gente que canta. A gente assenta o tijolo no compasso.","I like raising walls with folk who sing. You lay the bricks to the beat."],
        ["Olha esse calo. Já dá pra pregar uma tábua com ele.","Look at that callus. Could hammer a board in place with it."],
        ["Um bom celeiro tem espaço pra virar a carroça. Aprendi dando ré.","A good barn has room to turn a cart around. Learned that backing out."]
      ],
      rain:["Choveu? Ótimo! Agora quero ver a goteira se esconder de mim.","Rain? Good! Let’s see that leak hide from me now."],
      late:["Chega de bater prego. Daqui a pouco eu acerto é o polegar.","Enough hammering. Next thing I hit will be my thumb."],
      close:["Quando eu fizer minha casa, quero você lá pra riscar a altura da porta. Capricha!","When I build my own house, I want you there to mark the door height. Aim high!"],
      water:["A Fonte encheu e a borda aguentou. Pode sentar. Pode chamar mais cinco!","Fountain’s full and the rim held. Sit down. Bring five friends!"],
      memory:["Lembrei onde meti o primeiro prego da praça. Tá torto até hoje.","I remember where I drove the first nail in the square. Still crooked."],
      life:["Broto saindo da minha junta de pedra! Dei uma folga pra ele engrossar.","A shoot coming out of my stonework! Gave it some room to grow."],
      peer:["npc_hund","Hund ouve uma escada ranger a duas ruas de distância. Economizo uma ronda de inspeção.","Hund can hear stairs creak two streets away. Saves me an inspection."],
      choices:{
        'sq_gurd_1:aprender':["Ainda tá batendo pedra pra ouvir a resposta? No começo eu levava umas duas até pra cama.","Still knocking stones together to hear the answer? I used to take a pair to bed."],
        'sq_gurd_1:entregar':["Das pedras que você deixou, as boas de escora ficaram à direita. Caso tenha batido a curiosidade.","Of the stones you left, the ones for shoring went on the right. In case you were wondering."]
      }
    },
    npc_hund:{
      base:[
        ["Tem um cão que faz metade da ronda comigo. Na padaria ele deserta.","A dog walks half my round with me. Deserts at the bakery."],
        ["Ouvi uma briga num beco. Dois gatos e uma tampa de panela.","Heard a fight in an alley. Two cats and a pot lid."],
        ["Piso primeiro com a beirada da bota. Experimente no cascalho.","I set the edge of my boot down first. Try it on gravel."],
        ["Se eu parar no meio da frase, espera. Às vezes o som vem de novo.","If I stop midsentence, wait. Sometimes the sound comes again."],
        ["As chaves ficam em bolsos separados. Já basta a fivela.","Keys go in separate pockets. The buckle’s loud enough."],
        ["Quantas esquinas tem até sua casa? Quase ninguém sabe de cabeça.","How many corners on the way home? Hardly anyone knows offhand."],
        ["Uma roda frouxa chia uma vez por volta. Dá tempo de avisar o dono.","A loose wheel squeals once a turn. Gives you time to warn the driver."],
        ["A parte boa da ronda é saber quem chegou em casa.","Best part of the round is knowing who got home."]
      ],
      rain:["A chuva abafa os passos. As poças entregam.","Rain muffles footsteps. Puddles give them away."],
      late:["Quando fecham as lojas, dá pra ouvir as trancas uma por uma.","When the shops close, you can hear the bolts slide home one by one."],
      close:["Seu passo eu reconheço. Até quando você tenta me pregar um susto.","I know your footsteps. Even when you try to sneak up on me."],
      water:["A água voltou aos canos. Tive de aprender os sons da rua de novo.","Water’s back in the pipes. Had to learn the sounds of the street all over again."],
      memory:["Lembrei do assobio que encerrava o turno na mina. Ainda sei fazer.","I remember the whistle that ended a shift in the mine. I can still do it."],
      life:["Tem um ninho novo sobre o beco. Agora faço a ronda por baixo de três bicos abertos.","New nest over the alley. Now my patrol takes me under three open beaks."],
      peer:["npc_gurd","Gurd consertou um degrau que eu usava pra saber se vinha gente. Ficou bom demais.","Gurd fixed a step I used to hear people coming. Did too good a job."],
      choices:{
        'sq_hund_1:perguntar':["Você perguntou das batidas. É na pausa que eu prendo a respiração.","You asked about the knocks. It’s during the pause that I hold my breath."],
        'sq_hund_1:contar':["Naquela ronda, mesmo depois que a luz apagou, eu ouvia você contando pelo jeito de respirar.","On that round, even after the light went out, I could hear you counting by your breath."]
      }
    },
    npc_mara:{
      base:[
        ["Alguém registrou uma cabra como testemunha. A marca do casco ficou ótima.","Someone listed a goat as a witness. Lovely hoofprint."],
        ["Se mudar a cerca de lugar, me avise antes que seu vizinho me avise.","If you move your fence, tell me before your neighbor does."],
        ["Gosto de letra grande. Principalmente na parte que diz quanto se deve.","I like large handwriting. Especially the part that says how much is owed."],
        ["Um casal pediu cópia dos votos de casamento. Os dois juram que o outro prometeu cozinhar.","A couple asked for a copy of their vows. Each swears the other promised to cook."],
        ["Tenho uma gaveta só de chaves sem dono. A da gaveta, perdi.","I have a drawer full of unclaimed keys. Lost the key to the drawer."],
        ["Como se escreve o som de um espirro? Preciso registrar uma queixa de barulho.","How do you spell a sneeze? I have a noise complaint to file."],
        ["A melhor parte de registrar nascimentos é ver quem escolhe o nome na última hora.","Best part of recording births is seeing who picks a name at the last minute."],
        ["Pode apoiar o cotovelo. A tinta já secou.","You can rest your elbow there. The ink’s dry."]
      ],
      rain:["Dia de chuva, eu registro a entrada de meia rua no meu chão.","When it rains, half the street leaves a record on my floor."],
      late:["Fim de expediente. Aceito queixas sobre o meu dia também.","Closing time. I’ll take complaints about my day too."],
      close:["Posso te contar uma coisa sem ir pra ata? Eu adoro uma boa briga de divisa.","Can I tell you something off the record? I love a good boundary dispute."],
      water:["A Fonte voltou a correr. Já recebi dois pedidos pra mudar o nome da rua.","The Fountain’s flowing again. I’ve already had two petitions to rename the street."],
      memory:["Vieram corrigir um apelido no registro. Imagine passar anos sentindo falta de uma letra.","Someone came to correct a nickname in the register. Imagine missing one letter for years."],
      life:["Apareceu uma folha nova no vaso do arquivo. Anotei a data. Força do hábito.","A new leaf on the plant in the archives. I wrote down the date. Force of habit."],
      peer:["npc_tovin","Tovin numerou meus tinteiros. Reorganizei por cor só pra ver a cara dele.","Tovin numbered my inkwells. I sorted them by color just to see his face."],
      choices:{
        'sq_mara_1:botas':["Ainda vejo os dois riscos que fiz sob “botas”. Você reparou num detalhe que faltou a todos nós.","I can still see my double underline under “boots.” You caught a detail we all missed."],
        'sq_mara_1:confiar':["Quando você disse que confiava no padre, eu fechei o livro. Precisava pensar no que eu mesma tinha visto.","When you said you trusted the priest, I closed the book. I needed to think about what I’d seen myself."]
      }
    },
    npc_nymiriano:{
      base:[
        ["Gosto de ouvir a praça de olhos fechados. Parece maior.","I like to listen to the square with my eyes closed. It feels bigger."],
        ["O que você ouve quando põe o ouvido numa pedra? Eu ouço meu próprio pulso.","What do you hear with your ear against a stone? I hear my own pulse."],
        ["Uma folha deu três voltas na Fonte antes de encontrar a saída.","A leaf circled the Fountain three times before finding its way out."],
        ["Levo um cristal no bolso. Às vezes esqueço e passo um susto quando a luz atravessa o tecido.","I carry a crystal in my pocket. Sometimes I forget and jump when the light shines through the cloth."],
        ["Há um lugar no caminho onde o eco chega com a voz mais grave que a minha.","There’s a spot on the path where the echo comes back deeper than my voice."],
        ["Você também muda o passo quando alguém anda ao seu lado?","Do you change your stride too when someone walks beside you?"],
        ["Deixei um seixo na janela. De longe, parece uma montanha cercada de céu.","I left a pebble on the sill. From a distance it looks like a mountain surrounded by sky."],
        ["Ainda estou aprendendo os nomes das ruas. Já conheço cada uma pelo cheiro.","I’m still learning the street names. I know each one by its scent."]
      ],
      rain:["Com essa chuva, a Fonte parece estar em toda parte.","In this rain the Fountain seems to be everywhere."],
      late:["O último reflexo do dia fica no fundo da água. Espere um pouco e verá.","The last light of day lingers at the bottom of the pool. Wait a little and you’ll see."],
      close:["Às vezes ouço sua voz entre tantas outras e perco o fio do que estava tentando escutar.","Sometimes I pick your voice out of a crowd and lose track of what I was listening for."],
      water:["A água da Fonte é mais fria na beirada. Mergulhe só a ponta dos dedos.","The water in the Fountain is colder at the edge. Dip just your fingertips in."],
      memory:["Uma lembrança voltou pelo cheiro de pedra molhada. A voz veio bem depois.","A memory came back with the smell of wet stone. The voice came much later."],
      life:["Quando a Vida voltou, a primeira coisa que ouvi foi uma asa batendo perto do meu rosto.","When Life returned, the first thing I heard was a wing beating close to my face."],
      dawn:["Andei até a primeira curva contando os passos. Na volta, contei os pássaros.","I counted my steps to the first bend. On the way back I counted birds."],
      choices:{}
    },
    npc_orlan:{
      base:[
        ["Quer saber o segredo do caldo? Me pergunta depois de repetir.","Want the secret to my broth? Ask after your second helping."],
        ["Um hóspede pediu um quarto sem ronco. Viajava sozinho.","A guest asked for a room without snoring. He was traveling alone."],
        ["As melhores histórias começam quando alguém na outra mesa diz que foi bem diferente.","The best stories start when someone at the next table says it happened quite differently."],
        ["Dou nome às chaves. É mais fácil gritar “Cadê a Matilde?” do que “Cadê a três?”","I name the keys. Easier to yell “Where’s Matilda?” than “Where’s number three?”"],
        ["Toda vez que troco os travesseiros, aparece uma meia. Nunca o par.","Every time I change the pillows, I find a sock. Never a pair."],
        ["Você é do tipo que dobra a coberta antes de ir embora? Dá gosto abrir a porta.","Are you the sort who folds the blanket before leaving? A treat to open that door."],
        ["O vinho do vale fica ótimo no ensopado. Difícil é sobrar vinho.","Valley wine is lovely in a stew. The trick is having any left."],
        ["Pão amanhecido, manteiga e uma frigideira. Tem gente que vem de longe por isso.","Day-old bread, butter and a skillet. Folks come a long way for that."]
      ],
      rain:["Com essa chuva, minhas melhores camas são as que ficam por cima da cozinha.","In weather this wet, my best beds are the ones over the kitchen."],
      late:["Logo começa o coro dos que só vão ficar pra mais uma.","Any minute now we’ll hear the chorus of “Just one more.”"],
      close:["Quando você aparece, até eu tenho vontade de sentar do outro lado do balcão.","When you turn up, even I want to sit on the other side of the counter."],
      water:["A Fonte voltou e o povo agora chega com o cantil cheio. O vinho continua saindo bem.","Since the Fountain came back, people arrive with full flasks. Wine still sells just fine."],
      memory:["Lembrei a última estrofe da canção da estalagem. Agora preciso esquecer de novo.","I remembered the last verse of the inn song. Now I need to forget it again."],
      life:["Tem andorinha fazendo ninho no beiral. Primeiro casal a trazer a própria cama.","Swallows nesting under the eaves. First couple to bring their own bed."],
      peer:["npc_gruta","Gruta me devolveu uma panela com comida dentro. Assim eu empresto até a cozinha.","Gruta returned a pot full of food. At that rate I’ll lend out the whole kitchen."],
      choices:{
        'sq_orlan_1:perguntar':["Você perguntou pela filha do professor. Até hoje, quando pedem sopa no seis, eu paro um instante.","You asked about the professor’s daughter. I still pause when someone orders soup in room six."],
        'sq_orlan_1:calar':["Agradeço por ter deixado a história do seis quieta. Tem dia que custa falar daquele prato.","Thanks for letting the story of room six rest. Some days it’s hard to talk about that plate."]
      }
    },
    npc_tibbet:{
      base:[
        ["Desculpe, tem uma joaninha na sua manga. Ah, já foi.","Sorry, there’s a ladybug on your sleeve. Oh, there it goes."],
        ["A terra entra por baixo da unha até de luva. Como será que ela faz?","Soil gets under my nails even with gloves on. How does it manage that?"],
        ["Deixo as margaridas no caminho do cemitério. As crianças pulam de uma pra outra.","I leave the daisies along the cemetery path. Children hop from one to the next."],
        ["Você prefere flor com cheiro forte? Eu espirro, mas gosto.","Do you like strong-smelling flowers? They make me sneeze, but I do."],
        ["Fiz uma vela dos restinhos das outras. Ficou de sete cores!","I made a candle from the ends of the others. Seven colors!"],
        ["Quando varro o templo, começo pelos cantos. Dá tempo das aranhas fugirem.","I sweep the corners of the temple first. Gives the spiders time to get away."],
        ["Tem gente que vem conversar no cemitério. Eu faço barulho com o regador pra avisar que tô ali.","People come to the cemetery to talk. I rattle the watering can so they know I’m there."],
        ["Gosto de banco baixo. É mais fácil dividir o almoço com os passarinhos.","I like low benches. Easier to share lunch with the birds."]
      ],
      rain:["A chuva apagou as velas de fora. Vou secar os pavios um por um.","The rain put out the candles outside. I’ll dry the wicks one by one."],
      late:["Já tá escurecendo? Ah, que bom. É quando dá pra ver quais velas faltam.","Getting dark already? Oh, good. That’s when I can see which candles are missing."],
      close:["Quer ficar um pouco comigo? Posso ir tirando o mato enquanto você fala.","Will you stay with me a little? I can weed while you talk."],
      water:["Com a Fonte cheia, agora consigo levar meio regador por vez. Minhas costas agradecem.","With the Fountain full I can carry half a can at a time. My back’s grateful."],
      memory:["Uma senhora lembrou a cantiga do marido. Cantei baixinho com ela até errar a letra.","A lady remembered her husband’s song. I sang along softly until I got the words wrong."],
      life:["Nasceu uma flor entre duas lápides. Acho que os dois ficam com ela, né?","A flower came up between two headstones. I suppose they both get to keep it?"],
      peer:["npc_corvus","O padre Corvus deixa a vassoura do meu lado quando eu cochilo. Acho que é uma dica.","Father Corvus leaves the broom beside me when I doze off. I think it’s a hint."],
      choices:{
        'trust_npc_tibbet_1:esquerda':["Aquela roseira da esquerda pega um sol tão bom. Deitei ali pra conferir de novo.","That rosebush on the left gets such lovely sun. I lay down to check again."],
        'trust_npc_tibbet_1:duas':["Sabe as duas roseiras? A senhora agora leva duas cadeiras. Uma pra mim.","Remember the two rosebushes? The lady brings two chairs now. One for me."]
      }
    },
    npc_tovin:{
      base:[
        ["Acabei de negar licença pra uma barraca de licenças.","I just denied a permit for a permit stall."],
        ["Quem dobra o papel em quatro me dá trabalho em dobro.","Fold a paper in quarters and you double my work."],
        ["A tinta azul é minha. A preta é de uso público. A verde foi um acidente.","Blue ink is mine. Black is for public use. Green was an accident."],
        ["Você assina sempre do mesmo jeito? Excelente qualidade numa pessoa.","Do you always sign the same way? Excellent quality in a person."],
        ["Tentei organizar a despensa por ordem alfabética. O sal ficou longe demais.","Tried arranging my pantry alphabetically. The salt ended up too far away."],
        ["Uma gota de cera a mais e o selo de Merithus ganha uma orelha.","One drop of wax too many and the seal of Merithus grows an ear."],
        ["Tenho um carimbo que diz “recebido”. Ainda espero o recibo da compra.","I own a stamp that says “Received.” Still waiting for the receipt."],
        ["A pior parte de uma fila é a pessoa que vem só fazer uma perguntinha.","Worst part of a queue is the person with just one quick question."]
      ],
      rain:["Papel molhado, assinatura borrada, segunda via. A chuva me dá serviço.","Wet paper, blurred signature, duplicate copy. Rain keeps me busy."],
      late:["Estou fechando o tinteiro. Se for urgente, tenho lápis.","I’m closing the inkwell. If it’s urgent, I have a pencil."],
      close:["Pra você, abro uma exceção. Pode devolver minha pena amanhã.","I’ll make an exception for you. You can return my pen tomorrow."],
      water:["A Fonte voltou. Precisei tirar o aviso de falta de água com uma espátula.","The Fountain’s back. Had to scrape off the water shortage notice with a spatula."],
      memory:["Lembrei a senha do armário de licenças antigas. Agora, onde pus a chave?","I remember the password for the old permit cabinet. Now where did I put the key?"],
      life:["Uma trepadeira cobriu o edital. Primeira vez que alguém para pra olhar.","A vine covered the notice. First time anyone’s stopped to look."],
      peer:["npc_mara","Mara reconhece minha letra até de cabeça pra baixo. Virei a mesa pra testar.","Mara can read my writing upside down. I turned the desk around to test it."],
      choices:{
        'sq_tovin_1:comparar':["Depois daquela comparação, guardo os três recibos juntos. Separados, quase não se vê a falha.","Since that comparison I keep the three receipts together. Apart, the flaw is easy to miss."],
        'sq_tovin_1:arquivar':["A pergunta que deixei na margem do aviso era a lápis. Já precisei avivar o traço.","That question in the margin of the notice was in pencil. I’ve already had to trace over it."]
      }
    },
    npc_velorin:{
      base:[
        ["A praça me parecia maior quando ainda se podia atravessá-la sem parar pra conversar.","The square seemed bigger when I could still cross it without stopping to talk."],
        ["Sabe por que apoio reuniões curtas? As cadeiras da Câmara.","Know why I favor short meetings? The Council chairs."],
        ["O primeiro banco da aldeia era um tronco. Ainda sinto falta do encosto que ele nunca teve.","The village’s first bench was a log. I still miss the backrest it never had."],
        ["Há anos ensaio um discurso de três palavras. “Vamos comer, senhores.”","For years I’ve practiced a three-word speech. “Let’s eat, gentlemen.”"],
        ["Quando alguém diz “no meu tempo”, eu me pergunto a quem pertence o tempo agora.","When someone says “in my day,” I wonder whose day it is now."],
        ["Kanthor me dê paciência pra ouvir a mesma proposta com outro nome.","May Kanthor grant me patience to hear the same proposal under a new name."],
        ["Gosto de ler as dedicatórias dos livros usados. Às vezes fico por ali mesmo.","I like reading the inscriptions in secondhand books. Sometimes I stop there."],
        ["O que você mudaria na praça? Pode pensar. Eu demorei vinte anos pra decidir.","What would you change about the square? Take your time. I took twenty years to decide."]
      ],
      rain:["A chuva me poupa de regar os vasos. Sobrou tempo pra uma boa prosa.","Rain saves me watering the pots. Leaves time for a good chat."],
      late:["Nesta luz, até minha letra de rapaz parece legível.","In this light even my boyhood handwriting looks legible."],
      close:["Sente aqui. Gosto de ouvir você discordar de mim sem pedir licença antes.","Sit here. I like hearing you disagree with me without asking permission first."],
      water:["A Fonte voltou e lá se foi meu canto sossegado. Que saudade eu tinha desse barulho.","The Fountain’s flowing and there goes my quiet corner. How I missed that noise."],
      memory:["Lembrei de uma votação que ganhei por um voto. Passei anos agradecendo à pessoa errada.","I recalled a motion I won by one vote. For years I thanked the wrong person."],
      life:["Uma criança me mostrou uma muda na praça. Quer saber se estarei aqui quando der sombra. Espero que sim.","A child showed me a sapling in the square. Asked if I’d be here when it casts shade. I hope so."],
      peer:["npc_corvus","Corvus ainda dobra as cartas como fazia na escola. Nunca consigo abrir sem rasgar um canto.","Corvus still folds letters the way he did in school. I always tear a corner opening them."],
      choices:{
        'trust_npc_velorin_1:perguntar':["Ainda penso na sua pergunta sobre a ata. Minha assinatura pesa bem mais que aquele voto.","I still think about your question about the minutes. My signature weighs more than that vote."],
        'trust_npc_velorin_1:calar':["A cadeira perto do fogo tem outra vantagem. Dali se ouve tudo que cochicham na Câmara.","That chair by the fire has another advantage. You hear every whisper in the Council."]
      }
    },
    npc_yael:{
      base:[
        ["Moeda boa canta. A falsa faz um barulhinho triste.","A good coin sings. A fake makes a sad little sound."],
        ["Se for olhar por cima do ombro, finja que tá espreguiçando.","If you’re going to look over your shoulder, pretend you’re stretching."],
        ["Tem bolso que só se acha virando a roupa do avesso.","Some pockets only show up when you turn the coat inside out."],
        ["Gosto de peixe assado com limão. Detesto quando o cheiro me segue até em casa.","I like grilled fish with lemon. I hate when the smell follows me home."],
        ["Sabe guardar segredo? Comece guardando essa cara de espanto.","Can you keep a secret? Start by hiding that look of surprise."],
        ["Aprendi a dar troco no escuro. Foi caro.","I learned to give change in the dark. Expensive lesson."],
        ["Uma cortina bem pesada vale por duas portas. E nunca range.","One thick curtain is worth two doors. Never creaks either."],
        ["Nyx me livre de freguês que anuncia quanto trouxe.","Nyx spare me customers who announce how much they brought."]
      ],
      rain:["Com essa chuva, quem me segue deixa assinatura no barro.","In this rain anyone following me signs their name in mud."],
      late:["Agora que a luz tá indo embora, dá pra ver quem ficou só pra olhar.","Now the light’s fading, I can see who stayed just to watch."],
      close:["Se algum dia eu bater na sua porta sem nada pra vender, passa um café?","If I ever knock on your door with nothing to sell, will you make coffee?"],
      water:["A Fonte voltou a correr. Se precisar falar baixo, ali é um bom lugar.","The Fountain’s running again. Good spot for a quiet word."],
      memory:["Que coisa, lembrar do rosto de alguém e esquecer quanto me deve. Deve ser a idade.","Imagine remembering a face and forgetting how much it owes me. Must be getting old."],
      life:["Tem broto até na fresta da minha janela. Vou deixar crescer. Gosto de privacidade.","Even my windowsill’s sprouting. I’ll let it grow. I like my privacy."],
      peer:["npc_maelor","Maelor me pediu um minuto de silêncio. Dei dois. No terceiro ele já estava cantando.","Maelor asked me for a minute of silence. I gave him two. By the third he was singing."],
      choices:{
        'sq_yael_1:metade':["Agora que sabe das duas metades, adivinha qual de nós tem a letra pior.","Now you know about the two halves, guess which of us has worse handwriting."],
        'sq_yael_1:calar':["Você viu a caderneta e deixou por isso mesmo. Raro, isso.","You saw the ledger and left it at that. That’s rare."]
      }
    },
  };
  globalThis.CotidianoCidade=rows;
  if(typeof module!=='undefined')module.exports=rows;
})();
