// Cada decisão registra apenas a resposta e o dia. A fala é reconstruída no idioma atual.
(()=>{
  'use strict';
  const S=globalThis.DimensoesSociais||require('./dimensoes-sociais.js');
  const pip='npc_pip',tib='npc_tibbet',lio='npc_liora',cor='npc_corvus';
  const line=pair=>pair[globalThis.Idioma?.atual()==='en'?1:0];
  const jobs=globalThis.EscolhasOficios||require('./escolhas-oficios.js');
  const family=globalThis.FamiliaVaalara||require('./familia-vaalara.js');
  const scenes={
    ...family.scenes,
    ...jobs.scenes,
    letters:[pip,['E a correspondência?','Any mail?'],
      ['O Orlan já olhou duas vezes. Se eu for conferir de novo, você vem comigo?','Orlan checked twice already. If I check again, will you come with me?'],{
        hand:[['Vou com você.','I’ll come.'],['Então me dá a mão. A outra eu preciso pra abrir a portinha.','Then hold my hand. I need the other one to open the little door.']],
        bag:[['Espero aqui com a mochila.','I’ll wait here with your bag.'],['Segura por baixo. A costura ainda abre se eu corro.','Hold it underneath. The seam still comes apart when I run.']]}],
    hand:[pip,['Estender a mão','Offer your hand'],['Hoje eu nem precisei pedir. A gente pode ir devagar?','I didn’t even have to ask today. Can we take it slow?'],{
      slow:[['No seu passo.','At your pace.'],['Pip conta sete passos até a porta. Na volta, consegue fazer o caminho durar onze.','Pip counts seven steps to the door. On the way back he stretches it to eleven.']]}],
    bag:[pip,['Abrir os braços','Hold out your arms'],['Pega! Costurei um bolso só pras coisas que não podem cair.','Catch! I sewed a pocket just for things I can’t lose.'],{
      keep:[['Vou cuidar dele.','I’ll keep it safe.'],['Pip volta de mãos vazias. Dessa vez, fica para ajudar você a fechar o bolso.','Pip comes back empty-handed. This time he stays to help you close the pocket.']]}],
    home:[pip,['Para onde vai essa carta?','Where’s that letter going?'],['É pra você. Se eu escrever “em casa”, você sabe onde é?','It’s for you. If I write “home”, will you know where that is?'],{
      farm:[['Na porteira da fazenda.','At the farm gate.'],['Então deixa um banquinho lá. A caixa é muito alta.','Leave me a stool there, then. The box is too high.']],
      table:[['Na mesa onde a gente janta.','At the table where we eat.'],['Pip dobra o envelope até caber debaixo de um prato. “Agora cabe.”','Pip folds the envelope to fit under a plate. “There.”']]}],
    farm:[pip,['Chegou correspondência?','Any mail today?'],['Subi no banquinho e consegui! Só que a carta ficou com uma pegada.','I got up on the stool and did it! Only now there’s a footprint on the letter.'],{
      read:[['Abrir a carta','Open the letter'],['“Pra quem me espera em casa.” A pegada está no lugar da assinatura.','“For the one who waits for me at home.” A footprint stands in for his name.']]}],
    table:[pip,['Levantar o prato','Lift the plate'],['Cuidado com o molho! Demorei uma tarde inteira pra escrever isso.','Watch the sauce! That took me all afternoon to write.'],{
      read:[['Desdobrar a carta','Unfold the letter'],['“Se eu atrasar, começa sem mim. Mas guarda a cadeira.”','“If I’m late, start without me. But save my seat.”']]}],
    gate:[tib,['Trazer as flores','Bring the flowers'],['Pode deixar as flores. A chave fica comigo.','You can leave the flowers. I’m keeping the key.'],{
      ask:[['Falei sem licença. Posso corrigir?','I spoke out of turn. Can I make it right?'],['Só ao Corvus. Diga que eu não pedi que falasse por mim. Poupe os detalhes.','Only to Corvus. Tell him I never asked you to speak for me. Spare him the details.']],
      wait:[['Vou respeitar o seu espaço.','I’ll give you space.'],['Tibbet recebe as flores pela grade. “Hoje isso basta.”','Tibbet takes the flowers through the bars. “That’s enough for today.”']]}],
    retract:[cor,['Sobre o que contei de Tibbet…','About what I told you…'],['Ele sabe que você veio?','Does he know you came?'],{
      own:[['Sim. Falei por conta própria.','Yes. I spoke for myself.'],['Corvus fecha o livro. “Da próxima vez, espero que ele mesmo venha.”','Corvus shuts the book. “Next time I’ll wait for him to come himself.”']]}],
    space:[tib,['Deixar as flores no portão','Leave flowers by the gate'],['Você não foi atrás de ninguém. Eu precisava desse silêncio.','You didn’t go to anyone. I needed that quiet.'],{
      stay:[['Posso ficar aqui fora?','May I stay out here?'],['Tibbet traz dois bancos para fora. A chave continua no bolso.','Tibbet brings two stools outside. The key stays in his pocket.']]}],
    open:[tib,['Voltar ao portão','Return to the gate'],['Corvus veio me ouvir. Dessa vez fui eu que decidi o que contar.','Corvus came to listen. This time I chose what to tell him.'],{
      enter:[['Posso entrar?','May I come in?'],['Tibbet abre o portão. “Hoje, sim.” A chave continua no bolso.','Tibbet opens the gate. “Today, yes.” The key stays in his pocket.']]}],
    rose:[tib,['E a roseira?','How’s the rosebush?'],['Quero levar uma muda a alguém que recebe pouca visita. Vem?','I want to take a cutting to someone who rarely gets visitors. Coming?'],{
      together:[['Levo a pá.','I’ll bring the spade.'],['Tenho duas. Uma delas agora fica aqui pra você.','I have two. I’ll keep one here for you now.']],
      alone:[['Vou deixar a muda pronta.','I’ll get the cutting ready.'],['Tibbet escreve um bilhete e assina sozinho.','Tibbet writes a note and signs it himself.']]}],
    song:[lio,['Como acaba a história do peixe?','How does the fish story end?'],['Faz a boca do peixe pra mim? Preciso das duas mãos pra tocar.','Can you do the fish face? I need both hands to play.'],{
      mime:[['Fazer bico','Pucker up'],['Liora erra a primeira nota de tanto rir. Na segunda tentativa, canta a canção inteira.','Liora laughs through the first note. On her second try she sings the whole song.']],
      beat:[['Marcar o ritmo com a colher','Tap the beat with a spoon'],['Duas batidas. Liora entra no compasso e canta até a última estrofe.','Two taps. Liora catches the beat and sings through the last verse.']]}],
    invitation:[lio,['E se o peixe voltasse?','What if the fish came back?'],['Se eu te chamar pro cais, você quer ouvir outra história ou quer sair comigo?','If I invite you to the pier, do you want another story or a date with me?'],{
      friend:[['Quero ser seu amigo.','Let’s stay friends.'],['Então faça o peixe. O papel ainda é seu.','Then play the fish. The part is still yours.']],
      yes:[['Quero sair com você.','I’d love a date.'],['Liora acomoda o peixe imaginário no banco. “Então esse aqui fica.”','Liora seats the imaginary fish on the bench. “Then this one stays here.”']],
      later:[['Hoje quero ir pra casa.','I’d like to go home today.'],['Vai com cuidado. Se mudar de ideia, me chama.','Get home safe. Let me know if you change your mind.']]}],
    resume:[lio,['Ainda quero aquele encontro.','I’d still like that date.'],['Sem plateia dessa vez?','No audience this time?'],{
      yes:[['Só nós dois.','Just us.'],['Então deixa o peixe de guarda.','Then let the fish stand watch.']],
      friend:[['Prefiro a amizade.','I’d rather stay friends.'],['Combinado. Ainda preciso de um peixe.','Deal. I still need a fish.']]}],
    friends:[lio,['Ensaiar juntos','Rehearse together'],['Eu canto, você faz o peixe. Se eu rir, você ganha.','I sing, you play the fish. If I laugh, you win.'],{
      play:[['Abrir e fechar a boca','Open and close your mouth'],['Ela não chega à segunda nota. “Melhor parceiro de palco que eu já tive.”','She barely makes it to the second note. “Best stage partner I’ve ever had.”']]}],
    date:[lio,['Passear pelo cais','Walk along the pier'],['Liora pendura as botas na ponta do cais. “Eu queria te chamar de meu amor. Posso?”','Liora dangles her boots off the pier. “I’d like to call you my love. May I?”'],{
      yes:[['Sim. Quero namorar você.','Yes. Let’s be a couple.'],['Meu amor… Puxa, eu ensaiei isso o caminho inteiro.','My love… I rehearsed that all the way here.']],
      friend:[['Prefiro continuar na amizade.','I’d rather stay friends.'],['Obrigada por me dizer. Ainda quer dividir o pão?','Thanks for telling me. Still want to share the bread?']]}],
    promise:[lio,['Falar do futuro','Talk about the future'],['Se a gente casasse, onde eu ia poder ensaiar de madrugada?','If we got married, where could I rehearse before dawn?'],{
      yes:[['Na cozinha. Quer casar comigo?','In the kitchen. Will you marry me?'],['Quero. Mas de madrugada eu faço mímica.','Yes. But before dawn I’ll stick to mime.']],
      no:[['Quero continuar só namorando.','I’m happy just dating.'],['Então hoje a gente só divide a sobremesa.','Then tonight all we share is dessert.']]}],
    vows:[lio,['Celebrar o casamento','Celebrate the wedding'],['Entre o caldo e o assado, Liora segura sua mão. “Onde a gente canta os votos?”','Between soup and roast, Liora takes your hand. “Where shall we sing our vows?”'],{
      square:[['Cantar na praça','Sing in the square'],['Vocês trocam votos na praça. O último verso volta em coro.','You exchange vows in the square. The last verse comes back in chorus.']],
      kitchen:[['Só nós, na cozinha','Just us, in the kitchen'],['Vocês trocam votos baixinho. A colher bate duas vezes na borda da panela.','You whisper your vows. The spoon taps the pot twice.']]}],
    morning:[lio,['Ouvir o ensaio','Listen to rehearsal'],['Daqui te acordo?','Will I wake you from here?'],{
      quiet:[['Só um pouquinho.','Just a little.'],['Liora abre a boca, muda. O peixe voltou.','Liora opens her mouth in silence. The fish is back.']],
      sing:[['Pode cantar.','Go ahead and sing.'],['Ela canta uma nota e espera você responder.','She sings one note and waits for your reply.']]}],
    fever:[lio,['Ficar com Liora','Stay with Liora'],['Eu sei a letra. Por que é que eu não consigo lembrar como começa?','I know the words. Why can’t I remember how it starts?'],{
      child:[['Deixar a criança começar','Let the child begin'],['Uma voz pequena canta o começo da canção de ninar. Liora entra na segunda linha.','A little voice sings the start of the lullaby. Liora joins in on the second line.']],
      baby:[['Cantar com o bebê no colo','Sing with the baby in your arms'],['Você termina o verso. O bebê abre a mão e Liora encosta a bochecha nela.','You finish the verse. The baby opens a hand and Liora rests her cheek against it.']],
      mime:[['Fazer a cara do peixe','Make the fish face'],['Ela ri antes da primeira nota, como naquele dia.','She laughs before the first note, just like that day.']],
      beat:[['Bater a colher duas vezes','Tap the spoon twice'],['Liora encontra a primeira nota entre as batidas.','Liora finds the first note between the taps.']],
      square:[['Repetir o coro da praça','Repeat the chorus from the square'],['“Era a minha voz no meio daquelas todas.” Ela acompanha você.','“That was my voice among all those others.” She joins in.']],
      kitchen:[['Sussurrar os votos','Whisper your vows'],['Ela aperta sua mão e canta o verso da cozinha.','She squeezes your hand and sings the kitchen verse.']]}]
  };
  function valid(log,day){
    return !!log&&typeof log==='object'&&!Array.isArray(log)&&Object.entries(log).every(([k,r])=>
      Object.hasOwn(scenes,k)&&r&&Object.keys(r).length===2&&Number.isSafeInteger(r.day)&&r.day>=1&&r.day<=day&&
      typeof r.answer==='string'&&Object.hasOwn(scenes[k][3],r.answer))&&jobs.valid(log)&&family.valid(log);
  }
  function next(s,id,eligible){
    const v=s.village,h=v.stories||{},done=k=>v.chainLog[k]?.done;
    if(S.absent(v,id))return;
    if(id===pip&&done('sq_pip_1')){
      if(!h.letters)return 'letters';
      const key=h.letters.answer;
      if(!h[key])return key;
      if(done('sq_pip_3')&&!h.home)return 'home';
      if(h.home&&!h[h.home.answer])return h.home.answer;
    }
    if(id===cor&&h.gate?.answer==='ask'&&!h.retract&&v.quests.mq_act1_00?.done)return 'retract';
    if(id===tib&&done('trust_npc_tibbet_3')){
      if(!v.flags.tibbet_traido){
        if(!h.rose)return 'rose';
      }else{
        if(!h.gate)return 'gate';
        if(h.gate.answer==='wait'&&!h.space)return 'space';
        if(h.gate.answer==='ask'&&h.retract&&!h.open)return 'open';
      }
    }
    const work=jobs.next(s,id);
    if(work)return work;
    if(id!==lio||!done('sq_liora_1'))return;
    if(v.quests.mq_act4_02_the_jailer?.done&&!v.quests.mq_act4_03_vel_karaum?.done)
      return !h.fever&&(h.song||h.vows)?'fever':null;
    if(!h.song)return 'song';
    if([h.invitation,h.resume,h.date].some(r=>r?.answer==='friend'))return !h.friends?'friends':null;
    const stage=v.romance[lio]?.stage;
    if(!stage&&eligible){
      if(!h.invitation)return 'invitation';
      if(h.invitation.answer==='later'&&!h.resume)return 'resume';
    }
    if(S.block(v,lio))return;
    if(stage===1&&eligible&&!h.date)return 'date';
    if(stage===2&&!h.promise)return 'promise';
    if(stage===3&&!h.vows&&family.canWed(v,id))return 'vows';
    if(stage===3&&h.vows&&!h.morning)return 'morning';
  }
  function spoken(key,answer){
    const gold=jobs.effects[key]?.[answer]?.[3];
    return line(scenes[key][3][answer][1])+(gold?' (+'+gold+line([' ouro)',' gold)']):'');
  }
  function promptFor(v,key){
    if(key==='letters'){
      if(v.flags.pip_ficha_lida)return ['Eu vi você virar a ficha. Hoje eu leio, tá? Você pode vir comigo até a caixa.','I saw you turn the card over. I’ll do the reading today, okay? You can come to the mailbox with me.'];
      if(v.flags.pip_ficha_devolvida)return ['Sabe aquela ficha que você me devolveu? Hoje eu queria ler pra você. Vem comigo até a caixa?','Remember the card you gave back? I’d like to read it to you today. Come to the mailbox with me?'];
    }
    return jobs.scenes[key]?jobs.prompt(v,key):family.prompt(v,key)||scenes[key][2];
  }
  function reply(s,id){
    const v=s.village;
    if(!v.node?.startsWith?.('story_')||S.absent(v,id))return;
    const key=v.node.slice(6),scene=scenes[key],r=v.stories?.[key];
    if(scene?.[0]!==id)return;
    if(r)return r.day===s.day?spoken(key,r.answer):null;
    if(next(s,id,true)!==key&&family.next(s,id)!==key&&family.consent(s,id)!==key)return;
    return line(promptFor(v,key));
  }
  function offer(s,area,id,opt,eligible){
    const v=s.village,h=v.stories||{};
    const keys=[family.next(s,id),family.consent(s,id),next(s,id,eligible)].filter(Boolean);
    if(!keys.length||Object.entries(h).some(([k,r])=>r.day===s.day&&
      (scenes[k][0]===id||([cor,tib].includes(id)&&[cor,tib].includes(scenes[k][0])))))return false;
    const selected=keys.find(k=>v.node==='story_'+k);
    for(const key of selected?[selected]:keys)if(offerScene(s,area,key,opt))return true;
    return false;
  }
  function offerScene(s,area,key,opt){
    const v=s.village,h=v.stories||{};
    const [id,title,,answers]=scenes[key],prompt=promptFor(v,key),node='story_'+key,prefix=area+':say:'+node;
    const memory=jobs.memory(h,key);
    if(memory){
      opt(prefix,line(title),'','',()=>{
        (v.stories??={})[key]={answer:memory,day:s.day};
        v.node=node;
        const echo=jobs.echo[memory];
        if(echo)S.consequence(v,id,...echo);
        return spoken(key,memory);
      });
      return false;
    }
    if(v.node!==node){
      opt(prefix,line(title),'','',()=>{v.node=node;return line(prompt);});
      return false;
    }
    for(const [answer,[label]] of Object.entries(answers)){
      if(key==='fever'){
        const lullaby=h.habit_npc_liora&&family.child(v,1)?(family.grown(s,1)?'child':'baby'):null;
        if(![h.song?.answer,h.vows?.answer,lullaby].includes(answer))continue;
      }
      opt(prefix+'_'+answer,line(label),'','',()=>{
        (v.stories??={})[key]={answer,day:s.day};
        const effect=jobs.effects[key]?.[answer];
        if(effect){
          const [trust,respect,hurt,gold=0]=effect;
          S.consequence(v,id,trust,respect,hurt);
          s.gold+=gold;
        }
        if((key==='invitation'||key==='resume')&&answer==='yes'){
          v.romance[lio]={stage:1,gift:0,talk:0,day:s.day};S.act(v,lio,'confess');
        }
        if(key==='date'&&answer==='friend'){
          delete v.romance[lio];
          const row=v.social?.[lio];
          if(row){delete row.attraction;delete row.d_attraction;}
        }
        if((key==='date'||key==='promise')&&answer==='yes')
          Object.assign(v.romance[lio],{stage:key==='date'?2:3,gift:0,talk:0,day:s.day});
        if(key==='open'||key==='space')S.reconcile(v,tib,s.day);
        return spoken(key,answer);
      });
    }
    opt(prefix+'_back',line(['Voltar','Back']),'','',()=>{v.node='node_greeting';return '';});
    return true;
  }
  function anniversary(s,id){
    const memory=family.anniversary(s,id);
    if(memory)return line(memory);
    const v=s.village,r=v.stories?.vows;
    if(id!==lio||!r||S.absent(v,id)||v.romance[lio]?.stage!==3||s.day<=r.day||(s.day-r.day)%112)return;
    return line(r.answer==='kitchen'
      ?['Duas batidas na panela. Lembra? Hoje eu queria cantar nossos votos outra vez.','Two taps on the pot. Remember? I’d like to sing our vows again today.']
      :['Passei na praça hoje. Ainda me lembro de cada voz que cantou com a gente.','I walked through the square today. I still remember every voice that sang with us.']);
  }
  const api={valid,offer,reply,anniversary,married:family.married,bedtime:family.bedtime};
  globalThis.HistoriasVaalara=api;
  if(typeof module!=='undefined')module.exports=api;
})();

