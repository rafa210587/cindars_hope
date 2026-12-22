// A pessoa que recebe a peça ou o documento reage ao que pode observar.
(()=>{
  'use strict';
  const scenes={},effects={},routes={},replies={};
  const craft=(key,owner,peer,quest,flag,other,title,first,second)=>{
    routes[key]={owner,peer,quest,flag,other,first,second};
    scenes[key]=[owner,title,first,{}];
  };
  // Efeitos locais de cada fala na ordem confiança, respeito, mágoa, ouro recebido.
  function route(key,path,label,result,effect,title,prompt,choices){
    const follow=key+'_'+path;
    scenes[key][3][path]=[label,result];
    effects[key]??={};effects[key][path]=effect;
    scenes[follow]=[routes[key].peer,title,prompt,{}];
    effects[follow]={};replies[follow]={};
    for(const [id,option,line,delta,memory] of choices){
      scenes[follow][3][id]=[option,line];
      effects[follow][id]=delta;
      replies[follow][id]=memory;
    }
  }

  craft('stamp','npc_brumdar','npc_dagna','sq_brumdar_3','credito_aprendiz','brumdar_credito_adiado',
    ['E o martelo?','What about the hammer?'],
    ['Ela respondeu. “Só as iniciais nas cópias.” Dagna encomendou seis. Quem leva o molde?','She wrote back. “Just my initials on the copies.” Dagna ordered six. Who takes the mould?'],
    ['Escrevi sem dizer por quê. Ela aceita as iniciais nas cópias. Dagna quer seis. E o cabo velho continua aqui.','I wrote without saying why. She agreed to initials on the copies. Dagna wants six. The old handle is still here.']);
  route('stamp','mark',['Marcar as seis peças.','Stamp all six.'],
    ['Brumdar separa dois punções. “Vou levar o dobro do tempo. Avisa a Dagna.”','Brumdar sets out two punches. “It’ll take twice as long. Tell Dagna.”'],[3,3,0],
    ['Sobre os seis martelos…','About the six hammers…'],
    ['A primeira dupla já está pronta. Se eu esperar os seis, perco um turno.','The first pair is ready. If I wait for all six, I lose a shift.'],[
      ['share',['Revezem a primeira dupla.','Share the first pair.'],['Dagna escreve três nomes a giz em cada cabo.','Dagna chalks three names on each handle.'],[2,4,0],['Seis mãos gastaram o giz. As duas letras ficaram.','Six hands wore away the chalk. Both letters stayed.']],
      ['wait',['Espere o lote inteiro.','Wait for the full batch.'],['“Então hoje tem inspeção.” Dagna pendura a picareta.','“Inspection day, then.” Dagna hangs up her pick.'],[-1,2,0],['A inspeção achou uma trinca no cabo antigo. Dagna me trouxe a lasca.','The inspection found a crack in the old handle. Dagna brought me the splinter.']]
    ]);
  route('stamp','ledger',['Guardar o molde com ela.','Let the maker keep the mould.'],
    ['“Pra ela, o original. Pra Dagna, o desenho.” Ele embrulha o ferro num avental.','“The original goes to her. Dagna gets the drawing.” He wraps the iron in an apron.'],[5,1,0],
    ['Conseguiu ler o desenho?','Could you read the drawing?'],
    ['Uma medida sumiu na dobra. Posso mandar a folha de volta ou tirar a medida do seu ferreiro.','The fold swallowed a measurement. I can send it back or ask your smith.'],[
      ['write',['Escreva à autora.','Write to the maker.'],['Dagna abre espaço no verso para a resposta.','Dagna leaves room on the back for a reply.'],[3,2,0],['A resposta veio com uma medida que eu errava há vinte anos.','Her reply corrected a measurement I’d got wrong for twenty years.']],
      ['measure',['Meça com Brumdar.','Measure it with Brumdar.'],['“Vou conferir duas vezes.”','“I’ll check twice.”'],[1,4,0],['Dagna me fez segurar a régua. Eu tinha esquecido como era ser aprendiz.','Dagna made me hold the ruler. I’d forgotten what being an apprentice felt like.']]
    ]);
  route('stamp','claim',['Vender as cópias com a minha marca.','Sell the copies under my mark.'],
    ['“Vai pôr seu nome em cima do dela?” Brumdar entrega o adiantamento de Dagna e guarda os punções.','“Your name over hers?” Brumdar hands over Dagna’s advance and puts the punches away.'],[-5,-2,6,45],
    ['Recebeu as peças?','Did you get the tools?'],
    ['Sua marca está nos seis cabos. Quando um quebrar, quem assina a troca?','Your mark is on all six handles. When one breaks, who signs for the replacement?'],[
      ['stand',['Eu assino. Quero o contrato.','I will. Give me the contract.'],['“Ótimo. Agora sei de quem cobrar.” Ela paga o saldo.','“Good. Now I know who owes me.” She pays the balance.'],[1,5,0,20],['Dagna devolveu o primeiro cabo com seu nome. Deixei uma lima pra você.','Dagna returned the first handle with your name on it. I left you a file.']],
      ['credit',['Refaça a marca com as iniciais dela.','Replace my mark with her initials.'],['Dagna usa o saldo para pagar a nova gravação.','Dagna spends the balance on fresh stamps.'],[4,1,0],['As letras dela couberam no espaço da sua marca. A emenda ficou visível.','Her letters fit where your mark was. You can still see the join.']]
    ]);

  craft('tracks','npc_eiran','npc_savra','sq_eiran_3','filhote_ficou','filhote_solto',
    ['O que viu no chão?','What did you see on the ground?'],
    ['Entre as pegadas das cabras, uma pata quase não toca o barro. Savra pediu o desenho.','Among the goat tracks, one paw barely touches the mud. Savra asked for a sketch.'],
    ['Copiei estas pegadas no décimo andar. Uma pata quase não toca o pó. Savra pediu o desenho.','I copied these tracks on the tenth floor. One paw barely touches the dust. Savra asked for a sketch.']);
  route('tracks','trace',['Levar só o desenho.','Take only the sketch.'],
    ['Eiran cobre o lugar com o polegar. “Repara no espaço entre as marcas.”','Eiran covers the location with his thumb. “Look at the gap between prints.”'],[5,2,0],
    ['Mostrar as pegadas','Show the tracks'],
    ['Sem o chão pra comparar, preciso de outra pista. Como ele pisava?','Without the ground to compare, I need another clue. How did he walk?'],[
      ['gait',['Mostrar o intervalo dos passos.','Show the length of his stride.'],['Savra caminha dois dedos pela mesa. “Está poupando a pata.”','Savra walks two fingers across the table. “He’s favouring one paw.”'],[2,4,0],['Agora, quando eu travo de medo, a Savra põe dois dedos pra caminhar.','When I freeze up now, Savra makes two fingers walk.']],
      ['ask',['Peça outra cópia a Eiran.','Ask Eiran for another sketch.'],['“Vou levar papel. Ele desenha melhor quando tem espaço.”','“I’ll bring paper. He draws better with space.”'],[3,1,0],['Savra trouxe tanto papel que deu pra desenhar o caminho de volta.','Savra brought enough paper to draw the way back.']]
    ]);
  route('tracks','guide',['Podemos levar Savra juntos?','Can we take Savra together?'],
    ['“Só ela.” Eiran dobra o mapa e escreve o nome de Savra por fora.','“Just her.” Eiran folds the map and writes Savra’s name on it.'],[3,3,0],
    ['Entregar o mapa de Eiran','Hand over Eiran’s map'],
    ['Ele anda dormindo de botas. Quem vai ficar de vigia enquanto eu examino a pata?','He’s been sleeping in his boots. Who’ll stand watch while I examine the paw?'],[
      ['watch',['Eu fico. Deixe Eiran descansar.','I will. Let Eiran rest.'],['“Vou esconder as botas dele.”','“I’ll hide his boots.”'],[4,2,0],['Passei meia hora procurando as botas. Depois dormi até o almoço.','I spent half an hour looking for my boots. Then I slept till lunch.']],
      ['teach',['Mostre a ele como examinar.','Teach him how to examine it.'],['“Então você segura a luz.”','“Then you hold the light.”'],[1,4,0],['Desta vez consegui olhar a pata sem prender a respiração.','This time I could check the paw without holding my breath.']]
    ]);
  route('tracks','sell',['Vender a rota aos rastreadores.','Sell the trail to trackers.'],
    ['Um rastreador paga pela cópia. Eiran vê a troca. “A próxima trilha eu guardo de cabeça.”','A tracker pays for the copy. Eiran sees the exchange. “I’ll keep the next trail in my head.”'],[-5,-1,6,35],
    ['Quem apareceu na trilha?','Who turned up on the trail?'],
    ['Dois rastreadores com seu mapa. Um deles trouxe um molde da pata. O outro quer pagar por mais.','Two trackers with your map. One brought a cast of the paw. The other wants to pay for more.'],[
      ['deal',['Cobrar pelos moldes, sem novas rotas.','Charge for casts, no new routes.'],['Savra guarda um molde para o exame. O rastreador compra os demais.','Savra keeps one cast for the examination. The tracker buys the rest.'],[0,3,0,25],['Pedi um dos seus moldes à Savra. Prefiro isso a outra fila de botas.','I asked Savra for one of your casts. Beats another line of boots.']],
      ['cover',['Leve os dois de volta comigo.','Help me lead them back.'],['Savra espera até a última bota sair. “Agora dá pra ouvir a respiração.”','Savra waits for the last boot to leave. “Now I can hear him breathe.”'],[4,1,0],['O caminho ficou quieto. Ainda vou guardar o mapa comigo.','The trail went quiet. I’m still keeping the map.']]
    ]);

  craft('leather','npc_hess','npc_mirela','trust_npc_hess_2','hess_correia_curta','hess_correia_longa',
    ['Posso ver o corte?','Can I see the cut?'],
    ['Da correia curta sobrou uma tira boa. Mirela pediu pra ver. Espera eu agradecer à pele?','The short strap left a good strip. Mirela asked to see it. Will you wait while I thank the hide?'],
    ['Pra correia longa emendei duas pontas. Mirela quer ver a emenda. Espera eu agradecer à pele?','I joined two ends for the long strap. Mirela wants to see the seam. Will you wait while I thank the hide?']);
  route('leather','bench',['Esperar e pedir um lugar ao lado.','Wait and ask to sit beside him.'],
    ['Hess arrasta um banco com o pé. “Dá pra ouvir quando a fibra vai ceder.”','Hess draws up a stool with his foot. “You can hear when the fibre’s about to give.”'],[5,1,0],
    ['Ouvir a fibra com Mirela','Listen to the fibre with Mirela'],
    ['Hess me mandou a amostra. Ouve esse estalo?','Hess sent me the sample. Hear that snap?'],[
      ['loose',['Afrouxar um ponto.','Loosen a stitch.'],['“Agora dobra.” Mirela faz uma volta no pulso.','“Now it bends.” Mirela loops it round her wrist.'],[2,4,0],['Mirela deixou um ponto solto pra você terminar. Seu banco está ali.','Mirela left one stitch for you to finish. There’s your stool.']],
      ['keep',['Guardar a amostra como aviso.','Keep the sample as a warning.'],['Ela escreve “escutar antes de cortar” na caixa.','She writes “listen before cutting” on the box.'],[3,1,0],['A caixa faz barulho quando abro a tampa. Até eu lembro de esperar.','The box rattles when I open it. Even I remember to wait.']]
    ]);
  route('leather','door',['Espero na porta. O tempo é seu.','I’ll wait outside. Take your time.'],
    ['Ele deixa a peça na soleira, embrulhada num pano de Mirela.','He leaves the piece on the threshold in one of Mirela’s cloths.'],[4,2,0],
    ['Devolver o pano','Return the cloth'],
    ['Ele ainda agradece baixinho? O que ele diz?','Does he still whisper his thanks? What does he say?'],[
      ['private',['Acho que era só pra pele ouvir.','I think only the hide was meant to hear.'],['Mirela dobra o pano sem insistir.','Mirela folds the cloth and lets it rest.'],[3,1,0],['Ela mandou outro pano. Dessa vez bordou um ouvido na ponta.','She sent another cloth. This time she stitched an ear in the corner.']],
      ['invite',['Pergunte se pode ficar da próxima vez.','Ask if you can stay next time.'],['“Vou levar meu banco.”','“I’ll bring my stool.”'],[4,2,0],['Mirela ficou até o fim. Depois agradeceu à agulha.','Mirela stayed to the end. Then she thanked her needle.']]
    ]);
  route('leather','show',['Vender entradas para o ritual.','Sell tickets to the ritual.'],
    ['Você vende a primeira fila. Hess fecha a porta. “Pagaram pra ouvir? Agora a voz é sua.”','You sell the front row. Hess shuts the door. “They paid to listen? You do the talking.”'],[-4,-3,5,25],
    ['E o público na oficina?','What about the crowd outside?'],
    ['Tenho uma sala e seis pessoas com ingresso. O que você vai mostrar?','I have a room and six ticket holders. What will you show them?'],[
      ['stage',['Imitar Hess no palco.','Imitate Hess on stage.'],['Mirela recolhe os panos da oficina. O público pede bis e paga por ele.','Mirela takes the workshop cloths away. The crowd pays for an encore.'],[-3,0,4,25],['Ouvi minha voz vindo da rua. Da próxima vez, peça a peça pela janela.','I heard my voice in the street. Next time, ask for your order at the window.']],
      ['lesson',['Pague a Mirela por uma aula.','Pay Mirela to teach a class.'],['Mirela usa a bilheteria da segunda sessão para comprar linha. Cada pessoa sai com uma alça.','Mirela buys thread with the second show’s takings. Everyone leaves with a handle.'],[3,4,0],['As alças ficaram tortas. A minha primeira também ficou. Pode olhar da porta.','The handles came out crooked. So did my first one. You can watch from the door.']]
    ]);

  craft('carbon','npc_tovin','npc_mara','sq_tovin_3','tovin_linhas_riscadas','tovin_denuncia_camara',
    ['O que há na segunda via?','What’s on the second copy?'],
    ['O risco torto atravessou o papel. Dá pra provar que as cinco linhas vieram depois. Mara quer a via.','The crooked line went through the paper. It proves the five lines were added later. Mara wants the copy.'],
    ['O recibo amassou no chapéu. Ainda dá pra ler o número da denúncia. Mara quer a via.','The receipt got crumpled in my hat. You can still read the complaint number. Mara wants the copy.']);
  route('carbon','notice',['Levar a prova ao mural sem nomes.','Post the evidence without names.'],
    ['“Duas vias, então.” Tovin carimba uma para Mara e outra para a praça.','“Two copies, then.” Tovin stamps one for Mara and one for the square.'],[2,5,0],
    ['Quem leu o aviso?','Who read the notice?'],
    ['Três vizinhos reconheceram o dia pela data. Um quer que eu arranque o papel.','Three neighbours recognised the day from the date. One wants me to tear it down.'],[
      ['date',['Cubra o dia. Deixe o mês.','Cover the day. Leave the month.'],['Mara recorta um quadrado de papel. “O original fica comigo.”','Mara cuts a paper square. “I’m keeping the original.”'],[4,2,0],['Apareceram mais duas cartas. Nenhuma traz o dia. Dá pra investigar assim.','Two more letters came in. Neither gives the day. We can work with that.']],
      ['keep',['Deixe a data para outras testemunhas.','Leave the date for other witnesses.'],['Mara mantém o aviso. “Eu mesma vou receber quem vier.”','Mara keeps the notice up. “I’ll meet anyone who comes.”'],[0,5,0],['Veio uma testemunha. O vizinho que pediu silêncio agora espera a praça esvaziar.','A witness came. The neighbour who wanted quiet now waits for the square to empty.']]
    ]);
  route('carbon','seal',['Entregar só a Mara, em mãos.','Give it to Mara alone.'],
    ['Tovin lacra a cópia. “Se amassar, diga que a culpa foi do chapéu.”','Tovin seals the copy. “If it’s creased, blame the hat.”'],[5,2,0],
    ['Entregar o envelope lacrado','Deliver the sealed envelope'],
    ['Se eu assinar sozinha, a Câmara pode alegar que protegi meu marido.','If I sign alone, the Chamber could say I shielded my husband.'],[
      ['witness',['Eu testemunho a entrega.','I’ll witness the handover.'],['Mara gira o livro. “Assine só o que viu.”','Mara turns the book around. “Sign only what you saw.”'],[4,3,0],['Agora tem dois nomes no livro. Nenhum é de paciente.','Two names in the book now. Neither identifies a patient.']],
      ['receipt',['Use o número do protocolo.','Use the filing number.'],['“Isso prova a entrega sem chamar mais ninguém.”','“That proves delivery without involving anyone else.”'],[2,4,0],['Mara costurou um bolso no meu chapéu. Agora os recibos não amassam.','Mara sewed a pocket in my hat. No more crumpled receipts.']]
    ]);
  route('carbon','leverage',['Cobrar da Câmara pelo silêncio.','Charge the Chamber for silence.'],
    ['Um emissário paga para reter a cópia. Tovin guarda o original. “Mara vai receber o recibo.”','An envoy pays to hold back the copy. Tovin keeps the original. “Mara will get the receipt.”'],[-5,-2,6,50],
    ['Sobre o pagamento da Câmara…','About the Chamber’s payment…'],
    ['A Câmara registrou você como mensageiro. Quer manter esse cargo ou juntar o recibo à denúncia?','The Chamber listed you as a courier. Keep the post or attach the receipt to the complaint?'],[
      ['courier',['Fico com o cargo.','I’ll keep the post.'],['Você recebe a primeira diária. Mara separa os envelopes públicos dos prontuários.','You collect your first day’s pay. Mara separates public mail from patient files.'],[-3,2,3,20],['A pasta azul é sua. A dos doentes eu levo pessoalmente.','The blue folder is yours. I carry patient records myself.']],
      ['expose',['Anexe o recibo com a minha assinatura.','Attach the receipt with my signature.'],['“Inclusive o valor.” Mara numera a folha sem esconder seu nome.','“Including the amount.” Mara numbers the page with your name in plain sight.'],[1,5,0],['Seu recibo provou a compra de silêncio. Minha próxima pasta ainda vai lacrada.','Your receipt proved they bought silence. My next file still goes out sealed.']]
    ]);

  craft('batch','npc_renko','npc_mella','sq_renko_1','pote_renko','renko_pote_ignorado',
    ['E o pote da padaria?','What about the bakery jar?'],
    ['“Já que meteu o nariz…” Renko tira o pano. “Deu pra uma fornada. Leva o dinheiro? Quero o troco e nenhum agradecimento.”','“Since you’re so curious…” Renko lifts the cloth. “Enough for a batch. Take it over? I want change and no thanks.”'],
    ['Renko empurra o pote por baixo do balcão. “Você sabe passar sem olhar. Consegue deixar isso na padaria do mesmo jeito? Dá uma fornada.”','Renko slides the jar under the counter. “You know how to look away. Can you drop this at the bakery just as quietly? Enough for a batch.”']);
  route('batch','quiet',['Deixo o pote junto à farinha.','I’ll leave it by the flour.'],
    ['“Em cima do saco fechado. Da última vez engoli farinha contando o troco.”','“On the sealed sack. Last time I swallowed flour counting change.”'],[4,1,0],
    ['Achou o pote?','Did you find the jar?'],
    ['“Achei. A massa já cresceu.” Mella enfarinha a bancada. “O pessoal do turno da noite chega depois que eu fecho.”','“I did. Dough’s risen already.” Mella dusts the counter. “Night shift gets here after closing.”'],[
      ['late',['Guarde metade pro turno.','Save half for the shift.'],['“Na cesta de tampa azul. Se alguém perguntar, é a das formas.”','“Blue lid basket. If anyone asks, it holds baking tins.”'],[3,1,0],['Vieram devolver a cesta antes de eu abrir. Três farelos e um botão. Esse botão é meu.','They brought the basket back before I opened. Three crumbs and a button. That’s my button.']],
      ['oven',['Asse mais tarde. Eles comem quente.','Bake later. They’ll eat it hot.'],['“Então vou pôr mais lenha. Pão quente merece manteiga.”','“More wood, then. Hot bread deserves butter.”'],[1,3,0],['Vendi manteiga à noite pela primeira vez. Vou ter que rever meu horário.','First time I ever sold butter at night. I’ll have to reconsider my hours.']]
    ]);
  route('batch','fee',['Só levo se eu ficar com 12 de ouro.','I’ll take it for 12 gold.'],
    ['Renko conta doze do próprio bolso. “Entrega mais cara da minha vida. E olha que já mandei buscar gelo.”','Renko counts twelve from his own purse. “Costliest delivery of my life. And I’ve had ice shipped.”'],[-3,2,4,12],
    ['Trouxe o dinheiro da fornada.','I brought the money for the bread.'],
    ['“Até o último cobre.” Mella vira o pote na mão. “E quanto tá cobrando pra levar os pães até a mina?”','“Every last copper.” Mella turns the jar over. “What do you charge to take the loaves to the mine?”'],[
      ['carry',['Desta vez, por minha conta.','This trip’s on me.'],['Mella divide o peso entre dois sacos. “Troque de ombro na ponte.”','Mella splits the load into two sacks. “Switch shoulders at the bridge.”'],[4,1,0],['Mella disse que você dispensou a segunda taxa. Acho que errei a seu respeito. Um pouco.','Mella said you waived the second fee. I may have misjudged you. A little.']],
      ['counter',['Venda no balcão. Eu cobro pela entrega.','Use the counter. I charge for delivery.'],['“Então vão buscar aqui. Vou mandar a conta da entrega junto com o pote.”','“They’ll collect here, then. I’ll send your rates back with the jar.”'],[-1,3,1],['Ela me devolveu o pote com sua tabela de preços colada no fundo. Letra bonita.','She sent the jar back with your rates pasted underneath. Nice handwriting.']]
    ]);

  craft('tide','npc_ozzra','npc_sael','sq_ozzra_1','cristal_ozzra','ozzra_origem_preservada',
    ['O que brilha nesse papel?','What’s glowing on the paper?'],
    ['“Pode perguntar. Desta vez eu sei a origem.” Ozzra mostra os dedos manchados. “Cogumelo. Copiei a tábua de Sael. Dá pra ler sem lamparina!”','“Go on, ask. I know the source this time.” Ozzra shows stained fingers. “Mushrooms. I copied Sael’s tide table. You can read it without a lamp!”'],
    ['“Lembra da tinta que te dei? Achei um uso melhor do que escrever meu nome no teto.” Ozzra apaga a vela. As horas da maré brilham no papel.','“Remember that ink I gave you? Found a better use than writing my name on the ceiling.” Ozzra blows out the candle. Tide times glow on the page.']);
  route('tide','dock',['Deixe uma cópia no cais.','Leave a copy at the dock.'],
    ['“Uma em seco, outra na chuva. Preciso de duas.” Ozzra já está cortando papel.','“One dry, one in rain. I need two.” Ozzra is already cutting paper.'],[3,3,0],
    ['Dá pra ler a tábua no escuro?','Can you read the table in the dark?'],
    ['Sael mostra um borrão no polegar. “Dá. Agora tenho um seis na mão e um oito no cais. Qual dos dois embarca?”','Sael shows a smudged thumb. “Aye. Now I’ve got a six on my hand and an eight on the dock. Which one sails?”'],[
      ['glass',['Ponha a folha seca atrás do vidro.','Put the dry sheet behind glass.'],['“Tenho uma lanterna velha. Vai servir.”','“Got an old lantern. That’ll do.”'],[2,3,0],['Sael me trouxe a lanterna. A tinta durou até de manhã. O pavio ainda está novo!','Sael brought me the lantern. Ink lasted till dawn. Wick’s still new!']],
      ['notch',['Entalhe as horas e pinte os sulcos.','Carve the times and fill the grooves.'],['“Agora sim.” Sael abre o canivete com o polegar azul.','“That’ll work.” Sael opens a knife with a blue thumb.'],[1,4,0],['Sael me trouxe uma lasca. Madeira bebe três vezes mais tinta. Quatro, se tiver nó.','Sael brought me a chip. Wood drinks three times as much ink. Four with a knot.']]
    ]);
  route('tide','rights',['Dar exclusividade aos barqueiros e ficar com o sinal.','Give the boatmen exclusive rights and keep the deposit.'],
    ['“Exclusividade? Com a minha tinta?” Ozzra conta as moedas na sua mão. “Quero ver esse contrato.”','“Exclusive rights? With my ink?” Ozzra counts the coins in your hand. “Show me the contract.”'],[-4,1,5,20],
    ['Sobre a tiragem dos barqueiros…','About the boatmen’s copies…'],
    ['“Meu barco ficou de fora.” Sael enrola a rede. “De quem você acha que são aquelas horas?”','“My boat got left out.” Sael coils the net. “Whose times do you think those are?”'],[
      ['share',['A próxima tiragem é de vocês dois.','You two get the next run.'],['“Quero isso por escrito. Com tinta que aguente água.”','“Put it in writing. Waterproof ink, please.”'],[3,2,0],['Sael trouxe o acordo. Assinei embaixo da hora da maré. Sobrou espaço pra sua assinatura.','Sael brought the agreement. I signed under the tide time. Room for your name too.']],
      ['rent',['Cobre dos barqueiros pelas correções.','Charge the boatmen for updates.'],['“Por correção? Melhor por lua.” Sael faz a conta com nós na rede.','“Per correction? Per moon’s better.” Sael counts knots in the net.'],[0,4,1],['Sael já cobra por lua. Eu vou cobrar por gota. Estendi a mão e me pagaram antes de eu terminar a frase.','Sael charges by the moon now. I’ll charge by the drop. Held out my hand and they paid before I finished speaking.']]
    ]);

  craft('vigil','npc_corvus','npc_velorin','sq_corvus_1','corvus_lugar_guardado','corvus_vela_janela',
    ['Ainda guarda aquele lugar?','Still saving that seat?'],
    ['“Pus um prato perto da quinta vela. Ontem um rapaz bateu à porta e perguntou quanto custava sentar ali.” Corvus olha o prato. “Eu demorei a responder.”','“I set a plate beside the fifth candle. A lad knocked yesterday and asked what it cost to sit there.” Corvus looks at the plate. “I took too long to answer.”'],
    ['“A luz que você deixou na janela trouxe um rapaz com fome. Pedi o nome dele antes de servir o caldo. Quando voltei, ele tinha ido embora.”','“The light you left in the window drew a hungry lad. I asked his name before serving the soup. When I came back, he was gone.”']);
  route('vigil','bowl',['Sirva primeiro. Conte os pratos.','Serve first. Count the plates.'],
    ['“Dário sempre pedia dois.” Corvus sorri. “Vou pedir farinha à Câmara. Leve a conta ao Velorin.”','“Dário always asked for two.” Corvus smiles. “I’ll ask the Council for flour. Take Velorin the tally.”'],[4,1,0],
    ['A conta do caldo do templo.','The temple soup tally.'],
    ['“O padre e eu já votamos juntos por menos.” Velorin vira a folha. “Sete pratos. Quem confere?”','“The priest and I have voted together on less.” Velorin turns the sheet over. “Seven plates. Who checks?”'],[
      ['pots',['Conte as panelas com ele.','Count pots with him.'],['“Pois leve uma colher a mais.” Velorin dobra as mangas.','“Bring an extra spoon, then.” Velorin rolls up his sleeves.'],[2,3,0],['Velorin lavou sete pratos. O oitavo, ele mesmo sujou.','Velorin washed seven plates. He dirtied the eighth himself.']],
      ['sign',['Eu assino pelos sete.','I’ll vouch for all seven.'],['Velorin empurra o tinteiro. “Se faltar farinha, sei em qual porta bater.”','Velorin slides over the inkwell. “If we run short, I know where to knock.”'],[1,4,0],['Vi sua assinatura na entrega. Fazia tempo que eu não dividia o peso de um saco de farinha.','I saw your signature on the delivery. It’s been a while since I shared the weight of a flour sack.']]
    ]);
  route('vigil','token',['Eu vendo fichas de jantar ao templo.','I’ll sell supper tokens to the temple.'],
    ['“E quem chegar sem ficha?” Corvus tira de uma gaveta o pagamento pela primeira dúzia. “Uma fica comigo.”','“What if someone comes without one?” Corvus pays for the first dozen from a drawer. “I’m keeping one.”'],[-3,2,4,18],
    ['Quem distribui as fichas?','Who hands out the tokens?'],
    ['“O padre adiantou o dinheiro de novo.” Velorin empilha as fichas. “Onde deixamos estas onze?”','“The priest put up the money again.” Velorin stacks the tokens. “Where do these eleven go?”'],[
      ['door',['Num cesto à porta.','In a basket by the door.'],['“Que seja baixo. Tem criança que vem buscar a janta.”','“Keep it low. Children come to collect supper.”'],[3,1,0],['O rapaz voltou. Deixou uma ficha no cesto pra quem viesse depois. Ainda tenho a minha.','The lad came back. Left a token in the basket for the next person. I still have mine.']],
      ['desk',['Eu distribuo por comissão.','I’ll distribute them for a commission.'],['“Então abra antes do sino.” Velorin paga a primeira comissão.','“Then open before the bell.” Velorin pays the first commission.'],[-1,3,2,7],['A fila dobrou a esquina da praça. Levei o caldo até lá. Esfria depressa nessa rua.','The queue went round the corner of the square. I took the soup there. It cools quickly on that street.']]
    ]);

  craft('minutes','npc_velorin','npc_tovin','trust_npc_velorin_1','ata_velorin','velorin_cadeira_fogo',
    ['Posso ver a ata de novo?','May I see the minutes again?'],
    ['“Você perguntou por que assinei depois de votar contra.” Velorin alinha as duas páginas. “A praça quer uma cópia. Só cabe uma folha no quadro.”','“You asked why I signed after voting against it.” Velorin lines up the pages. “The square wants a copy. The board fits one sheet.”'],
    ['Velorin puxa sua cadeira para o fogo. “Trouxe as duas páginas que você viu. O quadro da praça só comporta uma. Qual mandaria copiar?”','Velorin pulls your chair towards the fire. “I brought both pages you saw. The town board only fits one. Which would you copy?”']);
  route('minutes','both',['Ponha voto e assinatura lado a lado.','Put the vote beside the signature.'],
    ['“Vou ter de explicar isso em pé.” Velorin entrega as folhas para Tovin copiar.','“I’ll have to explain this on my feet.” Velorin hands over the pages for Tovin to copy.'],[1,4,0],
    ['Couberam as duas páginas?','Did both pages fit?'],
    ['Tovin mostra duas colunas de letra miúda. “Daqui eu leio. Lá de baixo, só se me emprestarem uma escada.”','Tovin shows two columns of tiny script. “I can read it here. From below I’d need a ladder.”'],[
      ['read',['Leia em voz alta na praça.','Read it aloud in the square.'],['Tovin pigarreia. “Começo pela data. Isso eu consigo.”','Tovin clears his throat. “I’ll start with the date. I can do that.”'],[1,4,0],['Quando Tovin chegou ao meu voto, alguém me ofereceu uma cadeira. Preferi ficar de pé.','When Tovin reached my vote, someone offered me a chair. I chose to stand.']],
      ['hinge',['Prenda a segunda folha numa dobra.','Attach the second sheet on a fold.'],['“Como um livro.” Tovin tira a régua do bolso. “A lombada fica por minha conta.”','“Like a book.” Tovin takes out a ruler. “I’ll do the binding.”'],[4,1,0],['Já gastei duas dobradiças no quadro. Nunca vi tanta gente ler uma ata até o fim.','Two hinges worn out already. I’ve never seen so many people finish reading the minutes.']]
    ]);
  route('minutes','access',['Só a autorização. Eu cobro pela cópia do voto.','Just the permit. I’ll charge for copies of the vote.'],
    ['“A tinta é sua. A ata continua aqui.” Velorin entrega o valor das cópias encomendadas.','“Your ink. The minutes stay here.” Velorin pays for the copies on order.'],[-4,1,4,24],
    ['Sobre as cópias da votação…','About the copies of the vote…'],
    ['“Tem gente na fila só pra conferir o próprio nome.” Tovin conta as moedas de uma senhora. “Falta uma.”','“Some people are queuing just to check their own names.” Tovin counts an old woman’s coins. “One short.”'],[
      ['consult',['Deixe o original aberto para consulta.','Leave the original open for reading.'],['Tovin devolve as moedas e vira o livro para ela.','Tovin returns the coins and turns the book towards her.'],[4,1,0],['A senhora encontrou o nome. Depois me mostrou onde faltava o acento no sobrenome dela.','She found her name. Then she showed me where I’d missed an accent in hers.']],
      ['sponsor',['Cobre a diferença da Câmara.','Bill the Council for the difference.'],['“Uma moeda. Três vias.” Tovin segura o riso e paga o saldo.','“One coin. Three copies.” Tovin stifles a laugh and pays the balance.'],[-1,3,1,1],['A conta daquela moeda ocupou uma reunião inteira. Na próxima, você vem fazer a leitura.','Your one-coin bill took a whole meeting. Next time you can read it out.']]
    ]);

  craft('notice','npc_tovin','npc_alaric','sq_tovin_1','lacre_falso','tovin_lacre_arquivado',
    ['E o aviso de inspeção?','What about the inspection notice?'],
    ['“Conferi os recibos de novo. Cera igual só prova que alguém comprou cera igual.” Tovin aponta a data. “A ronda sai amanhã.”','“I checked again. Matching wax only proves someone bought matching wax.” Tovin points to the date. “Patrol leaves tomorrow.”'],
    ['Tovin passa a borracha na margem. A pergunta continua marcada no papel. “A ronda sai amanhã. Mando assim?”','Tovin rubs the margin. The question still dents the paper. “Patrol leaves tomorrow. Send it like this?”']);
  route('notice','check',['Peça uma segunda via antes da ronda.','Ask for a second copy before patrol.'],
    ['“Duas vias. Dois números.” Tovin sopra a tinta. “Peça a Alaric que confira os dois.”','“Two copies. Two numbers.” Tovin blows on the ink. “Ask Alaric to check both.”'],[3,3,0],
    ['Os números conferem?','Do the numbers match?'],
    ['“Conferem. Os horários, não.” Alaric prende os avisos com a luva. “Tenho uma patrulha só.”','“Yes. The times don’t.” Alaric pins the notices under a glove. “I have one patrol.”'],[
      ['early',['Vá cedo e espere lá.','Go early and wait there.'],['“Levo o desjejum na bolsa.”','“I’ll pack breakfast.”'],[2,2,0],['Alaric devolveu a via mais cedo com uma mancha de geleia. Circulei a hora antes que sumisse.','Alaric returned the earlier copy with jam on it. I circled the time before it vanished.']],
      ['pair',['Reveze com Hund.','Split the watch with Hund.'],['“Ele pega o primeiro turno. Eu pego o frio.”','“He gets first watch. I get the cold.”'],[1,4,0],['Vieram duas rubricas. Hund desenhou um sol ao lado da dele. Vou adotar o sistema.','Two initials came back. Hund drew a sun beside his. I’m adopting the system.']]
    ]);
  route('notice','rush',['Cobrar pela entrega urgente, sem esperar.','Charge for express delivery without waiting.'],
    ['Tovin paga o frete. “Só não assine a conferência. Essa parte ficou em branco por um motivo.”','Tovin pays the fee. “Just don’t sign the check box. I left it blank for a reason.”'],[-3,1,4,15],
    ['Entreguei o aviso a tempo?','Was the notice on time?'],
    ['“Chegou antes da guarda.” Alaric bate na linha vazia. “Quem conferiu?”','“Before the guards.” Alaric taps the blank line. “Who checked it?”'],[
      ['own',['Ninguém. Eu quis receber logo.','Nobody. I wanted the fee.'],['“Guarde o dinheiro. Agora espere comigo pela resposta.”','“Keep the money. Now wait here with me for the answer.”'],[2,3,0],['Alaric devolveu o espaço em branco. Obrigado por não pôr meu nome ali.','Alaric returned the form with the space still blank. Thank you for keeping my name out of it.']],
      ['shift',['Quem recebe que confira.','Let the recipient check.'],['“Então eu assino a hora em que chegou. O resto volta.”','“Then I’ll sign for the time it arrived. The rest goes back.”'],[-2,2,3],['Recebi um recibo do meu próprio aviso. Agora sei a hora exata em que o problema voltou pra mim.','I got a receipt for my own notice. Now I know exactly when the problem came back to me.']]
    ]);

  craft('patrol','npc_alaric','npc_velorin','sq_alaric_2','cera_preta','alaric_investigacao_dispensada',
    ['Como ficou o relatório?','How did the report turn out?'],
    ['Alaric desata o lenço. “Tenho a amostra. Testemunha do que aconteceu, nenhuma. Velorin pediu um resumo pra sessão.”','Alaric unties the cloth. “I have the sample. No witnesses to what happened. Velorin wants a summary for the session.”'],
    ['“A linha que risquei ainda dá pra ler contra a luz.” Alaric fecha a pasta. “Velorin pediu um resumo. O que entra?”','“You can still read the line I crossed out against the light.” Alaric closes the folder. “Velorin wants a summary. What goes in?”']);
  route('patrol','fact',['Só o que você viu na roldana.','Only what you saw on the pulley.'],
    ['“Cera preta. Local. Hora.” Alaric lê de volta. “Consigo jurar isso.”','“Black wax. Place. Time.” Alaric reads it back. “I can swear to that.”'],[3,4,0],
    ['A Câmara leu o relatório?','Did the Council read the report?'],
    ['“Leu. Já pediram três nomes.” Velorin fecha a ata. “Alaric não escreveu nenhum.”','“Yes. They’ve asked for three names already.” Velorin closes the minutes. “Alaric gave none.”'],[
      ['visit',['Faça uma vistoria com ele.','Inspect the site with him.'],['Velorin pega a bengala. “Vou precisar de uma escada.”','Velorin takes his cane. “I’ll need a ladder.”'],[2,3,0],['Velorin segurou a escada. Quando desci, ele ainda estava olhando pra cima.','Velorin held the ladder. When I came down he was still looking up.']],
      ['record',['Registre que ninguém foi identificado.','Record that nobody was identified.'],['“Isso merece uma linha inteira.” Velorin abre a ata de novo.','“That deserves a whole line.” Velorin reopens the minutes.'],[3,1,0],['Li a ata. Ninguém teve de provar onde estava naquela noite. Hoje eu durmo.','I read the minutes. Nobody had to prove where they were that night. I’ll sleep tonight.']]
    ]);
  route('patrol','broker',['Cobrar por uma audiência reservada.','Charge to arrange a private hearing.'],
    ['“Agora pago pra ser ouvido?” Alaric tira vinte moedas do soldo. “Então faça valer.”','“Now I pay to be heard?” Alaric takes twenty coins from his wages. “Make it count.”'],[-4,1,5,20],
    ['Consegui um horário pra Alaric?','Can Alaric have a hearing?'],
    ['“Tem dez minutos antes da sessão.” Velorin indica a cadeira junto ao fogo. “Quem mais entra?”','“Ten minutes before the session.” Velorin nods towards the chair by the fire. “Who else comes in?”'],[
      ['clerk',['Tovin, pra registrar cada palavra.','Tovin, to record every word.'],['“Nesse caso, vinte minutos. Ele lê tudo de volta.”','“Twenty minutes, then. He reads everything back.”'],[1,4,0],['Tovin me deu uma via assinada. Vinte moedas por um papel que posso usar. Já fiz negócio pior.','Tovin gave me a signed copy. Twenty coins for a paper I can use. I’ve made worse deals.']],
      ['alone',['Só vocês dois. Eu espero fora.','Just you two. I’ll wait outside.'],['Velorin fecha a porta. A cadeira raspa no chão.','Velorin shuts the door. A chair scrapes the floor.'],[4,0,0],['Pela primeira vez na semana, consegui terminar uma frase. Não pergunte o que eu disse.','First time all week I got to finish a sentence. Don’t ask what I said.']]
    ]);

  craft('tables','npc_gruta','npc_orlan','sq_gruta_1','gruta_historia_cantada','peixe_alianca',
    ['Pra quem é tanta louça?','Who are all these dishes for?'],
    ['“Desde que Liora cantou sua história, todo mundo quer jantar na mesa do canto. Orlan reservou a mesa pra seis. Ela tem quatro pernas e três cadeiras.”','“Since Liora sang your story, everyone wants the corner table. Orlan booked it for six. It has four legs and three chairs.”'],
    ['“Seis hóspedes do Orlan querem ver o peixe da aliança.” Gruta enfia a colher na panela. “Você inventou o peixe. Agora inventa três cadeiras.”','“Six of Orlan’s guests want to see that wedding ring fish.” Gruta stirs the pot. “You made up the fish. Now make up three chairs.”']);
  route('tables','bench',['Puxar o banco da hospedaria.','Borrow the inn bench.'],
    ['“Se trouxer o Orlan junto, ele lava a louça.”','“If Orlan comes with it, he’s doing dishes.”'],[3,2,0],
    ['Posso levar o banco?','Can I take the bench?'],
    ['“É onde o pessoal espera o quarto.” Orlan mede a porta com as mãos. “E só passa de lado.”','“That’s where people wait for rooms.” Orlan measures the door with his hands. “Only fits sideways.”'],[
      ['turn',['Vire de lado. Eu pego a outra ponta.','Turn it. I’ll take the other end.'],['“Cuidado com a tinta!” Orlan fala um instante tarde demais.','“Mind the paint!” Orlan says it a moment too late.'],[2,3,0],['Seis jantaram. Três saíram com uma listra verde atrás. O banco fica até secar.','Six ate. Three left with a green stripe on their backsides. The bench stays till it dries.']],
      ['hall',['Melhor jantar aqui na hospedaria.','Let’s eat here at the inn.'],['Orlan tira o livro de reservas do balcão. “Cabe a panela?”','Orlan moves the ledger off the counter. “Room for the pot?”'],[4,1,0],['Levei a panela. Orlan lavou até a tampa. Se contar pra ele que eu gostei, nego.','I took the pot over. Orlan even washed the lid. Tell him I liked it and I’ll deny it.']]
    ]);
  route('tables','premium',['Vender os três lugares pelo dobro.','Sell three seats at double price.'],
    ['“E os outros três comem em pé?” Gruta empurra sua comissão pelo balcão.','“And the other three eat standing up?” Gruta slides your commission across the bar.'],[-3,1,4,14],
    ['E os três sem lugar?','What about the three without seats?'],
    ['“Os três pagaram quarto com jantar.” Orlan mostra a letra miúda. “Ali. Embaixo do pingo de molho.”','“All three paid for dinner with their room.” Orlan points to the fine print. “There. Under the gravy.”'],[
      ['tray',['Eu levo as bandejas aos quartos.','I’ll take trays upstairs.'],['“Bata antes. Um deles dorme de olhos abertos.”','“Knock first. One sleeps with his eyes open.”'],[3,2,0],['Três pratos voltaram limpos. Um veio com gorjeta pra cozinha. Essa é minha.','Three clean plates came back. One had a tip for the kitchen. That’s mine.']],
      ['late',['Venda um segundo horário com sobremesa.','Sell a late sitting with dessert.'],['“A janta já está paga. A torta, não.” Orlan divide o extra com você.','“Dinner’s paid for. Pie isn’t.” Orlan splits the extra with you.'],[0,3,1,6],['Orlan pediu outra torta. Dobrei o preço. Aprendi com você.','Orlan ordered another pie. I doubled the price. Learned from you.']]
    ]);

  craft('supper','npc_orlan','npc_gruta','sq_orlan_1','orlan_iria','orlan_sopa_esquecida',
    ['Por que dois pratos?','Why two plates?'],
    ['“Depois que você perguntou pela filha do professor, reparei numa coisa. Ainda levo dois pratos toda vez que alguém pede sopa no seis.”','“After you asked about the professor’s daughter I noticed something. I still take two plates whenever someone orders soup in room six.”'],
    ['“Você não perguntou da sopa. Agradeço.” Orlan olha a bandeja. “Mas fiz de novo. Dois pratos pro seis. O hóspede veio sozinho.”','“Thanks for not asking about the soup.” Orlan eyes the tray. “Did it again. Two plates for six. Guest’s alone.”']);
  route('supper','extra',['Deixe o segundo prato no balcão.','Leave the spare at the counter.'],
    ['“Vou pedir uma colher à Gruta. Só uma. Me lembra.”','“I’ll ask Gruta for a spoon. Just one. Remind me.”'],[4,1,0],
    ['Sobrou sopa na hospedaria.','There’s soup left at the inn.'],
    ['“Sobrou uma vez ou posso mandar alguém lá amanhã?” Gruta já separou um pão.','“Just this once or can I send someone tomorrow?” Gruta sets aside a loaf.'],[
      ['once',['Só hoje. Pergunte antes de prometer.','Just today. Ask before promising.'],['“Então hoje vai com pão inteiro.”','“Then today it comes with a whole loaf.”'],[2,2,0],['Gruta veio perguntar se podia voltar. Ficou pra jantar. Dessa vez, acertei os pratos.','Gruta asked if she could come again. Stayed for supper. Got the plates right this time.']],
      ['share',['Se faltar, vocês dividem uma panela.','Share a pot if you run short.'],['“Eu faço o caldo. Ele descasca.”','“I make the broth. He peels.”'],[3,1,0],['Descasquei tanta cebola que ninguém estranhou meus olhos na hora de servir.','I peeled so many onions nobody asked about my eyes at supper.']]
    ]);
  route('supper','voucher',['Me pague pra vender a porção antes que esfrie.','Pay me to sell it before it gets cold.'],
    ['“Já estou pagando pela sopa. Agora pago pela pressa.” Orlan abre a bolsa.','“Paid for the soup. Now I pay for haste.” Orlan opens his purse.'],[-2,2,3,8],
    ['Quer comprar uma porção de sopa?','Want to buy a bowl of soup?'],
    ['“Comprar de volta a minha sopa?” Gruta prova uma colher. “Falta sal.”','“Buy my own soup back?” Gruta takes a spoonful. “Needs salt.”'],[
      ['trade',['Troque por pão pra amanhã.','Trade it for tomorrow’s bread.'],['“Feito. Pão aguenta a noite.”','“Done. Bread keeps overnight.”'],[1,3,0],['Hoje levei um prato e dois pães. O hóspede guardou um pra estrada.','One bowl and two rolls today. The guest saved one for the road.']],
      ['credit',['Desconte da conta do Orlan.','Credit Orlan’s tab.'],['“Vou anotar até o sal.” Gruta molha a ponta do lápis.','“Even the salt goes in the book.” Gruta wets her pencil.'],[3,1,0],['Minha dívida encolheu uma colherada. Vou enquadrar a conta.','My debt shrank by a spoonful. I’m framing the bill.']]
    ]);

  craft('knock','npc_hund','npc_gurd','sq_hund_1','hund_cano','hund_batidas_contadas',
    ['Parou pra ouvir outra vez?','Listening again?'],
    ['“Duas, pausa, duas. Hoje ouvi uma terceira no fim.” Hund tira a mão do cano. “Pode ser só uma braçadeira solta.”','“Two, pause, two. Heard a third at the end today.” Hund takes his hand off the pipe. “Might just be a loose clamp.”'],
    ['“Ontem contei sozinho. Perdi a conta.” Hund abre a mão. “Dá pra sentir uma batida a mais aqui.”','“Counted alone yesterday. Lost count.” Hund opens his hand. “Feel that extra tap here?”']);
  route('knock','listen',['Chame Gurd pra ouvir junto.','Ask Gurd to listen with you.'],
    ['“Diga que deixei a chave de boca na padaria. Ele vem.”','“Tell him I left the wrench at the bakery. He’ll come.”'],[4,1,0],
    ['Hund deixou uma chave na padaria.','Hund left a wrench at the bakery.'],
    ['“A chave tá no meu bolso.” Gurd pega o casaco. “Ele quer companhia ou conserto?”','“Wrench is in my pocket.” Gurd grabs his coat. “Does he want company or repairs?”'],[
      ['stay',['Fique até ele terminar de contar.','Stay till he finishes counting.'],['Gurd pendura o martelo de volta.','Gurd hangs the hammer back up.'],[4,0,0],['Gurd ficou até clarear. Contou errado de propósito só pra eu corrigir.','Gurd stayed till dawn. Counted wrong on purpose so I’d correct him.']],
      ['clamp',['Confira a braçadeira com ele.','Check the clamp together.'],['“Ele segura. Eu aperto.”','“He holds. I tighten.”'],[1,3,0],['A terceira batida parou. As outras, contei com meu irmão.','The third tap stopped. Counted the rest with my brother.']]
    ]);
  route('knock','relief',['Cobrar pra cobrir a próxima ronda.','Charge to cover his next patrol.'],
    ['“Até a ponte. A volta é minha.” Hund conta doze moedas sem tirar os olhos do cano.','“As far as the bridge. I’ll walk back.” Hund counts twelve coins without looking away.'],[-2,2,3,12],
    ['Hoje a ronda até a ponte é minha.','I’ve got the watch up to the bridge.'],
    ['“Meu irmão pagou quanto?” Gurd puxa as botas. “Ele ia jantar comigo.”','“How much did my brother pay?” Gurd pulls his boots on. “We had supper plans.”'],[
      ['meal',['Leve o jantar até a padaria.','Take supper to the bakery.'],['“Dá pra embrulhar. A sopa fica.”','“I can wrap it. Soup stays.”'],[3,1,0],['Gurd trouxe o jantar no bolso. O pão tinha gosto de ferro. Comi os dois.','Gurd brought supper in his pocket. Bread tasted of iron. Ate both rolls.']],
      ['double',['Por mais seis, cubro a volta também.','Six more and I’ll take the way back too.'],['“Por seis, quero as botas limpas.” Ele paga.','“For six, I want polished boots.” He pays.'],[-1,3,1,6],['Meu irmão comprou minha folga. Eu teria dito não. Ainda bem que não perguntou.','My brother bought my evening off. I’d have said no. Glad he didn’t ask.']]
    ]);

  craft('brace','npc_gurd','npc_hund','sq_gurd_1','gurd_licao_pedras','gurd_pedras_entregues',
    ['Por que separou essa pedra?','Why set this stone aside?'],
    ['“Lembra do som curto? Bate aqui.” Gurd vira a pedra. “Essa aguenta o degrau torto da guarita. O Hund vai dizer que ele ainda presta.”','“Remember the short note? Tap here.” Gurd turns the stone. “This’ll support that crooked guardhouse step. Hund’ll say it’s fine.”'],
    ['Gurd tira uma pedra do monte menor. “Essa vai pra guarita. Meu irmão ainda pula o degrau quebrado como se tivesse doze anos.”','Gurd takes a stone from the smaller pile. “For the guardhouse. My brother still jumps that broken step like he’s twelve.”']);
  route('brace','lift',['Leve a pedra. Eu seguro o degrau.','Bring the stone. I’ll hold the step.'],
    ['“Dobre os joelhos. E avise o Hund antes que ele pule em cima.”','“Bend your knees. Warn Hund before he jumps on it.”'],[2,4,0],
    ['Vamos consertar seu degrau.','We’re fixing your step.'],
    ['“Ele ainda presta.” Hund testa a tábua. Ela range. “Quem fica de guarda enquanto a gente levanta isso?”','“It’s fine.” Hund tests the board. It creaks. “Who stands watch while we lift it?”'],[
      ['watch',['Eu vigio. Levantem juntos.','I’ll watch. Lift together.'],['Hund larga a lança. “No três. Ele sempre vai no dois.”','Hund puts down his spear. “On three. He always goes on two.”'],[3,2,0],['Fui no dois. Ele também.','I went on two. So did he.']],
      ['wait',['Espere a troca da guarda.','Wait for the shift change.'],['“Boa. Dá tempo de buscar luvas.”','“Good. Time to fetch gloves.”'],[1,4,0],['Trouxe dois pares. Ainda lembra qual mão minha tem o dedo torto.','He brought two pairs. Still remembers which hand has the crooked finger.']]
    ]);
  route('brace','invoice',['Faturar o reparo como obra de urgência.','Bill the repair as emergency work.'],
    ['“Urgência de três invernos.” Gurd desconta seu adiantamento do orçamento.','“Three winters of emergency.” Gurd deducts your advance from the estimate.'],[-3,2,4,16],
    ['Preciso do seu visto na obra.','I need your approval for the work.'],
    ['Hund lê duas vezes. “Urgente? Se assino isso, fecho a entrada até acabar.”','Hund reads twice. “Emergency? If I sign, the entrance closes till it’s done.”'],[
      ['close',['Feche. Eu desvio a fila.','Close it. I’ll redirect the queue.'],['“Fique na esquina. Daqui ninguém enxerga a placa.”','“Stand on the corner. Nobody can see the sign from here.”'],[2,3,0],['Primeiro serviço que termino sem uma bota no caminho. O desvio valeu o preço.','First job I finished without a boot in the way. Detour was worth the fee.']],
      ['amend',['Risque a urgência. Mantenha a mão de obra.','Strike the rush fee. Keep the labor charge.'],['Hund risca uma palavra e assina ao lado. “O serviço vale.”','Hund crosses out one word and signs beside it. “Work’s worth paying for.”'],[3,1,0],['Hund cortou a pressa da conta. Sobrou pra pagar quem carregou a pedra.','Hund cut the hurry off the bill. Enough left to pay whoever carried the stone.']]
    ]);

  craft('receipt','npc_mara','npc_yael','sq_mara_1','mara_botas','mara_confiou_padre',
    ['Por que riscou “recebido”?','Why cross out “received”?'],
    ['“Desde aquela conversa sobre as botas, leio até o rodapé.” Mara mostra um recibo. “Entregue na banca da Yael. Quem recebeu? Aqui só tem uma mancha.”','“Since we talked about the boots I read even the fine print.” Mara shows a receipt. “Delivered to Yael’s stall. Who took it? All I see is a smudge.”'],
    ['“Também confio na palavra de um amigo. Mas ele pode errar a data.” Mara vira um recibo da banca de Yael. “Aqui nem dá pra ler quem recebeu.”','“I trust a friend’s word too. But a friend can get a date wrong.” Mara turns over a receipt from Yael’s stall. “I can’t even read who took delivery.”']);
  route('receipt','stub',['Peça só o número do canhoto.','Ask only for the stub number.'],
    ['“E a hora. Se ela deixar.” Mara dobra a folha para dentro.','“And the time. If she agrees.” Mara folds the writing out of sight.'],[3,2,0],
    ['Guardou o canhoto da entrega?','Did you keep the delivery stub?'],
    ['“Guardei dois. A mesma caixa passou aqui antes e depois da meia-noite.” Yael cobre os nomes com uma moeda. “Qual você quer?”','“Kept two. Same box came through before and after midnight.” Yael covers the names with a coin. “Which do you want?”'],[
      ['both',['Copie as duas horas sem os nomes.','Copy both times without the names.'],['Yael rasga a margem dos dois papéis. “Agora cabem no bolso.”','Yael tears the edges off both slips. “Pocket size now.”'],[3,2,0],['Dois dias no livro. Onze minutos na rua. Corrigi a multa por atraso.','Two days in the ledger. Eleven minutes on the street. I corrected the late fee.']],
      ['last',['Só a última passagem.','Just the last time through.'],['“Então leve o de cima.” O outro desaparece na manga.','“Take the top one.” The other vanishes up a sleeve.'],[4,0,0],['Anotei quando saiu da banca. Deixei a chegada em branco. A caneta quase foi sozinha.','I wrote down when it left the stall. Left the arrival blank. My pen nearly filled it in on its own.']]
    ]);
  route('receipt','trace',['Cobrar por uma busca particular.','Charge for a private search.'],
    ['Mara paga do próprio bolso. “Eu pedi uma hora de entrega. Se voltar com uma lista de fregueses, rasgo.”','Mara pays from her own purse. “I asked for a delivery time. Bring me a customer list and I’ll tear it up.”'],[-2,2,3,16],
    ['Quanto custa conferir uma entrega?','How much to check a delivery?'],
    ['“Já te pagaram, pelo jeito.” Yael estica a mão. “O que eu ganho?”','“Someone paid you already, I see.” Yael holds out a hand. “What do I get?”'],[
      ['favor',['Eu cubro sua banca no jantar.','I’ll mind your stall at supper.'],['“Fique do lado de fora da cortina.” Ela escreve a hora na sua palma.','“Stay on this side of the curtain.” She writes the time on your palm.'],[3,2,0],['Sua mão valeu mais que meu carimbo. Yael veio confirmar a hora depois do jantar.','Your hand was worth more than my stamp. Yael came to confirm the time after supper.']],
      ['deal',['A próxima busca paga passa por você.','You get the next paid search.'],['“Duas vias, então.” Yael faz você assinar uma e entrega a outra.','“Two copies, then.” Yael has you sign one and hands over the other.'],[1,4,0],['Trouxe a hora certa e me arranjou uma sócia sem consultar ninguém. A próxima busca vai a voto.','You brought the right time and found me a partner without asking. The next search goes to a vote.']]
    ]);

  craft('coat','npc_yael','npc_mirela','sq_yael_1','yael_caderneta','yael_caderneta_respeitada',
    ['Esse casaco está à venda?','Is that coat for sale?'],
    ['“O recibo ficou na outra metade da caderneta. Já sei o que vai perguntar. Não vou buscar.” Yael vira o punho do casaco. “Mirela conhece esse ponto.”','“Receipt’s in the other half of the notebook. I know what you’ll ask. I’m not going after it.” Yael turns a cuff. “Mirela knows this stitch.”'],
    ['“Você soube deixar minha caderneta fechada. Consegue devolver um casaco sem perguntar quem dormiu atrás da cortina?” Yael mostra um ponto de Mirela.','“You left my notebook shut. Can you return a coat without asking who slept behind the curtain?” Yael shows you Mirela’s stitching.']);
  route('coat','cuff',['Levar só o desenho do ponto.','Take just a sketch of the stitch.'],
    ['Yael arranca um papel de embrulho. “A manga inteira fica aqui.”','Yael tears off some wrapping paper. “The sleeve stays here.”'],[4,1,0],
    ['Reconhece esse ponto?','Know this stitch?'],
    ['“É meu. E tá desenhado de trás pra frente.” Mirela vira o papel contra a luz. “Fiz dois punhos iguais.”','“Mine. Drawn backwards, too.” Mirela holds the paper to the light. “I made two cuffs like that.”'],[
      ['match',['Peça que tragam o botão de reserva.','Ask them to bring the spare button.'],['“Um é de osso. O outro, de madeira.” Ela separa duas caixinhas.','“One bone. One wood.” She sets out two little boxes.'],[2,4,0],['Veio uma mão com um botão de osso. Saiu uma manga com uma mão dentro. Negócio fechado.','In came a hand with a bone button. Out went a sleeve with a hand inside. Deal done.']],
      ['message',['Avise as duas pessoas em particular.','Tell both people privately.'],['Mirela põe um recado em cada embrulho de costura.','Mirela slips a note into each sewing parcel.'],[4,1,0],['Deixaram o recado dobrado na banca. Tinha um “obrigada” por dentro. Esse eu guardei.','Found the note folded on my stall. There was a thank-you inside. I kept that one.']]
    ]);
  route('coat','storage',['Exigir uma taxa de guarda na devolução.','Demand a storage fee on collection.'],
    ['“Receba de mim. Quem vier buscar já pagou bastante.” Yael conta dez moedas e vira o bolso vazio.','“Take it from me. Whoever comes for it has paid enough.” Yael counts ten coins and turns out an empty pocket.'],[-4,1,5,10],
    ['O casaco da banca precisa de conserto?','Does the coat from the stall need mending?'],
    ['“O bolso tem um rombo. E a dona da banca já pagou a guarda?” Mirela mede o rasgo com dois dedos.','“There’s a hole in the pocket. And the stall keeper already paid for storage?” Mirela measures the tear with two fingers.'],[
      ['sew',['Me ensine. Eu remendo.','Teach me. I’ll patch it.'],['“Pelo avesso. E respira, que a linha não foge.”','“Inside out. Breathe. The thread won’t run away.”'],[3,3,0],['Testei o remendo com uma moeda. Ficou no bolso. Torci pra ela cair, confesso.','Tested the patch with a coin. It stayed put. I was rooting for it to fall, I admit.']],
      ['ad',['Ofereça o remendo em troca de uma vitrine.','Trade the repair for window space.'],['“Uma semana na banca. Quero a prateleira de cima.”','“A week on the stall. I want the top shelf.”'],[1,4,0],['Mirela tomou minha melhor prateleira. Vendeu três lenços. Amanhã cobro aluguel.','Mirela took my best shelf. Sold three scarves. Tomorrow I charge rent.']]
    ]);

  craft('ribbon','npc_mirela','npc_savra','sq_mirela_1','mirela_nome_bordado','manga_pip',
    ['Por que tantas fitas iguais?','Why so many matching ribbons?'],
    ['“Seu ponto torto me deu uma ideia. Dá pra reconhecer de olhos fechados.” Mirela pega dois saquinhos de ervas. “Savra quer que dê pra distinguir estes no escuro.”','“That crooked stitch of yours gave me an idea. I can feel it with my eyes shut.” Mirela picks up two herb bags. “Savra wants to tell these apart in the dark.”'],
    ['“Você sabe quanto cabe dentro de uma manga. Agora eu tenho só um dedo de fita.” Mirela encosta dois saquinhos de ervas. “Savra confunde os dois no escuro.”','“You know how much fits in a sleeve. Now I’ve only got a finger of ribbon.” Mirela puts two herb bags together. “Savra mixes them up in the dark.”']);
  route('ribbon','knot',['Faça um nó num saco e dois no outro.','Tie one knot on one bag and two on the other.'],
    ['“Puxe com força. Quero ver se aguenta a mão da Savra.”','“Pull hard. Let’s see if it holds up to Savra’s grip.”'],[2,4,0],
    ['Conseguiu sentir os nós?','Could you feel the knots?'],
    ['“De olhos fechados, sim. De luvas, os dois viram um caroço.” Savra oferece a luva. “Experimente.”','“Eyes closed, yes. With gloves, both feel like a lump.” Savra offers a glove. “Try it.”'],[
      ['space',['Afaste os nós até caber um dedo.','Leave a finger between knots.'],['“Um dedo meu.” Savra estica a fita até o último fio.','“One of my fingers.” Savra stretches the ribbon to its limit.'],[2,4,0],['Savra mandou a medida num graveto. Guardei junto das réguas.','Savra sent the measurement on a twig. It lives with my rulers now.']],
      ['loop',['Troque o segundo nó por uma alça.','Make the second knot a loop.'],['Savra enfia a garra na alça. “E agora abro com uma mão.”','Savra hooks a claw through the loop. “And now I can open it one-handed.”'],[3,3,0],['Savra abriu o saquinho com uma garra. Agora quer alças em todos os bolsos.','Savra opened the bag with one claw. Now she wants loops on every pocket.']]
    ]);
  route('ribbon','brand',['Vender as fitas com a minha marca.','Sell the ribbons under my name.'],
    ['“Quer que eu borde seu nome também?” Mirela separa sua parte da encomenda. A agulha fica espetada na mesa.','“Shall I stitch your name on too?” Mirela sets aside your cut of the order. The needle stays stuck in the table.'],[-4,1,5,18],
    ['Recebeu as minhas fitas?','Did my ribbons arrive?'],
    ['“Seu nome tá aqui. O ponto é da Mirela.” Savra puxa uma costura. “Pra quem eu devolvo as que soltaram?”','“Your name’s here. That’s Mirela’s stitch.” Savra tugs a seam. “Who gets the ones that came loose?”'],[
      ['replace',['Eu cubro as trocas.','I’ll cover replacements.'],['“Ótimo. Comece por estas.” Savra esvazia um bolso inteiro.','“Good. Start here.” Savra empties an entire pocket.'],[2,4,0],['Savra trouxe as fitas pro seu lado da mesa. Deixei a agulha onde você alcança.','Savra put the ribbons on your side of the table. I left the needle within reach.']],
      ['credit',['Fale com Mirela. O próximo lote leva o nome dela.','Ask Mirela. Her name goes on the next batch.'],['“Vou pedir que ela mesma escolha a linha.”','“I’ll ask her to pick the thread herself.”'],[3,1,0],['Escolhi amarelo. Quero ver alguém dizer que não viu meu nome dessa vez.','I picked yellow. Let’s see anyone say they missed my name this time.']]
    ]);

  craft('hours','npc_savra','npc_mara','sq_savra_1','savra_horarios','savra_ervas_entregues',
    ['Pra que o mapa da rua?','Why the street map?'],
    ['“Lembra das horas que eu te mostrei? Preciso comparar com o sino da praça.” Savra cobre uma coluna. “O cartório não precisa saber quem teve febre.”','“Remember those times I showed you? I need to check them against the town bell.” Savra covers a column. “The registry doesn’t need to know who had a fever.”'],
    ['Savra levanta o pano da pilha. “Anotei a hora de cada febre. Quero conferir com o sino da praça. Como levo isso ao cartório sem entregar os nomes?”','Savra lifts the cloth. “I noted the time of each fever. I want to check against the town bell. How do I take this to the registry without giving away names?”']);
  route('hours','copy',['Copie só as horas e o dia.','Copy only the times and date.'],
    ['“E deixe os espaços todos iguais. Nome comprido também entrega gente.”','“Keep the spaces even. Long names give people away too.”'],[4,2,0],
    ['Pode conferir as horas com o sino?','Can you check these times against the bell?'],
    ['“Posso. Falta quem responde pela cópia.” Mara aponta a última linha. “Não vou pedir o nome de quem estava na cama.”','“Yes. Who vouches for the copy?” Mara points to the last line. “I won’t ask who was in bed.”'],[
      ['witness',['Eu assino pela cópia.','I’ll sign for the copy.'],['“Nome, data e função. Copista serve.”','“Name, date, role. Copyist will do.”'],[2,4,0],['Seu nome ficou sozinho na folha. Conferi três vezes. Dormi melhor.','Your name was the only one on the sheet. I checked three times. Slept better.']],
      ['onsite',['Confira aqui e devolva a folha.','Check it here and give the sheet back.'],['Mara lê os horários baixo, de trás pra frente. “Agora confira comigo.”','Mara reads the times quietly, backwards. “Now check them with me.”'],[3,2,0],['Mara achou um 7 que era um 1. Pela primeira vez alguém reclamou da minha letra com razão.','Mara found a seven that was a one. First fair complaint I’ve had about my handwriting.']]
    ]);
  route('hours','priority',['Cobrar por prioridade no cartório.','Charge for priority at the registry.'],
    ['“A febre vai esperar na fila se eu não pagar?” Savra deixa quinze moedas em cima da cópia sem nomes.','“Will the fever wait in line if I don’t pay?” Savra leaves fifteen coins on the nameless copy.'],[-4,2,5,15],
    ['Dá pra passar essa folha na frente?','Can this sheet go first?'],
    ['“A fila termina na escada.” Mara pousa a pena. “Qual dessas pessoas cedeu a vez?”','“The queue ends on the stairs.” Mara puts down her pen. “Which of those people gave up their turn?”'],[
      ['mine',['Eu cedo a minha vez.','I’ll give up mine.'],['“Anotado. Seu assunto fica pra depois do almoço.”','“Noted. Your business waits till after lunch.”'],[3,2,0],['Mara disse que você ficou sem almoço. Tem caldo no fogo. Ainda acho que paguei caro.','Mara said you missed lunch. There’s soup on the stove. Still think I overpaid.']],
      ['desk',['Abra outra mesa. Eu faço as cópias.','Open a second desk. I’ll do the copying.'],['Mara divide a pilha em duas. “Só papel público. O resto fica comigo.”','Mara halves the stack. “Public papers only. I keep the rest.”'],[1,4,0],['A fila acabou antes do sino. Guardei a conta. Da próxima vez quero saber quanto vai pra quem copia.','The queue cleared before the bell. I kept the bill. Next time I want to know what the copyist gets.']]
    ]);

  craft('reflection','npc_maelor','npc_zrix','sq_maelor_1','luas_contadas','maelor_tres_luas',
    ['O que está olhando na água?','What are you watching in the water?'],
    ['“Naquela vez você olhou pra cima antes de contar.” Maelor aponta uma luz junto à ponte. “Um carroceiro seguiu o reflexo da lanterna. Quase perdeu a roda.”','“You looked up before counting that night.” Maelor points at a light by the bridge. “A driver followed the lantern’s reflection. Nearly lost a wheel.”'],
    ['“Hoje vamos contar lanternas. É mais fácil. Em tese.” Maelor mostra duas luzes na água e uma na margem. “Um carroceiro mirou a errada.”','“Tonight we count lanterns. Easier. In theory.” Maelor shows two lights on the water and one on the bank. “A driver aimed for the wrong one.”']);
  route('reflection','shade',['Cubra a metade de baixo da lanterna.','Shade the lower half of the lantern.'],
    ['Maelor dobra a aba de lata. “Agora peça a Zrix que olhe de lá.”','Maelor bends the tin flap. “Now ask Zrix to look from over there.”'],[3,2,0],
    ['Dá pra ver a luz da estrada?','Can you see the light from the road?'],
    ['“Do alto da carroça, sim. Da altura da minha cara, só vejo lata.” Zrix agacha. “A pé é pior.”','“From a wagon, yes. From where my face is, all I see is tin.” Zrix crouches. “Worse on foot.”'],[
      ['cut',['Abra uma fresta voltada pra estrada.','Cut a slit facing the road.'],['Zrix risca a lata com a ponta da fivela. “Nessa altura.”','Zrix scores the tin with a buckle. “This high.”'],[1,4,0],['Um fio de luz na estrada. Na água, nenhum. Zrix veio conferir duas vezes.','One thread of light on the road. None on the water. Zrix came twice to check.']],
      ['bell',['Pendure um guizo no corrimão.','Hang a bell on the railing.'],['“Esse aqui já atravessou três serras.” Zrix desata um guizo da bolsa.','“This one’s crossed three mountain ranges.” Zrix unties a bell from a bag.'],[3,2,0],['Hoje ouvi a primeira carroça antes de ver a luz. Fazia tempo que eu não fechava os olhos na ponte.','Heard the first wagon before I saw its light. Been a while since I closed my eyes on the bridge.']]
    ]);
  route('reflection','guide',['Cobrar pela travessia guiada.','Charge to guide people across.'],
    ['“Vou pagar pelo primeiro. Ele já perdeu uma roda de reserva.” Maelor põe doze moedas no corrimão.','“I’ll pay for the first. He’s already lost a spare wheel.” Maelor puts twelve coins on the railing.'],[-2,1,3,12],
    ['Quem vai na frente da caravana?','Who leads the caravan?'],
    ['“Você recebeu por um carro. Tenho cinco.” Zrix enrola o mapa. “E o último leva o ferreiro que conserta os outros.”','“You got paid for one wagon. I’ve got five.” Zrix rolls up the map. “The last one carries the smith who fixes the others.”'],[
      ['convoy',['Junte os cinco. Uma viagem só.','Keep all five together. One trip.'],['“Vou pôr o ferreiro no meio. Ele gosta de conversar.”','“I’ll put the smith in the middle. He likes a chat.”'],[3,3,0],['Paguei por um carro. Contei dez. Dessa conta eu gostei.','Paid for one wagon. Counted ten. I liked that sum.']],
      ['contract',['Negocie um preço por caravana.','Set a rate per caravan.'],['“Por caravana, com volta.” Zrix paga a diferença.','“Per caravan, return included.” Zrix pays the difference.'],[0,4,0,9],['Zrix deixou sua tabela de preços na ponte. Prendi a ponta com uma pedra. Venta muito aqui.','Zrix left your rates on the bridge. I weighed the corner down with a stone. It gets windy here.']]
    ]);

  craft('margin','npc_thalindra','npc_maelor','sq_thalindra_1','peixe_iria','thalindra_pagina_reservada',
    ['E o peixe na margem?','What about the fish in the margin?'],
    ['“Você perguntou quem desenhou o peixe. O copista já foi além. Inventou a palavra que falta.” Thalindra mostra a prova. “Maelor conhece a cantiga dos barqueiros.”','“You asked who drew the fish. The copyist went further. Invented the missing word.” Thalindra shows the proof. “Maelor knows the boatmen’s rhyme.”'],
    ['“Você deixou a página em paz. O copista, não.” Thalindra mostra uma cantiga de barqueiros na prova. “Trocou o peixe por uma palavra. Maelor sabe cantar isso.”','“You left the page alone. The copyist didn’t.” Thalindra shows a boatmen’s rhyme on the proof. “A word replaced the fish. Maelor can sing this.”']);
  route('margin','blank',['Deixe o espaço em branco.','Leave a blank.'],
    ['“Do tamanho do peixe, por favor.” Ela mede a boca aberta com o polegar.','“The size of the fish, please.” She measures its open mouth with her thumb.'],[4,2,0],
    ['Como você canta esse verso?','How do you sing this line?'],
    ['Maelor canta até a lacuna. Enche o peito de ar. “Aqui eu respirava. Meu vizinho assobiava.”','Maelor sings up to the gap. Draws breath. “I used to breathe here. My neighbor whistled.”'],[
      ['breath',['Marque a pausa a lápis.','Pencil in a pause.'],['“A lápis eu aceito.” Ele desenha uma vírgula quase invisível.','“Pencil will do.” He draws a nearly invisible comma.'],[3,1,0],['Precisei de uma lupa pra achar a vírgula. Precisei cantar pra entender onde ele pôs.','Took a lens to find the comma. Took singing to understand where he put it.']],
      ['variants',['Anote as duas versões no verso.','Note both versions on the back.'],['“Escreva que o assobio era melhor.”','“Write that the whistle was better.”'],[2,3,0],['O verso da folha ficou mais comprido que a cantiga. Finalmente uma cópia que vale a pena virar.','The notes are longer than the rhyme. Finally a copy worth turning over.']]
    ]);
  route('margin','print',['Vender a versão completa na feira.','Sell the complete version at the fair.'],
    ['“Completa por quem?” Thalindra devolve o adiantamento do livreiro a você. “Essa prova não leva meu selo.”','“Completed by whom?” Thalindra hands you the bookseller’s advance. “This proof won’t carry my seal.”'],[-4,1,5,19],
    ['A palavra nova cabe na música?','Does the new word fit the tune?'],
    ['“Cabe. Se eu cantar sem respirar.” Maelor dobra o folheto. “Vai dizer que aprendeu comigo?”','“It fits. If I sing without breathing.” Maelor folds the leaflet. “Will you say you learned it from me?”'],[
      ['adapt',['Assinar como adaptação minha.','Sign it as my adaptation.'],['Ele devolve o folheto aberto na capa. “Em letra grande.”','He returns it open at the cover. “Large letters.”'],[3,3,0],['Vi seu nome na capa. Arquivei na estante de invenções. É uma boa estante.','Saw your name on the cover. Filed it under inventions. It’s a good shelf.']],
      ['silent',['Omitir a fonte da cantiga.','Leave the source unnamed.'],['“Meu nome fica de fora. A dúvida vai junto?” Ele guarda uma cópia.','“My name stays out. Does the doubt go with it?” He keeps a copy.'],[1,-2,2],['Maelor trouxe o folheto. Um leitor já corrigiu a palavra a tinta. Agora tenho duas invenções pra catalogar.','Maelor brought the leaflet. A reader already corrected the word in ink. Now I have two inventions to catalogue.']]
    ]);

  craft('atlas','npc_zrix','npc_thalindra','sq_zrix_1','estrada_apagada','zrix_mapa_respeitado',
    ['Vai vender esse mapa?','Selling that map?'],
    ['“Lembra do meu erro de tinta? O comprador quer desconto pelo espaço vazio.” Zrix alisa o mapa. “O Arquivo quer uma cópia.”','“Remember my ink mistake? The buyer wants a discount for the empty space.” Zrix smooths the map. “The Archive wants a copy.”'],
    ['“Você soube dobrar o mapa sem enfiar o nariz na dobra. Será que o Arquivo sabe?” Zrix oferece uma cópia com um espaço em branco.','“You knew how to fold a map without prying into the crease. Think the Archive can?” Zrix offers a copy with a blank space.']);
  route('atlas','edge',['Marque onde acaba o trecho conferido.','Mark where the verified stretch ends.'],
    ['“Até aqui, fui a pé.” Zrix traça uma barra junto à ponte. “Daqui pra lá, a pena descansa.”','“Walked this far.” Zrix draws a bar by the bridge. “The pen rests from here on.”'],[4,2,0],
    ['Onde termina a cópia?','Where does the copy end?'],
    ['“Na barra de Zrix. Um leitor já confundiu isso com uma porteira.” Thalindra abre o índice. “Como descrevo?”','“At Zrix’s bar. A reader already mistook it for a gate.” Thalindra opens the index. “How shall I describe it?”'],[
      ['date',['Anote a data da última vistoria.','Note the last survey date.'],['“Uma data envelhece melhor que uma certeza.”','“A date ages better than a certainty.”'],[3,2,0],['Já pediram uma edição nova. Pela primeira vez perguntaram quando passei lá, em vez de por onde.','They want a new edition. First time anyone asked when I went through instead of which way.']],
      ['note',['Escreva “sem informação além da ponte”.','Write “no information beyond the bridge”.'],['Thalindra escreve por extenso. “Hoje ninguém pula a legenda.”','Thalindra writes it out. “Nobody skips the key today.”'],[1,4,0],['Um viajante leu o aviso e voltou pra comprar corda. Gosto de gente que pensa na volta.','A traveler read the note and came back to buy rope. I like people who plan the return.']]
    ]);
  route('atlas','auction',['Leiloar a única cópia com anotações.','Auction the only annotated copy.'],
    ['“As notas são minhas.” Zrix vê você receber o sinal. “O original fica comigo.”','“Those are my notes.” Zrix watches you take the deposit. “I keep the original.”'],[-3,2,4,22],
    ['O Arquivo quer entrar no leilão?','Will the Archive bid?'],
    ['“Meu orçamento compra o papel ou a tinta.” Thalindra ergue uma folha fina. “Posso copiar as notas antes da venda?”','“My budget covers paper or ink.” Thalindra lifts a thin sheet. “May I copy the notes before the sale?”'],[
      ['allow',['Só as medidas da ponte.','Only the bridge measurements.'],['“Largura e carga. O bastante pra poupar um eixo.”','“Width and load. Enough to save an axle.”'],[2,3,0],['Thalindra mandou conferir a largura. Ela contou os dois corrimãos. Eu tinha contado um.','Thalindra asked me to check the width. She counted both railings. I’d counted one.']],
      ['bid',['Negocie empréstimos com o comprador.','Arrange loans with the buyer.'],['“Exijo um dia por semana. E mãos limpas.”','“I want one day a week. And clean hands.”'],[-1,3,1],['Agora tem fila pra ler minhas notas. Passei por ela e ninguém reconheceu minha cara. Ótimo.','Now people queue to read my notes. I walked right past. Nobody knew my face. Good.']]
    ]);

  craft('markers','npc_nymiriano','npc_zrix','trust_npc_nymiriano_1',null,'trust_npc_nymiriano_2',
    ['Pra onde apontam as pedras?','Where do the stones point?'],
    ['“As seis pedras que você trouxe levam à Fonte. Fiquei aqui até escurecer. Na volta, só vi a face lisa de cada uma.”','“The six stones you brought lead to the Fountain. I stayed until dark. On the way back, I saw only their smooth sides.”'],
    ['“O ferro que você trouxe firmou a passagem. As seis pedras ainda mostram o caminho só pra quem vem. Quem volta vê seis faces lisas.”','“The iron you brought secured the passage. The six stones still guide only those arriving. Anyone leaving sees six smooth faces.”']);
  route('markers','touch',['Entalhar a volta no outro lado.','Carve the way back on the other side.'],
    ['“Uma marca que a mão possa ler.” Nymirian toca a pedra. “Zrix saberá onde parar.”','“A mark a hand can read.” Nymirian touches the stone. “Zrix will know where to stop.”'],[3,4,0],
    ['Qual marca você seguiria de volta?','What mark would you follow home?'],
    ['“De luva ou sem?” Zrix esfrega o polegar na pedra. “Na chuva, até a mão erra.”','“Gloves on or off?” Zrix rubs a thumb over the stone. “In rain, even hands make mistakes.”'],[
      ['deep',['Um sulco fundo, virado pra saída.','One deep groove towards the exit.'],['“Cabe o cabo da bengala. Melhor ainda.”','“Fits a walking stick. Better yet.”'],[2,4,0],['Ouvi uma bengala passar pelas seis pedras. Na última, o passo ficou mais leve.','I heard a stick pass all six stones. At the last, the step grew lighter.']],
      ['count',['Um risco a menos a cada pedra.','One fewer notch at each stone.'],['“Seis na primeira. Um na última. Vou testar de olhos fechados.”','“Six on the first. One on the last. I’ll try it with my eyes closed.”'],[4,1,0],['Alguém contou até um e depois disse “casa”. Guardei a palavra.','Someone counted down to one and then said “home.” I kept the word.']]
    ]);
  route('markers','toll',['Vender guias de volta na Fonte.','Sell return maps at the Fountain.'],
    ['“E quem chegar sem moeda?” Nymirian compra o primeiro guia e o deixa sobre a pedra.','“And those without a coin?” Nymirian buys the first map and leaves it on the stone.'],[-3,1,4,24],
    ['Como proteger os guias da chuva?','How do we keep the maps dry?'],
    ['“Papel molhado vira polpa.” Zrix desdobra um guia. “Já venderam este duas vezes. Reconheço a dobra.”','“Wet paper turns to pulp.” Zrix unfolds a map. “This one’s sold twice. I know the crease.”'],[
      ['board',['Grave uma cópia pública em madeira.','Carve a public copy in wood.'],['“Deixo na primeira pedra. As outras cópias você vende.”','“I’ll put it at the first stone. Sell the rest.”'],[3,2,0],['A madeira escureceu com a chuva. As linhas ficaram mais claras. Já não preciso comprar outro guia.','Rain darkened the wood. The lines stand out. I needn’t buy another map.']],
      ['rent',['Encere o papel e alugue por viagem.','Wax the paper and rent it per trip.'],['“Metade da primeira diária é sua. Eu recolho na saída.”','“Half the first rental is yours. I’ll collect at the exit.”'],[1,4,0,8],['O mesmo guia voltou quatro vezes. Hoje acompanhei a pé quem não podia pagar.','The same map came back four times. Today I walked with those who couldn’t pay.']]
    ]);

  craft('ford','npc_vaalara_wanderer_01','npc_zrix','trust_npc_vaalara_wanderer_01_1',null,'trust_npc_vaalara_wanderer_01_2',
    ['A mochila aguentou?','Did the pack hold?'],
    ['“Seu remendo aguentou. O mapa molhou.” O Peregrino abre o papel. “Aqui tem uma ponte. Quando passei, o leito estava seco.”','“Your patch held. The map got wet.” The traveler unfolds it. “A bridge here. When I crossed, the riverbed was dry.”'],
    ['“Comi a última cenoura sentado no leito seco. No mapa de Zrix eu estaria em cima de uma ponte.”','“I ate the last carrot sitting in a dry riverbed. On Zrix’s map I’d have been sitting on a bridge.”']);
  route('ford','date',['Marcar o dia da travessia.','Mark the crossing date.'],
    ['“E a altura da água, que era nenhuma.” Ele risca a margem com carvão.','“And the depth. Zero.” He marks the margin in charcoal.'],[3,0,0],
    ['Reconhece essa margem?','Know this bank?'],
    ['“Reconheço a curva. Se amanhã chover, quem seguir essa marca vai nadar.” Zrix aponta o traço. “Onde ponho o aviso?”','“I know the bend. If it rains tomorrow anyone following this mark will swim.” Zrix taps the line. “Where should the warning go?”'],[
      ['legend',['Na legenda, sem desenhar a passagem.','In the key. Leave the crossing out.'],['“Leito variável.” Zrix sopra o carvão.','“Shifting bed.” Zrix blows off the charcoal.'],[3,2,0],['Li a legenda na banca. Cabem dois caminhos naquelas duas palavras.','I read the key at the stall. Two paths fit inside those two words.']],
      ['post',['Na entrada da ponte.','At the bridge entrance.'],['Zrix separa uma tábua. “Assim até quem anda sem mapa lê.”','Zrix picks out a board. “Even people without maps can read it.”'],[2,3,0],['Na volta encontrei duas botas secando debaixo do aviso. Alguém leu tarde.','On the way back I found two boots drying under the sign. Someone read it late.']]
    ]);
  route('ford','edition',['Vender a correção aos viajantes.','Sell the correction to travelers.'],
    ['Um viajante paga pelo rascunho. “Meu pé fez a viagem. Seu bolso chegou primeiro.”','A traveler buys the sketch. “My feet walked the road. Your purse got there first.”'],[-3,0,0,14],
    ['Vai imprimir a correção?','Will you print the correction?'],
    ['“A tinta é minha. O relato é de quem atravessou.” Zrix deixa uma linha vazia. “Quem recebe a parte do guia?”','“My ink. The account belongs to the traveler.” Zrix leaves a blank line. “Who gets the guide’s cut?”'],[
      ['share',['O Peregrino.','The traveler.'],['Zrix dobra as moedas no papel do mapa.','Zrix folds the coins into the map.'],[3,2,0],['O papel veio pesado. Pela primeira vez paguei a cama antes de perguntar onde ficava.','The paper felt heavy. For once I paid for a bed before asking where it was.']],
      ['keep',['Eu. Assumo as revisões.','Me. I’ll handle revisions.'],['“Toda vez que chover.” Zrix paga o saldo.','“Every time it rains.” Zrix pays the balance.'],[0,4,0,7],['Zrix me deu seu endereço pra mandar correções. Espero que goste de carta molhada.','Zrix gave me your address for corrections. Hope you like wet letters.']]
    ]);

  craft('bloom','npc_sylveth','npc_tibbet','sq_sylveth_2','sylveth_ajuda_tibbet','sylveth_competicao_tibbet',
    ['Como vão as rosas?','How are the roses?'],
    ['“Levei terra boa pro Tibbet. Agora a rosa dele faz sombra na minha.” Sylveth esconde um sorriso. “Sobrou uma mesa pra exposição.”','“I took Tibbet good soil. Now his rose shades mine.” Sylveth hides a smile. “One display table left.”'],
    ['“Passei a semana querendo ganhar do Tibbet. Hoje abriu a primeira rosa dele e quase bati palma.” Sylveth mostra a única mesa livre.','“Spent all week wanting to beat Tibbet. His first rose opened today and I nearly clapped.” Sylveth shows the last free table.']);
  route('bloom','pair',['Inscrever os dois vasos juntos.','Enter both pots together.'],
    ['“Se ele trouxer a carroça inteira, você empurra.”','“If he brings the whole cart, you push.”'],[3,2,0],
    ['Como dividimos a mesa?','How do we split the table?'],
    ['Tibbet mede a sombra com a mão. “Minha rosa aguenta a tarde. A dela gosta de sol cedo.”','Tibbet measures the shade by hand. “Mine takes afternoon heat. Hers likes morning sun.”'],[
      ['turn',['Girem a mesa ao meio-dia.','Turn the table at noon.'],['“Vou buscar as rodinhas.”','“I’ll fetch the wheels.”'],[2,3,0],['Tibbet trouxe as rodas do vaso. A mesa fez a volta da praça antes de parar.','Tibbet brought his pot wheels. The table went round the square before it stopped.']],
      ['cut',['Leve uma muda menor.','Bring a smaller cutting.'],['“Tenho uma que cabe numa caneca.”','“I have one that fits a mug.”'],[4,1,0],['A muda ficou comigo. Nunca achei que ia torcer pra rosa dele pegar.','I kept the cutting. Never thought I’d be rooting for his rose.']]
    ]);
  route('bloom','rent',['Alugar o melhor lugar a quem pagar mais.','Rent the best spot to the highest bidder.'],
    ['Sylveth paga pra ficar na frente. “Achei que bastava regar.”','Sylveth pays for the front. “Thought watering would be enough.”'],[-3,1,3,12],
    ['Ficou com a parte de trás da mesa.','You got the back of the table.'],
    ['“Daqui vejo quem chega pelo jardim.” Tibbet esfrega a borda do vaso. “Só falta alguém vir por lá.”','“I can see people coming through the garden.” Tibbet rubs the rim. “If only someone would.”'],[
      ['trail',['Vou indicar a entrada do jardim.','I’ll point out the garden entrance.'],['Tibbet varre o caminho até a mesa.','Tibbet sweeps the path to the table.'],[3,2,0],['Metade veio pelo jardim. Paguei pra ficar de frente pro vento. Pelo menos as duas flores tiveram visita.','Half came through the garden. I paid to face the wind. At least both flowers had visitors.']],
      ['wait',['Guarde as mudas pra depois da exposição.','Save the cuttings for after the show.'],['“Aí eu posso dar uma pra cada criança.”','“Then each child gets one.”'],[2,1,0],['Ganhei a frente da mesa. Ele ganhou um bando de ajudantes pro jardim. Quero revanche.','I won the front. He won a garden crew. I want a rematch.']]
    ]);

  craft('measure','npc_nimble','npc_orlan','sq_nimble_2','nimble_contou_pip','nimble_serra_inverno',
    ['Por que duas trenas?','Why two tape measures?'],
    ['“Desde que contei a história da tábua, Pip quer medir até a mochila. Orlan jura que o quarto seis encolheu.”','“Ever since I told that board story Pip wants to measure even his pack. Orlan swears room six shrank.”'],
    ['“Guardei a serra. Hoje só vou medir.” Nimble estica as trenas. “Orlan diz que o quarto seis perdeu dois dedos.”','“Put the saw away. Just measuring today.” Nimble unrolls both tapes. “Orlan says room six lost two fingers.”']);
  route('measure','check',['Medir o quarto vizinho também.','Measure the next room too.'],
    ['“Finalmente alguém desconfia do cinco.”','“Finally someone suspects room five.”'],[3,3,0],
    ['Dá pra entrar no cinco?','May we enter room five?'],
    ['“Só quando o hóspede sair. Ronca desde ontem.” Orlan baixa a voz. “A parede dá pro corredor.”','“When the guest leaves. Been snoring since yesterday.” Orlan whispers. “The wall faces the hall.”'],[
      ['hall',['Vamos medir pelo corredor.','Measure from the hall.'],['Orlan segura a fita no rodapé.','Orlan holds the tape to the baseboard.'],[2,3,0],['O corredor devolveu os dois dedos. Eram de reboco. Orlan quer cobrar diária dele.','The hall gave back both fingers. Plaster. Orlan wants to charge it rent.']],
      ['wait',['Espero o hóspede acordar.','I’ll wait for the guest to wake.'],['“Quer café? Vai precisar.”','“Coffee? You’ll need it.”'],[4,1,0],['O hóspede acordou e achou o erro. Orlan mediu com a porta aberta. A maçaneta ganhou.','The guest woke and spotted it. Orlan measured with the door open. The knob won.']]
    ]);
  route('measure','expert',['Cobrar uma segunda opinião.','Charge for a second opinion.'],
    ['“A primeira foi minha e saiu de graça.” Nimble repassa o sinal da hospedaria.','“First one was mine. Free.” Nimble passes along the inn’s deposit.'],[-2,1,3,17],
    ['Onde assino a vistoria?','Where do I sign the survey?'],
    ['“Aqui, onde consta quarto inteiro.” Orlan oferece a pena. “Se faltar um pedaço, desconto quanto?”','“Here, where it says full room.” Orlan offers a pen. “What discount for a missing piece?”'],[
      ['honest',['Anote a medida real e ofereça desconto.','Record the actual size and offer a discount.'],['Orlan risca o preço a lápis. “Até medir de novo.”','Orlan pencils in a discount. “Till we measure again.”'],[2,3,0],['Orlan pediu minha trena emprestada. A sua opinião saiu cara, mas agora ele mede.','Orlan borrowed my tape. Your opinion was expensive, but now he measures.']],
      ['sell',['Anuncie como quarto compacto.','Advertise it as a snug room.'],['“Aconchegante.” Orlan paga pelo anúncio.','“Cozy.” Orlan pays for the ad.'],[1,2,0,6],['Vi a placa. Se a parede andar de novo, dá pra anunciar um armário.','Saw the sign. If the wall moves again, advertise a cupboard.']]
    ]);

  craft('beam','npc_dagna','npc_brumdar','sq_dagna_3','escora_bento','dagna_escora_dagna',
    ['A escora nova assentou?','Has the new brace settled?'],
    ['“Assentou. O nome do Bento ainda dá pra ler.” Dagna mostra um prego torto. “Agora querem uma marca pra cada inspeção.”','“Yes. You can still read Bento’s name.” Dagna shows a bent nail. “Now they want a mark for each inspection.”'],
    ['“Tem gente batendo na madeira pra ver se eu respondo. Meu nome tá lá, eu não.” Dagna abre a mão cheia de pregos. “Onde marco as inspeções?”','“People knock on the timber to see if I answer. My name’s there, I’m not.” Dagna shows a fistful of nails. “Where do I mark inspections?”']);
  route('beam','plate',['Uma chapa ao lado do nome.','A plate beside the name.'],
    ['“Sem furar a escora.” Ela entrega a medida pra forja.','“No drilling into the brace.” She sends the measurements to the forge.'],[3,3,0],
    ['Como vai prender a chapa?','How will you fix the plate?'],
    ['Brumdar dobra uma tira de cobre. “Aro inteiro ou fecho? Um dura mais. O outro sai pra ler na luz.”','Brumdar bends a copper strip. “Ring or clasp? One lasts longer. The other comes off to read in daylight.”'],[
      ['ring',['Aro inteiro. Grave fundo.','Ring. Stamp it deep.'],['O segundo golpe faz a bancada pular.','The second blow jolts the bench.'],[1,4,0],['Li a data com o polegar. Não precisei largar a lamparina.','Read the date with my thumb. Didn’t need to put the lamp down.']],
      ['clasp',['Fecho. A equipe confere lá fora.','Clasp. Let the crew check outside.'],['“Vai com uma corrente. Conheço essa equipe.”','“Comes with a chain. I know that crew.”'],[3,2,0],['A corrente salvou a chapa de cair no poço. Não vou dizer de qual bolso.','The chain kept the plate out of the shaft. Won’t say whose pocket it fell from.']]
    ]);
  route('beam','ledger',['Cobrar por um registro privado na forja.','Charge for a private ledger at the forge.'],
    ['“Pago a cópia. A vistoria continua minha.” Dagna conta o sinal na sua mão.','“I’ll pay for a copy. The inspection stays mine.” Dagna counts a deposit into your hand.'],[-3,2,4,20],
    ['Quem consulta o registro?','Who sees the ledger?'],
    ['“Tem três mineiros aqui desde cedo.” Brumdar tira a fuligem das mãos. “Precisam da data antes de descer.”','“Three miners have been here since dawn.” Brumdar wipes his hands. “They need the date before going down.”'],[
      ['chalk',['Escreva a data na porta.','Chalk the date on the door.'],['“Uma linha resolve.”','“One line will do.”'],[3,3,0],['Todo mundo viu a data. Só Brumdar e eu vimos o resto. Assim serve.','Everyone saw the date. Only Brumdar and I saw the rest. That works.']],
      ['copy',['Leitura livre. Cobre pelas cópias.','Free reading. Charge for copies.'],['Brumdar abre o livro e paga pela primeira via.','Brumdar opens the ledger and pays for the first copy.'],[1,3,0,5],['Compraram uma cópia e passaram de mão em mão. A conta também circula.','They bought one copy and passed it around. The bill goes around too.']]
    ]);

  craft('loaves','npc_mella','npc_renko','trust_npc_mella_2','mella_sabe_renko','mella_fregues_anonimo',
    ['Por que pesou a massa duas vezes?','Why weigh the dough twice?'],
    ['“Renko mandou mais moedas. Se eu fizer seis pães grandes, quem sai tarde não pega nem o cheiro.”','“Renko sent more coins. If I make six big loaves, the late shift won’t even catch the smell.”'],
    ['“Meu miserável pagou outra fornada.” Mella corta a massa. “Seis pães grandes. E quem vier depois do sexto?”','“My miser paid for another batch.” Mella cuts the dough. “Six big loaves. What about whoever comes seventh?”']);
  route('loaves','half',['Faça doze pequenos e reserve metade.','Make twelve small ones and save half.'],
    ['“Vou precisar de seis saquinhos. Veja se o armazém tem.”','“I’ll need six little bags. See if the store has any.”'],[4,1,0],
    ['Tem seis saquinhos pra padaria?','Six bread bags to spare?'],
    ['“Tenho cinco. E um saco de farinha com a minha marca.” Renko já está virando o saco do avesso.','“Five. And a flour sack with my mark.” Renko is already turning it inside out.'],[
      ['plain',['Deixe os seis sem marca.','Leave all six unmarked.'],['“Menos tinta. Excelente.”','“Saves ink. Excellent.”'],[4,1,0],['Seis embrulhos iguais. Quem veio buscar pra um vizinho não precisou dizer qual.','Six identical parcels. Nobody collecting for a neighbor had to say which one.']],
      ['basket',['Melhor uma cesta só, com tampa.','One basket with a lid instead.'],['“Devolva a tampa. A cesta eu já dei por perdida.”','“Bring back the lid. I’ve written off the basket.”'],[1,3,0],['A cesta voltou com seis maçãs. Amanhã tem pão doce.','The basket came back with six apples. Sweet rolls tomorrow.']]
    ]);
  route('loaves','tickets',['Vender reservas e ficar com a comissão.','Sell reservations and keep a commission.'],
    ['“Você vai cobrar pela fila?” Mella separa sua parte. “O pão continua de graça.”','“Charging for a place in line?” Mella sets aside your cut. “The bread stays free.”'],[-3,1,4,10],
    ['Pode numerar os vales?','Can you number the tickets?'],
    ['Renko aponta o último vale. “Sobrou um pão e tem duas pessoas esperando. Quem decide?”','Renko points at the last ticket. “One loaf, two people waiting. Who decides?”'],[
      ['split',['Divida o pão. Eu explico a demora.','Split the loaf. I’ll explain the wait.'],['Renko rasga o vale bem no meio.','Renko tears the ticket down the middle.'],[2,2,0],['Voltaram juntos pra comprar manteiga. Cortei duas fatias iguais dessa vez.','They came back together for butter. I cut two even slices this time.']],
      ['roll',['O primeiro leva. Garanta o próximo ao outro.','First gets it. Guarantee the next loaf to the other.'],['“Amanhã, antes de abrir.” Renko rubrica o verso.','“Tomorrow, before opening.” Renko initials the back.'],[1,4,0],['Tinha gente na porta antes do forno esquentar. Vou ter que acordar mais cedo.','Someone was at the door before the oven warmed up. I’ll have to get up earlier.']]
    ]);

  craft('post','npc_sael','npc_maelor','trust_npc_sael_2','cartas_maelor','sael_cartas_adiadas',
    ['A maré trouxe mais cartas?','More letters on the tide?'],
    ['“Outra. A caixa já foi com Maelor.” Sael pousa um tubo fechado. “Não sei se ele quer a próxima.”','“One more. Maelor took the box.” Sael sets down a sealed tube. “I don’t know if he wants the next one.”'],
    ['“A caixa continua comigo. Hoje encalhou mais um tubo.” Sael seca a argila. “Prometi esperar. A maré não prometeu nada.”','“Still have the box. Another tube washed up today.” Sael dries the clay. “I promised to wait. The tide didn’t.”']);
  route('post','ask',['Pergunte a Maelor antes de levar o tubo.','Ask Maelor before bringing the tube.'],
    ['“Diga só a hora em que chegou.” Sael aponta a marca na tábua de marés.','“Tell him only when it arrived.” Sael points to a mark on the tide table.'],[4,1,0],
    ['Quer receber o último tubo?','Do you want the latest tube?'],
    ['“Quero saber se ainda posso dizer que não.” Maelor deixa a mão aberta sobre a mesa.','“I want to know if I may still say no.” Maelor rests an open hand on the table.'],[
      ['wait',['Pode. Fica no cais até você pedir.','Yes. It stays at the dock until you ask.'],['Maelor recolhe a mão. “Hoje eu durmo.”','Maelor draws back his hand. “Tonight I sleep.”'],[4,1,0],['Guardei o tubo acima da linha da cheia. Pela primeira vez ninguém teve pressa.','Stored the tube above the flood line. For once nobody was in a hurry.']],
      ['tag',['Pode. Leve só a etiqueta com a hora.','Yes. Take just the time label.'],['“Isso cabe no bolso.” Ele dobra a etiqueta.','“That fits in a pocket.” He folds the label.'],[3,3,0],['Maelor voltou com a hora anotada. Pediu que eu ensinasse a ler a maré.','Maelor came back with the time. Asked me to teach him to read the tide.']]
    ]);
  route('post','freight',['Cobrar pelo transporte dos tubos fechados.','Charge to carry sealed tubes.'],
    ['“Pago até a porta. Só entregue se ele quiser.” Sael conta o frete e confere o lacre.','“I pay to the door. Only hand it over if he wants it.” Sael counts the fee and checks the seal.'],[-2,2,3,15],
    ['Aceita uma entrega do cais?','Will you accept a delivery from the dock?'],
    ['“Hoje não.” Maelor olha o lacre. “Quanto custa mandar de volta?”','“Not today.” Maelor looks at the seal. “How much to send it back?”'],[
      ['return',['A volta já está paga.','Return trip’s covered.'],['Ele afasta a cadeira. “Então sente um pouco antes de ir.”','He pulls out a chair. “Then sit a while before you go.”'],[4,1,0],['Voltou fechado. E com cheiro de chá. Foi uma boa viagem.','Came back sealed. Smelling of tea. A good trip.']],
      ['box',['Alugue um escaninho com chave.','Rent a locker with a key.'],['“Uma chave só.” Ele paga a primeira semana e guarda o tubo.','“One key only.” He pays for the first week and puts the tube away.'],[1,3,0,8],['A chave ficou com Maelor. Agora é ele quem escolhe a hora. E você cobra por semana.','Maelor kept the key. Now he picks the time. And you charge by the week.']]
    ]);

  const titles={
    ford:['E o mapa da travessia?','What about the crossing map?'],
    bloom:['Como ficaram as rosas?','How did the roses do?'],
    measure:['Achou os dois dedos?','Found those two fingers?'],
    beam:['E a inspeção?','How was the inspection?'],
    loaves:['Deu pão pra todo mundo?','Enough bread for everyone?'],
    post:['E o último tubo?','What about the last tube?'],
    reflection:['E a luz na ponte?','How’s the light on the bridge?'],
    margin:['Onde foi parar o peixe?','Where did the fish end up?'],
    atlas:['E a cópia do mapa?','What about the map copy?'],
    markers:['Acharam o caminho de volta?','Did they find the way back?'],
    receipt:['E a hora da entrega?','What about the delivery time?'],
    coat:['O casaco voltou pra casa?','Did the coat get home?'],
    ribbon:['E as fitas da Savra?','How did Savra’s ribbons work out?'],
    hours:['Conseguiu conferir os horários?','Did you check the times?'],
    tables:['Coube todo mundo?','Did everyone fit?'],
    supper:['E os dois pratos?','What about the two plates?'],
    knock:['Como acabou a ronda?','How did patrol end?'],
    brace:['O degrau aguentou?','Did the step hold?'],
    vigil:['E a quinta vela?','And the fifth candle?'],
    minutes:['Alguém leu a ata?','Did anyone read the minutes?'],
    notice:['O aviso voltou?','Did the notice come back?'],
    patrol:['Como foi a sessão?','How did the session go?'],
    batch:['E a fornada?','How did the batch turn out?'],
    tide:['E a tinta?','How did the ink hold up?'],
    stamp:['Como ficaram os martelos?','How did the hammers turn out?'],
    tracks:['E depois do exame?','What happened after the examination?'],
    leather:['Como ficou a oficina?','How’s the workshop?'],
    carbon:['E a papelada?','How’s the paperwork?']
  };
  for(const [key,r] of Object.entries(routes)){
    const answers={};
    for(const path of Object.keys(scenes[key][3])){
      const follow=key+'_'+path;
      for(const [answer,memory] of Object.entries(replies[follow]))answers[path+'_'+answer]=[titles[key],memory];
    }
    scenes[key+'_return']=[r.owner,titles[key],titles[key],answers];
  }
  // As histórias da Câmara começam após a carta. O relatório exige o marco da Água.
  const milestones={
    ford:'mq_act1_00',bloom:'mq_act1_00',measure:'mq_act1_00',beam:'mq_act1_05_fragmento_da_agua',
    loaves:'mq_act1_00',post:'mq_act1_00',
    reflection:'mq_act1_00',margin:'mq_act1_00',atlas:'mq_act1_00',markers:'mq_act3_05_fragment_of_life',
    receipt:'mq_act1_00',coat:'mq_act1_00',ribbon:'mq_act1_00',hours:'mq_act1_00',
    tables:'mq_act1_00',supper:'mq_act1_00',knock:'mq_act1_00',brace:'mq_act1_00',
    vigil:'mq_act1_00',minutes:'mq_act1_00',notice:'mq_act1_00',patrol:'mq_act1_05_fragmento_da_agua'};
  function next(s,id){
    const v=s.village,h=v.stories||{};
    let opening;
    for(const [key,r] of Object.entries(routes)){
      if(id!==r.owner&&id!==r.peer)continue;
      if(!v.chainLog[r.quest]?.done)continue;
      if(r.flag&&!v.flags[r.flag]&&!v.flags[r.other])continue;
      if(milestones[key]&&!v.quests[milestones[key]]?.done)continue;
      if(key==='ford'&&!v.chainLog.sq_zrix_1?.done&&!v.encounters?.ponte)continue;
      // Um morador pode aguardar uma resposta e ainda participar de outra conversa.
      if(!h[key]){
        if(id===r.owner)opening??=key;
        continue;
      }
      if(s.day<=h[key].day)continue;
      const follow=key+'_'+h[key].answer;
      if(!h[follow]){
        if(id===r.peer)return follow;
        continue;
      }
      if(id===r.owner&&s.day>h[follow].day&&!h[key+'_return'])return key+'_return';
    }
    return opening;
  }
  function prompt(v,key){
    // Só lembrar uma resposta presenciada por quem está falando.
    const h=v.stories||{};
    if(key==='ford_date'&&h.atlas_return?.answer==='edge_note')
      return ['“Já avisei que não há informação além da ponte. O Peregrino me trouxe uma data. Se chover, muda tudo. Onde aviso?”','“The map already warns there’s no information past the bridge. The traveler brought a date. Rain changes everything. Where do I post it?”'];
    if(key==='ford_edition'&&h.atlas_return?.answer==='auction_bid')
      return ['“A cópia das notas já tem dono. A correção é outra coisa.” Zrix aponta a linha em branco. “Quem recebe a parte do guia?”','“The notes already have an owner. The correction is separate.” Zrix points at the blank line. “Who gets the guide’s cut?”'];
    if(key==='bloom_pair'&&h.rose?.answer==='together')
      return ['“Você me ajudou a levar aquela muda. Agora são dois vasos.” Tibbet aponta o sol. “A rosa dela quer a manhã. A minha aguenta a tarde.”','“You helped me carry that cutting. Now it’s two pots.” Tibbet points at the sun. “Hers wants the morning. Mine can take the afternoon.”'];
    if(key==='measure_check'&&h.tables_bench?.answer==='turn')
      return ['“Cuidado com a tinta do banco, lembra?” Orlan baixa a voz. “O hóspede do cinco dorme. Dá pra medir pelo corredor.”','“Remember the wet paint on the bench?” Orlan whispers. “The guest in five is asleep. We can measure from the hall.”'];
    if(key==='beam_plate'&&h.stamp_return?.answer==='mark_share')
      return ['“Nos martelos, o giz sumiu e as letras ficaram.” Brumdar dobra o cobre. “Aro inteiro pra durar ou fecho pra ler na luz?”','“The chalk wore off the hammers. The letters stayed.” Brumdar bends the copper. “A ring that lasts or a clasp to read by daylight?”'];
    if(key==='loaves_half'&&h.batch_return?.answer==='quiet_late')
      return ['“Da outra vez voltaram três farelos e um botão.” Renko olha a prateleira. “Tenho cinco saquinhos e um saco com a minha marca.”','“Last time I got three crumbs and a button.” Renko checks the shelf. “Five little bags and one sack with my mark.”'];
    if(key==='post_ask'&&h.margin_blank?.answer==='breath')
      return ['“Lembra da vírgula que desenhei? Hoje preciso daquela pausa.” Maelor abre a mão. “Ainda posso dizer que não?”','“Remember my penciled comma? I need that pause today.” Maelor opens his hand. “May I still say no?”'];
    if(key==='measure'&&v.flags.nimble_contou_pip&&v.flags.pip_morto)
      return ['“A trena pequena fica comigo.” Nimble enrola a fita devagar. “Orlan quer medir o quarto seis. Diz que encolheu.”','“I’m keeping the little tape.” Nimble rolls it up slowly. “Orlan wants room six measured. Says it shrank.”'];
    if(key==='reflection_shade'&&h.atlas_return?.answer==='edge_note')
      return ['“Lembra do aviso na ponte? Consigo ler até a última letra. A lanterna, só vejo de cima da carroça.” Zrix agacha. “Daqui é tudo lata.”','“Remember the bridge notice? I can read every letter. The lamp I can only see from a wagon.” Zrix crouches. “All tin from here.”'];
    if(key==='atlas_edge'&&h.margin_return?.answer==='blank_variants')
      return ['“Depois da cantiga aprendi a olhar o verso. Nada.” Thalindra aponta a barra de Zrix. “Já confundiram com uma porteira. O que escrevo?”','“After that rhyme I checked the back. Nothing.” Thalindra points at Zrix’s bar. “Someone took it for a gate. What shall I write?”'];
    if(key==='margin_blank'&&h.reflection_return?.answer==='shade_bell')
      return ['“Ouça o guizo da ponte.” Maelor espera o som passar. “Nesse pedaço da cantiga eu respirava. Meu vizinho assobiava.”','“Listen to the bridge bell.” Maelor waits for the sound to fade. “Here in the rhyme I used to breathe. My neighbor whistled.”'];
    if(key==='markers_touch'&&h.reflection_shade?.answer==='cut')
      return ['“Na ponte bastou uma fresta pra luz. Aqui tem que dar pra sentir de luva.” Zrix toca a pedra. “Qual marca aguenta chuva?”','“A slit for the light was enough at the bridge. Here you need to feel it with gloves.” Zrix touches the stone. “Which mark holds up in rain?”'];
    if(key==='receipt_stub'&&h.coat_return?.answer==='cuff_match')
      return ['“Com o casaco bastou um botão. Aqui tem dois canhotos, um de cada lado da meia-noite.” Yael cobre os nomes. “Qual leva?”','“One button settled the coat. Here we have two stubs, one either side of midnight.” Yael covers the names. “Which one?”'];
    if(key==='coat_storage'&&h.ribbon_return?.answer==='brand_credit')
      return ['“Reconheceu meu ponto sem a linha amarela?” Mirela mede o rasgo no bolso. “Yael já pagou a guarda. E o remendo?”','“Knew my stitch without the yellow thread?” Mirela measures the tear in the pocket. “Yael paid for storage. What about the patch?”'];
    if(key==='ribbon_knot'&&h.hours_return?.answer==='copy_onsite')
      return ['“Mara reclamou da minha letra. Agora é minha vez.” Savra estende a luva. “Com isso aqui, os dois nós parecem um só.”','“Mara complained about my handwriting. My turn now.” Savra holds out a glove. “With this on, both knots feel like one.”'];
    if(key==='hours_copy'&&h.receipt_return?.answer==='stub_both')
      return ['“Onze minutos já me fizeram corrigir uma multa. Vamos conferir com calma.” Mara aponta a última linha. “Quem responde pela cópia?”','“Eleven minutes once made me correct a fine. Let’s take our time.” Mara points to the last line. “Who vouches for the copy?”'];
    if(key==='hours'&&h.ribbon_brand?.answer==='replace'){
      return v.flags.savra_ervas_entregues
        ?['“Você assumiu as trocas das fitas. Quero ver como lida com papel.” Savra ergue o pano. “Preciso conferir as horas da febre no cartório sem levar os nomes.”','“You took on the ribbon returns. Let’s see how you handle paper.” Savra lifts the cloth. “I need to check fever times at the registry without taking the names.”']
        :['“Lembra das horas da febre? Tenho outro serviço pra você além das fitas.” Savra tapa uma coluna. “Como confiro isso no cartório sem levar os nomes?”','“Remember the fever times? I’ve got another job besides the ribbons.” Savra covers a column. “How do I check this at the registry without taking the names?”'];
    }
    if(key==='supper_extra'&&h.tables_return?.answer==='bench_hall')
      return ['“Minha panela já sabe o caminho. Posso mandar alguém lá amanhã ou só sobrou hoje?” Gruta separa um pão.','“My pot knows the way. Can I send someone tomorrow or is there only enough for today?” Gruta sets aside a loaf.'];
    if(key==='tables_bench'&&h.supper_return?.answer==='extra_share')
      return ['Orlan esconde os dedos manchados de cebola. “A Gruta quer o banco também? Só passa de lado. Onde o pessoal espera o quarto?”','Orlan hides onion-stained fingers. “Gruta wants the bench too? Only fits sideways. Where will guests wait?”'];
    if(key==='brace_lift'&&h.knock_return?.answer==='listen_clamp')
      return ['“Primeiro o cano, agora o degrau.” Hund testa a tábua. “Quem fica de guarda enquanto a gente levanta isso?”','“First the pipe, now the step.” Hund tests the board. “Who stands watch while we lift it?”'];
    if(key==='knock_listen'&&h.brace_return?.answer==='lift_watch')
      return ['“Desde o degrau, a chave não sai do meu bolso.” Gurd pega o casaco. “Ele quer companhia ou conserto?”','“Since that step, the wrench stays in my pocket.” Gurd grabs his coat. “Does he want company or repairs?”'];
    if(key==='patrol_broker'&&h.vigil_bowl?.answer==='sign')
      return ['“Reconheço sua assinatura da conta do caldo.” Velorin aponta a cadeira. “Dez minutos para Alaric. Quem mais entra?”','“I know your signature from the soup tally.” Velorin points at the chair. “Ten minutes for Alaric. Who else comes in?”'];
    if(key==='patrol_fact'&&h.minutes_return?.answer==='both_read')
      return ['“Na praça, Tovin leu até o fim. Hoje pediram três nomes antes de eu acabar a leitura.” Velorin mostra o relatório. “Alaric não deu nenhum.”','“In the square Tovin read to the end. Today they asked for three names before I finished reading.” Velorin shows the report. “Alaric gave none.”'];
    if(key==='minutes_both'&&h.notice_return?.answer==='check_pair')
      return ['“Até tentei o solzinho do Hund pra poupar uma linha.” Tovin mostra as duas colunas. “Lá de baixo ninguém vai conseguir ler.”','“I even tried Hund’s little sun to save a line.” Tovin shows both columns. “Nobody down there will be able to read this.”'];
    if(key==='notice_rush'&&h.patrol_return?.answer==='broker_clerk')
      return ['“Já paguei vinte moedas pra ter um papel assinado.” Alaric bate na linha vazia. “Esse chegou cedo. Quem conferiu?”','“I already paid twenty coins to get a signed paper.” Alaric taps the blank line. “This one came early. Who checked it?”'];
    if(v.flags.mella_sabe_renko){
      if(key==='batch_quiet')return ['“O miserável mandou o pote de novo!” Mella ri. “O turno da noite chega depois que eu fecho. E agora?”','“The miser sent the jar again!” Mella laughs. “Night shift gets here after closing. Now what?”'];
      if(key==='batch_fee')return ['“Renko pagou até o último cobre.” Mella vira o pote. “Quanto você cobra pra levar os pães até a mina?”','“Renko paid every last copper.” Mella turns the jar over. “What do you charge to take the loaves to the mine?”'];
    }
    const r=routes[key];
    // Sem decisão anterior, o segundo pedido entregue muda a abertura.
    return r&&(r.flag?v.flags[r.other]:v.chainLog[r.other]?.done)?r.second:scenes[key][2];
  }
  function memory(h,key){
    if(!key.endsWith('_return'))return;
    const start=key.slice(0,-7),path=h[start].answer;
    return path+'_'+h[start+'_'+path].answer;
  }
  function valid(h){
    for(const [key] of Object.entries(routes)){
      for(const path of Object.keys(scenes[key][3])){
        const f=h[key+'_'+path];
        if(f&&(!h[key]||h[key].answer!==path||f.day<=h[key].day))return false;
      }
      const last=h[key+'_return'];
      if(last){
        const prior=h[key+'_'+h[key]?.answer];
        if(!prior||last.day<=prior.day||last.answer!==memory(h,key+'_return'))return false;
      }
    }
    return true;
  }
  // Só o reencontro confirma que o dono soube do acordo. A mágoa pode coexistir com respeito.
  const echo={
    edition_share:[3,0,0],edition_keep:[-1,0,0],
    rent_trail:[2,1,-1],rent_wait:[1,3,0],
    expert_honest:[2,2,-2],expert_sell:[0,3,0],
    ledger_chalk:[3,1,-2],ledger_copy:[1,4,0],
    tickets_split:[3,1,-2],tickets_roll:[1,3,0],
    freight_return:[3,2,-2],freight_box:[1,3,0],
    guide_convoy:[3,2,-2],guide_contract:[0,3,0],
    print_adapt:[3,2,-3],print_silent:[-1,0,2],
    auction_allow:[2,3,-2],auction_bid:[1,2,0],
    toll_board:[4,1,-3],toll_rent:[0,2,1],
    trace_favor:[3,1,-2],trace_deal:[-1,3,1],
    storage_sew:[3,1,-3],storage_ad:[1,4,0],
    brand_replace:[1,4,-1],brand_credit:[4,2,-3],
    priority_mine:[3,1,-2],priority_desk:[1,4,0],
    premium_tray:[3,1,-2],premium_late:[0,3,0],
    voucher_trade:[1,3,0],voucher_credit:[3,1,-2],
    relief_meal:[3,1,-2],relief_double:[1,3,0],
    invoice_close:[1,4,0],invoice_amend:[3,1,-2],
    token_door:[3,1,-2],token_desk:[-1,2,1],
    access_consult:[3,1,-2],access_sponsor:[0,3,0],
    rush_own:[3,2,-2],rush_shift:[-1,0,2],
    broker_clerk:[1,4,-2],broker_alone:[3,1,-1],
    fee_carry:[2,1,-2],fee_counter:[0,2,0],
    rights_share:[3,1,-3],rights_rent:[0,4,0],
    claim_stand:[0,5,0],claim_credit:[3,1,-3],
    sell_deal:[1,3,0],sell_cover:[4,0,-3],
    show_stage:[-2,0,4],show_lesson:[2,2,-2],
    leverage_courier:[0,3,0],leverage_expose:[2,4,-2]
  };
  const api={scenes,effects,next,prompt,memory,valid,echo};
  globalThis.EscolhasOficios=api;
  if(typeof module!=='undefined')module.exports=api;
})();
