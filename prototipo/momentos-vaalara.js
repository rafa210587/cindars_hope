// Cada par traz português e inglês. As três falas seguem as fases de EncontrosMoradores.
(() => {
  'use strict';
  const moments=[];
  function add(id,npc,kind,when,title,before,oven,discovery,visit,result){
    moments.push({id:'momento_'+id,npc:'npc_'+npc,kind,when,title,lines:[before,oven,discovery],visit,result});
  }

  add('trigo','sylveth','festival','festival_plantio',['Trigo de Thandra','Thandra’s wheat'],
    ['Sente o peso? Os grãos mais cheios vão para a terra.','Feel the weight? The plumpest grains go in the ground.'],
    ['Mella já tem farinha para a fornada. Aqui ficou o trigo de Thandra.','Mella has enough flour for her batch. This is Thandra’s wheat.'],
    ['Aprendi a guardar sementes em duas casas. Se uma alagar…','I keep seed in two houses now. In case one floods…'],
    ['Separar o trigo','Sort the wheat'],['Sylveth divide os grãos em dois saquinhos.','Sylveth splits the grain between two little bags.']);
  add('desvio','zrix','festival','festival_caravana',['A curva da carroça','The wagon bend'],
    ['Meu polegar passa nessa curva. Uma carroça, duvido.','My thumb fits round this bend. A wagon? I doubt it.'],
    ['O pão chega quente se o eixo chegar inteiro.','The bread will get here warm if the axle holds.'],
    ['A água levou o atalho. Vamos pôr a volta no mapa também?','The shortcut washed away. Shall we mark the way back too?'],
    ['Traçar o desvio','Trace the detour'],['Zrix usa duas moedas como rodas para testar a curva.','Zrix tests the bend using two coins for wheels.']);
  add('coro','liora','festival','festival_luas',['Cantiga para Alihana','A song for Alihana'],
    ['Eu canto para Alihana. Você faz o rio? Basta um hummm.','I’ll sing to Alihana. Will you be the river? Just hum.'],
    ['Ouvi esse baixo perto do forno. Consegue sustentar a nota?','I heard that bass line by the oven. Can you hold the note?'],
    ['Se eu perder o verso, continua. Eu te acho pelo som.','If I lose the words, keep going. I’ll find you by ear.'],
    ['Acompanhar Liora','Hum along'],['Liora volta ao refrão no mesmo fôlego que você.','You and Liora breathe in together for the chorus.']);
  add('fila','alaric','festival','festival_torneio',['Último da fila','Last in line'],
    ['Aquele ali já entrou três vezes. Reconheço o chapéu.','That one’s entered three times. I know that hat.'],
    ['Quem ficou no forno ainda tem vez. Me guarda o fim da fila?','The bakers still get a turn. Mind the end of the line?'],
    ['Hoje vou chamar cada um pelo nome. Confere a lista comigo?','I’m calling everyone by name today. Check the list with me?'],
    ['Conferir a fila','Check the line'],['Alaric acha uma vaga para o turno da noite.','Alaric finds a slot for the night shift.']);
  add('palha','sylveth','festival','festival_colheita',['Trança de palha','Corn husk braid'],
    ['Três tiras para a trança. O laço é por sua conta.','Three strips for the braid. The bow is up to you.'],
    ['A boneca vai para a janela da padaria. Faz um laço bonito?','This doll is for the bakery window. Can you tie a pretty bow?'],
    ['Minha primeira boneca também tinha um braço curto. E daí?','My first doll had one short arm too. So what?'],
    ['Amarrar a palha','Tie the husks'],['Sylveth ensina a boneca a acenar com o braço curto.','Sylveth makes the doll wave its short arm.']);
  // O passeio até o tubo na maré baixa pertence à campanha.
  add('mare','maelor','festival','festival_veus',['Sal na manga','Salt on a sleeve'],
    ['Tem um tubo perto da água. Daqui dá para ouvir a maré nele.','There’s a pipe down by the water. Hear the tide in it?'],
    ['Até com o forno roncando eu ouço aquele tubo. E você?','I can hear that pipe over the roar of the oven. Can you?'],
    ['Hoje o tubo pode esperar. Já te contei do doce que Pip indicou?','The pipe can wait today. Did I tell you about the sweet Pip recommended?'],
    ['Ficar com Maelor','Stay with Maelor'],['A maré vira. Maelor sacode o sal da manga.','The tide turns. Maelor brushes salt off his sleeve.']);
  add('pavio','tibbet','festival','festival_vigilia',['Velas sem visita','Candles without visitors'],
    ['Sobrou um banco inteiro de velas sem visita. Senta comigo?','A whole bench of candles with no visitors. Sit with me?'],
    ['Trouxe um pão para a vigília. Tem banco de sobra.','I brought bread for the vigil. Plenty of room on the bench.'],
    ['Esta fica apagada. Pode fazer companhia a ela também?','This one stays unlit. Will you keep it company too?'],
    ['Dividir o banco','Share the bench'],['Tibbet encosta o ombro no seu e descansa.','Tibbet rests his shoulder against yours.']);
  add('lacos','pip','festival','festival_ano_novo',['Laços de ano novo','New Year bows'],
    ['Se eu segurar o nó, quem entrega o pacote?','If I hold the knot, who delivers the parcel?'],
    ['Esse cheira a bolo. Vou dar dois nós, por garantia.','This one smells like cake. Better tie it twice.'],
    ['Li o nome três vezes. Agora só falta o nó.','I read the name three times. Just the knot left.'],
    ['Segurar a fita','Hold the ribbon'],['Pip faz um laço maior que o pacote.','Pip ties a bow bigger than the parcel.']);

  add('ninho','eiran','season',0,['O primeiro ninho','The first nest'],
    ['Pelo de inverno dá um ninho macio. Quer ver?','Winter fur makes a soft nest. Want to see?'],
    ['Até o gato da padaria doou pelo. Dormindo.','Even the bakery cat donated fur. In his sleep.'],
    ['Deixa o pelo longe da água. O vento leva até o galho.','Keep the fur clear of the water. The wind will carry it up.'],
    ['Soltar um tufo','Release a tuft'],['Um passarinho pega o tufo no ar. Eiran sorri.','A bird catches it in midair. Eiran smiles.']);
  add('seca','sael','season',1,['A marca da seca','The low water mark'],
    ['O lago perdeu um dedo. Encosta o seu na tábua.','The lake’s down a finger. Put yours against the board.'],
    ['Já vieram buscar água para a massa. Mede comigo antes que voltem?','They came for water to make dough. Help me measure before they come back?'],
    ['Guardei os riscos antigos. Olha o intervalo entre eles.','I kept the old marks. Look at the gaps between them.'],
    ['Marcar o nível do lago','Mark the lake level'],['Sael grava a data ao lado do risco.','Sael carves the date beside the mark.']);
  add('caldo','gruta','season',2,['A primeira colher','The first spoonful'],
    ['Abóbora de outono engana. Prova antes de eu salgar.','Autumn squash can fool you. Taste it before I add salt.'],
    ['Pão quente pede caldo grosso. A colher fica de pé?','Hot bread calls for thick soup. Will the spoon stand up?'],
    ['A tampa anda fazendo música sozinha. E o caldo, como anda?','The lid makes music all by itself these days. How’s the soup?'],
    ['Provar o caldo','Taste the soup'],['Gruta prova também e guarda o sal.','Gruta takes a sip and puts the salt away.']);
  add('tabua','nimble','season',3,['A mesma tábua','The same board'],
    ['Todo inverno eu serro essa tábua. Todo santo inverno.','Every winter I saw this board. Every single winter.'],
    ['Já dava para aquecer um forno com as aparas dessa tábua.','The shavings from this board could heat an oven by now.'],
    ['Guardei o molde do inverno passado. Compara as pontas.','I kept last winter’s template. Compare the ends.'],
    ['Firmar a régua','Hold the ruler steady'],['Nimble marca o corte e suspira. Mais dois dedos.','Nimble marks the cut and sighs. Two more fingers.']);

  add('margem','maelor','moon','alihana',['Na margem da Fonte','At the Fountain’s edge'],
    ['Sob Alihana, conta primeiro as pessoas. Depois as luas.','Under Alihana, count the people first. Then the moons.'],
    ['Vejo a fumaça do forno na Fonte. E nós dois?','I see oven smoke in the Fountain. What about us?'],
    ['Voz viaja longe. Alihana só mostra quem está na margem.','Voices travel far. Alihana only shows who’s at the water’s edge.'],
    ['Conferir os reflexos','Check the reflections'],['Maelor ergue dois dedos. A água também.','Maelor raises two fingers. So does the water.']);
  add('sonho','liora','moon','alihana',['A rua do sonho','The street in the dream'],
    ['Sonhei com uma rua tão quieta que ouvi o luar.','I dreamt of a street so quiet I could hear moonlight.'],
    ['No sonho a rua cheirava a pão. Acordei cantando.','In my dream the street smelled of bread. I woke up singing.'],
    ['Sonhei com a rua outra vez. Desta vez escolhi a saída.','I dreamt of that street again. This time I chose the way out.'],
    ['Ouvir o sonho','Hear the dream'],['Liora desenha a rua na sua palma com o dedo.','Liora traces the street on your palm.']);
  add('arco','thalindra','moon','senya',['Vozes trocadas','Swapped voices'],
    ['Alguém na praça espirrou com a minha voz. Eu estou ótima.','Someone in the square just sneezed in my voice. I feel fine.'],
    ['Escuta. Parece o sino, mas a Gruta jura que é a tampa da panela dela.','Listen. Sounds like the bell, but Gruta swears it’s her pot lid.'],
    ['Com Senya cheia, anoto quem falou antes de ouvir o Arco.','Under a full Senya I record who spoke before listening to the Arch.'],
    ['Comparar os sons','Compare the sounds'],['Thalindra abre uma coluna para sons de cozinha.','Thalindra adds a column for kitchen sounds.']);
  add('tumulto','hund','moon','senya',['Por baixo da festa','Beneath the revelry'],
    ['Espera a praça tomar fôlego. Escuta o que vem de baixo?','Wait for the square to catch its breath. Hear that down below?'],
    ['Entre o forno e a festa, quase perdi o som dos passos.','Between the oven and the music, I nearly missed the footsteps.'],
    ['Senya agita os servos na caverna. Os passos vêm aos bandos.','Senya stirs the thralls in the cave. The footsteps come in waves.'],
    ['Escutar com Hund','Listen with Hund'],['Os músicos param. Um compasso pesado continua.','The musicians stop. A heavy beat goes on.']);
  add('lamparina','yael','moon','nyx',['A caneca de barro','The clay mug'],
    ['Minha mãe cobria a lamparina assim. Me dá um instante?','Mother covered the lamp like this. Give me a moment?'],
    ['Deixei pão para quem chegar tarde. Agora vou rezar.','I left bread for late arrivals. Time for my prayer.'],
    ['Ainda peço a Nyx umas horas de sossego para quem chega.','I still ask Nyx for a few hours of peace for travelers.'],
    ['Guardar silêncio','Keep quiet'],['Yael termina a oração e levanta a caneca.','Yael finishes her prayer and lifts the mug.']);
  add('turno','tibbet','moon','nyx',['Um turno a dois','A watch for two'],
    ['Nas noites de Nyx eu fico de vigia. Quer ficar um pouco?','I keep watch on nights of Nyx. Will you stay a while?'],
    ['O forno ainda está aceso. Dá para ver daqui da vigia.','The oven’s still lit. I can see it from my watch.'],
    ['Hoje me basta que alguém fique acordado comigo.','Tonight it’s enough to have someone stay awake with me.'],
    ['Velar com Tibbet','Keep watch with Tibbet'],['Tibbet divide a manta com você.','Tibbet shares his blanket with you.']);
  add('mangas','maelor','moon','nyx',['Mangas molhadas','Wet sleeves'],
    ['Sonho de lua negra? Conta só o que viu.','A dark moon dream? Just tell me what you saw.'],
    ['Nem o calor do forno espanta certos sonhos. Como foi o seu?','Some dreams linger even by a hot oven. What was yours like?'],
    ['Se a voz te confunde, começa pelas mãos.','If the voice confuses you, start with the hands.'],
    ['Descrever a mulher do sonho','Describe the woman in the dream'],['Você fala das mangas molhadas. Maelor espera o resto.','You mention the wet sleeves. Maelor waits for the rest.']);
  add('sombras','maelor','moon','convergencia',['A conta das luas','Counting moons'],
    ['Conta lá em cima. Agora conta na água.','Count up there. Now count in the water.'],
    ['Desconta a luz do forno. Quantas luas sobraram?','Leave out the oven light. How many moons are left?'],
    ['Hoje você faz a conta. Eu seguro a caneca.','You do the counting today. I’ll hold the mug.'],
    ['Contar as luas','Count the moons'],['Maelor aponta a terceira lua na água.','Maelor points to the third moon in the water.']);

  add('barraca','savra','rain',null,['Acampamento na sala','Camping indoors'],
    ['Se chover dentro da barraca, eu armei errado.','If it rains inside the tent, I put it up wrong.'],
    ['Uma barraca na sala e pão quentinho. Falta prender a lona.','A tent in the sitting room and warm bread. Just need to tie the canvas.'],
    ['Aqui dentro dá para ouvir a chuva sem olhar para a porta.','In here we can listen to the rain without watching the door.'],
    ['Prender a lona','Tie the canvas'],['Savra abre uma janelinha na barraca.','Savra opens a tiny window in the tent.']);
  add('escoras','gurd','rain',null,['Escoras na chuva','Braces in the rain'],
    ['Chuva solta a terra. Vou conferir as escoras.','Rain loosens the soil. Time to check the braces.'],
    ['A lenha do forno está seca. Agora vamos ver as escoras.','The firewood’s dry. Let’s check the braces now.'],
    ['Se a marca mudar de lugar, a escora cedeu. Olha comigo.','If the mark moves, the brace has slipped. Watch with me.'],
    ['Conferir as marcas','Check the marks'],['Nenhuma marca se mexe. Gurd solta o ar.','The marks stay put. Gurd breathes out.']);
  add('canos','yael','late',null,['Depois da meia-noite','After midnight'],
    ['A esta hora o mercado sossega. Aí começam as pancadas.','The market goes quiet about now. Then the knocking starts.'],
    ['Fecharam o forno. Ainda ouço pancadas nos canos da banca.','The oven’s shut down. I still hear knocking in the pipes by my stall.'],
    ['Hoje vou contar as pancadas. Você conta as pausas?','I’ll count the knocks tonight. Will you count the pauses?'],
    ['Escutar os canos','Listen to the pipes'],['Yael anota o ritmo no verso de um recibo.','Yael notes the rhythm on the back of a receipt.']);

  globalThis.MomentosVaalara=moments;
  if(typeof module!=='undefined')module.exports=moments;
})();
