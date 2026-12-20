/* Cenas e escolhas dos pedidos pessoais. O texto vem do ENREDO; a amizade nunca fica negativa. */
(function(){
'use strict';
// Janelas de horário. Devolvem o motivo do bloqueio ou vazio.
const noite=s=>s.hour>=20||s.hour<5?'':'Volte à noite.';
const madrugada=s=>s.hour>=0&&s.hour<2?'':'Volte depois da meia-noite, antes das 2h.';
const fimDeTarde=s=>s.hour>=18&&s.hour<23?'':'Volte no fim da tarde, entre 18h e 23h.';
const expediente=s=>s.hour>=9&&s.hour<18?'':'Volte durante o expediente, entre 9h e 18h.';
const T=(pt,en)=>({pt,en});
// Cada cena: when (opcional, só para pedidos de conversa), text, choices[{id,tags,label,result,friend,flags,attitude,hours}]
// tags são os temas da escolha; os valores de cada morador em relacoes-moradores.js reagem a eles..
// attitude grava como o morador passa a tratar o jogador, até outra escolha mudar.
const scenes={
 sq_pip_1:{text:T('Pip pega a encomenda e a mochila rasga na costura. Cai um maço de envelopes e uma ficha com um endereço: o lote do portão sul. Ele finge que não viu você olhar.',
   'Pip takes the parcel and his bag splits at the seam. A bundle of envelopes falls out, with a card bearing an address: the south gate lot. He pretends not to see you looking.'),
  choices:[
   {id:'ler',label:T('Ler a ficha antes de devolver','Read the card before giving it back'),result:T('No verso, alguém escreveu à mão: “sementes pintadas, para a casa do portão sul”. Pip pega a ficha de volta devagar.','On the back, someone wrote by hand: “speckled seeds, for the south gate house”. Pip takes the card back slowly.'),flags:['pip_ficha_lida']},
   {id:'devolver',tags:['discricao'],label:T('Devolver sem ler','Give it back without reading'),result:T('Pip guarda a ficha no bolso da frente, onde não rasga. “Obrigado. É de uma entrega que eu ainda não sei fazer.”','Pip tucks the card in his front pocket, where it won\u2019t tear. “Thanks. It\u2019s a delivery I don\u2019t know how to make yet.”'),friend:{npc_pip:4}}]},
 sq_pip_2:{when:fimDeTarde,text:T('No Jardim das Estátuas, Pip assobia duas notas ruins. “Era assim. Só que era voz de gente. Parecia minha mãe imitando o prefeito.”',
   'In the Statue Garden, Pip whistles two bad notes. “It went like that. Only it was a person\u2019s voice. It sounded like my mom imitating the mayor.”'),
  choices:[
   {id:'procurar',tags:['coragem'],label:T('Procurar a origem do som com ele','Look for the source of the sound with him'),result:T('Atrás da estátua, um parafuso vibra quando a água sobe nos canos. Pip encosta a orelha e não diz nada por um tempo.','Behind the statue, a bolt hums when the water rises in the pipes. Pip presses his ear to it and says nothing for a while.'),friend:{npc_pip:3},flags:['pip_jardim_pedra']},
   {id:'vento',label:T('Dizer que deve ser o vento','Say it must be the wind'),result:T('“Vento não imita prefeito”, ele diz, e vai embora assobiando as duas notas.','“Wind doesn\u2019t imitate mayors,” he says, and walks off whistling the two notes.'),friend:{npc_pip:-2}}]},
 sq_pip_3:{text:T('A carta trocada tem o carimbo do correio da última noite dos pais de Pip. Na assinatura do recebimento está o nome de Gruta. Pip lê duas vezes. “Ela disse que não tinha ido lá.”',
   'The mixed-up letter bears the post office stamp from the last night of Pip\u2019s parents. The receipt is signed by Gruta. Pip reads it twice. “She said she never went there.”'),
  choices:[
   {id:'cobrar',tags:['verdade_publica', 'coragem'],label:T('Ficar ao lado de Pip quando ele for cobrar','Stand with Pip when he confronts her'),result:T('Pip bate à porta da taverna. Gruta abre, vê a carta e se senta no degrau. Pela primeira vez, não oferece comida.','Pip knocks at the tavern. Gruta opens, sees the letter and sits on the step. For the first time, she offers no food.'),friend:{npc_pip:5,npc_gruta:-4},flags:['pip_cobrou_gruta'],attitude:{npc_gruta:'disdain'}},
   {id:'juntos',tags:['misericordia'],label:T('Propor que os três conversem juntos','Suggest the three of you talk together'),result:T('Gruta fecha a taverna mais cedo. Os três ficam na cozinha até o caldo esfriar. Ninguém sai com raiva. Ninguém sai inteiro.','Gruta closes the tavern early. The three of you stay in the kitchen until the broth goes cold. Nobody leaves angry. Nobody leaves whole.'),friend:{npc_pip:3,npc_gruta:3},flags:['pip_conversa_gruta']},
   {id:'esperar',tags:['guardar_segredo'],label:T('Pedir a Pip que espere Gruta contar','Ask Pip to wait for Gruta to tell him'),result:T('Pip guarda a carta na mochila remendada. “Espero. Mas não muito.”','Pip puts the letter in his patched bag. “I\u2019ll wait. But not long.”'),friend:{npc_pip:-2,npc_gruta:4},flags:['pip_esperou_gruta']}]},
 sq_gruta_1:{text:T('Gruta prova uma uva, faz careta e põe o cacho no balcão. “Para o assado. Se a Liora cantar a do moinho de novo, vira caldo.” Da mesa do canto, Liora pede uma história para a música da noite.',
   'Gruta tastes a grape, grimaces and sets the bunch on the counter. “For the roast. If Liora sings the mill song again, it\u2019s broth.” From the corner table, Liora asks for a story for tonight\u2019s song.'),
  choices:[
   {id:'verdade',label:T('Contar a Liora uma coisa boa que aconteceu','Tell Liora something good that happened'),result:T('Liora canta a sua história. Gruta serve o assado sem comentar. Na saída, você ouve as duas rindo.','Liora sings your story. Gruta serves the roast without a word. On your way out, you hear them both laughing.'),friend:{npc_liora:3,npc_gruta:2}},
   {id:'peixe',label:T('Inventar o peixe com aliança','Make up the fish with a wedding ring'),result:T('Na terceira estrofe, Orlan apalpa o próprio dedo. Gruta vê o gesto e a música acaba ali. Amanhã a cidade inteira vai perguntar pelo peixe.','By the third verse, Orlan feels his own finger. Gruta sees it and the song ends right there. Tomorrow the whole town will ask about the fish.'),friend:{npc_liora:4},flags:['peixe_alianca']}]},
 sq_gruta_2:{text:T('Gruta limpa o peixe e abre o livro de fiados no balcão. “Metade dessas casas é da rua do conduto. Febre não paga conta. Me ajuda a decidir.”',
   'Gruta cleans the fish and opens her tab book on the counter. “Half these houses are on the conduit street. Fever doesn\u2019t pay bills. Help me decide.”'),
  choices:[
   {id:'prazo',tags:['cobranca'],label:T('Cobrar com prazo','Collect, with a deadline'),result:T('Gruta anota um prazo ao lado de cada nome. “Prazo é uma forma educada de perdão.”','Gruta writes a deadline beside each name. “A deadline is a polite kind of forgiveness.”'),friend:{npc_gruta:2,npc_renko:2}},
   {id:'perdoar',tags:['misericordia'],label:T('Perdoar as dívidas das famílias doentes','Forgive the sick families\u2019 debts'),result:T('Ela risca uma página inteira e guarda o lápis atrás da orelha. Renko, no balcão, finge que não viu.','She crosses out a whole page and tucks the pencil behind her ear. Renko, at the counter, pretends he didn\u2019t see.'),friend:{npc_gruta:3,npc_mella:2,npc_renko:1},flags:['gruta_perdoou']}]},
 sq_gruta_3:{text:T('Com o banquete na mesa, Gruta se senta pela primeira vez na noite. “Prometi à Nela que buscava o menino. Fui. Voltei sozinha. Ele estava dormindo e eu não tive coragem de acordar pra dizer.”',
   'With the feast on the table, Gruta sits down for the first time all night. “I promised Nela I\u2019d fetch the boy. I went. I came back alone. He was asleep and I didn\u2019t have the courage to wake him and tell him.”'),
  choices:[
   {id:'guardar',tags:['guardar_segredo'],label:T('Guardar o segredo dela','Keep her secret'),result:T('“Obrigada. Um dia eu conto. Não hoje.” Ela empurra o melhor pedaço para o seu lado.','“Thank you. Someday I\u2019ll tell him. Not today.” She pushes the best piece toward you.'),friend:{npc_gruta:5},flags:['gruta_segredo_guardado'],attitude:{npc_gruta:'happiness'}},
   {id:'pip',tags:['coragem'],label:T('Levar Gruta até Pip agora','Take Gruta to Pip right now'),result:T('Pip ouve tudo sentado na escada. Quando ela termina, ele pergunta se a mãe disse alguma coisa. Gruta diz que sim. Pip pede que ela conte de novo amanhã.','Pip hears it all sitting on the stairs. When she finishes, he asks if his mother said anything. Gruta says yes. Pip asks her to tell it again tomorrow.'),friend:{npc_gruta:2,npc_pip:4},flags:['gruta_contou_pip'],attitude:{npc_gruta:'happiness',npc_pip:'happiness'}}]},
 sq_yael_1:{when:madrugada,text:T('Yael conta as moedas e falta troco. “Vai na loja da Sethra. Diz que é pra mim.” Sethra entrega as moedas certas antes de você dizer a quantia. Na volta, você nota que a caderneta de Yael tem só metade das páginas.',
   'Yael counts coins and is short on change. “Go to Sethra\u2019s shop. Say it\u2019s for me.” Sethra hands over the right coins before you name the amount. Back at the stall, you notice Yael\u2019s ledger has only half its pages.'),
  choices:[
   {id:'metade',label:T('Perguntar pela outra metade','Ask about the other half'),result:T('“Está com ela. Cada uma ficou com a parte em que a outra escrevia.” Yael fecha a caderneta.','“She has it. Each of us kept the part the other wrote in.” Yael closes the ledger.'),friend:{npc_yael:2},flags:['yael_caderneta']},
   {id:'calar',tags:['discricao'],label:T('Não perguntar','Don\u2019t ask'),result:T('Yael agradece e enche um prato atrás da cortina. “Perguntar quem comeu dá direito a lavar as panelas.”','Yael thanks you and fills a plate behind the curtain. “Asking who ate earns you the dishes.”'),friend:{npc_yael:3}}]},
 sq_yael_2:{text:T('Entre as pistas há uma pedra escura do tamanho de um dente. Perto da água, ela sussurra uma criança pedindo “áua”. Yael embrulha a pedra depressa.',
   'Among the clues is a dark stone the size of a tooth. Near water, it whispers a child asking for “wawa”. Yael wraps it up quickly.'),
  choices:[
   {id:'devolver',tags:['misericordia'],label:T('Deixar a pedra com Yael','Leave the stone with Yael'),result:T('“Essa eu procuro há anos. Não é minha. Mas sou eu que tenho que devolver.”','“I\u2019ve looked for this one for years. It isn\u2019t mine. But I\u2019m the one who has to return it.”'),friend:{npc_yael:4},flags:['pedra_ilessa_yael']},
   {id:'voz',label:T('Perguntar de quem é a voz','Ask whose voice it is'),result:T('“De um menino chamado Oren. A mãe dele quis esquecer o som e depois quis de volta.” Yael não explica mais.','“A boy named Oren\u2019s. His mother wanted to forget the sound, then wanted it back.” Yael explains no further.'),friend:{npc_yael:2},flags:['oren_nome']}]},
 sq_yael_3:{when:noite,text:T('Atrás da cortina, Yael confessa: para recomprar uma pedra, vendeu a um colecionador a escuta de três relatos guardados em confiança. O de Mella, o de Gurd e o de Nela. Duas cópias já voltaram. A terceira, não.',
   'Behind the curtain, Yael confesses: to buy back a stone, she sold a collector a listening of three accounts kept in trust. Mella\u2019s, Gurd\u2019s and Nela\u2019s. Two copies have come back. The third hasn\u2019t.'),
  choices:[
   {id:'particular',tags:['discricao', 'misericordia'],label:T('Avisar as famílias em particular','Tell the families privately'),result:T('Vocês batem em duas portas naquela noite. Mella amassa o pão em silêncio. Gurd chama Hund. Na saída, Hund pergunta se você tem troco.','You knock on two doors that night. Mella kneads bread in silence. Gurd calls Hund. On the way out, Hund asks if you have change.'),friend:{npc_yael:3,npc_gurd:3,npc_hund:2,npc_mella:-2},flags:['silencio_particular']},
   {id:'mara',tags:['verdade_publica'],label:T('Entregar os recibos a Mara','Hand the receipts to Mara'),result:T('Mara abre um processo e Tovin cruza as notas. Yael assina tudo sem pedir para ler.','Mara opens a case and Tovin cross-checks the notes. Yael signs everything without asking to read it.'),friend:{npc_yael:-3,npc_tovin:4,npc_mara:3},flags:['silencio_publico'],attitude:{npc_yael:'disdain'}}]},
 sq_maelor_1:{when:noite,text:T('Na ronda, Maelor pede que você conte as luas no céu e depois na água.',
   'On his round, Maelor asks you to count the moons in the sky, then in the water.'),
  choices:[
   {id:'falta',label:T('Duas no céu, três na água','Two in the sky, three in the water'),result:T('“Isso. Falta uma lá em cima.” Ele vira a caneca da fazenda e passa o dedo nos três riscos de dentro. “Alguém lavou bem a peça.”','“Right. One\u2019s missing up there.” He turns over the farm mug and runs a finger over the three marks inside. “Someone washed it well.”'),friend:{npc_maelor:4},flags:['luas_contadas']},
   {id:'tres',label:T('Três em cada','Three in each'),result:T('Maelor olha de novo e demora. “Então hoje ela não está olhando.” Ele termina a ronda calado.','Maelor looks again, a long time. “Then she isn\u2019t watching tonight.” He finishes the round in silence.'),friend:{npc_maelor:1}}]},
 sq_maelor_2:{text:T('O registro apagado traz uma coluna de impressões de dedos molhados de tinta. Maelor reconhece uma delas e fecha a folha antes de você ver o nome.',
   'The erased record holds a column of fingerprints dipped in ink. Maelor recognizes one of them and closes the page before you can see the name.'),
  choices:[
   {id:'mostrar',label:T('Pedir que ele mostre','Ask him to show you'),result:T('“Ainda não sei separar as folhas sem rasgar.” Ele guarda o registro no peito, junto das cartas.','“I still don\u2019t know how to part the pages without tearing them.” He keeps the record against his chest, with the letters.'),friend:{npc_maelor:1}},
   {id:'guardar',tags:['discricao'],label:T('Deixar que ele guarde','Let him keep it'),result:T('Maelor agradece com a cabeça. Na noite seguinte, deixa na sua porta um peixe embrulhado em papel salgado.','Maelor nods his thanks. The next night, he leaves a fish wrapped in salted paper at your door.'),friend:{npc_maelor:4}}]},
 sq_maelor_3:{when:noite,text:T('Com a lente de Luandil, a dobra da folha se abre: “Se eu faltar à chamada, passem meu nome para a outra coluna. Ninguém volta para me buscar.” Maelor pergunta o que fazer com o relato.',
   'With the Luandil lens, the fold of the page opens: “If I miss the roll call, move my name to the other column. Nobody comes back for me.” Maelor asks what to do with the account.'),
  choices:[
   {id:'publicar',tags:['verdade_publica'],label:T('Publicar o relato','Make the account public'),result:T('A cidade passa a chamá-lo pelo nome da história. Maelor sorri na praça e evita a sacristia. Corvus pergunta se a folha dizia como chamar o barco.','The town starts calling him by the name in the story. Maelor smiles in the square and avoids the sacristy. Corvus asks whether the page said how to call the boat.'),friend:{npc_maelor:2,npc_corvus:2},flags:['maelor_publico']},
   {id:'guardar',tags:['discricao', 'guardar_segredo'],label:T('Guardar o relato','Keep the account private'),result:T('Maelor continua andando pela praça como qualquer velho. Só você e ele sabem. “Obrigado por me deixar chegar atrasado.”','Maelor keeps walking the square like any old man. Only the two of you know. “Thank you for letting me arrive late.”'),friend:{npc_maelor:5},flags:['maelor_guardado'],attitude:{npc_maelor:'happiness'}}]},
 trust_npc_tibbet_1:{hint:T('Leve seis madeiras para os bancos do templo. Tibbet costuma estar no cemitério.','Bring six wood for the temple benches. Tibbet is usually in the cemetery.'),
  text:T('Tibbet aceita a madeira deitado entre duas sepulturas. “É. Daqui também dá pra ver.” Uma senhora quer a roseira onde o marido enxergue as flores, e ele não sabe de que lado o homem dormia.',
   'Tibbet accepts the wood lying between two graves. “Yes. You can see it from here too.” A lady wants the rosebush where her husband can see the flowers, and he doesn\u2019t know which side the man slept on.'),
  choices:[
   {id:'esquerda',label:T('Plantar do lado esquerdo','Plant it on the left'),result:T('Tibbet deita do lado esquerdo e suspira, satisfeito.','Tibbet lies down on the left and sighs, satisfied.'),friend:{npc_tibbet:3}},
   {id:'duas',label:T('Sugerir uma roseira de cada lado','Suggest a rosebush on each side'),result:T('Tibbet deita de um lado, depois do outro, e decide plantar duas. “Assim ninguém precisa escolher.”','Tibbet lies on one side, then the other, and decides to plant two. “That way nobody has to choose.”'),friend:{npc_tibbet:3},flags:['roseira_dupla']}]},
 trust_npc_tibbet_2:{hint:T('Entregue oito trigos para as famílias atendidas pelo templo e acompanhe Tibbet depois.','Deliver eight wheat for the families the temple helps, then stay with Tibbet.'),
  text:T('Depois da entrega, Tibbet pega uma vela torta e vai até uma cova sem visita. O vento apaga a chama três vezes.',
   'After the delivery, Tibbet takes a crooked candle to a grave nobody visits. The wind blows the flame out three times.'),
  choices:[
   {id:'ficar',tags:['misericordia'],label:T('Ficar com ele até clarear','Stay with him until dawn'),result:T('Na quarta vez, ele deita a vela sobre a pedra. Vocês ficam até o dia clarear. Ele não pergunta nada, e você também não.','The fourth time, he lays the candle down on the stone. You both stay until daybreak. He asks nothing, and neither do you.'),friend:{npc_tibbet:5},hours:3,flags:['vigilia_tibbet']},
   {id:'ir',label:T('Deixar a vela com ele e ir dormir','Leave the candle with him and go to sleep'),result:T('“Pode ir. Eu apago porque vou ficar.”','“You can go. I put it out because I\u2019m staying.”'),friend:{npc_tibbet:2}}]},
 trust_npc_tibbet_3:{hint:T('Visite Tibbet na sacristia quando a amizade permitir.','Visit Tibbet in the sacristy when your friendship allows.'),
  text:T('Na sacristia, Tibbet arruma o pano que cobre uma imagem. A gola escorrega e aparece uma lua negra. Ele fica imóvel. Sobre a mesa há uma carta começada: “Padre, antes de mais nada, eu gosto muito de morar aqui.”',
   'In the sacristy, Tibbet straightens the cloth covering an image. His collar slips and a black moon shows. He goes still. On the table is a letter, just begun: “Father, first of all, I really like living here.”'),
  choices:[
   {id:'guardar',tags:['guardar_segredo'],label:T('Guardar o segredo','Keep the secret'),result:T('Tibbet fecha a sua mão sobre a dele por um instante. “Obrigado.” A carta volta para trás do pano.','Tibbet closes his hand over yours for a moment. “Thank you.” The letter goes back behind the cloth.'),friend:{npc_tibbet:5},flags:['tibbet_segredo_guardado'],attitude:{npc_tibbet:'happiness'}},
   {id:'incentivar',tags:['coragem'],label:T('Incentivar Tibbet a contar a Corvus','Encourage Tibbet to tell Corvus'),result:T('“Talvez amanhã.” Ele risca a oitava versão e começa a nona.','“Maybe tomorrow.” He crosses out the eighth draft and starts the ninth.'),friend:{npc_tibbet:2},flags:['tibbet_carta']},
   {id:'contar',tags:['expor_segredo'],label:T('Contar a Corvus','Tell Corvus'),result:T('Corvus ouve, agradece e diz que vai pensar. Tibbet passa a evitar você na praça e deixa de acender as velas tortas quando você está por perto.','Corvus listens, thanks you and says he\u2019ll think about it. Tibbet starts avoiding you in the square and stops lighting the crooked candles when you\u2019re near.'),friend:{npc_corvus:3,npc_tibbet:-150},flags:['tibbet_traido'],attitude:{npc_tibbet:'disdain'}}]},
 sq_hund_1:{when:noite,text:T('Na ronda, Hund para sempre no mesmo cano, perto da padaria. Encosta a mão no ferro e conta baixinho.',
   'On his round, Hund always stops at the same pipe, near the bakery. He rests his hand on the iron and counts under his breath.'),
  choices:[
   {id:'perguntar',label:T('Perguntar o que ele está contando','Ask what he is counting'),result:T('“Batidas. Duas, uma pausa, duas. Igual ao sinal que a gente usava na mina.” Ele não diz quem usava.','“Knocks. Two, a pause, two. Like the signal we used in the mine.” He doesn\u2019t say who used it.'),friend:{npc_hund:2},flags:['hund_cano']},
   {id:'contar',tags:['discricao'],label:T('Contar com ele em silêncio','Count with him in silence'),result:T('Vocês contam juntos até a lamparina apagar. Na volta, Hund diz que é a primeira ronda em anos em que não ficou sozinho.','You count together until the lamp goes out. On the way back, Hund says it\u2019s the first round in years he hasn\u2019t spent alone.'),friend:{npc_hund:4}}]},
 sq_hund_2:{text:T('As pegadas levam até uma parede do estábulo. Hund reconhece a cobrança gravada no ramal e para. “Isso era do Bento. Tem um armário dele que eu nunca abri.”',
   'The footprints lead to a stable wall. Hund recognizes the fitting stamped on the branch pipe and stops. “That was Bento\u2019s. There\u2019s a locker of his I never opened.”'),
  choices:[
   {id:'abrir',tags:['coragem'],label:T('Pedir que ele abra o armário','Ask him to open the locker'),result:T('Dentro há o desenho de duas válvulas e um peixe de boca aberta a lápis. Hund dobra o papel e entrega a você. “Guarda. Eu não consigo.”','Inside is a drawing of two valves and an open-mouthed fish in pencil. Hund folds the paper and hands it to you. “Keep it. I can\u2019t.”'),friend:{npc_hund:2},flags:['armario_bento']},
   {id:'esperar',tags:['discricao'],label:T('Dizer que ele pode esperar o dia dele','Tell him he can wait for his own day'),result:T('Hund passa a mão na porta e não abre. “Obrigado. Quando o Pip perguntar, eu abro com ele.”','Hund runs his hand over the door and doesn\u2019t open it. “Thanks. When Pip asks, I\u2019ll open it with him.”'),friend:{npc_hund:3},flags:['hund_espera_pip']}]},
 sq_hund_3:{text:T('Com Ruvash caído, a caravana passa. Gurd estende a mão para Hund do outro lado da ponte. “Tem troco?” Hund olha para você antes de responder.',
   'With Ruvash down, the caravan crosses. Gurd holds out his hand to Hund from the far side of the bridge. “Got change?” Hund looks at you before answering.'),
  choices:[
   {id:'troco',label:T('Responder por ele: tem.','Answer for him: he does.'),result:T('Hund ri e paga o pedágio com uma pedra. Gurd guarda a pedra no bolso.','Hund laughs and pays the toll with a pebble. Gurd pockets the pebble.'),friend:{npc_hund:3,npc_gurd:3},flags:['ponte_hund']},
   {id:'sozinhos',tags:['discricao'],label:T('Deixar os dois sozinhos','Leave the two of them alone'),result:T('Você segue com a caravana. Atrás, ouve Gurd fazendo a voz do monstro e Hund dizendo que ele nunca soube fazer.','You go on with the caravan. Behind you, Gurd does the monster voice and Hund says he never could do it right.'),friend:{npc_hund:2,npc_gurd:2}}]},
 sq_gurd_1:{text:T('Gurd recusa duas pedras. “Essas são de construir. Eu quero de escorar. Pedra de escorar é a que aguenta peso torto.”',
   'Gurd turns down two stones. “These are for building. I want shoring stone. Shoring stone takes crooked weight.”'),
  choices:[
   {id:'aprender',label:T('Pedir que ele ensine a diferença','Ask him to teach you the difference'),result:T('Ele bate uma pedra na outra e mostra o som. “A boa responde curto.” Você nunca mais vai ouvir uma pedra do mesmo jeito.','He knocks one stone on another and shows you the sound. “The good one answers short.” You\u2019ll never hear a stone the same way again.'),friend:{npc_gurd:3}},
   {id:'entregar',label:T('Entregar e ir embora','Hand them over and leave'),result:T('Gurd separa as pedras em dois montes sem dizer qual é qual.','Gurd sorts the stones into two piles without saying which is which.'),friend:{npc_gurd:1}}]},
 sq_gurd_2:{text:T('No muro antigo, você encontra Gurd sozinho, abrindo uma passagem sem derrubar o teto. Ele se assusta. “Não conta pro Hund. Se ele souber que eu treino, vai achar que eu acho que ele vai voltar lá pra baixo.”',
   'At the old wall you find Gurd alone, opening a passage without bringing the ceiling down. He startles. “Don\u2019t tell Hund. If he knows I train, he\u2019ll think I think he\u2019s going back down there.”'),
  choices:[
   {id:'guardar',tags:['guardar_segredo'],label:T('Guardar o treino em segredo','Keep his training secret'),result:T('Gurd passa a deixar uma escora a mais na porteira da fazenda depois de cada chuva.','Gurd starts leaving an extra brace at your farm gate after every rain.'),friend:{npc_gurd:4},flags:['gurd_treino_segredo']},
   {id:'juntos',tags:['coragem'],label:T('Sugerir que ele treine com Hund','Suggest he train with Hund'),result:T('“Talvez.” Na semana seguinte, você vê os dois discutindo diante do mesmo muro.','“Maybe.” The next week you see the two of them arguing in front of the same wall.'),friend:{npc_gurd:1,npc_hund:2},flags:['gurd_treina_hund']}]},
 sq_gurd_3:{when:fimDeTarde,text:T('Na taverna, um carroceiro zomba de Hund por ter medo da passarela do moinho. Gurd já está de pé.',
   'At the tavern, a carter mocks Hund for being afraid of the mill footbridge. Gurd is already on his feet.'),
  choices:[
   {id:'apartar',tags:['coragem'],label:T('Apartar antes do soco','Break it up before the punch'),result:T('Você segura o braço de Gurd. Alaric chega a tempo de ver ninguém sangrando e paga uma rodada.','You catch Gurd\u2019s arm. Alaric arrives in time to see nobody bleeding and buys a round.'),friend:{npc_gurd:1,npc_alaric:3}},
   {id:'deixar',label:T('Deixar Gurd resolver','Let Gurd handle it'),result:T('Gurd faz o homem atravessar a taverna de quatro, cobrando pedágio com voz de monstro. Ninguém mais zomba de Hund. Alaric manda você pagar a mesa quebrada.','Gurd makes the man cross the tavern on all fours, charging a toll in a monster voice. Nobody mocks Hund again. Alaric has you pay for the broken table.'),friend:{npc_gurd:4,npc_hund:2,npc_alaric:-2},flags:['gurd_briga']}]},
 sq_liora_1:{when:fimDeTarde,text:T('Liora cantarola uma canção que ninguém conhece. “Acordo com ela todo dia. Não é minha. Me ajuda a inventar o resto antes que eu perca?”',
   'Liora hums a song nobody knows. “I wake up with it every day. It isn\u2019t mine. Help me make up the rest before I lose it?”'),
  choices:[
   {id:'inventar',label:T('Inventar um verso com ela','Make up a verse with her'),result:T('Vocês juntam um verso ruim e outro pior. Liora canta os dois com a cara mais séria do mundo, e a taverna chora de rir.','You put together one bad verse and a worse one. Liora sings both with the straightest face in the world, and the tavern cries laughing.'),friend:{npc_liora:4}},
   {id:'anotar',label:T('Sugerir que ela anote a melodia','Suggest she write the melody down'),result:T('Ela anota três compassos e para. “Da última vez que cantei inteira perto da estátua, perdi uma tarde.”','She writes three bars and stops. “The last time I sang it whole near the statue, I lost an afternoon.”'),friend:{npc_liora:2},flags:['liora_anotou']}]},
 sq_liora_2:{text:T('No Jardim das Estátuas, Liora canta baixinho e a água nos canos responde com a mesma frase. Thalindra chega com papel. Liora rasga o último compasso diante dela.',
   'In the Statue Garden, Liora sings softly and the water in the pipes answers with the same phrase. Thalindra arrives with paper. Liora tears the last bar in front of her.'),
  choices:[
   {id:'testemunhar',label:T('Testemunhar a promessa das duas','Witness their promise'),result:T('Thalindra promete destruir o resto. Liora pede que você lembre que estava ali.','Thalindra promises to destroy the rest. Liora asks you to remember you were there.'),friend:{npc_liora:2,npc_thalindra:2},flags:['promessa_compasso']},
   {id:'copia',tags:['guardar_segredo'],label:T('Sugerir guardar uma cópia, por precaução','Suggest keeping a copy, just in case'),result:T('Liora olha para você como se tivesse levado um tapa. “Precaução é o que fazem com a gente.”','Liora looks at you as if she\u2019d been slapped. “Just in case is what they do to us.”'),friend:{npc_liora:-3,npc_thalindra:1}}]},
 sq_liora_3:{text:T('No eco do sonho, Liora reconhece as ruas onde a febre vai aparecer. Quer contar a Savra, mas tem medo de que riam dela, ou de que parem de ouvir as músicas.',
   'In the dream echo, Liora recognizes the streets where the fever will appear. She wants to tell Savra, but fears being laughed at, or that people will stop listening to her songs.'),
  choices:[
   {id:'savra',tags:['coragem','verdade_publica'],label:T('Levar o mapa a Savra agora','Take the map to Savra now'),result:T('Savra não ri. Esvazia duas casas antes do anoitecer. Liora passa a noite sem cantar e dorme pela primeira vez em semanas.','Savra doesn\u2019t laugh. She empties two houses before nightfall. Liora spends the night without singing and sleeps for the first time in weeks.'),friend:{npc_liora:3,npc_savra:3},flags:['mapa_febre_savra']},
   {id:'comedia',label:T('Dizer que a voz dela vale mesmo sem as canções sagradas','Tell her her voice matters even without the sacred songs'),result:T('Liora ri, depois chora, depois marca a data do primeiro espetáculo de comédia. Gruta guarda os ingressos.','Liora laughs, then cries, then sets the date of her first comedy show. Gruta keeps the tickets.'),friend:{npc_liora:5,npc_gruta:2},flags:['liora_comedia'],attitude:{npc_liora:'happiness'}}]},
 sq_thalindra_1:{text:T('Thalindra confere os livros. Numa página, onde a palavra estava ilegível, alguém desenhou um peixe de boca aberta. Ela passa o dedo nele devagar.',
   'Thalindra checks the books. On one page, where a word was illegible, someone drew an open-mouthed fish. She runs a finger over it slowly.'),
  choices:[
   {id:'perguntar',label:T('Perguntar de quem é o peixe','Ask whose fish it is'),result:T('“De alguém que deixava lacunas bonitas para os outros encherem de certeza.” Ela guarda a página separada.','“Someone who left pretty gaps for others to fill with certainty.” She sets the page aside.'),friend:{npc_thalindra:2},flags:['peixe_iria']},
   {id:'calar',tags:['discricao'],label:T('Não perguntar','Don\u2019t ask'),result:T('Thalindra agradece e, na saída, deixa você levar emprestado um livro sem anotar.','Thalindra thanks you and, as you leave, lets you borrow a book without writing it down.'),friend:{npc_thalindra:3}}]},
 sq_thalindra_2:{text:T('Thalindra estuda as amostras e, sem perceber, cantarola a melodia de Liora inteira, até o fim. Para no último compasso e fica pálida.',
   'Thalindra studies the samples and, without noticing, hums Liora\u2019s melody all the way to the end. She stops at the last bar and goes pale.'),
  choices:[
   {id:'perguntar',tags:['verdade_publica'],label:T('Perguntar como ela sabe o final','Ask how she knows the ending'),result:T('“Eu reconstruí. De três ensaios. Para o caso de precisarmos.” Ela pede que você não conte ainda.','“I rebuilt it. From three rehearsals. In case we need it.” She asks you not to tell yet.'),friend:{npc_thalindra:1},flags:['thalindra_copia_sabida']},
   {id:'fingir',tags:['discricao'],label:T('Fingir que não ouviu','Pretend you didn\u2019t hear'),result:T('Ela agradece a sua distração com um sorriso torto.','She thanks you for your distraction with a crooked smile.'),friend:{npc_thalindra:3},flags:['thalindra_copia_ouvida']}]},
 sq_thalindra_3:{text:T('Com a gravura nymiriana na mesa, Thalindra decide contar: guardou a música inteira que prometeu destruir. Dezessete hóspedes saíram vivos da hospedaria por causa dela.',
   'With the Nymirian engraving on the table, Thalindra decides to tell you: she kept the whole song she promised to destroy. Seventeen guests left the inn alive because of it.'),
  choices:[
   {id:'liora',tags:['verdade_publica','coragem'],label:T('Dizer que Liora precisa saber por ela','Tell her Liora needs to hear it from her'),result:T('Thalindra vai buscar Liora. As duas ficam caladas um tempo. Liora pede o livro de empréstimos.','Thalindra goes to fetch Liora. The two stay silent a while. Liora asks for the lending book.'),friend:{npc_thalindra:2,npc_liora:2},flags:['thalindra_contou_liora']},
   {id:'guardar',tags:['guardar_segredo'],label:T('Guardar o segredo dela','Keep her secret'),result:T('Thalindra respira. “Obrigada.” Se Liora descobrir por outro caminho, vai lembrar que você sabia.','Thalindra breathes out. “Thank you.” If Liora finds out another way, she\u2019ll remember you knew.'),friend:{npc_thalindra:4},flags:['thalindra_segredo_guardado']}]},
 sq_mara_1:{text:T('Mara carimba a escritura de doação e para. “Falta a certidão de óbito do seu tio. O padre disse que ele foi pela estrada da serra. Ninguém vai pela serra sem as botas boas.”',
   'Mara stamps the deed of gift and pauses. “Your uncle\u2019s death certificate is missing. The priest said he took the mountain road. Nobody takes the mountain road without good boots.”'),
  choices:[
   {id:'botas',tags:['verdade_publica'],label:T('Dizer que as botas boas ficaram na fazenda','Tell her the good boots are still at the farm'),result:T('Mara anota “botas” na margem e sublinha duas vezes.','Mara writes “boots” in the margin and underlines it twice.'),friend:{npc_mara:2},flags:['mara_botas']},
   {id:'confiar',tags:['discricao'],label:T('Dizer que confia no padre','Say you trust the priest'),result:T('“Eu também.” Ela fecha o livro devagar.','“So do I.” She closes the book slowly.'),friend:{npc_mara:1,npc_corvus:2}}]},
 sq_mara_2:{text:T('As páginas rasgadas são pedidos de busca pela dona do lote vazio. Todos com a mesma data, um por ano. Mara não lembra de ter assinado tantos.',
   'The torn pages are search requests for the owner of the empty lot. All with the same date, one a year. Mara doesn\u2019t remember signing so many.'),
  choices:[
   {id:'feijao',label:T('Contar que alguém escora o feijão do lote','Tell her someone props up the beans on the lot'),result:T('“Eu escoro.” Ela fica em silêncio. “Não sei por quê. Faço todo ano.”','“I do.” She falls silent. “I don\u2019t know why. I do it every year.”'),friend:{npc_mara:3},flags:['mara_feijao']},
   {id:'arquivar',tags:['discricao'],label:T('Ajudar a arquivar as páginas','Help file the pages'),result:T('Mara põe as páginas em ordem. A primeira tem uma letra de criança tentando fazer um M.','Mara puts the pages in order. The first has a child\u2019s handwriting trying to make an M.'),friend:{npc_mara:2}}]},
 sq_mara_3:{when:expediente,text:T('Mara quer corrigir no livro da cidade a partida do seu tio para “paradeiro desconhecido”. Corvus pediu que ela esperasse. Ela pergunta o que você acha.',
   'Mara wants to correct your uncle\u2019s departure in the town book to “whereabouts unknown”. Corvus asked her to wait. She asks what you think.'),
  choices:[
   {id:'publico',tags:['verdade_publica','coragem'],label:T('Apoiar a correção pública','Support the public correction'),result:T('Mara corrige a linha diante de Tovin, como testemunha. Alaric começa a procurar seu tio. Corvus passa a cumprimentar você com uma pausa a mais.','Mara corrects the line with Tovin as witness. Alaric starts looking for your uncle. Corvus begins greeting you with one pause too many.'),friend:{npc_mara:3,npc_tovin:2,npc_alaric:2,npc_corvus:-2},flags:['paradeiro_desconhecido']},
   {id:'esperar',tags:['discricao'],label:T('Pedir que ela espere um pouco','Ask her to wait a little'),result:T('Mara deixa o livro aberto na página, sem corrigir. “Um pouco.”','Mara leaves the book open at the page, uncorrected. “A little.”'),friend:{npc_mara:-1,npc_corvus:2}}]},
 sq_alaric_1:{text:T('Depois das criaturas da estrada, Alaric limpa a espada e fala do soldo atrasado de um “mensageiro” que ele mesmo registrou. “Assinei um formulário que não era meu de assinar.”',
   'After the road creatures, Alaric wipes his sword and talks about the back pay of a “messenger” he registered himself. “I signed a form that wasn\u2019t mine to sign.”'),
  choices:[
   {id:'regularizar',tags:['verdade_publica'],label:T('Ajudar a regularizar com Mara','Help him set it right with Mara'),result:T('Mara carimba a patente com cara feia e a data de hoje. Alaric paga o soldo atrasado do próprio bolso.','Mara stamps the commission with a frown and today\u2019s date. Alaric pays the back pay out of his own pocket.'),friend:{npc_alaric:2,npc_mara:1},flags:['patente_regular']},
   {id:'guardar',tags:['guardar_segredo'],label:T('Deixar como está','Leave it as it is'),result:T('Alaric guarda o formulário no peito. “Ninguém perde nada se o menino continuar recebendo.”','Alaric tucks the form inside his coat. “Nobody loses anything if the boy keeps getting paid.”'),friend:{npc_alaric:3},flags:['patente_guardada']}]},
 sq_alaric_2:{when:expediente,text:T('No relatório do incidente, Alaric anotou cera preta na roldana da despensa do templo. Não sabe se deve levar adiante.',
   'In the incident report, Alaric noted black wax on the temple pantry pulley. He doesn\u2019t know whether to pursue it.'),
  choices:[
   {id:'investigar',tags:['coragem'],label:T('Dizer que vale investigar','Say it\u2019s worth investigating'),result:T('Alaric guarda uma amostra num lenço. “Se for o que eu acho, vou precisar de testemunha.”','Alaric keeps a sample in a handkerchief. “If it\u2019s what I think, I\u2019ll need a witness.”'),friend:{npc_alaric:3},flags:['cera_preta']},
   {id:'esquecer',tags:['discricao'],label:T('Sugerir que ele deixe para lá','Suggest he let it go'),result:T('Alaric risca a linha devagar. Você sente que ele vai lembrar dela à noite.','Alaric slowly crosses out the line. You can tell he\u2019ll think of it at night.'),friend:{npc_alaric:-1,npc_corvus:1}}]},
 sq_alaric_3:{text:T('Com o guardião da segunda faixa caído, Alaric oferece o escudo da patrulha e uma pergunta. “Se um dia eu precisar prender alguém que a cidade ama, você fica do meu lado?”',
   'With the second band\u2019s guardian down, Alaric offers the patrol shield and a question. “If someday I have to arrest someone the town loves, will you stand with me?”'),
  choices:[
   {id:'sim',tags:['coragem'],label:T('Dizer que sim','Say yes'),result:T('Alaric aperta sua mão do jeito dos guardas, com o polegar por cima.','Alaric shakes your hand the way guards do, thumb on top.'),friend:{npc_alaric:4},flags:['alaric_aliado']},
   {id:'depende',label:T('Dizer que depende de quem','Say it depends on who'),result:T('“Boa resposta. É a que eu queria ter dado.”','“Good answer. It\u2019s the one I wish I\u2019d given.”'),friend:{npc_alaric:2}}]},
 sq_savra_1:{text:T('Savra separa as ervas e reclama de quem colhe com a raiz. Na mesa dela há uma pilha de horários anotados: febres na mesma rua, nas mesmas horas.',
   'Savra sorts the herbs and grumbles about people who pick them by the root. On her table is a stack of noted times: fevers on the same street, at the same hours.'),
  choices:[
   {id:'horarios',tags:['verdade_publica'],label:T('Perguntar sobre os horários','Ask about the times'),result:T('“Ninguém pergunta. A febre sobe quando o lago baixa. Água não explica isso.”','“Nobody asks. The fever rises when the lake drops. Water doesn\u2019t explain that.”'),friend:{npc_savra:3},flags:['savra_horarios']},
   {id:'ervas',label:T('Só entregar as ervas','Just hand over the herbs'),result:T('Savra agradece e esconde a pilha debaixo de um pano.','Savra thanks you and hides the stack under a cloth.'),friend:{npc_savra:1}}]},
 sq_savra_2:{text:T('Com as pragas noturnas mortas, Savra examina uma delas e franze a testa. “Elas fogem das paredes quentes. Os bichos do Eiran também.”',
   'With the night pests dead, Savra examines one and frowns. “They flee the warm walls. So do Eiran\u2019s animals.”'),
  choices:[
   {id:'paredes',tags:['coragem'],label:T('Sugerir afastar as camas das paredes','Suggest moving the beds away from the walls'),result:T('Savra anota a ideia como se fosse dela, depois risca e escreve o seu nome ao lado.','Savra writes the idea down as if it were hers, then crosses it out and writes your name beside it.'),friend:{npc_savra:3,npc_eiran:1},flags:['camas_afastadas']},
   {id:'acaso',label:T('Dizer que deve ser acaso','Say it must be chance'),result:T('“Acaso tem horário?” Ela não espera resposta.','“Does chance keep hours?” She doesn\u2019t wait for an answer.'),friend:{npc_savra:-1}}]},
 sq_savra_3:{text:T('Savra mostra uma folha manchada de chá: o diagnóstico original da febre, que o templo devolveu alterado. Ela guardou a cópia.',
   'Savra shows you a tea-stained page: the original fever diagnosis, which the temple sent back altered. She kept the copy.'),
  choices:[
   {id:'mara',tags:['verdade_publica','coragem'],label:T('Levar a cópia a Mara','Take the copy to Mara'),result:T('Mara abre um envelope novo. Corvus aparece na enfermaria no dia seguinte, pela primeira vez em meses.','Mara opens a new envelope. Corvus shows up at the infirmary the next day, for the first time in months.'),friend:{npc_savra:3,npc_mara:2,npc_corvus:-2},flags:['relatorio_savra_mara']},
   {id:'provas',tags:['discricao'],label:T('Esperar mais provas','Wait for more proof'),result:T('Savra guarda a folha de volta. “Mais uma rua e eu levo sozinha.”','Savra puts the page away. “One more street and I take it myself.”'),friend:{npc_savra:1}}]},
 sq_renko_1:{text:T('Renko confere os pedidos atrasados e cobra a multa de cada cliente. Depois, sem olhar para você, separa uma moeda de cada multa num pote escrito “padaria”.',
   'Renko checks the late orders and charges each customer a fine. Then, without looking at you, he drops one coin from each fine into a jar marked “bakery”.'),
  choices:[
   {id:'pote',label:T('Perguntar sobre o pote','Ask about the jar'),result:T('“Pote? Que pote?” Ele cobre o pote com um pano.','“Jar? What jar?” He covers the jar with a cloth.'),friend:{npc_renko:1},flags:['pote_renko']},
   {id:'calar',tags:['discricao'],label:T('Fingir que não viu','Pretend you didn\u2019t see'),result:T('Renko arredonda a sua conta para baixo, resmungando que errou a soma.','Renko rounds your bill down, grumbling that he got the sum wrong.'),friend:{npc_renko:3}}]},
 sq_renko_2:{when:expediente,text:T('Renko mostra uma prateleira de encomendas sem dono que a Yael deixou com ele. “Ela devolve o que vendeu. Eu guardo o que ninguém busca. Somos os dois péssimos comerciantes.”',
   'Renko shows you a shelf of unclaimed parcels Yael left with him. “She returns what she sold. I keep what nobody collects. We\u2019re both terrible merchants.”'),
  choices:[
   {id:'donos',tags:['misericordia'],label:T('Oferecer ajuda para achar os donos','Offer to help find the owners'),result:T('Renko entrega uma lista com três endereços e uma caneta que ele “esqueceu” de cobrar.','Renko hands you a list of three addresses and a pen he “forgot” to charge for.'),friend:{npc_renko:3,npc_yael:1},flags:['prateleira_sem_dono']},
   {id:'vender',tags:['cobranca'],label:T('Sugerir vender o que ninguém busca','Suggest selling what nobody collects'),result:T('“Também pensei nisso. É por isso que eu ainda não sou rico.” Ele fecha o armário.','“I thought of that too. That\u2019s why I\u2019m still not rich.” He closes the cabinet.'),friend:{npc_renko:1}}]},
 sq_renko_3:{when:expediente,text:T('Renko conta que vendeu cera ao templo, a pedido do padre, no dia em que o seu tio sumiu. “Cobrei caro. Achei que era para velas. Agora não sei.”',
   'Renko tells you he sold wax to the temple, at the priest\u2019s request, on the day your uncle vanished. “I charged plenty. I thought it was for candles. Now I don\u2019t know.”'),
  choices:[
   {id:'tovin',tags:['verdade_publica','coragem'],label:T('Pedir que ele conte a Tovin','Ask him to tell Tovin'),result:T('Renko fecha a loja mais cedo pela primeira vez em anos e vai ao cartório com o recibo.','Renko closes the shop early for the first time in years and goes to the registry with the receipt.'),friend:{npc_renko:2,npc_tovin:3,npc_corvus:-2},flags:['renko_cera_testemunho']},
   {id:'recibo',tags:['guardar_segredo'],label:T('Guardar a informação por enquanto','Keep it to yourself for now'),result:T('Renko te dá o recibo. “Fica com você. Comigo ele some.”','Renko gives you the receipt. “Keep it. With me, it disappears.”'),friend:{npc_renko:3},flags:['recibo_cera']}]},
 sq_orlan_1:{text:T('Orlan arruma os suprimentos e para no quarto seis. “Era o quarto do professor. Da última vez, ele pagou duas refeições e só uma pessoa comeu.”',
   'Orlan stores the supplies and stops at room six. “That was the professor\u2019s room. Last time, he paid for two meals and only one person ate.”'),
  choices:[
   {id:'perguntar',label:T('Perguntar quem não comeu','Ask who didn\u2019t eat'),result:T('“A filha dele. Pediu sopa e não voltou para tomar.” Orlan muda de assunto.','“His daughter. She asked for soup and never came back for it.” Orlan changes the subject.'),friend:{npc_orlan:2},flags:['orlan_iria']},
   {id:'calar',tags:['discricao'],label:T('Não perguntar','Don\u2019t ask'),result:T('Orlan agradece com um quarto mais quente na próxima tempestade.','Orlan thanks you with a warmer room in the next storm.'),friend:{npc_orlan:3}}]},
 sq_orlan_2:{text:T('O hóspede sem sombra é um homem que voltou da caverna sem lembrar quem procurava. Orlan quer pô-lo na rua antes que assuste os outros.',
   'The shadowless guest is a man who came back from the cave without remembering who he was looking for. Orlan wants him out before he frightens the others.'),
  choices:[
   {id:'abrigar',tags:['misericordia'],label:T('Pedir que ele fique até lembrar','Ask that he stay until he remembers'),result:T('Orlan põe o homem no quarto cinco, de graça. Na manhã seguinte, ele lembra o nome da irmã.','Orlan puts the man in room five, free of charge. The next morning, he remembers his sister\u2019s name.'),friend:{npc_orlan:2,npc_savra:1},flags:['hospede_abrigado']},
   {id:'savra',label:T('Levar o homem a Savra','Take the man to Savra'),result:T('Savra o recebe na enfermaria. Orlan libera o quarto e pede que você não conte que ele quis expulsá-lo.','Savra takes him in at the infirmary. Orlan frees the room and asks you not to tell anyone he wanted the man out.'),friend:{npc_orlan:1,npc_savra:2}}]},
 sq_orlan_3:{when:fimDeTarde,text:T('Orlan abre a caixa que o professor nunca buscou: provas de um livro, a conta de duas refeições e uma folha de rosto com o nome de Iria em primeiro lugar.',
   'Orlan opens the box the professor never collected: book proofs, a bill for two meals and a title page with Iria\u2019s name first.'),
  choices:[
   {id:'guardar',tags:['guardar_segredo'],label:T('Pedir que ele guarde até o professor voltar','Ask him to keep it until the professor returns'),result:T('Orlan fecha a caixa e escreve “não abrir” na tampa, com a letra mais firme que você já viu nele.','Orlan closes the box and writes “do not open” on the lid, in the firmest hand you\u2019ve ever seen from him.'),friend:{npc_orlan:3},flags:['caixa_iria_guardada']},
   {id:'thalindra',tags:['verdade_publica'],label:T('Levar a folha a Thalindra','Take the page to Thalindra'),result:T('Thalindra reconhece a letra do peixe de boca aberta. Fica com a folha em silêncio.','Thalindra recognizes the handwriting of the open-mouthed fish. She keeps the page in silence.'),friend:{npc_orlan:1,npc_thalindra:3},flags:['caixa_iria_thalindra']}]},
 sq_sylveth_1:{text:T('Sylveth confere a colheita e para num feijão pintado. “Esse feijão é de um envelope que recebi de longe, anos atrás. Três colheitas vingaram. As outras seis voltaram com terra e um bilhete.”',
   'Sylveth checks the harvest and stops at a speckled bean. “This bean came from an envelope I got from far away, years ago. Three harvests took. The other six came back with soil and a note.”'),
  choices:[
   {id:'envelopes',label:T('Dizer que foi você quem mandou os envelopes','Tell her you sent the envelopes'),result:T('Sylveth tira um envelope velho do avental. A letra é a sua. Ela ri até chorar.','Sylveth pulls an old envelope from her apron. The handwriting is yours. She laughs until she cries.'),friend:{npc_sylveth:4},flags:['nove_envelopes']},
   {id:'ouvir',label:T('Só ouvir a história','Just listen to the story'),result:T('Ela promete guardar sementes do feijão para você na próxima estação.','She promises to save some of the bean seed for you next season.'),friend:{npc_sylveth:2}}]},
 sq_sylveth_2:{text:T('Com a lágrima de Alihana na mão, Sylveth fala do concurso de flores. “O Tibbet planta rosa branca em vaso de carroça. Não é justo, mas é bonito.”',
   'With the Alihana tear in hand, Sylveth talks about the flower contest. “Tibbet grows white roses in a cart-sized pot. It isn\u2019t fair, but it\u2019s beautiful.”'),
  choices:[
   {id:'ajudar',tags:['misericordia'],label:T('Sugerir que ela ajude o Tibbet com o vaso','Suggest she help Tibbet with the pot'),result:T('Sylveth resmunga e, no dia seguinte, aparece no cemitério com terra boa.','Sylveth grumbles and, the next day, shows up at the cemetery with good soil.'),friend:{npc_sylveth:2,npc_tibbet:2}},
   {id:'competir',label:T('Dizer que ela pode ganhar dele','Say she can beat him'),result:T('“Posso. Mas aí ele fica triste, e eu fico triste por ele.”','“I can. But then he\u2019s sad, and I\u2019m sad for him.”'),friend:{npc_sylveth:3}}]},
 sq_sylveth_3:{text:T('A raiz-sombria brota torta, procurando a parede do celeiro. Sylveth encosta a mão no chão. “Tem água correndo aqui embaixo. Muita. Não é chuva.”',
   'The shadowroot sprouts crooked, reaching for the barn wall. Sylveth lays her hand on the ground. “There\u2019s water running down here. A lot. It isn\u2019t rain.”'),
  choices:[
   {id:'cavar',tags:['coragem'],label:T('Ajudar a cavar até achar o cano','Help dig until you find the pipe'),result:T('Vocês acham um tubo antigo com a marca da oficina de Bento. Sylveth anota o lugar.','You find an old pipe with the mark of Bento\u2019s workshop. Sylveth notes the spot.'),friend:{npc_sylveth:2,npc_hund:1},flags:['cano_bento_campo']},
   {id:'replantar',label:T('Replantar longe da parede','Replant it away from the wall'),result:T('A raiz cresce reta. Sylveth não fica tranquila.','The root grows straight. Sylveth isn\u2019t reassured.'),friend:{npc_sylveth:1}}]},
 sq_tovin_1:{text:T('Tovin confere os formulários carimbados. Um deles, o aviso de inspeção da Câmara, tem uma falha na borda do lacre.',
   'Tovin checks the stamped forms. One of them, the Council\u2019s inspection notice, has a flaw on the edge of its seal.'),
  choices:[
   {id:'comparar',tags:['verdade_publica'],label:T('Pedir que ele compare com outros lacres','Ask him to compare it with other seals'),result:T('Tovin compara com três recibos. A falha bate com a cera vendida à sacristia. Ele não diz nada e guarda tudo numa pasta.','Tovin compares it with three receipts. The flaw matches the wax sold to the sacristy. He says nothing and files it all in a folder.'),friend:{npc_tovin:3},flags:['lacre_falso']},
   {id:'arquivar',tags:['discricao'],label:T('Arquivar como está','File it as it is'),result:T('Tovin arquiva. Na margem, escreve uma pergunta a lápis.','Tovin files it. In the margin, he pencils a question.'),friend:{npc_tovin:1}}]},
 sq_brumdar_1:{text:T('Brumdar pesa o minério e escolhe o martelo mais velho da parede. “Foi do meu mestre.” Ele não olha para o cabo.',
   'Brumdar weighs the ore and picks the oldest hammer on the wall. “It was my master\u2019s.” He doesn\u2019t look at the handle.'),
  choices:[
   {id:'cabo',label:T('Perguntar pelo cabo novo','Ask about the new handle'),result:T('“Troquei. O antigo rachou.” Ele pendura o martelo virado para a parede.','“I replaced it. The old one cracked.” He hangs the hammer facing the wall.'),friend:{npc_brumdar:1},flags:['brumdar_cabo']},
   {id:'forja',label:T('Pedir para ver ele trabalhar','Ask to watch him work'),result:T('Brumdar deixa você segurar o fole. Fala pouco e ensina bem.','Brumdar lets you work the bellows. He says little and teaches well.'),friend:{npc_brumdar:3}}]},
 sq_brumdar_2:{text:T('Na bigorna da ruína rasa há um molde com duas iniciais que não são do mestre de Brumdar. Ele reconhece a letra e fica quieto.',
   'On the anvil in the shallow ruin is a mold with two initials that aren\u2019t Brumdar\u2019s master\u2019s. He recognizes the hand and goes quiet.'),
  choices:[
   {id:'perguntar',tags:['verdade_publica'],label:T('Perguntar de quem são as iniciais','Ask whose initials they are'),result:T('“De uma aprendiz. Quem forjou o martelo foi ela. Eu pus o cabo por cima.”','“An apprentice\u2019s. She forged the hammer. I put the handle over it.”'),friend:{npc_brumdar:1},flags:['iniciais_aprendiz']},
   {id:'deixar',tags:['discricao'],label:T('Deixar o molde onde está','Leave the mold where it is'),result:T('Brumdar volta à ruína à noite, sozinho. Na manhã seguinte, o molde não está mais lá.','Brumdar goes back to the ruin at night, alone. The next morning, the mold is gone.'),friend:{npc_brumdar:3}}]},
 sq_brumdar_3:{text:T('Com o Tirano da Forja caído, Brumdar tira o cabo do martelo do mestre. Embaixo estão as duas iniciais. “Devo isso a ela há vinte anos.”',
   'With the Forge Tyrant down, Brumdar pulls the handle off his master\u2019s hammer. Underneath are the two initials. “I\u2019ve owed her this for twenty years.”'),
  choices:[
   {id:'credito',tags:['verdade_publica','coragem'],label:T('Dizer que ele ainda pode devolver o crédito','Tell him he can still give her the credit'),result:T('Brumdar grava o nome da aprendiz no cabo novo e escreve para o endereço que ela deixou. Dagna lê a carta antes de ele lacrar.','Brumdar carves the apprentice\u2019s name into the new handle and writes to the address she left. Dagna reads the letter before he seals it.'),friend:{npc_brumdar:3,npc_dagna:2},flags:['credito_aprendiz']},
   {id:'guardar',tags:['guardar_segredo'],label:T('Guardar o segredo dele','Keep his secret'),result:T('Brumdar devolve o cabo antigo ao lugar. “Um dia.”','Brumdar puts the old handle back. “Someday.”'),friend:{npc_brumdar:2}}]},
 sq_dagna_1:{text:T('Dagna escolhe as pedras pelo som, como Gurd. “Foi ele que me ensinou. Ou eu ensinei ele. A gente discute.”',
   'Dagna picks stones by their sound, like Gurd. “He taught me. Or I taught him. We argue about it.”'),
  choices:[
   {id:'som',label:T('Pedir que ela mostre','Ask her to show you'),result:T('Ela bate duas pedras. Uma responde curto. “Essa segura galeria.”','She knocks two stones together. One answers short. “That one holds a gallery.”'),friend:{npc_dagna:3,npc_gurd:1}},
   {id:'entregar',label:T('Entregar e ir','Hand them over and go'),result:T('Dagna anota as pedras num caderno, ao lado da lista de quem desceu em cada turno.','Dagna notes the stones in a notebook, beside the list of who went down on each shift.'),friend:{npc_dagna:1}}]},
 sq_dagna_2:{text:T('No veio cantante do andar 15, Dagna para diante de uma escora velha. “Era o turno do Bento. Eu troquei com ele naquela semana. Fiquei com uma colega ferida.”',
   'At the singing vein on floor 15, Dagna stops before an old brace. “It was Bento\u2019s shift. I swapped with him that week. I stayed with an injured friend.”'),
  choices:[
   {id:'cuidou',tags:['misericordia'],label:T('Dizer que ela cuidou de quem precisava','Tell her she looked after someone who needed her'),result:T('Dagna passa a mão na escora. “Pago a manutenção desta galeria com o adicional daquele turno. Todo mês.”','Dagna runs her hand along the brace. “I pay for this gallery\u2019s upkeep with that shift\u2019s bonus. Every month.”'),friend:{npc_dagna:4},flags:['turno_bento']},
   {id:'pip',label:T('Perguntar se Pip sabe','Ask whether Pip knows'),result:T('“Não. E não vai saber por mim.” Ela volta a minerar com mais força.','“No. And he won\u2019t hear it from me.” She goes back to mining, harder.'),friend:{npc_dagna:1},flags:['turno_bento']}]},
 sq_dagna_3:{text:T('Com a pele glacial, Dagna veda a galeria que mantém há anos. Pede que você grave um nome na escora nova.',
   'With the glacial hide, Dagna seals the gallery she has kept up for years. She asks you to carve a name on the new brace.'),
  choices:[
   {id:'bento',label:T('Gravar “Bento”','Carve “Bento”'),result:T('Dagna fica olhando o nome. Hund aparece na entrada da galeria e tira o chapéu.','Dagna stares at the name. Hund appears at the gallery entrance and takes off his hat.'),friend:{npc_dagna:3,npc_hund:2},flags:['escora_bento']},
   {id:'dagna',label:T('Gravar o nome dela','Carve her name'),result:T('“Eu não morri.” “Mas também ficou.” Ela não discute.','“I didn\u2019t die.” “But you stayed too.” She doesn\u2019t argue.'),friend:{npc_dagna:4}}]},
 sq_eiran_1:{text:T('Na entrada da caverna, Eiran segue um rastro até uma criatura pequena e ferida. “Não é praga. É filhote. Me ajuda a levar sem que o Alaric veja?”',
   'At the cave entrance, Eiran follows a trail to a small, wounded creature. “It\u2019s not a pest. It\u2019s a pup. Help me carry it without Alaric seeing?”'),
  choices:[
   {id:'esconder',tags:['misericordia'],label:T('Ajudar a levar escondido','Help carry it in secret'),result:T('O filhote dorme no feno do estábulo. Eiran põe uma placa: “não abrir, cabra brava”.','The pup sleeps in the stable hay. Eiran hangs a sign: “do not open, angry goat”.'),friend:{npc_eiran:4,npc_alaric:-1},flags:['filhote_estabulo']},
   {id:'alaric',tags:['verdade_publica'],label:T('Sugerir contar ao Alaric','Suggest telling Alaric'),result:T('Alaric olha o filhote, suspira e finge que não viu. Eiran passa a confiar mais nele.','Alaric looks at the pup, sighs and pretends he didn\u2019t see. Eiran starts trusting him more.'),friend:{npc_eiran:2,npc_alaric:2},flags:['filhote_estabulo']}]},
 sq_eiran_2:{text:T('Depois das presas-sombrias, Eiran examina uma e acha uma pedra escura cravada no peito. “Elas não eram assim. Alguém mexeu nelas.”',
   'After the grimfangs, Eiran examines one and finds a dark stone lodged in its chest. “They weren\u2019t like this. Someone tampered with them.”'),
  choices:[
   {id:'guardar',label:T('Guardar a pedra para estudar','Keep the stone to study'),result:T('Eiran embrulha a pedra em pano grosso. Os animais do estábulo se afastam do pacote.','Eiran wraps the stone in thick cloth. The stable animals shy away from the bundle.'),friend:{npc_eiran:2},flags:['pedra_presa']},
   {id:'ozzra',label:T('Levar a pedra a Ozzra','Take the stone to Ozzra'),result:T('Ozzra pesa a pedra e fica pálido. “Isso absorve luz. Eu já vi um pedaço igual.”','Ozzra weighs the stone and goes pale. “This swallows light. I\u2019ve seen a piece like it.”'),friend:{npc_eiran:1,npc_ozzra:2},flags:['pedra_presa_ozzra']}]},
 sq_eiran_3:{text:T('O filhote da caverna cresceu. Eiran pergunta o que fazer: soltá-lo no andar 10, de onde veio, ou mantê-lo no estábulo.',
   'The cave pup has grown. Eiran asks what to do: release it on floor 10, where it came from, or keep it in the stable.'),
  choices:[
   {id:'soltar',label:T('Soltar no andar 10','Release it on floor 10'),result:T('Na descida seguinte, uma criatura parecida acompanha você por dois corredores e some.','On your next descent, a similar creature follows you for two corridors and vanishes.'),friend:{npc_eiran:2},flags:['filhote_solto']},
   {id:'ficar',label:T('Mantê-lo no estábulo','Keep it in the stable'),result:T('Eiran dá a ele um nome que ninguém consegue pronunciar. As cabras aceitam o novo vizinho.','Eiran gives it a name nobody can pronounce. The goats accept their new neighbor.'),friend:{npc_eiran:3},flags:['filhote_ficou']}]},
 sq_mirela_1:{text:T('Mirela fia as fibras e mostra o forro de uma roupa de festa. Há nomes bordados por dentro. “De quem ajudou a pagar. Ninguém vê, mas a roupa sabe.”',
   'Mirela spins the fibers and shows you the lining of a festival outfit. There are names embroidered inside. “Of everyone who helped pay for it. Nobody sees, but the garment knows.”'),
  choices:[
   {id:'bordar',label:T('Pedir para bordar um nome','Ask to embroider a name'),result:T('Ela ensina o ponto. Você borda torto. Ela deixa assim.','She teaches you the stitch. Yours comes out crooked. She leaves it.'),friend:{npc_mirela:3}},
   {id:'perguntar',label:T('Perguntar de quem é a roupa','Ask whose outfit it is'),result:T('“Do Pip. Vinte nomes na manga. Ele ainda não achou.”','“Pip\u2019s. Twenty names in the sleeve. He hasn\u2019t found them yet.”'),friend:{npc_mirela:2},flags:['manga_pip']}]},
 sq_mirela_2:{text:T('Com o tecido do véu, Mirela costura uma correia para Liora. Hess quer encurtar, ela quer alongar.',
   'With the veil cloth, Mirela sews a strap for Liora. Hess wants it shorter; she wants it longer.'),
  choices:[
   {id:'liora',label:T('Seguir o pedido da Liora','Do what Liora asked'),result:T('Mirela costura curta, como Liora pediu, e esconde duas fivelas de reserva no forro.','Mirela sews it short, as Liora asked, and hides two spare buckles in the lining.'),friend:{npc_mirela:1,npc_liora:2,npc_hess:1}},
   {id:'mirela',label:T('Seguir a Mirela','Do it Mirela\u2019s way'),result:T('A correia fica longa. Liora canta em pé pela primeira vez sem reclamar das costas.','The strap comes out long. Liora sings standing for the first time without complaining about her back.'),friend:{npc_mirela:3,npc_hess:-1}}]},
 sq_mirela_3:{text:T('Na prova do vestido da meia-noite, Pip encontra o próprio nome bordado na manga, junto de outros dezenove.',
   'At the fitting of the midnight dress, Pip finds his own name embroidered in the sleeve, alongside nineteen others.'),
  choices:[
   {id:'contar',label:T('Contar a Pip o que os nomes significam','Tell Pip what the names mean'),result:T('Pip lê os vinte nomes em voz alta. No último, para. É o da mãe dele.','Pip reads the twenty names aloud. At the last one, he stops. It\u2019s his mother\u2019s.'),friend:{npc_mirela:2,npc_pip:3},flags:['pip_leu_nomes']},
   {id:'deixar',tags:['discricao'],label:T('Deixar que ele descubra sozinho','Let him find out on his own'),result:T('Pip guarda a manga dobrada no bolso. Mirela sorri para você por cima dos óculos.','Pip tucks the folded sleeve into his pocket. Mirela smiles at you over her glasses.'),friend:{npc_mirela:3}}]},
 sq_nimble_1:{text:T('Nimble mede a madeira duas vezes e reclama da terceira. Fala de uma tábua na casa do Pip que ele serra todo inverno. “Cresce de volta. Não sei explicar.”',
   'Nimble measures the wood twice and complains about the third time. He talks about a board in Pip\u2019s house he saws every winter. “It grows back. I can\u2019t explain it.”'),
  choices:[
   {id:'ver',label:T('Pedir para ver a tábua','Ask to see the board'),result:T('A tábua tem um nó que pulsa de leve. Nimble finge que não viu você notar.','The board has a knot that pulses faintly. Nimble pretends he didn\u2019t see you notice.'),friend:{npc_nimble:2},flags:['tabua_pip']},
   {id:'serrar',label:T('Oferecer ajuda para serrar','Offer to help saw'),result:T('Vocês serram juntos. Nimble cobra metade, depois desconta tudo.','You saw together. Nimble charges half, then waives it all.'),friend:{npc_nimble:3}}]},
 sq_nimble_2:{text:T('A amostra de madeira que se refaz é igual à da tábua do Pip. Nimble usou a primeira amostra para consertar o assoalho dele, anos atrás.',
   'The self-mending wood sample matches Pip\u2019s board. Nimble used the first sample to repair his floor, years ago.'),
  choices:[
   {id:'contar',tags:['verdade_publica'],label:T('Sugerir contar a Pip','Suggest telling Pip'),result:T('Pip acha a história a melhor do ano e pede uma tábua igual para a mochila.','Pip finds it the best story of the year and asks for a matching board for his bag.'),friend:{npc_nimble:2,npc_pip:2}},
   {id:'guardar',tags:['guardar_segredo'],label:T('Guardar o segredo da tábua','Keep the board\u2019s secret'),result:T('Nimble passa a deixar uma serra afiada na sua porteira todo inverno.','Nimble starts leaving a sharpened saw at your gate every winter.'),friend:{npc_nimble:3}}]},
 sq_ozzra_1:{text:T('Ozzra mistura os cogumelos e esconde depressa um cristal escuro debaixo de um pano. O pano escurece.',
   'Ozzra mixes the mushrooms and quickly hides a dark crystal under a cloth. The cloth darkens.'),
  choices:[
   {id:'perguntar',label:T('Perguntar pelo cristal','Ask about the crystal'),result:T('“Amostra. Origem desconhecida.” Ele escreve isso numa etiqueta, devagar demais.','“A sample. Origin unknown.” He writes it on a label, far too slowly.'),friend:{npc_ozzra:1},flags:['cristal_ozzra']},
   {id:'calar',tags:['discricao'],label:T('Não perguntar','Don\u2019t ask'),result:T('Ozzra agradece com um frasco de tinta que brilha no escuro.','Ozzra thanks you with a vial of ink that glows in the dark.'),friend:{npc_ozzra:3}}]},
 sq_ozzra_2:{text:T('Com as essências de gelo, Ozzra resfria o cristal. Ele engole a luz da vela inteira. Ozzra confessa: tirou o cristal do incensário do templo, sem licença.',
   'With the ice essences, Ozzra chills the crystal. It swallows the whole candle\u2019s light. Ozzra confesses: he took the crystal from the temple\u2019s censer without leave.'),
  choices:[
   {id:'devolver',tags:['verdade_publica'],label:T('Dizer que ele devolva ao padre','Tell him to return it to the priest'),result:T('Corvus recebe o cristal sem perguntar de onde veio. Ozzra percebe que o padre já sabia que estava faltando.','Corvus takes the crystal without asking where it came from. Ozzra realizes the priest already knew it was missing.'),friend:{npc_ozzra:1,npc_corvus:2},flags:['cristal_devolvido']},
   {id:'estudar',tags:['guardar_segredo'],label:T('Ajudar a estudar o cristal','Help study the crystal'),result:T('Ozzra anota que o cristal grava sons fracos. Pede que você não conte a ninguém ainda.','Ozzra notes that the crystal records faint sounds. He asks you not to tell anyone yet.'),friend:{npc_ozzra:3},flags:['cristal_estudado']}]},
 sq_ozzra_3:{text:T('As bruxas do Véu carregavam cristais iguais ao do incensário. Ozzra pergunta se deve levar a descoberta à Câmara.',
   'The Veilkin witches carried crystals like the one from the censer. Ozzra asks whether he should take the discovery to the Council.'),
  choices:[
   {id:'camara',tags:['verdade_publica','coragem'],label:T('Levar à Câmara','Take it to the Council'),result:T('Velorin ouve, pede silêncio na sala e manda Alaric buscar o padre. Ozzra treme o caminho inteiro.','Velorin listens, calls for silence and sends Alaric to fetch the priest. Ozzra trembles the whole way.'),friend:{npc_ozzra:2,npc_velorin:2,npc_alaric:2,npc_corvus:-2},flags:['cristais_camara']},
   {id:'yael',label:T('Levar primeiro a Yael','Take it to Yael first'),result:T('Yael reconhece a pedra. “Isso não é para guardar lembrança. É para tirar.”','Yael recognizes the stone. “This isn\u2019t for keeping memories. It\u2019s for taking them.”'),friend:{npc_ozzra:1,npc_yael:3},flags:['cristais_yael']}]},
 sq_zrix_1:{text:T('Zrix confere as marcas da patrulha no mapa dele. Há um trecho apagado de propósito entre a ponte e a serra.',
   'Zrix checks the patrol marks on his map. There\u2019s a stretch deliberately erased between the bridge and the mountains.'),
  choices:[
   {id:'perguntar',label:T('Perguntar pelo trecho apagado','Ask about the erased stretch'),result:T('“Erro de tinta.” Ele dobra o mapa antes que você olhe de novo.','“Ink smudge.” He folds the map before you can look again.'),friend:{npc_zrix:1},flags:['estrada_apagada']},
   {id:'calar',tags:['discricao'],label:T('Não perguntar','Don\u2019t ask'),result:T('Zrix mostra a você um atalho para a caverna que não está em mapa nenhum.','Zrix shows you a shortcut to the cave that isn\u2019t on any map.'),friend:{npc_zrix:3}}]},
 sq_zrix_2:{text:T('No baú da caverna, o equipamento da patrulha tem uma bota de criança. Zrix reconhece o tamanho e fica pálido.',
   'In the cave chest, the patrol\u2019s gear includes a child\u2019s boot. Zrix recognizes the size and goes pale.'),
  choices:[
   {id:'perguntar',label:T('Perguntar o que ele sabe','Ask what he knows'),result:T('“Tem família que foge de dívida pela estrada que eu apaguei. Às vezes alguém se perde.”','“Some families flee debt by the road I erased. Sometimes someone gets lost.”'),friend:{npc_zrix:2},flags:['rota_fuga']},
   {id:'levar',tags:['misericordia'],label:T('Levar a bota de volta em silêncio','Take the boot back in silence'),result:T('Zrix entrega a bota a uma família na estrada, sem dizer de onde veio.','Zrix gives the boot to a family on the road, without saying where it came from.'),friend:{npc_zrix:3},flags:['rota_fuga']}]},
 sq_zrix_3:{text:T('No baú do andar 40, Zrix acha o resto da patrulha viva, escondida. Alaric quer registrar a rota de fuga para fechá-la.',
   'In the floor 40 chest, Zrix finds the rest of the patrol alive, in hiding. Alaric wants to record the escape route so he can close it.'),
  choices:[
   {id:'proteger',tags:['guardar_segredo','misericordia'],label:T('Proteger a rota','Protect the route'),result:T('Zrix redesenha o mapa com a estrada ainda mais apagada. Alaric olha você por muito tempo e não pergunta nada.','Zrix redraws the map with the road even more erased. Alaric looks at you a long while and asks nothing.'),friend:{npc_zrix:4,npc_alaric:-2},flags:['rota_protegida']},
   {id:'alaric',tags:['verdade_publica'],label:T('Contar ao Alaric','Tell Alaric'),result:T('Alaric registra a rota e manda patrulhar a ponte. Zrix passa a cobrar mais caro de você.','Alaric records the route and orders the bridge patrolled. Zrix starts charging you more.'),friend:{npc_zrix:-3,npc_alaric:3},flags:['rota_revelada'],attitude:{npc_zrix:'disdain'}}]},
 trust_npc_mella_1:{text:T('Mella recebe o trigo e pede ajuda para nivelar a mó que trouxe por três províncias. “Era dele. Ainda range do lado esquerdo, como ele.”',
   'Mella takes the wheat and asks for help leveling the millstone she carried across three provinces. “It was his. It still creaks on the left side, like him.”'),
  choices:[
   {id:'nivelar',label:T('Ajudar a nivelar a mó','Help level the millstone'),result:T('A mó para de ranger. Mella fica um tempo em silêncio e depois põe um calço para ela ranger de novo.','The millstone stops creaking. Mella is quiet a while, then wedges it so it creaks again.'),friend:{npc_mella:3}},
   {id:'marido',label:T('Perguntar do marido','Ask about her husband'),result:T('Mella canta o primeiro verso da música deles. O segundo, deixa em branco.','Mella sings the first verse of their song. The second she leaves blank.'),friend:{npc_mella:2},flags:['mella_marido']}]},
 trust_npc_mella_2:{text:T('Mella faz a sopa da colheita e conta que um freguês anônimo, “o miserável”, paga a fornada seguinte sempre que ela distribui pão.',
   'Mella makes the harvest soup and says an anonymous customer, “the miser”, pays for the next batch whenever she gives bread away.'),
  choices:[
   {id:'renko',tags:['expor_segredo'],label:T('Contar que é o Renko','Tell her it\u2019s Renko'),result:T('Mella ri alto. No dia seguinte, deixa um pão na loja do Renko com um bilhete: “miserável”. Renko guarda o bilhete.','Mella laughs out loud. The next day she leaves a loaf at Renko\u2019s shop with a note: “miser”. Renko keeps the note.'),friend:{npc_mella:2,npc_renko:1},flags:['mella_sabe_renko']},
   {id:'guardar',tags:['guardar_segredo'],label:T('Guardar o segredo do freguês','Keep the customer\u2019s secret'),result:T('Mella continua chamando o freguês de miserável, com carinho.','Mella keeps calling the customer a miser, fondly.'),friend:{npc_mella:2,npc_renko:2}}]},
 trust_npc_sael_1:{text:T('Ao crepúsculo, Sael deixa um peixe numa pedra para o espírito do rio. Pede que você não toque nele.',
   'At dusk, Sael leaves a fish on a stone for the river spirit. He asks you not to touch it.'),
  choices:[
   {id:'respeitar',tags:['discricao'],label:T('Ficar até escurecer sem tocar','Stay until dark without touching it'),result:T('Quando escurece, o peixe já não está lá. Sael não comenta, mas parece aliviado.','When it\u2019s dark, the fish is gone. Sael says nothing, but looks relieved.'),friend:{npc_sael:3},flags:['peixe_rio']},
   {id:'perguntar',label:T('Perguntar de onde vem o costume','Ask where the custom comes from'),result:T('“De um lugar que eu não falo o nome.” Ele recolhe a rede.','“From a place whose name I don\u2019t say.” He hauls in the net.'),friend:{npc_sael:1}}]},
 trust_npc_sael_2:{text:T('Com a barbatana-espelho, Sael abre uma caixa: cartas que voltaram fechadas pelos tubos de argila. Respostas para alguém do outro lado.',
   'With the mirrorfin, Sael opens a box: letters that came back sealed through the clay tubes. Answers for someone on the other side.'),
  choices:[
   {id:'maelor',label:T('Levar a caixa a Maelor agora','Take the box to Maelor now'),result:T('Maelor segura a caixa como se ela pesasse um barco. Agradece a Sael com a cabeça e vai para casa sem dizer nada.','Maelor holds the box as if it weighed a boat. He nods his thanks to Sael and goes home without a word.'),friend:{npc_sael:2,npc_maelor:3},flags:['cartas_maelor']},
   {id:'depois',label:T('Esperar o momento certo','Wait for the right moment'),result:T('Sael guarda a caixa de volta. “Quando ele parar de contar as luas, eu entrego.”','Sael puts the box away. “When he stops counting the moons, I\u2019ll hand it over.”'),friend:{npc_sael:2}}]},
 trust_npc_hess_1:{text:T('Mirela pede que você espere na porta: Hess está terminando de falar com uma peça de couro. Quando você entra, ele agradece à pele antes de cortá-la.',
   'Mirela asks you to wait at the door: Hess is finishing a conversation with a piece of leather. When you go in, he thanks the hide before cutting it.'),
  choices:[
   {id:'esperar',tags:['discricao'],label:T('Esperar ele terminar em silêncio','Wait in silence for him to finish'),result:T('Hess explica que a pele guarda a memória do bicho. Por isso agradece.','Hess explains that the hide keeps the animal\u2019s memory. That\u2019s why he thanks it.'),friend:{npc_hess:3}},
   {id:'rir',label:T('Brincar com o costume','Joke about the custom'),result:T('Hess não ri. Corta a pele com cuidado e não fala mais com você naquela tarde.','Hess doesn\u2019t laugh. He cuts the hide carefully and says nothing more to you that afternoon.'),friend:{npc_hess:-1}}]},
 trust_npc_hess_2:{text:T('Com o minério, Hess faz fivelas para a correia de Liora. Pede sua opinião: curta, como ela pediu, ou longa, como Mirela quer.',
   'With the ore, Hess makes buckles for Liora\u2019s strap. He asks your opinion: short, as she asked, or long, as Mirela wants.'),
  choices:[
   {id:'curta',label:T('Curta','Short'),result:T('Hess faz curta e guarda duas fivelas extras no bolso, para quando Liora mudar de ideia.','Hess makes it short and keeps two spare buckles in his pocket for when Liora changes her mind.'),friend:{npc_hess:2,npc_liora:1}},
   {id:'longa',label:T('Longa','Long'),result:T('Liora reclama, prova e não devolve.','Liora complains, tries it on and doesn\u2019t give it back.'),friend:{npc_hess:1,npc_mirela:2}}]},
 trust_npc_velorin_1:{text:T('Velorin recebe as pedras para a praça e mostra uma ata antiga. Ele votou contra abrir o ramal sob a praça. Na página seguinte, assinou a autorização.',
   'Velorin takes the stones for the square and shows you old minutes. He voted against opening the branch pipe under the square. On the next page, he signed the authorization.'),
  choices:[
   {id:'perguntar',tags:['verdade_publica'],label:T('Perguntar por que assinou','Ask why he signed'),result:T('“Porque perdi a votação e alguém precisava assinar. Assinar não é concordar.” Ele não parece acreditar no que diz.','“Because I lost the vote and someone had to sign. Signing isn\u2019t agreeing.” He doesn\u2019t seem to believe it.'),friend:{npc_velorin:1},flags:['ata_velorin']},
   {id:'calar',tags:['discricao'],label:T('Não perguntar','Don\u2019t ask'),result:T('Velorin agradece a discrição com uma cadeira mais perto do fogo nas reuniões.','Velorin thanks you for your discretion with a seat closer to the fire at meetings.'),friend:{npc_velorin:3}}]},
 trust_npc_velorin_2:{text:T('Com a madeira do abrigo, Velorin pede sua opinião sobre a pedra de alguém da cidade: o que a pessoa escolheu ser vai em cima, e o que fez pela cidade vai embaixo.',
   'With the shelter wood, Velorin asks your opinion about someone\u2019s gravestone: what they chose to be goes on top, and what they did for the town goes underneath.'),
  choices:[
   {id:'escolheu',label:T('Defender o que a pessoa escolheu ser','Argue for what they chose to be'),result:T('Velorin assina a encomenda da pedra como você disse. Tibbet aprova com um aceno do cemitério.','Velorin signs the stone order as you said. Tibbet approves with a nod from the cemetery.'),friend:{npc_velorin:2,npc_tibbet:2}},
   {id:'camara',label:T('Defender a homenagem da Câmara','Argue for the Council\u2019s tribute'),result:T('Velorin grava a homenagem em letras grandes. Tibbet acha tudo grande demais.','Velorin carves the tribute in large letters. Tibbet thinks it\u2019s all far too big.'),friend:{npc_velorin:2,npc_tibbet:-1}}]}
};
const get=id=>scenes[id]||null;
const pt=t=>t?.pt||'';
// Registra as traduções antes do carregamento do idioma.
const en=globalThis.VaalaraLocales?.en;
if(en)for(const sc of Object.values(scenes)){
  for(const t of [sc.text,sc.hint,...sc.choices.flatMap(c=>[c.label,c.result])])if(t?.pt&&t.en&&!en[t.pt])en[t.pt]=t.en;
}
const api={get,pt,ids:Object.keys(scenes)};
globalThis.CenasMoradores=api;if(typeof module!=='undefined')module.exports=api;
})();
