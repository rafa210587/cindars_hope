// Dia do ano, horário local e falas de chegada, pós-Água e fase tardia.
(() => {
  'use strict';
  const dates=[];
  function add(id,npc,when,hours,title,arrival,water,late,visit,result){
    dates.push({id:'social_'+id,npc:'npc_'+npc,kind:'social',when,title,lines:[arrival,water,late],visit,result,hours});
  }

  add('fazenda','sylveth',1,[10,18],['Aniversário da fazenda','Farm anniversary'],
    ['O que você plantou primeiro? Desenha aqui no saquinho.','What did you plant first? Sketch it on this seed packet.'],
    ['A Mella desenhou um pão no dela. E a sua primeira muda, como era?','Mella drew a loaf on hers. What did your first seedling look like?'],
    ['Eu ainda desenho minha primeira muda com uma folha torta. E a sua?','I still draw my first seedling with one crooked leaf. What about yours?'],
    ['Desenhar a muda','Sketch the seedling'],['Sylveth põe a data embaixo do seu desenho.','Sylveth dates your drawing.']);
  add('animais','eiran',11,[10,18],['Feira dos animais','Animal fair'],
    ['A fita é do gato. Se ele quiser, vem buscar.','The ribbon’s for the cat. He’ll come get it if he wants it.'],
    ['Ele gosta do calor do forno. Da fita, vamos ver.','He likes the warmth of the oven. Let’s see about the ribbon.'],
    ['Você já sabe como ele é. Mão aberta e paciência.','You know him by now. Open palm and plenty of patience.'],
    ['Oferecer a fita','Offer the ribbon'],['O gato deita na fita. Eiran sussurra que valeu.','The cat settles on the ribbon. Eiran whispers that it counts.']);
  add('flores','tibbet',14,[18,22],['Baile das flores','Flower dance'],
    ['Minha rosa branca precisa de espaço pra girar. Eu também.','My white rose needs room to twirl. So do I.'],
    ['Prometi uma dança à Mella. Dá pra ensaiar com a rosa na mão?','I promised Mella a dance. Can we practice with the rose in my hand?'],
    ['Hoje risquei tudo da lista. Só falta aprender a girar.','I crossed everything off my list today. Just the twirl left to learn.'],
    ['Ensaiar um giro','Practice a twirl'],['Tibbet termina o giro com uma pétala no nariz.','Tibbet finishes the turn with a petal on his nose.']);
  add('convergencia','yael',28,[20,24],['Convergência lunar','Lunar convergence'],
    ['Três luas e uma moeda. Olha quantas sombras ela faz.','Three moons and one coin. Look how many shadows it casts.'],
    ['Se eu tapar a luz do forno, dá pra ver melhor. Gira a moeda.','I’ll shade it from the oven light. Give the coin a spin.'],
    ['Hoje eu te mostro o truque. Fica de olho na sombra mais curta.','I’ll show you the trick tonight. Watch the shortest shadow.'],
    ['Girar a moeda','Spin the coin'],['Yael apanha a moeda bem onde as sombras se cruzam.','Yael catches the coin right where the shadows cross.']);

  add('pesca','sael',33,[10,18],['Concurso de pesca','Fishing contest'],
    ['Segura o zero da fita. Tem gente medindo peixe a partir do dez.','Hold the tape at zero. Some folks start measuring fish at ten.'],
    ['A Mella emprestou a fita. Ainda tem farinha no zero.','Mella lent us the tape. There’s still flour on the zero.'],
    ['O maior peixe do ano cresce toda vez que contam a história. Confere aqui.','The biggest fish of the year grows with every telling. Check this.'],
    ['Esticar a fita','Stretch out the tape'],['Sael marca o comprimento do peixe com um nó na linha.','Sael knots a fishing line to mark the length of the fish.']);
  add('piquenique','mella',38,[10,18],['Piquenique de Vaalara','Vaalara picnic'],
    ['Pão de piquenique se parte com a mão. Pega a outra ponta.','Picnic bread is torn by hand. Take the other end.'],
    ['Saiu do forno agora. Se a gente abrir no meio, o vapor escapa.','Fresh out of the oven. Let’s split it to let the steam out.'],
    ['Eu gosto da ponta mais tostada. A gente se entende, né?','I like the crusty end best. We have an understanding, right?'],
    ['Repartir o pão','Break the bread'],['Mella ajeita as duas metades na cesta, com a casca para cima.','Mella tucks both halves into the basket, crust side up.']);
  add('culinaria','gruta',46,[10,18],['Concurso culinário','Cooking contest'],
    ['Prova de olhos fechados. A cor entrega o tempero.','Close your eyes for a taste. The color gives the seasoning away.'],
    ['Prova antes de molhar o pão. Preciso saber se dá pra sentir a erva.','Taste it before you dip the bread in. Can you pick out the herb?'],
    ['Pra você eu sirvo do fundo. É onde a pimenta se esconde.','You get a taste from the bottom. That’s where the pepper hides.'],
    ['Provar o caldo','Taste the broth'],['Você espirra. Gruta anota “meia pitada” na receita.','You sneeze. Gruta writes “half a pinch” on the recipe.']);
  add('lanternas','maelor',51,[20,24],['Noite das lanternas','Lantern night'],
    ['Nó de marinheiro até em lanterna de papel. Segura a alça?','A sailor’s knot even on a paper lantern. Hold the handle?'],
    ['Esse barbante veio num embrulho de pão. Dá pra fazer uma alça.','This twine came wrapped around a loaf. Enough for a handle.'],
    ['Hoje eu quero as duas mãos livres pra aplaudir. Me ajuda com a alça?','I want both hands free to clap tonight. Help me with the handle?'],
    ['Segurar a alça','Hold the handle'],['Maelor prende a lanterna ao cinto e bate palmas só pra testar.','Maelor ties the lantern to his belt and claps just to try it out.']);

  add('fundacao','mara',68,[10,18],['Fundação de Cindar’s Hope','Founding of Cindar’s Hope'],
    ['O nome da cidade cabe inteiro neste selo. Consegue ler?','The whole town name fits on this seal. Can you read it?'],
    ['A farinha entrou nos sulcos do selo. Agora dá pra ler cada letra.','Flour got into the grooves of the seal. Now every letter stands out.'],
    ['Toda vez que leio o nome em voz alta, alguém repete. Quer ver?','Every time I read the name aloud, someone echoes it. Want to try?'],
    ['Ler o nome da cidade','Read the town name aloud'],['Mara repete “Cindar’s Hope” e fecha o livro com cuidado.','Mara echoes “Cindar’s Hope” and gently closes the book.']);
  add('artesaos','mirela',72,[10,18],['Feira dos artesãos','Craft fair'],
    ['Essa costura aguenta um puxão. Pode testar.','This seam can take a good tug. Go ahead.'],
    ['Uma sacola pra seis pães. Segura a alça que eu puxo o fundo.','A bag for six loaves. Hold the handle while I pull on the bottom.'],
    ['Quem olha só o bordado perde a melhor parte. Puxa a alça.','If you only look at the embroidery, you miss the best part. Pull the handle.'],
    ['Testar a costura','Test the seam'],['A alça aguenta. Mirela vira a sacola para mostrar o ponto duplo.','The handle holds. Mirela turns the bag inside out to show the double stitching.']);
  add('banquete','orlan',81,[18,22],['Banquete da comunidade','Community feast'],
    ['Conto os lugares pelos pratos. As cadeiras vivem mudando de mesa.','I count places by the plates. Chairs keep switching tables.'],
    ['Tem pão pra todo mundo. Agora me ajuda a contar os pratos.','Enough bread for everyone. Help me count the plates now.'],
    ['Você conta os pratos e eu conto quem sempre chega de surpresa.','You count the plates. I’ll count our regular surprise guests.'],
    ['Contar os pratos','Count the plates'],['Orlan acrescenta dois pratos e pisca para você.','Orlan adds two plates and gives you a wink.']);
  add('ecos','hund',84,[18,22],['Noite dos ecos','Night of echoes'],
    ['Na ronda eu reconheço cada passo. Bate o pé pra eu ouvir o seu.','On patrol I know every footfall. Stamp your foot so I can hear yours.'],
    ['Até o forno sossegou. Agora dá pra ouvir seu passo voltar.','Even the oven’s quiet. Now we can hear your footstep echo.'],
    ['Aposto que reconheço seu passo só pelo eco. Vou fechar os olhos.','Bet I know your step by the echo alone. I’ll close my eyes.'],
    ['Bater o pé','Stamp your foot'],['Hund imita seu passo e espera os dois ecos se apagarem.','Hund copies your step and waits for both echoes to fade.']);

  add('neve','dagna',88,[10,18],['Festival da neve','Snow festival'],
    ['Trouxe uma pedra escura pra ver os flocos. Inclina um pouco.','I brought a dark stone to see the flakes on. Tilt it a little.'],
    ['Perto do forno só vi gotas. Aqui dá pra ver as pontas dos flocos.','All I saw by the oven was drops. Here you can see the tips of the flakes.'],
    ['Eu conto as pontas. Você procura um floco com um braço quebrado.','I’ll count the points. Look for a flake with a broken arm.'],
    ['Inclinar a pedra','Tilt the stone'],['Dagna desenha um floco de cinco braços antes que ele derreta.','Dagna sketches a five-armed snowflake before it melts.']);
  add('gelo','sael',93,[10,18],['Pesca no gelo','Ice fishing'],
    ['Com luva grossa é difícil sentir a fisgada. Segura a linha.','Hard to feel a bite through thick gloves. Hold the line.'],
    ['Guardei o guizo do cesto de pão. Vê se ele toca quando você puxa.','I saved the little bell from the bread basket. See if it rings when you tug.'],
    ['Meu ouvido anda melhor que meus dedos no frio. Testa o guizo pra mim?','My ears work better than my fingers in the cold. Test the bell for me?'],
    ['Puxar a linha','Tug the line'],['O guizo toca de leve. Sael aperta o nó com os dentes.','The bell gives a soft chime. Sael tightens the knot with his teeth.']);
  add('amigo','renko',104,[10,18],['Amigo secreto','Secret gift exchange'],
    ['Conhecem meu papel de embrulho. E se a gente virar do avesso?','Everyone knows my wrapping paper. What if we turn it inside out?'],
    ['Se a marca da padaria ficar pra fora, vão achar que é pão.','If the bakery stamp shows, they’ll think it’s bread.'],
    ['Você sabe guardar segredo. Esconde a marca na dobra?','You can keep a secret. Hide the stamp in the fold?'],
    ['Dobrar o embrulho','Fold the wrapping paper'],['Renko esconde a marca e quase assina o pacote.','Renko hides the stamp and nearly signs the parcel.']);
  add('ceia','nimble',108,[18,22],['Ceia das famílias','Family supper'],
    ['Dá pra sentar mais um se o banco parar de balançar. Segura aqui.','Room for one more if we can stop this bench rocking. Hold it here.'],
    ['O pão já chegou e eu ainda medindo o pé do banco. Dá uma mão?','The bread’s here and I’m still measuring the bench leg. Lend a hand?'],
    ['Esse banco é pra quem chega sem avisar. Vamos testar juntos?','This bench is for folks who drop in unannounced. Shall we test it together?'],
    ['Firmar o banco','Steady the bench'],['Nimble encaixa um calço e se senta ao seu lado.','Nimble slips a shim under the leg and sits down beside you.']);

  globalThis.DatasSociais=dates;
  if(typeof module!=='undefined')module.exports=dates;
})();
