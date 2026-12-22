// Convites pessoais em ordem de calendário. Falas de chegada, pós-Água e fase tardia.
(()=>{
  'use strict';
  const invites={
    npc_pip:{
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
