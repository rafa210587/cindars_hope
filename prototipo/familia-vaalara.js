// Histórias da casa. Cada linha traz o voto, uma pergunta cotidiana,
// duas respostas do casal e o costume que a criança aprende.
(()=>{
  'use strict';
  const S=globalThis.DimensoesSociais||require('./dimensoes-sociais.js');
  const customs={
    liora:[
      ['Quero cantar contigo.','I want to sing with you.'],
      ['Terminei a canção de ninar. Quer ouvir? Prometo que o peixe não canta.','I finished the lullaby. Want to hear it? I promise the fish won’t sing.'],
      ['Eu faço o peixe.','I’ll be the fish.'],['Você abre e fecha a boca. Liora perde a rima de tanto rir.','You mouth the words. Liora laughs so hard she loses the rhyme.'],
      ['Bis, com a colher.','Encore, with the spoon.'],['Duas batidas. Ela canta outra vez, agora com uma voz fininha de peixe.','Two taps. She sings it again in a tiny fish voice.'],
      ['A colher bate duas vezes na mesa. “Bis!” Liora se curva até encostar o nariz no mingau.','A spoon taps twice on the table. “Encore!” Liora bows until her nose touches the porridge.']],
    alaric:[
      ['Quero voltar pra você depois de cada ronda.','I want to come home to you after every patrol.'],
      ['Sumiu a torta. O urso de pano acusa o cachorro. Exijo um defensor.','The pie is gone. The teddy bear accuses the dog. I demand a lawyer.'],
      ['Interrogar o urso','Question the bear'],['Alaric tira uma migalha da pata de pano. “Retiro a acusação.”','Alaric picks a crumb off the cloth paw. “I withdraw the charge.”'],
      ['Revistar o guarda','Search the guard'],['Ele abre o embrulho no bolso. “Essa é sua. Você também chegou tarde.”','He opens the parcel in his pocket. “That’s yours. You came home late too.”'],
      ['“A do papai é a grande.” Alaric volta da ronda e encontra uma fatia embrulhada em três guardanapos.','“The big one is Dad’s.” Alaric comes home to a slice wrapped in three napkins.']],
    savra:[
      ['Quero uma casa onde caiba o céu. E você.','I want a house with room for the sky. And you.'],
      ['Eu prometi um acampamento. Escuta essa chuva… Será que a barraca cabe na sala?','I promised a camping trip. Hear that rain? Think the tent fits in the front room?'],
      ['Afastar a mesa','Move the table'],['Naquela noite, Savra estica um lençol entre as cadeiras. Pela janela ainda dá pra ver uma lua.','That night Savra stretches a sheet between chairs. One moon still peeks through the window.'],
      ['Acampar na varanda','Camp on the porch'],['“Na primeira gota no meu nariz, você me ajuda a puxar a barraca pra dentro!”','“First drop on my nose and you’re helping me drag that tent inside!”'],
      ['“Achei a chuva!” Um nariz pequeno se enfia no livro de Savra, bem onde ela secou as folhas.','“I found the rain!” A little nose burrows into Savra’s book where she pressed the leaves.']],
    thalindra:[
      ['Posso escrever nossos votos? Quero guardar a sua letra junto da minha.','May I write down our vows? I want your handwriting next to mine.'],
      ['Escrevi que você falou comigo primeiro. Vai contestar a ata?','I wrote that you spoke to me first. Any objections?'],
      ['Foi você.','It was you.'],['Thalindra traça uma linha no meio da página. “Então escreva a sua versão.”','Thalindra draws a line down the page. “Write your version, then.”'],
      ['Assinar com um beijo','Sign with a kiss'],['“Assinatura ilegível.” Ela oferece a outra face pra segunda via.','“Illegible signature.” She offers the other cheek for a duplicate.'],
      ['“Foi lua”, insiste Thalindra. Você ouviu “rua”. A criança puxa o caderno. “Conta as duas!”','“It was moon,” insists Thalindra. You heard “spoon”. The child tugs at the notebook. “Tell both!”']],
    maelor:[
      ['Fico até o café. E amanhã também, se quiser.','I’ll stay for breakfast. And tomorrow too, if you like.'],
      ['As flores abrem todas de uma vez? Acorda comigo pra ver?','Do the flowers all open at once? Will you wake up with me to see?'],
      ['Trazer o cobertor','Bring the blanket'],['Maelor envolve vocês dois. O primeiro botão abre enquanto ele boceja.','Maelor wraps you both up. The first bud opens while he yawns.'],
      ['Levar o café lá fora','Take breakfast outside'],['Ele perde a hora olhando uma flor. Pela primeira vez, o café esfria por isso.','He loses track of time watching one flower. For once, that’s why the coffee goes cold.'],
      ['Maelor risca a altura na ombreira, ao lado da marca da água. “Uma história de Cindar?” “Não. A de ontem!”','Maelor marks a height beside the waterline on the doorframe. “A story about Cindar?” “No. Yesterday’s!”']],
    sylveth:[
      ['Quero plantar alguma coisa com você todo ano.','Let’s plant something together every year.'],
      ['Sobrou um cantinho na horta. Flor ou tempero?','One spot left in the garden. Flowers or herbs?'],
      ['Flor pra mesa','Flowers for the table'],['Sylveth põe a primeira flor atrás da sua orelha. “Melhor aqui.”','Sylveth tucks the first bloom behind your ear. “Better here.”'],
      ['Tempero pra sopa','Herbs for soup'],['Ela prova a sopa três vezes. Na quarta traz duas tigelas.','She tastes the soup three times. On the fourth she brings two bowls.'],
      ['Um dedinho abre um sulco torto. Sylveth acompanha a curva com as sementes.','A little finger draws a crooked furrow. Sylveth follows the curve with seeds.']],
    ozzra:[
      ['Prometo etiquetar os vidros. Até o de geleia.','I promise to label the jars. Even the jam.'],
      ['Primeira geleia sem fumaça! Como vamos chamar?','First jam without smoke! What do we call it?'],
      ['Experimento sete','Experiment seven'],['Ozzra lambe a colher. “Seis. O que explodiu não conta.”','Ozzra licks the spoon. “Six. The one that exploded doesn’t count.”'],
      ['Café da manhã','Breakfast'],['“Nome curto. Cabe na tampa.” Ela desenha dois pães de mãos dadas.','“Short. Fits the lid.” She draws two loaves holding hands.'],
      ['“Controle de qualidade!” Ozzra entrega a torrada menor e recebe um polegar sujo de geleia.','“Quality control!” Ozzra hands over a tiny toast and gets a jammy thumbs-up.']],
    zrix:[
      ['Finalmente tenho onde terminar meus mapas.','I finally know where my maps end.'],
      ['Quanto dá da cama até o pão quente? Preciso da distância exata.','How far from bed to warm bread? I need an exact distance.'],
      ['Medir em passos','Measure in steps'],['Zrix anota sete. Você conta oito. Ele confessa que pulou a tábua que range.','Zrix writes seven. You count eight. He admits he skipped the creaky board.'],
      ['Seguir o cheiro','Follow the scent'],['Zrix desenha uma espiral até o forno. “Rota mais gostosa.”','Zrix draws a spiral to the oven. “Tastiest route.”'],
      ['A criança desenha um X debaixo da mesa. Zrix se abaixa e encontra dois biscoitos e um convite.','The child draws an X under the table. Zrix ducks down to find two biscuits and an invitation.']],
    yael:[
      ['Deixo a luz acesa pra você. Mesmo quando eu chegar depois.','I’ll leave a light for you. Even when I come home later.'],
      ['Quando eu fechar a banca, vai ser tarde pra jantar ou cedo pro café?','When I close up, will it be late for supper or early for breakfast?'],
      ['Jantar à luz de vela','Candlelit supper'],['Yael apaga a vela. “Olha pela janela.” A mesa fica toda prateada.','Yael blows out the candle. “Look outside.” The table turns silver.'],
      ['Café de madrugada','Breakfast before dawn'],['Yael põe as canecas no peitoril. A cidade acorda uma janela de cada vez.','Yael sets the mugs on the sill. The town wakes up one window at a time.'],
      ['Uma estrela de papel espera na janela. Yael deixa uma lua ao lado antes de ir dormir.','A paper star waits at the window. Yael leaves a moon beside it before going to bed.']],
    dagna:[
      ['Essa pedra cabe na palma. Quer guardar a outra metade?','This stone fits in my palm. Will you keep the other half?'],
      ['Trouxe uma pedra lisa. Peso de porta ou peça de jogo?','I brought a smooth stone. Doorstop or game piece?'],
      ['Segurar a porta','Hold the door'],['Dagna deixa a porta aberta e puxa duas cadeiras pro sol.','Dagna props the door open and pulls two chairs into the sun.'],
      ['Uma partida','One game'],['Dagna risca o tabuleiro. Três partidas depois, a sopa esfriou.','Dagna sketches the board. Three games later, the soup is cold.'],
      ['“Essa parece um pato!” Dagna vira a pedra. “De perfil, dois.”','“This one looks like a duck!” Dagna turns the stone. “Two, in profile.”']],
    eiran:[
      ['Quero dividir as manhãs com você. Até as que começam com o galo.','I want to share mornings with you. Even the ones that start with the rooster.'],
      ['O galo cantou antes da hora. Quem vai conversar com ele?','The rooster crowed early. Who’s going to have a word with him?'],
      ['Eu vou.','I will.'],['Eiran espia da porta. “Você acabou de aceitar uma reunião amanhã mais cedo.”','Eiran peeks out. “You just agreed to an earlier meeting tomorrow.”'],
      ['Cantar de volta','Crow back'],['Eiran responde em falsete. O galo perde o interesse.','Eiran answers in falsetto. The rooster loses interest.'],
      ['Dois pintinhos seguem a criança pela cozinha. Eiran pergunta quem ensinou quem a andar.','Two chicks follow the child through the kitchen. Eiran asks who taught whom to walk.']],
    nymiriano:[
      ['Eu conheço o silêncio. Quero conhecer os sons da sua casa.','I know silence. I want to know the sounds of your home.'],
      ['Tem um som aqui que eu ainda não sei nomear. Ouve?','There’s a sound here I can’t name yet. Hear it?'],
      ['É a chaleira.','It’s the kettle.'],['Nymirian tira a chaleira do fogo e espera. “Outra vez?”','Nymirian lifts the kettle off the stove and waits. “Again?”'],
      ['É o assoalho.','It’s the floor.'],['Ele encontra a tábua certa. Vocês tiram três notas dela.','He finds the right board. You get three notes out of it.'],
      ['A criança pede silêncio e imita a chaleira. Nymirian aplaude só com a ponta dos dedos.','The child calls for silence and imitates the kettle. Nymirian claps with just his fingertips.']]
  };
  const scenes={},ids=Object.keys(customs).map(k=>'npc_'+k);
  const vows=id=>id==='npc_liora'?'vows':'wedding_'+id;
  const married=(v,id)=>!!v.stories?.[vows(id)];
  const parents=(v,n)=>ids.find(id=>['rock','sing'].includes(v.stories?.['welcome'+n+'_'+id]?.answer));
  const child=(v,n)=>v.stories?.['welcome'+n+'_'+parents(v,n)];
  const grown=(s,n)=>s.day-child(s.village,n)?.day>=28;
  const crisis=v=>v.quests.mq_act4_02_the_jailer?.done&&!v.quests.mq_act4_03_vel_karaum?.done;
  const together=v=>ids.filter(id=>married(v,id)&&!S.absent(v,id));
  const canWed=(v,id)=>together(v).every(other=>other===id||v.stories?.['share_'+other]?.answer==='yes');
  for(const id of ids){
    const [vow,ask,a,first,b,second,kid]=customs[id.slice(4)];
    function add(key,title,prompt,choices){scenes[key+'_'+id]=[id,title,prompt,choices];}
    if(id!=='npc_liora')add('wedding',['Trocar votos','Exchange vows'],vow,{
      home:[['Só nós, em casa','Just us, at home'],['“Sim.” Vocês trocam votos na soleira e entram de mãos dadas.','“Yes.” You exchange vows on the doorstep and walk in hand in hand.']],
      town:[['Com os amigos na praça','With friends in the square'],['“Sim!” A roda se abre na praça. Alguém erra o passo e vocês inventam uma dança.','“Yes!” The circle opens in the square. Someone misses a step and you invent a dance.']]
    });
    add('share',['Conversar sobre outro casamento','Discuss another marriage'],['Quero continuar tendo uma noite só nossa. Podemos combinar isso antes de dividir a casa?','I still want an evening just for us. Can we agree to that before sharing our home?'],{
      yes:[['Reservar nossa noite','Keep our evening'],['“Então sim. Quero que a gente escolha isso junto.”','“Then yes. I want us to choose this together.”']]
    });
    add('habit',['Um momento a dois','A moment together'],ask,{a:[a,first],b:[b,second]});
    add('album',['Guardar uma lembrança','Keep a memory'],['Qual lembrança vai na primeira página do nosso caderno?','What goes on the first page of our book?'],{
      wedding:[['O dia dos votos','Our wedding day'],['Você dita os votos de memória. Falta uma palavra. Duas mãos escrevem a mesma coisa.','You recite your vows. One word is missing. Two hands write the same thing.']],
      habit:[['Nossa pequena tradição','Our little tradition'],['Vocês tentam desenhar a cena. O desenho fica tão ruim que ganha a página inteira.','You try to draw the scene. The drawing is so bad you give it the whole page.']]
    });
    for(const n of [1,2]){
      add('plan'+n,n===1?['Conversar sobre filhos','Talk about children']:['Aumentar a família','Grow the family'],
        n===1?['Eu gostaria de adotar, se você também quiser. Como imagina a nossa casa?','I’d like to adopt, if you would too. How do you picture our home?']:
          ['Tem lugar pra mais uma criança à nossa mesa. Quer conversar sobre outra adoção?','There’s room at our table for another child. Shall we talk about adopting again?'],{
          yes:[['Preparar a adoção','Prepare to adopt'],['Vamos arrumar o berço. Daqui a sete dias a gente conversa de novo, sem pressa.','Let’s get the cradle ready. We can talk again in seven days. No rush.']],
          no:[['Nossa família já está completa.','Our family is complete.'],['“Então fica como está.” A mão encontra a sua por baixo da mesa.','“Then we’ll keep it as it is.” A hand finds yours under the table.']]
        });
      add('welcome'+n,['Voltar a falar da adoção','Revisit adoption'],['O berço tá pronto. Ainda queremos dar esse passo?','The cradle is ready. Do we still want to take this step?'],{
        rock:[['Sim. Eu embalo.','Yes. I’ll rock the baby.'],['No dia da chegada, o bebê agarra seu dedo. Você acaba adormecendo primeiro.','On arrival day the baby grasps your finger. You fall asleep first.']],
        sing:[['Sim. Vamos cantar.','Yes. Let’s sing.'],['Na primeira noite em casa, o bebê abre os olhos toda vez que vocês param de cantar.','On the first night at home the baby opens sleepy eyes whenever you stop singing.']],
        no:[['Prefiro encerrar os preparativos.','I’d like to stop preparing.'],['“Tudo bem. Que bom que me contou.” Vocês guardam o berço juntos.','“It’s okay. Thanks for telling me.” You put the cradle away together.']]
      });
      add('play'+n,['Uma história antes de dormir','A bedtime story'],kid,{
        again:[['Mais uma vez!','Once more!'],['A criança conta tudo de novo, fazendo a voz de cada um. Até a sua.','The child retells it all, doing everyone’s voices. Even yours.']],
        draw:[['Desenhar juntos','Draw together'],['De manhã há um retrato da família debaixo da porta. Todo mundo tem o mesmo sorriso.','In the morning a family portrait slips under the door. Everyone has the same smile.']]
      });
    }
  }
  for(const n of [1,2]){
    scenes['stamp'+n]=['npc_pip',['Uma entrega do tio Pip','A delivery from Uncle Pip'],
      ['Carta em branco, selo pago. Pra me escrever quando quiser. Preciso da assinatura de quem recebeu!','Blank letter, postage paid. Write whenever you like. I need the recipient’s signature!'],{
        foot:[['Carimbar um pezinho','Stamp a tiny footprint'],['Pip sopra a tinta. “Cinco dedos. Confere.”','Pip blows on the ink. “Five toes. Checks out.”']],
        hand:[['Marcar a mão','Make a handprint'],['Pip põe a mão ao lado da marca. “Vou guardar pra comparar depois.”','Pip holds a hand beside the print. “I’ll keep it to compare later.”']]
      }];
    scenes['mail'+n]=['npc_pip',['Gastar o selo','Use the stamp'],['Chegou carta pra mim? Posso abrir agora?','Mail for me? Can I open it now?'],{
      picture:[['Um desenho do tio','A drawing of Uncle Pip'],['“Olha o tamanho da mochila!” Pip pede uma moldura emprestada. Pra sempre.','“Look how big my bag is!” Pip asks to borrow a frame. Forever.']],
      lunch:[['Um convite pro almoço','An invitation to lunch'],['“Entrega urgente!” Pip atravessa a porta antes de você acabar de ler.','“Urgent delivery!” Pip is through the door before you finish reading.']]
    }];
  }
  function next(s,id){
    const v=s.village,h=v.stories||{};
    if(crisis(v)||S.absent(v,id))return;
    if(id==='npc_pip'){
      for(const n of [1,2]){
        if(!child(v,n))continue;
        if(!h['stamp'+n])return 'stamp'+n;
        if(grown(s,n)&&!h['mail'+n])return 'mail'+n;
      }
      return;
    }
    if(!ids.includes(id)||v.romance[id]?.stage!==3||S.block(v,id))return;
    if(id==='npc_nymiriano'&&!v.quests.mq_act3_05_fragment_of_life?.done)return;
    if(!married(v,id))return id!=='npc_liora'&&canWed(v,id)?vows(id):null;

    if(id==='npc_liora'&&!h.morning)return;
    if(!h['habit_'+id])return 'habit_'+id;
    if(!h['album_'+id])return 'album_'+id;
    for(const n of [1,2]){
      if(child(v,n)){
        if(!grown(s,n))return;
        if(!h['play'+n+'_'+id])return 'play'+n+'_'+id;
        continue;
      }
      const owner=ids.find(k=>h['plan'+n+'_'+k]);
      if(!owner)return 'plan'+n+'_'+id;
      const plan=h['plan'+n+'_'+owner];
      if(owner===id&&plan.answer==='yes'&&!h['welcome'+n+'_'+id]&&s.day>=plan.day+7)return 'welcome'+n+'_'+id;
      return;
    }
  }
  function consent(s,id){
    const v=s.village;
    if(!married(v,id)||v.stories['share_'+id]||crisis(v)||S.block(v,id))return;
    if(ids.some(k=>v.romance[k]?.stage===3&&!married(v,k)&&!S.absent(v,k)))return 'share_'+id;
  }
  function prompt(v,key){
    if(key==='habit_npc_savra'&&!['Chuva','Tempestade'].includes(v.weather))
      return ['Eu prometi um acampamento. Se chover na nossa noite, onde a gente arma a barraca?','I promised a camping trip. If it rains that night, where should we pitch the tent?'];
    if(key.startsWith('album_')){
      const id=scenes[key][0],habit=v.stories['habit_'+id],text=customs[id.slice(4)][habit.answer==='a'?3:5];
      return text.map((t,i)=>t+' '+scenes[key][2][i]);
    }
    if(key.startsWith('mail')){
      return v.stories['stamp'+key.at(-1)].answer==='foot'?
        ['Reconheci o pé no envelope. Tá maior! Posso abrir?','I knew that footprint on the envelope. It’s bigger! Can I open it?']:
        ['Essa mãozinha já alcança a caixa de correio? Posso abrir?','That little hand can reach the mailbox already? May I open it?'];
    }
  }
  function anniversary(s,id){
    const v=s.village,h=v.stories||{},r=h[vows(id)];
    if(!r||S.absent(v,id)||crisis(v)||s.day<=r.day||(s.day-r.day)%112)return;
    if(h['album_'+id]?.answer==='habit'){
      const habit=h['habit_'+id];
      return customs[id.slice(4)][habit.answer==='a'?2:4].map((t,i)=>i?
        'Our anniversary! Remember what you said? “'+t+'”':'Nosso aniversário! Lembra o que você disse? “'+t+'”');
    }
    if(id!=='npc_liora')return r.answer==='home'?
      ['Hoje eu te espero na soleira. Vamos entrar de mãos dadas outra vez?','I’ll wait on the doorstep today. Shall we walk in hand in hand again?']:
      ['Um ano a mais e ainda erro aquele passo. Dança comigo na praça?','Another year and I still miss that step. Dance with me in the square?'];
  }
  function valid(h){
    for(const id of ids){
      const w=h[vows(id)],a=h['habit_'+id],b=h['album_'+id];
      if(a&&(!w||a.day<=w.day)||b&&(!a||b.day<=a.day)||h['share_'+id]&&!w)return false;
    }
    for(const n of [1,2]){
      const baby=child({stories:h},n),stamp=h['stamp'+n],mail=h['mail'+n];
      if(stamp&&(!baby||stamp.day<baby.day)||mail&&(!stamp||mail.day<=stamp.day||mail.day<baby.day+28))return false;
      if(ids.filter(k=>h['plan'+n+'_'+k]).length>1)return false;
      for(const id of ids){
        const plan=h['plan'+n+'_'+id],arrival=h['welcome'+n+'_'+id],play=h['play'+n+'_'+id];
        if(plan&&(!h['album_'+id]||plan.day<=h['album_'+id].day||n===2&&!h['play1_'+id]))return false;
        if(arrival&&(plan?.answer!=='yes'||arrival.day<plan.day+7))return false;
        if(play&&(!baby||play.day<baby.day+28||!h['album_'+id]))return false;
      }
    }
    return true;
  }
  const tr=pair=>pair[globalThis.Idioma?.atual()==='en'?1:0];
  // Antes do conselho, a conversa é sobre a decisão da Câmara.
  // Depois, cada par lê a nova rotina da cidade a seu modo.
  const echoes={
    liora:{
      open:['Ouvi dois nomes da ata virarem refrão. Me ajuda a trocar a letra?','Two names from the minutes made it into a chorus. Help me change the words?'],
      sealed:['Enquanto Tovin bate de porta em porta, vou ensaiar baixinho. Senta perto.','While Tovin goes door to door I’ll rehearse softly. Sit close.'],
      protect:['A água na horta faz a segunda voz. Que tal você na terceira?','The garden stream sings harmony. Would you take the third part?'],
      seal:['Quando a praça cantou, procurei sua voz. Canta só pra mim agora?','When the square sang, I listened for you. Sing just for me now?'],
      use:['Pra ouvir minha música, pode me pedir aqui mesmo. Prefiro cantar olhando pra você.','Ask me here if you want to hear my music. I like to watch your face when I sing.']
    },
    alaric:{
      open:['Desde a leitura, faço a ronda sem chamar ninguém pelo nome. Me dá um assobio quando eu passar?','Since the reading I call no names on patrol. Whistle when I pass?'],
      sealed:['Tovin vai precisar de escolta nas visitas. Guarda um pedaço de torta pra mim?','Tovin will need an escort on his rounds. Save me some pie?'],
      protect:['Quando chegar nossa vez com a chave, me lembra de devolver. Já tenho seis no cinto.','When it’s our turn with the key, remind me to return it. I have six on my belt already.'],
      seal:['O Arco calou e ainda acordo na troca da guarda. Posso segurar sua mão até passar?','The Arch is quiet and I still wake at the changing of the guard. Can I hold your hand till it passes?'],
      use:['Se alguém insistir depois de você retirar a assinatura, me chama. Mesmo de folga, eu vou.','If anyone presses you after you withdraw your name, call me. I’ll come even off duty.']
    },
    savra:{
      open:['Depois da leitura, tem gente com vergonha de entrar na enfermaria. Vem tomar chá comigo na porta?','Some folks are shy of the infirmary after the reading. Have tea with me by the door?'],
      sealed:['Separei uma bolsa pra acompanhar as visitas de Tovin. Confere se pus meu almoço?','I packed a kit for Tovin’s visits. Check if I remembered my lunch?'],
      protect:['A hortelã pegou com a água da praça. Cheira minha manga. Trouxe um ramo pra você.','The mint took to the water from the square. Smell my sleeve. I brought you a sprig.'],
      seal:['Com o Arco quieto, dá pra ouvir a chuva na lona. Vamos dormir lá fora?','With the Arch quiet we can hear rain on canvas. Shall we sleep outside?'],
      use:['Antes de assinar uma escuta, dorme uma noite. Eu cubro seu turno se precisar.','Sleep on it before signing for a listening. I’ll cover your shift if you need me.']
    },
    thalindra:{
      open:['Li a ata de novo. Eu também teria cortado dois nomes. Posso te mostrar onde, sem ler em voz alta?','I reread the minutes. I’d have cut two names too. May I show you where without reading aloud?'],
      sealed:['Fiz um índice só das provas. Você vai rir. É a primeira vez que deixo tanta margem.','I indexed just the evidence. You’ll laugh. I’ve never left such wide margins.'],
      protect:['Anotei a escala da chave. Na mesma página, a data do nosso próximo passeio.','I copied the key rota. On the same page I wrote the date of our next walk.'],
      seal:['Vou guardar a canção da praça em duas letras. A minha e, se quiser, a sua.','I’ll keep the square’s song in two hands. Mine and, if you like, yours.'],
      use:['No livro das escutas, o risco que cancela uma assinatura vale tanto quanto ela. Testemunho o seu se quiser.','In the listening ledger a stroke cancelling a signature counts just as much. I’ll witness yours if you like.']
    },
    maelor:{
      open:['Depois da leitura deixei o café pronto pra quem perdeu o sono. Tem uma xícara sua.','After the reading I made coffee for the sleepless. One cup is yours.'],
      sealed:['Se Tovin vier cedo, me acorda. Quero abrir a porta junto com você.','If Tovin comes early, wake me. I want to answer the door with you.'],
      protect:['Fui ver a água chegar à horta antes de dormir. Amanhã vem ver comigo?','I watched the water reach the garden before bed. Come with me tomorrow?'],
      seal:['O silêncio do Arco me enganou. Achei que ainda era noite. Aí ouvi seu passo.','The hush of the Arch fooled me. I thought it was still night. Then I heard your step.'],
      use:['Vou esperar o regulador parar pra dormir. Fica pra mais um café?','I’ll wait for the regulator to stop before I sleep. Stay for one more coffee?']
    },
    sylveth:{
      open:['A ata correu a praça. Hoje eu queria arrancar mato com você sem falar de ninguém.','The minutes went round the square. I’d like to weed with you today without talking about anyone.'],
      sealed:['Tovin vai de casa em casa. Me ajuda a fazer uns maços de erva pra ele levar?','Tovin is going door to door. Help me tie some herbs for him to take?'],
      protect:['A primeira folha que abrir com a água da praça vai pra nossa sopa.','The first leaf to open with the water from the square goes in our soup.'],
      seal:['O Arco descansou. Vamos fazer o mesmo? Deixei dois lugares na sombra.','The Arch is resting. Shall we? I saved two spots in the shade.'],
      use:['Dois canteiros por manhã. Eu planto o seu se você plantar o meu. Sem espiar!','Two beds each morning. I’ll plant yours if you plant mine. No peeking!']
    },
    ozzra:{
      open:['Tirei os nomes dos frascos depois da leitura. Me ajuda a inventar símbolos?','I took the names off the jars after the reading. Help me invent symbols?'],
      sealed:['Preparei tinta pra Tovin marcar as provas. Se ficar azul na sua mão, deu certo.','I made ink for Tovin to mark the evidence. If your hand turns blue it worked.'],
      protect:['Queria testar a água da praça. Aí você chegou e eu fiz chá. Prova?','I meant to test the square’s water. Then you came along and I made tea. Taste?'],
      seal:['Com o Arco quieto dá pra ouvir a geleia borbulhar. Vem. Acho que acertei o ponto.','With the Arch quiet you can hear the jam bubbling. Come here. I think it’s set.'],
      use:['Prometi deixar o regulador inteiro. Segura minha chave de fenda, por favor?','I promised to leave the regulator in one piece. Hold my screwdriver, please?']
    },
    zrix:{
      open:['Riscaram nomes da ata no meu mapa. Me ajuda a virar essas letras em árvores?','Someone scratched names from the minutes on my map. Help me turn those letters into trees?'],
      sealed:['Desenhei um caminho pras visitas de Tovin. O mais comprido passa por você. É o meu preferido.','I drew a route for Tovin’s visits. The long way goes past you. It’s my favourite.'],
      protect:['Tracei o caminho da água até a horta. Quer adivinhar onde desenhei um coração?','I traced the water to the garden. Guess where I drew a heart?'],
      seal:['Antes eu me guiava pelo som do Arco. Agora vou precisar do seu assobio.','I used to navigate by the sound of the Arch. Now I’ll need your whistle.'],
      use:['Dois canteiros e um regulador. Aposto um beijo que a água chega primeiro no da esquerda.','Two beds and one regulator. I bet you a kiss the water reaches the left one first.']
    },
    yael:{
      open:['Na banca querem saber os nomes do livro. Hoje eu queria fechar mais cedo e sair com você.','They ask for names from the book at my stall. I’d like to close early and go out with you.'],
      sealed:['Se Tovin passar de noite, deixo a luz da banca acesa. Me faz companhia?','If Tovin comes by at night I’ll leave the stall lit. Keep me company?'],
      protect:['A lua cabe inteira no canal da horta. Depois que eu fechar, te mostro onde.','The whole moon fits in the garden channel. After closing I’ll show you where.'],
      seal:['A praça cantou de dia. Hoje à noite quero ouvir sua versão.','The square sang in daylight. Tonight I want to hear your version.'],
      use:['Tem gente oferecendo moeda por uma escuta. Eu fecho a banca e te ouço de graça.','People offer coins for a listening. I’ll close the stall and listen to you for free.']
    },
    dagna:{
      open:['Pediram os nomes da ata em pedra. Recusei. Quero saber o que você acha.','They asked me to cut the names from the minutes in stone. I refused. What do you think?'],
      sealed:['Fiz um peso de pedra pras provas de Tovin. Passa a mão. Lisei bem as quinas.','I made a stone weight for Tovin’s evidence. Feel it. I smoothed the edges.'],
      protect:['A água da praça vai alisar essas pedras. Escolhe uma comigo pra gente comparar daqui a um ano?','The water from the square will smooth these stones. Pick one with me to compare in a year?'],
      seal:['Encostei a mão na pedra do Arco. Quieta. Agora me dá a sua.','I put my hand on the stone of the Arch. Still. Give me yours now.'],
      use:['Reconheço o regulador pela vibração no chão. Tira as botas. Sente comigo.','I know the regulator by the tremor in the ground. Take off your boots. Feel it with me.']
    },
    eiran:{
      open:['Até no galinheiro ouvi os nomes da ata. Quer me ajudar a mudar de assunto?','Even in the henhouse I heard names from the minutes. Help me change the subject?'],
      sealed:['Tovin vai visitar as casas. Me ajuda a prender o galo antes que ele resolva acompanhar?','Tovin’s visiting the houses. Help me pen the rooster before he decides to join in?'],
      protect:['Os pintos descobriram a água da horta. Se eu cercar de um lado, você pega do outro?','The chicks found the garden water. If I head them off will you catch them?'],
      seal:['O galo ouviu a praça cantar e agora quer bis toda manhã. Dueto amanhã?','The rooster heard the square sing and wants an encore every morning. Duet tomorrow?'],
      use:['O regulador e o galo começaram juntos. Quer apostar quem acorda a gente amanhã?','The regulator and the rooster started together. Bet on which wakes us tomorrow?']
    },
    nymiriano:{
      open:['O livro está aberto. Antes de dizer seu nome em público, quero ouvir de você se posso.','The book is open. Before I speak your name in public I want to hear if I may.'],
      sealed:['Tovin separou as provas. Como se separa uma voz da lembrança de quem falou?','Tovin separated the evidence. How do you separate a voice from the memory of its speaker?'],
      protect:['Aprendi o som da água na horta. Ainda confundo com a sua risada.','I learnt the sound of water in the garden. I still mistake it for your laugh.'],
      seal:['No silêncio do Arco ouvi você respirar. Posso ficar aqui mais um pouco?','In the hush of the Arch I heard you breathe. May I stay a little longer?'],
      use:['Uma escuta por vez. Gosto de poder escolher. Agora escolho a sua voz.','One listening at a time. I like having a choice. Right now I choose your voice.']
    }
  };
  function partnerLine(s,id){
    const v=s.village;
    if(!ids.includes(id)||!(v.romance[id]?.stage>=2)||crisis(v)||S.absent(v,id)||S.block(v,id))return;
    const key=v.epilogue?.council?s.adv.ending:v.continuity?.book;
    const words=echoes[id.slice(4)][key];
    if(words)return tr(words);
  }
  function offerPartner(s,area,id,opt){
    const line=partnerLine(s,id);
    if(!line)return;
    opt(area+':say:couple',tr(married(s.village,id)?['Um momento a dois','A moment together']:['Como você se sente?','How do you feel?']),'','',()=>{
      s.village.node='couple';
      return line;
    });
  }
  function partnerReply(s,id){
    const v=s.village;
    if(v.node!=='couple'||v.chosen!==id)return;
    const p=globalThis.RotinasCidade.plan(s,id);
    if(p?.activity!=='sleep'&&p?.place===(s.scene==='interior'?s.house:s.scene))return partnerLine(s,id);
  }
  function bedtime(s,opt){
    const v=s.village;
    if(s.scene!=='farm'||!v.stories||v.daily.familyNight)return;
    const h=v.stories;
    const add=(key,label,words)=>opt('bed:family_'+key,tr(label),'','',()=>{
      v.daily.familyNight=key;
      return tr(words);
    });
    if(child(v,1)){
      const n=child(v,2)?2:1,baby=child(v,n);
      if([1,2].some(i=>{const arrival=child(v,i);return arrival&&s.day>arrival.day&&(s.day-arrival.day)%112===0;}))
        add('birthday',['Celebrar o dia da chegada','Celebrate homecoming'],['Mais uma marca na madeira. “Eu era desse tamanhinho mesmo?”','Another mark on the wood. “Was I really that tiny?”']);
      if(!grown(s,n)){
        add('cradle',baby.answer==='sing'?['Repetir a primeira cantiga','Sing the first song again']:['Embalar o bebê','Rock the baby'],
          baby.answer==='sing'?['Você erra uma nota de propósito. O bebê abre um sorriso desdentado.','You miss a note on purpose. The baby gives a toothless grin.']:
          ['A mãozinha solta seu dedo, procura um pouco e segura outra vez.','A tiny hand lets go of your finger, searches a little and holds on again.']);
      }
      if(grown(s,1)){
        add('tale',['Inventar uma história','Make up a story'],[
          ['“E o dragão?” Você inventa um dragão. “Agora ele precisa de um amigo.”','“What about the dragon?” You invent a dragon. “Now it needs a friend.”'],
          ['“Era uma vez…” A criança toma a palavra. Hoje é sua vez de ouvir.','“Once upon a time…” The child takes over. It’s your turn to listen.'],
          ['O herói da história ganha o seu nome e uma galinha que sabe ler.','Tonight’s hero has your name and a hen who can read.']
        ][s.day%3]);
        if(grown(s,2))add('siblings',['Juntar os travesseiros','Put the pillows together'],['Duas cabeças no mesmo travesseiro. Uma começa a história e a outra inventa três finais.','Two heads on one pillow. One begins a story and the other invents three endings.']);
      }
    }
    const pages=ids.filter(id=>h['album_'+id]);
    if(pages.length){
      const id=pages[s.day%pages.length],habit=h['habit_'+id];
      const memory=h['album_'+id].answer==='habit'?customs[id.slice(4)][habit.answer==='a'?3:5]:scenes[vows(id)]?.[3][h[vows(id)].answer][1];
      add('book',['Folhear o caderno da casa','Leaf through the family book'],
        (memory||['Duas notas de uma canção de casamento.','Two notes of a wedding song.']).map((t,i)=>(i?'On the page — ':'Na página — ')+t));
    }
  }
  // O posto, o encontro e o sono são resolvidos pela agenda antes da convivência.
  const routines={
    npc_alaric:['cook','Embrulha uma fatia de torta para o próximo turno.','Wraps a slice of pie for the next shift.'],
    npc_dagna:['examine','Escolhe seixos para o tabuleiro.','Picks pebbles for the board.'],
    npc_eiran:['tend','Separa grãos para os pintinhos.','Sets grain aside for the chicks.'],
    npc_liora:['play','Ensaia uma canção baixinho.','Rehearses a song under her breath.'],
    npc_maelor:['examine','Compara as marcas na ombreira.','Compares marks on the doorframe.'],
    npc_nymiriano:['listen','Aprende os sons da casa.','Learns the sounds of home.'],
    npc_ozzra:['cook','Confere os rótulos da geleia.','Checks the jam labels.'],
    npc_savra:['read','Escolhe folhas para secar no livro.','Picks leaves to press in a book.'],
    npc_sylveth:['tend','Cuida das primeiras mudas da manhã.','Tends the morning seedlings.'],
    npc_thalindra:['read','Anota outra versão da história de ontem.','Records another version of yesterday’s story.'],
    npc_yael:['listen','Toma café depois de uma noite de trabalho.','Has breakfast after a night at work.'],
    npc_zrix:['read','Desenha uma trilha até o café da manhã.','Draws a trail to breakfast.']
  };
  const keepsakes={
    npc_alaric:['Uma fatia de torta ficou embrulhada para quem chegar por último.','A slice of pie is wrapped for whoever comes in last.'],
    npc_dagna:['Dagna deixou a partida montada. É sua vez amanhã.','Dagna left the board set up. Your turn tomorrow.'],
    npc_eiran:['Ao lado das botas, um saquinho de milho para a primeira visita da manhã.','A little sack of corn by the boots awaits the first morning visitor.'],
    npc_liora:['A colher está enrolada num pano para não bater na panela.','The spoon is wrapped in cloth so it won’t knock against the pot.'],
    npc_maelor:['Maelor deixou uma fresta na cortina para ver as flores quando acordar.','Maelor left a gap in the curtains to see the flowers on waking.'],
    npc_nymiriano:['Até a tábua que range parece ter aprendido a falar baixinho.','Even the creaky board seems to have learned to whisper.'],
    npc_ozzra:['A tampa da geleia ganhou uma etiqueta nova. “Não testar de madrugada.”','There’s a new label on the jam. “No testing after midnight.”'],
    npc_savra:['O livro de Savra ficou aberto. A página ainda cheira a chuva.','Savra’s book lies open. The page still smells of rain.'],
    npc_sylveth:['Um envelope de sementes espera a primeira luz do dia.','A seed packet waits for first light.'],
    npc_thalindra:['A última linha do caderno ficou em branco para a sua versão.','The last line of the notebook is blank for your version.'],
    npc_yael:['A luz da janela se apagou. Yael chegou bem.','The light in the window is out. Yael made it home safely.'],
    npc_zrix:['No mapa de Zrix, o caminho até o pão agora evita a tábua solta.','On Zrix’s map the route to the bread now avoids the loose board.']
  };
  function shift(s,id,p,night){
    const v=s.village;
    if(!v?.stories||!routines[id]||!married(v,id)||v.romance?.[id]?.stage!==3||
      (!p.place&&!night)||p.meeting||p.stage||p.route!==id||
      S.absent(v,id)||!v.cabana||v.cabana.legacy)return p;
    if(id==='npc_maelor'&&(!v.chainLog?.sq_maelor_3?.done||globalThis.EncontrosMoradores?.phase(v)<2))return p;
    if(id==='npc_nymiriano'&&!v.quests.mq_act3_05_fragment_of_life?.done)return p;
    if(p.activity==='sleep')return {...p,place:'farm',family:'cabin',anchor:undefined,
      intent:tr(['Dorme na cabana da fazenda.','Asleep in the farmhouse.']),
      bedside:v.stories['habit_'+id]?tr(keepsakes[id]):tr(['Você ajeita a manta sem fazer barulho.','You straighten the quilt quietly.'])};
    if(v.activeCounter===id||v.visitor===id)return p;
    const h=s.hour;
    const wake=night?h>=10&&h<11:h>=6&&h<7;
    if(!wake&&!(night?h>=11&&h<12||h>=17&&h<19:h>=7&&h<9))return p;
    const invite=v.invitations?.[id];
    if(invite?.state==='accepted'&&invite.day===s.day)return p;
    if(wake)return {...p,place:'farm',family:'cabin',activity:'listen',anchor:undefined,
      intent:child(v,1)&&!night?tr(['Prepara o café sem acordar a casa.','Makes breakfast quietly.']):
        tr(['Guarda a manta e abre a janela.','Folds the quilt and opens the window.'])};
    const yard=(night?h>=17&&h<18:h>=8)&&!['Chuva','Tempestade','Neve'].includes(v.weather);
    const [activity,pt,en]=routines[id];
    return {...p,place:'farm',family:yard?'yard':'cabin',activity,anchor:undefined,
      intent:yard?tr(['Passeia perto da varanda.','Walks by the porch.']):tr([pt,en])};
  }
  function household(v){
    return v?.stories?ids.filter(id=>married(v,id)&&!S.absent(v,id)):[];
  }
  function care(s,n){
    const v=s.village,h=v.stories;
    if(!child(v,n)||s.scene!=='farm')return;
    const baby=!grown(s,n),sleeping=s.hour<7||s.hour>=20;
    if(sleeping)return tr(['Você ajeita a coberta sem fazer barulho.','You tuck the blanket in quietly.']);
    if(baby)return tr(child(v,n).answer==='sing'?
      ['Você canta a primeira nota. Duas mãozinhas agarram sua manga.','You sing the first note. Two little hands grab your sleeve.']:
      ['Ao seu toque o bebê solta o dedo do pé e segura seu polegar.','At your touch the baby lets go of a toe and holds your thumb.']);
    if(s.hour>=18&&v.daily.familyNight==='tale')return tr(['“Amanhã eu conto a história. Você faz a voz do dragão?”','“Tomorrow I tell the story. Will you do the dragon’s voice?”']);
    if(h['stamp'+n]&&!h['mail'+n]&&!S.absent(v,'npc_pip'))
      return tr(['“A carta do tio Pip já tem selo. Posso desenhar nele?”','“Uncle Pip’s letter has a stamp already. Can I draw on it?”']);
    if(h['mail'+n]?.answer==='picture'&&!S.absent(v,'npc_pip'))
      return tr(['“O tio Pip achou a moldura? Fiz outro desenho!”','“Did Uncle Pip find a frame? I drew another one!”']);
    if(grown(s,2))return tr(n===1?
      ['“Eu fiz o mapa. Adivinha quem escondeu o tesouro?”','“I made the map. Guess who hid the treasure?”']:
      ['“Não conta que o tesouro tá na minha meia!”','“Don’t tell anyone the treasure’s in my sock!”']);
    const parent=parents(v,n);
    if(h['play'+n+'_'+parent]&&!S.absent(v,parent)&&s.hour<10)return tr(customs[parent.slice(4)][6]);
    if(s.hour>=12&&s.hour<16)return tr(h['play'+n+'_'+parent]?.answer==='draw'?
      ['“Guardei a melhor cor pra você. Me ajuda a pintar o céu?”','“I saved the best color for you. Help me paint the sky?”']:
      ['“Adivinha de quem é essa voz!” A criança imita o seu bocejo.','“Guess whose voice this is!” The child imitates your yawn.']);
    return tr(s.hour<12?['“Você me ensina a regar sem molhar os sapatos?”','“Can you show me how to water without getting my shoes wet?”']:
      ['“Quando escurecer, a gente inventa outra história?”','“Can we make up another story when it gets dark?”']);
  }
  const api={shift,household,care,bedtime,consent,scenes,valid,married,next,canWed,prompt,anniversary,child,grown,offerPartner,partnerReply};
  globalThis.FamiliaVaalara=api;
  if(typeof module!=='undefined')module.exports=api;
})();
