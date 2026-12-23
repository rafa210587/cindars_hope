// Convites pessoais em ordem de calendário. Falas de chegada, pós-Água e fase tardia.
(()=>{
  'use strict';
  const invites={
    npc_pip:{
      returns:[
        {"result":["Pip aponta pro seu pé esquerdo. “Esse chegou primeiro. O outro ainda tá pensando.”","Pip points at your left foot. “That one got here first. The other one’s still thinking.”"],"later":["E aí, os dois pés já se entenderam?","So, are your feet getting along yet?"]},
        {"result":["Você sacode duas moedas. “Hund!” Pip abre um olho. “Ah, isso é trapaça boa.”","You shake two coins. “Hund!” Pip peeks. “Oh, that’s good cheating.”"],"later":["Passei o dia tentando fazer aquele barulho com botão.","I spent all day trying to make that sound with buttons."]},
        {"result":["Pip manda você ficar quietinho. Um pardal pousa perto. “Esse eu ainda erro.”","Pip tells you to hold still. A sparrow lands nearby. “I still get that one wrong.”"],"later":["Descobri. Pardal chega com os dois pés juntos.","Figured it out. Sparrows land on both feet."]},
        {"result":["Você para no meio do passo. Pip espera, espera… e espirra de tanto segurar o riso.","You freeze mid-step. Pip waits and waits… then sneezes trying not to laugh."],"later":["Espirro conta como pista? Só pra saber.","Does a sneeze count as a clue? Just asking."]},
        {"result":["Desta vez é Pip que passa de fininho. Só que ele vai narrando a própria fuga.","This time Pip sneaks past you. He narrates his entire escape."],"later":["Eu disse “sem fazer barulho” em voz alta de novo, né?","I said “without making a sound” out loud again, didn’t I?"]},
        {"result":["Você dá três passinhos e volta dois. “Tá voltando pra me buscar?” Pip já estendeu a mão.","Three steps forward, two back. “Coming back for me?” Pip’s hand is already out."],"later":["Hoje eu vim no seu passo. Viu como dá tempo de olhar as coisas?","I walked at your pace today. See how much there is to look at?"]}
      ],
      tie:'npc_hund',title:['Correio de ouvido','By ear'],
      lines:[
        ['Reconheço o Hund pelo troco no bolso. Quer aprender a adivinhar quem vem vindo?','I know Hund by the change in his pocket. Want to learn how to tell who’s coming?'],
        ['Com tanta entrega de remédio, decorei os passos da rua inteira. Quer ver se eu acerto os seus?','All those medicine runs taught me every footstep on the street. Want to see if I know yours?'],
        ['Sabe de quem eu gosto de ouvir os passos? Tenta passar por mim sem eu perceber.','Know whose steps I like hearing? Try sneaking past me.']],
      visit:['Passar na ponta dos pés','Tiptoe past Pip'],
      result:['Pip fecha os olhos. Você mal tira o pé do chão e ele abre um sorriso. “É você!”','Pip shuts his eyes. You barely lift a foot before he grins. “It’s you!”'],
      later:['Você puxa o ar antes de sair na pontinha do pé. Foi assim que eu soube.','You take a breath before you tiptoe. That’s how I knew.']
    },
    npc_velorin:{
      returns:[
        {"result":["“Moção pra encurtar a sessão.” Velorin ergue as duas mãos e sai antes da contagem.","“Motion to cut this meeting short.” Velorin raises both hands and leaves before the count."],"later":["Uma mão era minha. A outra votou pela cadeira.","One hand was mine. The other voted for the chair."]},
        {"result":["Velorin põe a sombra da árvore em votação. Vocês decidem que ela pode andar à vontade.","Velorin calls a vote on the tree’s shadow. You agree it may wander freely."],"later":["A sombra foi a primeira a cumprir a ata.","The shadow was the first to follow the minutes."]}
      ],
      tie:'npc_corvus',title:['Uma moção urgente','An urgent motion'],
      lines:[
        ['Corvus e eu já votamos muita coisa juntos. Quer presidir uma sessão de dois?','Corvus and I have cast many a vote together. Will you chair a meeting of two?'],
        ['Depois de tanta sessão sobre a febre, proponho uma pauta leve. Preside a mesa?','After all those meetings on the fever, I propose a lighter agenda. Will you take the chair?'],
        ['Tenho saudade das pequenas disputas do acampamento. Julga uma delas pra mim?','I miss the little quarrels we had at camp. Will you settle one for me?']],
      visit:['Abrir a sessão','Call the meeting to order'],
      result:['Velorin pede a palavra. Quem lava a panela fica com a raspa? Você vota a favor. Ele já trouxe a colher.','Velorin takes the floor. Should the pot washer get the scrapings? You vote aye. He’s brought his spoon.'],
      later:['Ainda bem que você presidiu a sessão. Eu tinha interesse direto na causa.','Good thing you chaired that meeting. I had a personal stake in the outcome.']
    },
    npc_sylveth:{
      returns:[
        {"result":["A semente escapa. Sylveth apara no punho fechado. “Uma coisa tão pequena já sabe fugir.”","The seed slips out. Sylveth catches it. “So little and already knows how to run.”"],"later":["A fugitiva ganhou um vaso só dela.","The runaway got a pot of her own."]},
        {"result":["Sylveth encosta duas sementes na sua palma. Uma é o botão que caiu da luva dela.","Sylveth puts two seeds in your palm. One is a button from her glove."],"later":["Se brotar outra luva, quero a esquerda.","If another glove sprouts, I need a left one."]},
        {"result":["“Qual pesa mais?” Sylveth espera seu palpite. “Essa. Prometi a primeira flor ao Tibbet.”","“Which is heavier?” Sylveth waits for your guess. “This one. I promised Tibbet the first flower.”"],"later":["Promessa pesa mais que terra, viu?","Promises weigh more than soil, you know."]},
        {"result":["Uma casca seca estala entre seus dedos. Sylveth ri. “Pronto. Acabou de plantar no meu cabelo.”","A dry pod pops in your hand. Sylveth laughs. “There. You’ve planted my hair.”"],"later":["Ainda achei duas no pente.","Found two more in my comb."]}
      ],
      tie:'npc_tibbet',title:['Jardim no escuro','Garden in the dark'],
      lines:[
        ['Tibbet mede o vaso. Eu me guio pelo que cabe entre dois dedos. Quer sentir?','Tibbet measures the pot. I go by what fits between two fingers. Want to feel?'],
        ['Cansei de separar semente de erva pra chá. Vamos achar as de flor de olhos fechados?','I’ve sorted enough herb seeds for tea. Shall we find the flower seeds with our eyes shut?'],
        ['Guardei a semente que mais gosto de tocar. Quer descobrir por quê sem olhar?','I saved my favorite seed to hold. Want to find out why without looking?']],
      visit:['Tatear as sementes','Feel the seeds'],
      result:['Uma bolinha áspera se prende à sua manga. Sylveth mostra a própria manga, coberta delas.','A rough little ball catches on your sleeve. Sylveth shows you her own sleeve, covered in them.'],
      later:['Encontrei outra no cotovelo. Acho que a gente escolheu bem os canteiros.','Found another one on my elbow. I think we picked good flower beds.']
    },
    npc_eiran:{
      returns:[
        {"result":["A frente do cavalo quer correr. As patas de trás exigem uma cenoura. Eiran aceita negociar.","The front wants to gallop. The hind legs demand a carrot. Eiran agrees to negotiate."],"later":["Nunca tive um cavalo tão bom de conta.","Never had a horse so good at bargaining."]},
        {"result":["Eiran imita o trote manco. Você afrouxa o arreio imaginário. Ele sai a galope.","Eiran limps. You loosen the imaginary harness. He breaks into a gallop."],"later":["Boa mão. Reparou no arreio antes de culpar o cavalo.","Good eye. You checked the harness before blaming the horse."]}
      ],
      tie:'npc_hess',title:['Passo trocado','Out of step'],
      lines:[
        ['Mostrei ao Hess como um cavalo anda de arreio torto. Topa fazer as patas de trás?','I showed Hess how a horse walks in a crooked harness. Care to be the hind legs?'],
        ['Faz tempo que eu só vejo bicho parado pra exame. Vamos tirar um trote a quatro pés?','All I see lately is animals standing still for exams. Shall we try a four-footed trot?'],
        ['Com você eu até arrisco um galope. Quer fazer metade de um cavalo?','With you I might even risk a gallop. Want to be half a horse?']],
      visit:['Ensaiar o trote','Try a trot'],
      result:['Vocês acertam o trote de primeira. Na curva, a metade de trás decide pastar. Eiran desaba de rir.','You get the trot right away. On the turn, the back half stops to graze. Eiran doubles over laughing.'],
      later:['Conheço bem aquele cavalo. Sempre dá fome na curva.','I know that horse well. Always gets hungry on the bend.']
    },
    npc_mirela:{
      returns:[
        {"result":["Mirela desenha um bolso pra guardar chuva. Você sugere um botão. “Melhor uma rolha.”","Mirela sketches a pocket for rain. You suggest a button. “Better use a cork.”"],"later":["Faltou um bolso seco pros fósforos.","We forgot a dry pocket for the matches."]},
        {"result":["Você pede um bolso pro silêncio. Mirela corta o fio do guizo da tesoura.","You ask for a pocket for silence. Mirela snips the bell off her scissors."],"later":["Que sossego pra costurar, hein?","Lovely and quiet for sewing, isn’t it?"]}
      ],
      tie:'npc_brumdar',title:['Bolso de sonho','Dream pocket'],
      lines:[
        ['Brumdar me pediu um forro bem fino. E você, o que guardaria num bolso feito sob medida?','Brumdar asked for a thin lining. What would you keep in a pocket made just for you?'],
        ['Já fiz bolso pra tanto frasco. Vamos inventar um pra uma coisa impossível?','I’ve sewn so many pockets for vials. Shall we dream up one for something impossible?'],
        ['Queria guardar uma tarde inteira no bolso. Me ajuda a tirar as medidas?','I’d like to keep a whole afternoon in my pocket. Help me take measurements?']],
      visit:['Desenhar um bolso no ar','Sketch a pocket in the air'],
      result:['Você abre os braços. Mirela mede de uma ponta à outra e acrescenta dois dedos de folga pra caber uma visita.','You spread your arms. Mirela measures fingertip to fingertip and adds two fingers’ width for a visitor.'],
      later:['Pensei melhor. O nosso bolso precisa de uma janela.','On second thought, our pocket needs a window.']
    },
    npc_liora:{
      returns:[
        {"result":["“Meu coração bateu mais forte…” Você completa com “na porta”. Liora bate duas vezes na mesa, no tom.","“My heart knocked hard…” You add “on the door.” Liora taps the table twice, in tune."],"later":["Faltou perguntar quem era antes do refrão.","We forgot to ask who it was before the chorus."]},
        {"result":["Liora sustenta a nota até você achar uma rima pra caldo. “Escaldo!” Ela sopra a última sílaba.","Liora holds a note until you rhyme stew with “too hot for you.” She blows on the last syllable."],"later":["A Gruta vai querer ouvir essa entre duas panelas.","Gruta will want that one between pots."]},
        {"result":["“Eu te daria a lua…” “Qual?” Liora perde a entrada e começa a rir.","“I’d give you the moon…” “Which one?” Liora misses her cue and laughs."],"later":["Vou precisar de três estrofes.","I’ll need three verses."]}
      ],
      tie:'npc_gruta',title:['Rima de colher','Spoon rhymes'],
      lines:[
        ['Gruta me paga em caldo se eu repetir uma canção. Me ajuda a mudar só uma rima?','Gruta pays me in soup for an encore. Help me change just one rhyme?'],
        ['De tanto cantar baixinho pros doentes, esqueci como se faz graça. Vem rimar comigo?','I’ve sung so softly for the sick I’ve forgotten how to be funny. Come make up rhymes with me?'],
        ['Quero cantar uma bobagem só pra você. Me dá a última palavra do verso?','I want to sing something silly just for you. Will you give me the last word of the verse?']],
      visit:['Completar o verso','Finish the verse'],
      result:['“Meu grande amor veio me ver, trazendo na mão uma…” “Colher!” Liora faz uma reverência à colher invisível.','“My love came by beneath the moon, holding up a…” “Spoon!” Liora bows to the invisible spoon.'],
      later:['A colher ganhou um solo. Ainda estou escolhendo o talher que vai acompanhar.','The spoon got a solo. I’m still picking the cutlery to back it up.']
    },
    npc_savra:{
      returns:[
        {"result":["“Cheiro de quê?” Você diz domingo. Savra demora um pouco. “Pano quente cobrindo a massa, né?”","“Smells like what?” You say Sunday. Savra pauses. “A warm cloth over dough, right?”"],"later":["Deixei o pão crescer mais um pouco hoje.","I let the bread rise a little longer today."]},
        {"result":["Savra amassa uma folha. “Lembra sopa?” Você sente terra. Ela vira o ramo. A raiz ainda está ali.","Savra crushes a leaf. “Soup?” You smell soil. She turns the sprig over. The root’s still there."],"later":["Um nariz desses me faz falta na hora de separar os ramos.","I could use that nose when sorting herbs."]}
      ],
      tie:'npc_eiran',title:['Cheiro de casa','A scent of home'],
      lines:[
        ['Eiran diz que o cheiro de feno avisa que ele chegou em casa. Quer descobrir o seu comigo?','Eiran says the smell of hay tells him he’s home. Shall we find yours?'],
        ['Ultimamente toda erva me lembra a febre. Me ajuda a lembrar de uma cozinha?','Every herb reminds me of the fever lately. Help me remember a kitchen?'],
        ['Tenho uma lembrança boa presa num raminho. Quer trocar lembranças comigo?','I have a good memory tucked in a sprig. Want to trade memories?']],
      visit:['Sentir o aroma do ramo','Smell the sprig'],
      result:['Savra esfrega uma folha entre os dedos. Você lembra de pão quente. Ela lembra da mão que cortava as fatias tortas.','Savra rubs a leaf between her fingers. You remember warm bread. She remembers the hand that cut the crooked slices.'],
      later:['A fatia torta tinha uma vantagem. A manteiga toda ficava de um lado só.','Those crooked slices had one advantage. All the butter pooled at one end.']
    },
    npc_brumdar:{
      returns:[
        {"result":["Dois riscos viram um telhado. Brumdar põe o polegar embaixo. “Agora tem gente.”","Two lines form a roof. Brumdar puts his thumb under it. “Now someone lives there.”"],"later":["Fiz a marca por dentro. Quem segura a peça é que vê.","I put the mark inside. Only the hand holding it sees."]},
        {"result":["Você sugere um X. Brumdar arredonda as pontas. “Pra não prender na manga da Dagna.”","You suggest an X. Brumdar rounds the tips. “So it won’t catch on Dagna’s sleeve.”"],"later":["Um risco bom também sabe onde parar.","A good line knows where to stop."]}
      ],
      tie:'npc_dagna',title:['Marca de mestre','Maker’s mark'],
      lines:[
        ['Marco os martelos da Dagna. Queria uma marca minha. Dá um palpite?','I mark Dagna’s hammers. I’d like a mark of my own. Any ideas?'],
        ['Marquei tanto balde pra água que enjoei das letras. Inventa um sinal comigo?','Stamped so many water buckets I’m sick of letters. Help me make up a sign?'],
        ['Uma marca que só nós dois entendemos. Que tal?','A mark just the two of us understand. What do you say?']],
      visit:['Sugerir dois traços','Suggest two strokes'],
      result:['Você cruza os indicadores. Brumdar afasta um deles até sobrar uma fresta. “Pra luz passar.”','You cross your index fingers. Brumdar shifts one until a gap opens. “Lets the light through.”'],
      later:['Testei a marca. A luz passou.','Tried the mark. Light came through.']
    },
    npc_sael:{
      returns:[
        {"result":["Sael mede o peixe pela sombra. Você inclina a mão até a sombra alcançar a rua. “Maré boa!”","Sael measures the fish by its shadow. You tilt your hand until it reaches the street. “Good tide!”"],"later":["Da próxima vez a gente mede ao pôr do sol.","Next time we measure at sunset."]},
        {"result":["Você aproxima os dedos. Sael suspira. “Tá bem. Esse era o peixe. Agora mostra a onda.”","You pinch your fingers together. Sael sighs. “Fine. That was the fish. Now show me the wave.”"],"later":["A onda era enorme. Isso eu juro.","The wave was huge. That part I swear."]},
        {"result":["Sael enrola a linha imaginária até você puxar do outro lado. “Era você que levava minha isca?”","Sael reels in an imaginary line. You tug back. “Was it you stealing my bait?”"],"later":["Fiquei com uma dúvida. Você prefere minhoca ou pão?","One question. Worms or bread?"]}
      ],
      tie:'npc_ozzra',title:['História de pesca','Fish story'],
      lines:[
        ['Ozzra já viu minhas contas da maré. Quer ver como eu calculo o tamanho de um peixe?','Ozzra’s seen my tide figures. Want to see how I measure a fish?'],
        ['Chega de falar da água por um instante. Me ajuda a contar vantagem do peixe que escapou?','Enough talk of water for a bit. Help me brag about the one that got away?'],
        ['Meu melhor peixe já cresceu de tanto eu contar a história. Quer dar mais uma aumentada?','My best fish grows every time I tell the tale. Care to stretch it a little further?']],
      visit:['Mostrar o tamanho do peixe','Show how big the fish was'],
      result:['Sael estica os braços até onde dá. Você se põe ao lado dele pra mostrar quanto ainda falta de cauda.','Sael stretches his arms as wide as he can. You stand beside him to show how much tail is still missing.'],
      later:['Na próxima vez que eu contar, vou precisar de você pra fazer a cauda.','Next time I tell that story I’ll need you there for the tail.']
    },
    npc_renko:{
      returns:[
        {"result":["“Brisa de manhã, fresquinha!” Você abre a mão vazia. Renko confere o troco invisível.","“Fresh morning breeze!” You open an empty hand. Renko counts the invisible change."],"later":["Fechei o caixa. Sobrou uma rajada.","Closed the till. One gust left over."]},
        {"result":["Você pede vento de popa. Renko dá a volta pra soprar nas suas costas.","You order a tailwind. Renko walks around to blow on your back."],"later":["Entrega em domicílio custa dobrado.","Home delivery costs double."]}
      ],
      tie:'npc_mella',title:['Pregão de vento','A pitch for the wind'],
      lines:[
        ['Mella acha que eu venderia até o vento. Quer ouvir meu pregão e dar uma nota?','Mella thinks I could sell the wind. Care to rate my sales pitch?'],
        ['Depois de tanto anunciar sabão, quero vender uma brisa. Faz o papel de freguês?','After all that hawking soap, I’d like to sell a breeze. Play the customer?'],
        ['Preciso de alguém que conheça meus três sorrisos. Quer testar um pregão novo?','I need someone who knows all three of my smiles. Want to try out a new pitch?']],
      visit:['Pedir uma amostra de vento','Ask for a sample of wind'],
      result:['Renko sopra na sua mão. Você pede pra embrulhar. Pela primeira vez ele fica sem resposta.','Renko blows on your hand. You ask for it gift-wrapped. For once he’s lost for words.'],
      later:['Pensei na sua encomenda. E se eu mandar o vento dentro de um assobio?','About your order. Could I send the wind inside a whistle?']
    },
    npc_zrix:{
      returns:[
        {"result":["Você desenha um pé descalço. Zrix acrescenta uma bota tombada. “Parada longa.”","You draw a bare foot. Zrix adds a boot on its side. “Long stop.”"],"later":["A bota coube no mapa. O cheiro ficou de fora.","The boot fit on the map. The smell didn’t."]},
        {"result":["Zrix copia seu círculo torto. “Uma roda?” Você boceja. Ele desenha uma rede no meio.","Zrix copies your crooked circle. “A wheel?” You yawn. He draws a hammock inside."],"later":["Primeira legenda que me deu sono. Funciona.","First map key that made me sleepy. It works."]}
      ],
      tie:'npc_hund',title:['Legenda de viagem','A traveler’s key'],
      lines:[
        ['Hund pede que eu marque as paradas das caravanas. Quer inventar o símbolo de uma boa parada?','Hund wants the caravan stops marked. Want to invent a symbol for a good stop?'],
        ['Meu mapa anda cheio de avisos. Vamos desenhar um sinal pra onde dá gosto de ficar?','My map’s full of warnings lately. Shall we draw a sign for somewhere worth lingering?'],
        ['Se eu quisesse marcar onde encontrei boa companhia, que sinal você faria?','If I wanted to mark where I found good company, what sign would you draw?']],
      visit:['Esboçar a legenda','Sketch the map key'],
      result:['Você sugere um banco. Zrix desenha dois pares de botas embaixo dele, um de frente pro outro.','You suggest a bench. Zrix sketches two pairs of boots underneath, toes pointing toward each other.'],
      later:['Tive que diminuir as botas. Já estavam tapando uma estrada inteira.','Had to shrink the boots. They were covering a whole road.']
    },
    npc_yael:{
      returns:[
        {"result":["“Do que sente falta?” “De chegar.” Yael enfia as mãos nos bolsos. “Essa vale por duas.”","“What do you miss?” “Arriving.” Yael pockets her hands. “That counts for two.”"],"later":["Cheguei cedo hoje. Pra aproveitar a chegada.","I got here early. To enjoy arriving."]},
        {"result":["“Que barulho dá saudade?” Yael responde antes de você. “Chave do lado de fora.”","“What sound do you miss?” Yael answers first. “A key outside the door.”"],"later":["Uma chave só. Um molho inteiro já é visita demais.","One key. A whole ring means too much company."]},
        {"result":["Vocês dizem “café” ao mesmo tempo. Yael franze a testa. “Eu nem gosto de café.”","You both say “coffee.” Yael frowns. “I don’t even like coffee.”"],"later":["Era da pausa que eu sentia falta.","It was the break I missed."]}
      ],
      tie:'npc_maelor',title:['Uma pergunta só','One question'],
      lines:[
        ['Maelor leva uma eternidade pra responder. Quer brincar de responder sem pensar?','Maelor takes forever to answer. Want to try answering without thinking?'],
        ['Andam me fazendo perguntas compridas. Troca uma bem curtinha comigo?','People keep asking me long questions. Trade me a short one?'],
        ['Com você até dá pra responder de primeira. Uma pergunta pra cada lado?','With you I can say the first thing that comes to mind. One question each?']],
      visit:['Perguntar o que dá saudade','Ask what she misses'],
      result:['“Meias secas”, diz Yael. “E você?” A resposta é a mesma. Ela olha de relance pras suas botas.','“Dry socks,” says Yael. “You?” Same answer. She steals a glance at your boots.'],
      later:['Desde aquela pergunta eu carrego um par a mais.','Been carrying a spare pair ever since that question.']
    },
    npc_dagna:{
      returns:[
        {"result":["Dagna assobia. Você faz bico. “Igualzinho!” A pedra tem até uma covinha.","Dagna whistles. You purse your lips. “A perfect match!” Even the dimple’s there."],"later":["A pedra assobia pior que você.","The stone whistles worse than you."]},
        {"result":["Você cruza os olhos. Dagna encosta dois seixos no nariz e perde a pose primeiro.","You cross your eyes. Dagna holds two pebbles to her nose and cracks up first."],"later":["Tá doendo aqui. De rir, criatura!","It hurts right here. From laughing, you goose!"]},
        {"result":["Dagna vira a pedra de cabeça pra baixo. “Agora sou eu antes do desjejum.”","Dagna turns the stone upside down. “Now it’s me before breakfast.”"],"later":["Dei um banho nela. Continua de mau humor.","Gave it a bath. Still grumpy."]},
        {"result":["Você estufa as bochechas. Dagna tira outra pedra do bolso. “Pra essa eu trouxe reserva.”","You puff out your cheeks. Dagna pulls out another stone. “Brought a spare for that one.”"],"later":["Dois bolsos furados. Valeu a pena.","Two holes in my pockets. Worth it."]}
      ],
      tie:'npc_brumdar',title:['Pedra com cara','A face in stone'],
      lines:[
        ['Brumdar vê rachadura em tudo. Eu vejo uns narizes ótimos. Quer dar uma olhada?','Brumdar sees cracks everywhere. I see some fine noses. Care to look?'],
        ['De tanto procurar infiltração, achei uma cara conhecida na pedra. Quer adivinhar de quem?','Looking for leaks, I found a familiar face in a stone. Want to guess whose?'],
        ['Ando com uma pedra no bolso que faz a sua cara quando eu conto vantagem. Quer comparar?','Got a stone in my pocket that makes the face you pull when I brag. Want to compare?']],
      visit:['Imitar a cara da pedra','Mimic the stone’s face'],
      result:['Você ergue uma sobrancelha. Dagna vira a pedra de lado e lá está a mesma sobrancelha, em quartzo branco.','You raise an eyebrow. Dagna turns the stone sideways and there it is, the same eyebrow in white quartz.'],
      later:['Contei pra pedra que abri uma galeria inteira sozinha. Fez aquela sua cara.','Told the stone I dug a whole gallery on my own. It gave me that look of yours.']
    }
  };
  globalThis.ConvitesSemeioBrasa=invites;
  if(typeof module!=='undefined') module.exports=invites;
})();
