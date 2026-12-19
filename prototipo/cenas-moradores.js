/* Cenas e escolhas dos pedidos pessoais. O texto vem do ENREDO; a amizade nunca fica negativa. */
(function(){
'use strict';
// Janelas de horário. Devolvem o motivo do bloqueio ou vazio.
const noite=s=>s.hour>=20||s.hour<5?'':'Volte à noite.';
const madrugada=s=>s.hour>=0&&s.hour<2?'':'Volte depois da meia-noite, antes das 2h.';
const fimDeTarde=s=>s.hour>=18&&s.hour<23?'':'Volte no fim da tarde, entre 18h e 23h.';
const T=(pt,en)=>({pt,en});
// Cada cena: when (opcional, só para pedidos de conversa), text, choices[{id,label,result,friend,flags,attitude,hours}].
// attitude grava como o morador passa a tratar o jogador, até outra escolha mudar.
const scenes={
 sq_pip_1:{text:T('Pip pega a encomenda e a mochila rasga na costura. Cai um maço de envelopes e uma ficha com um endereço: o lote do portão sul. Ele finge que não viu você olhar.',
   'Pip takes the parcel and his bag splits at the seam. A bundle of envelopes falls out, with a card bearing an address: the south gate lot. He pretends not to see you looking.'),
  choices:[
   {id:'ler',label:T('Ler a ficha antes de devolver','Read the card before giving it back'),result:T('No verso, alguém escreveu à mão: “sementes pintadas, para a casa do portão sul”. Pip pega a ficha de volta devagar.','On the back, someone wrote by hand: “speckled seeds, for the south gate house”. Pip takes the card back slowly.'),flags:['pip_ficha_lida']},
   {id:'devolver',label:T('Devolver sem ler','Give it back without reading'),result:T('Pip guarda a ficha no bolso da frente, onde não rasga. “Obrigado. É de uma entrega que eu ainda não sei fazer.”','Pip tucks the card in his front pocket, where it won\u2019t tear. “Thanks. It\u2019s a delivery I don\u2019t know how to make yet.”'),friend:{npc_pip:4}}]},
 sq_pip_2:{when:fimDeTarde,text:T('No Jardim das Estátuas, Pip assobia duas notas ruins. “Era assim. Só que era voz de gente. Parecia minha mãe imitando o prefeito.”',
   'In the Statue Garden, Pip whistles two bad notes. “It went like that. Only it was a person\u2019s voice. It sounded like my mom imitating the mayor.”'),
  choices:[
   {id:'procurar',label:T('Procurar a origem do som com ele','Look for the source of the sound with him'),result:T('Atrás da estátua, um parafuso vibra quando a água sobe nos canos. Pip encosta a orelha e não diz nada por um tempo.','Behind the statue, a bolt hums when the water rises in the pipes. Pip presses his ear to it and says nothing for a while.'),friend:{npc_pip:3},flags:['pip_jardim_pedra']},
   {id:'vento',label:T('Dizer que deve ser o vento','Say it must be the wind'),result:T('“Vento não imita prefeito”, ele diz, e vai embora assobiando as duas notas.','“Wind doesn\u2019t imitate mayors,” he says, and walks off whistling the two notes.'),friend:{npc_pip:-2}}]},
 sq_pip_3:{text:T('A carta trocada tem o carimbo do correio da última noite dos pais de Pip. Na assinatura do recebimento está o nome de Gruta. Pip lê duas vezes. “Ela disse que não tinha ido lá.”',
   'The mixed-up letter bears the post office stamp from the last night of Pip\u2019s parents. The receipt is signed by Gruta. Pip reads it twice. “She said she never went there.”'),
  choices:[
   {id:'cobrar',label:T('Ficar ao lado de Pip quando ele for cobrar','Stand with Pip when he confronts her'),result:T('Pip bate à porta da taverna. Gruta abre, vê a carta e se senta no degrau. Pela primeira vez, não oferece comida.','Pip knocks at the tavern. Gruta opens, sees the letter and sits on the step. For the first time, she offers no food.'),friend:{npc_pip:5,npc_gruta:-4},flags:['pip_cobrou_gruta'],attitude:{npc_gruta:'disdain'}},
   {id:'juntos',label:T('Propor que os três conversem juntos','Suggest the three of you talk together'),result:T('Gruta fecha a taverna mais cedo. Os três ficam na cozinha até o caldo esfriar. Ninguém sai com raiva. Ninguém sai inteiro.','Gruta closes the tavern early. The three of you stay in the kitchen until the broth goes cold. Nobody leaves angry. Nobody leaves whole.'),friend:{npc_pip:3,npc_gruta:3},flags:['pip_conversa_gruta']},
   {id:'esperar',label:T('Pedir a Pip que espere Gruta contar','Ask Pip to wait for Gruta to tell him'),result:T('Pip guarda a carta na mochila remendada. “Espero. Mas não muito.”','Pip puts the letter in his patched bag. “I\u2019ll wait. But not long.”'),friend:{npc_pip:-2,npc_gruta:4},flags:['pip_esperou_gruta']}]},
 sq_gruta_1:{text:T('Gruta prova uma uva, faz careta e põe o cacho no balcão. “Para o assado. Se a Liora cantar a do moinho de novo, vira caldo.” Da mesa do canto, Liora pede uma história para a música da noite.',
   'Gruta tastes a grape, grimaces and sets the bunch on the counter. “For the roast. If Liora sings the mill song again, it\u2019s broth.” From the corner table, Liora asks for a story for tonight\u2019s song.'),
  choices:[
   {id:'verdade',label:T('Contar a Liora uma coisa boa que aconteceu','Tell Liora something good that happened'),result:T('Liora canta a sua história. Gruta serve o assado sem comentar. Na saída, você ouve as duas rindo.','Liora sings your story. Gruta serves the roast without a word. On your way out, you hear them both laughing.'),friend:{npc_liora:3,npc_gruta:2}},
   {id:'peixe',label:T('Inventar o peixe com aliança','Make up the fish with a wedding ring'),result:T('Na terceira estrofe, Orlan apalpa o próprio dedo. Gruta vê o gesto e a música acaba ali. Amanhã a cidade inteira vai perguntar pelo peixe.','By the third verse, Orlan feels his own finger. Gruta sees it and the song ends right there. Tomorrow the whole town will ask about the fish.'),friend:{npc_liora:4},flags:['peixe_alianca']}]},
 sq_gruta_2:{text:T('Gruta limpa o peixe e abre o livro de fiados no balcão. “Metade dessas casas é da rua do conduto. Febre não paga conta. Me ajuda a decidir.”',
   'Gruta cleans the fish and opens her tab book on the counter. “Half these houses are on the conduit street. Fever doesn\u2019t pay bills. Help me decide.”'),
  choices:[
   {id:'prazo',label:T('Cobrar com prazo','Collect, with a deadline'),result:T('Gruta anota um prazo ao lado de cada nome. “Prazo é uma forma educada de perdão.”','Gruta writes a deadline beside each name. “A deadline is a polite kind of forgiveness.”'),friend:{npc_gruta:2,npc_renko:2}},
   {id:'perdoar',label:T('Perdoar as dívidas das famílias doentes','Forgive the sick families\u2019 debts'),result:T('Ela risca uma página inteira e guarda o lápis atrás da orelha. Renko, no balcão, finge que não viu.','She crosses out a whole page and tucks the pencil behind her ear. Renko, at the counter, pretends he didn\u2019t see.'),friend:{npc_gruta:3,npc_mella:2,npc_renko:1},flags:['gruta_perdoou']}]},
 sq_gruta_3:{text:T('Com o banquete na mesa, Gruta se senta pela primeira vez na noite. “Prometi à Nela que buscava o menino. Fui. Voltei sozinha. Ele estava dormindo e eu não tive coragem de acordar pra dizer.”',
   'With the feast on the table, Gruta sits down for the first time all night. “I promised Nela I\u2019d fetch the boy. I went. I came back alone. He was asleep and I didn\u2019t have the courage to wake him and tell him.”'),
  choices:[
   {id:'guardar',label:T('Guardar o segredo dela','Keep her secret'),result:T('“Obrigada. Um dia eu conto. Não hoje.” Ela empurra o melhor pedaço para o seu lado.','“Thank you. Someday I\u2019ll tell him. Not today.” She pushes the best piece toward you.'),friend:{npc_gruta:5},flags:['gruta_segredo_guardado'],attitude:{npc_gruta:'happiness'}},
   {id:'pip',label:T('Levar Gruta até Pip agora','Take Gruta to Pip right now'),result:T('Pip ouve tudo sentado na escada. Quando ela termina, ele pergunta se a mãe disse alguma coisa. Gruta diz que sim. Pip pede que ela conte de novo amanhã.','Pip hears it all sitting on the stairs. When she finishes, he asks if his mother said anything. Gruta says yes. Pip asks her to tell it again tomorrow.'),friend:{npc_gruta:2,npc_pip:4},flags:['gruta_contou_pip'],attitude:{npc_gruta:'happiness',npc_pip:'happiness'}}]},
 sq_yael_1:{when:madrugada,text:T('Yael conta as moedas e falta troco. “Vai na loja da Sethra. Diz que é pra mim.” Sethra entrega as moedas certas antes de você dizer a quantia. Na volta, você nota que a caderneta de Yael tem só metade das páginas.',
   'Yael counts coins and is short on change. “Go to Sethra\u2019s shop. Say it\u2019s for me.” Sethra hands over the right coins before you name the amount. Back at the stall, you notice Yael\u2019s ledger has only half its pages.'),
  choices:[
   {id:'metade',label:T('Perguntar pela outra metade','Ask about the other half'),result:T('“Está com ela. Cada uma ficou com a parte em que a outra escrevia.” Yael fecha a caderneta.','“She has it. Each of us kept the part the other wrote in.” Yael closes the ledger.'),friend:{npc_yael:2},flags:['yael_caderneta']},
   {id:'calar',label:T('Não perguntar','Don\u2019t ask'),result:T('Yael agradece e enche um prato atrás da cortina. “Perguntar quem comeu dá direito a lavar as panelas.”','Yael thanks you and fills a plate behind the curtain. “Asking who ate earns you the dishes.”'),friend:{npc_yael:3}}]},
 sq_yael_2:{text:T('Entre as pistas há uma pedra escura do tamanho de um dente. Perto da água, ela sussurra uma criança pedindo “áua”. Yael embrulha a pedra depressa.',
   'Among the clues is a dark stone the size of a tooth. Near water, it whispers a child asking for “wawa”. Yael wraps it up quickly.'),
  choices:[
   {id:'devolver',label:T('Deixar a pedra com Yael','Leave the stone with Yael'),result:T('“Essa eu procuro há anos. Não é minha. Mas sou eu que tenho que devolver.”','“I\u2019ve looked for this one for years. It isn\u2019t mine. But I\u2019m the one who has to return it.”'),friend:{npc_yael:4},flags:['pedra_ilessa_yael']},
   {id:'voz',label:T('Perguntar de quem é a voz','Ask whose voice it is'),result:T('“De um menino chamado Oren. A mãe dele quis esquecer o som e depois quis de volta.” Yael não explica mais.','“A boy named Oren\u2019s. His mother wanted to forget the sound, then wanted it back.” Yael explains no further.'),friend:{npc_yael:2},flags:['oren_nome']}]},
 sq_yael_3:{when:noite,text:T('Atrás da cortina, Yael confessa: para recomprar uma pedra, vendeu a um colecionador a escuta de três relatos guardados em confiança. O de Mella, o de Gurd e o de Nela. Duas cópias já voltaram. A terceira, não.',
   'Behind the curtain, Yael confesses: to buy back a stone, she sold a collector a listening of three accounts kept in trust. Mella\u2019s, Gurd\u2019s and Nela\u2019s. Two copies have come back. The third hasn\u2019t.'),
  choices:[
   {id:'particular',label:T('Avisar as famílias em particular','Tell the families privately'),result:T('Vocês batem em duas portas naquela noite. Mella amassa o pão em silêncio. Gurd chama Hund. Na saída, Hund pergunta se você tem troco.','You knock on two doors that night. Mella kneads bread in silence. Gurd calls Hund. On the way out, Hund asks if you have change.'),friend:{npc_yael:3,npc_gurd:3,npc_hund:2,npc_mella:-2},flags:['silencio_particular']},
   {id:'mara',label:T('Entregar os recibos a Mara','Hand the receipts to Mara'),result:T('Mara abre um processo e Tovin cruza as notas. Yael assina tudo sem pedir para ler.','Mara opens a case and Tovin cross-checks the notes. Yael signs everything without asking to read it.'),friend:{npc_yael:-3,npc_tovin:4,npc_mara:3},flags:['silencio_publico'],attitude:{npc_yael:'disdain'}}]},
 sq_maelor_1:{when:noite,text:T('Na ronda, Maelor pede que você conte as luas no céu e depois na água.',
   'On his round, Maelor asks you to count the moons in the sky, then in the water.'),
  choices:[
   {id:'falta',label:T('Duas no céu, três na água','Two in the sky, three in the water'),result:T('“Isso. Falta uma lá em cima.” Ele vira a caneca da fazenda e passa o dedo nos três riscos de dentro. “Alguém lavou bem a peça.”','“Right. One\u2019s missing up there.” He turns over the farm mug and runs a finger over the three marks inside. “Someone washed it well.”'),friend:{npc_maelor:4},flags:['luas_contadas']},
   {id:'tres',label:T('Três em cada','Three in each'),result:T('Maelor olha de novo e demora. “Então hoje ela não está olhando.” Ele termina a ronda calado.','Maelor looks again, a long time. “Then she isn\u2019t watching tonight.” He finishes the round in silence.'),friend:{npc_maelor:1}}]},
 sq_maelor_2:{text:T('O registro apagado traz uma coluna de impressões de dedos molhados de tinta. Maelor reconhece uma delas e fecha a folha antes de você ver o nome.',
   'The erased record holds a column of fingerprints dipped in ink. Maelor recognizes one of them and closes the page before you can see the name.'),
  choices:[
   {id:'mostrar',label:T('Pedir que ele mostre','Ask him to show you'),result:T('“Ainda não sei separar as folhas sem rasgar.” Ele guarda o registro no peito, junto das cartas.','“I still don\u2019t know how to part the pages without tearing them.” He keeps the record against his chest, with the letters.'),friend:{npc_maelor:1}},
   {id:'guardar',label:T('Deixar que ele guarde','Let him keep it'),result:T('Maelor agradece com a cabeça. Na noite seguinte, deixa na sua porta um peixe embrulhado em papel salgado.','Maelor nods his thanks. The next night, he leaves a fish wrapped in salted paper at your door.'),friend:{npc_maelor:4}}]},
 sq_maelor_3:{when:noite,text:T('Com a lente de Luandil, a dobra da folha se abre: “Se eu faltar à chamada, passem meu nome para a outra coluna. Ninguém volta para me buscar.” Maelor pergunta o que fazer com o relato.',
   'With the Luandil lens, the fold of the page opens: “If I miss the roll call, move my name to the other column. Nobody comes back for me.” Maelor asks what to do with the account.'),
  choices:[
   {id:'publicar',label:T('Publicar o relato','Make the account public'),result:T('A cidade passa a chamá-lo pelo nome da história. Maelor sorri na praça e evita a sacristia. Corvus pergunta se a folha dizia como chamar o barco.','The town starts calling him by the name in the story. Maelor smiles in the square and avoids the sacristy. Corvus asks whether the page said how to call the boat.'),friend:{npc_maelor:2,npc_corvus:2},flags:['maelor_publico']},
   {id:'guardar',label:T('Guardar o relato','Keep the account private'),result:T('Maelor continua andando pela praça como qualquer velho. Só você e ele sabem. “Obrigado por me deixar chegar atrasado.”','Maelor keeps walking the square like any old man. Only the two of you know. “Thank you for letting me arrive late.”'),friend:{npc_maelor:5},flags:['maelor_guardado'],attitude:{npc_maelor:'happiness'}}]},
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
   {id:'ficar',label:T('Ficar com ele até clarear','Stay with him until dawn'),result:T('Na quarta vez, ele deita a vela sobre a pedra. Vocês ficam até o dia clarear. Ele não pergunta nada, e você também não.','The fourth time, he lays the candle down on the stone. You both stay until daybreak. He asks nothing, and neither do you.'),friend:{npc_tibbet:5},hours:3,flags:['vigilia_tibbet']},
   {id:'ir',label:T('Deixar a vela com ele e ir dormir','Leave the candle with him and go to sleep'),result:T('“Pode ir. Eu apago porque vou ficar.”','“You can go. I put it out because I\u2019m staying.”'),friend:{npc_tibbet:2}}]},
 trust_npc_tibbet_3:{hint:T('Visite Tibbet na sacristia quando a amizade permitir.','Visit Tibbet in the sacristy when your friendship allows.'),
  text:T('Na sacristia, Tibbet arruma o pano que cobre uma imagem. A gola escorrega e aparece uma lua negra. Ele fica imóvel. Sobre a mesa há uma carta começada: “Padre, antes de mais nada, eu gosto muito de morar aqui.”',
   'In the sacristy, Tibbet straightens the cloth covering an image. His collar slips and a black moon shows. He goes still. On the table is a letter, just begun: “Father, first of all, I really like living here.”'),
  choices:[
   {id:'guardar',label:T('Guardar o segredo','Keep the secret'),result:T('Tibbet fecha a sua mão sobre a dele por um instante. “Obrigado.” A carta volta para trás do pano.','Tibbet closes his hand over yours for a moment. “Thank you.” The letter goes back behind the cloth.'),friend:{npc_tibbet:5},flags:['tibbet_segredo_guardado'],attitude:{npc_tibbet:'happiness'}},
   {id:'incentivar',label:T('Incentivar Tibbet a contar a Corvus','Encourage Tibbet to tell Corvus'),result:T('“Talvez amanhã.” Ele risca a oitava versão e começa a nona.','“Maybe tomorrow.” He crosses out the eighth draft and starts the ninth.'),friend:{npc_tibbet:2},flags:['tibbet_carta']},
   {id:'contar',label:T('Contar a Corvus','Tell Corvus'),result:T('Corvus ouve, agradece e diz que vai pensar. Tibbet passa a evitar você na praça e deixa de acender as velas tortas quando você está por perto.','Corvus listens, thanks you and says he\u2019ll think about it. Tibbet starts avoiding you in the square and stops lighting the crooked candles when you\u2019re near.'),friend:{npc_corvus:3,npc_tibbet:-150},flags:['tibbet_traido'],attitude:{npc_tibbet:'disdain'}}]}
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
