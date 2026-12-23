// A Vida abre o preparo. Só a autorização em Vel-Karaum resolve a crise.
(()=>{
  'use strict';
  const life='mq_act3_05_fragment_of_life',crisis='mq_act4_03_vel_karaum';
  const tr=pair=>pair[globalThis.Idioma?.atual()==='en'?1:0];
  const volunteers={
    npc_liora:['Liora','Vou cantar a resposta. Se eu perder a primeira nota, chama a Gruta.','I’ll sing the answer. If I lose the first note, call Gruta.','npc_gruta'],
    npc_alaric:['Alaric','Conheço a galeria. Vou buscar a última patrulha. Velorin sabe reconhecer meu passo.','I know the gallery. I’ll fetch the last patrol. Velorin knows my step.','npc_velorin'],
    npc_savra:['Savra','Eu fico com os últimos doentes. Eiran vai saber se eu começar a repetir as perguntas.','I’ll stay with the last patients. Eiran will know if I start repeating questions.','npc_eiran'],
    npc_thalindra:['Thalindra','Vou escutar os originais. Se a minha voz se misturar, Mara tem a chave. Peça a Maelor que escute.','I’ll listen to the originals. If my voice gets mixed in, Mara has the key. Ask Maelor to listen.','npc_maelor']
  };
  const names={npc_gruta:'Gruta',npc_velorin:'Velorin',npc_eiran:'Eiran',npc_maelor:'Maelor'};
  const absent=(v,id)=>!!id&&v?.rescue?.lost===id&&!!v.quests?.[crisis]?.done;
  const active=s=>s.adv?.fragments?.includes('life')&&s.village.quests[life]?.done;
  const live=(v)=>v.rescue||{};
  const wheel=r=>!!(r.wheel&&r.tide);
  const archive=r=>!!(r.records&&r.voice);
  const who=r=>volunteers[r.partner]?.[0];
  const librarian=r=>r.partner==='npc_thalindra'?'npc_mara':'npc_thalindra';
  function progress(s){
    if(!active(s))return '';
    const v=s.village,r=live(v);
    if(v.quests[crisis]?.done)return outcome(v);
    const msg=[];
    if(!r.wheel)msg.push(tr(['Hund · mapa e roda','Hund · map and wheel']));
    if(!r.tide)msg.push(tr(['Sael · carimbos de Nela e marés','Sael · Nela’s postmarks and tides']));
    if(r.partner){
      if(!r.records)msg.push((librarian(r)==='npc_mara'?'Mara':'Thalindra')+tr([' · originais',' · originals']));
      if(!r.voice)msg.push(names[volunteers[r.partner][3]]+tr([' · reconhecer a voz',' · identify the voice']));
    }
    if(!r.partner&&v.quests.mq_act4_01_litany_complete?.done){
      const willing=Object.keys(volunteers).filter(id=>v.romance[id]?.stage>=2);
      if(willing.length)msg.push(tr(['Ajuda voluntária · ','Voluntary help · '])+willing.map(id=>volunteers[id][0]).join(', '));
    }
    const status=tr(['Pip · ','Pip · '])+(wheel(r)?tr(['válvula pronta para isolar o ramal','valve ready to isolate the branch']):tr(['ramal em risco','branch at risk']));
    const partner=r.partner?'\n'+who(r)+(archive(r)?tr([' · voz identificada',' · voice identified']):tr([' · voz em risco',' · voice at risk'])):'';
    return [status+partner,...msg].join('\n');
  }
  function outcome(v){
    const r=live(v);
    if(!r.resolved)return '';
    const pip=r.pip?tr(['Pip voltou. Pediu um dia de folga.','Pip is back. He asked for a day off.']):
      tr(['Pip morreu. Hund guardou a mochila dele.','Pip died. Hund kept his satchel.']);
    return pip+(r.partner?' '+who(r)+(r.lost?tr([' morreu.',' died.']):tr([' voltou para casa.',' came home.'])):'');
  }
  function tasks(s,id,shown){
    const v=s.village,r={...live(v)},rows=[];
    if(shown)delete r[shown==='join'?'partner':shown];
    function add(key,label,line){rows.push({key,label:tr(label),line:tr(line)});}
    if(!active(s))return rows;
    if(r.resolved){
      if(r.lost&&r.pip&&id==='npc_pip'&&s.day>r.resolved&&(!r.comfort||shown===r.comfort)){
        add('stay',['Fica um pouco comigo','Stay a while'],['Vou puxar o banco. Se eu dormir, pode deixar.','I’ll pull up a stool. If I fall asleep, just let me.']);
        add('space',['Hoje eu preciso ficar só','I need to be alone today'],['Tá. A chave fica no vaso. Amanhã eu bato antes de entrar.','Okay. Key’s in the pot. Tomorrow I’ll knock first.']);
      }
      return rows;
    }
    if(v.quests[crisis]?.done)return rows;
    if(id==='npc_hund'&&!r.wheel){
      const found=v.chainLog.sq_hund_2?.done&&v.chainLog.sq_hund_2.choice==='abrir';
      add('wheel',found?['Consertar a roda de Bento','Repair Bento’s wheel']:['Refazer o mapa e ajustar a roda','Retrace the map and fit the wheel'],
        found?['Abre o desenho que guardamos. Segura aqui… Pronto. Eu fico na roda.','Open the drawing we kept. Hold here… There. I’ll take the wheel.']:
        ['Fui seguindo as pancadas de cano em cano. Desenhei a volta. Segura a roda enquanto aperto. Agora gira.','I followed the knocks along the pipes. Drew the return. Hold the wheel while I tighten it. Now it turns.']);
    }
    if(id==='npc_sael'&&!r.tide)add('tide',['Conferir os carimbos de Nela','Check Nela’s postmarks'],
      ['Guardei as cartas fechadas. A hora tá do lado de fora. Quando a maré virar, dou o sinal pro Hund.','I kept the letters sealed. The time is on the outside. I’ll signal Hund when the tide turns.']);
    if(!r.partner&&volunteers[id]&&v.romance[id]?.stage>=2&&v.quests.mq_act4_01_litany_complete?.done){
      const [,pt,en]=volunteers[id];
      add('join',['Aceitar ajuda no resgate · há risco de vida','Accept help in the rescue · mortal risk'],[pt,en]);
    }
    if(r.partner){
      if(!r.records&&id===librarian(r))add('records',['Abrir o arquivo de originais','Open the original records'],
        id==='npc_mara'?['A chave de Thalindra serve. Você confere as folhas comigo. Maelor reconhece a voz dela.','Thalindra’s key fits. Check the pages with me. Maelor knows her voice.']:
        ['Uma voz por vez. Você pode ficar aqui e conferir cada uma. Não vou pedir confiança de olhos fechados.','One voice at a time. Stay and check each one if you like. I won’t ask for blind trust.']);
      if(!r.voice&&id===volunteers[r.partner][3])add('voice',['Acompanhar a separação das vozes','Help separate the voices'],{
        npc_gruta:['A Liora puxa o ar antes da piada. Até quando canta sério. Eu reconheço.','Liora takes a breath before the joke. Even in a serious song. I’ll know her.'],
        npc_velorin:['Alaric diz “todos presentes” e conta de novo, baixinho. Vou esperar a segunda contagem.','Alaric says “all present” and counts again under his breath. I’ll wait for the second count.'],
        npc_eiran:['Savra pergunta se eu já comi antes de falar do curativo. É ela que eu vou escutar.','Savra asks if I’ve eaten before she mentions the dressing. That’s who I’ll listen for.'],
        npc_maelor:['Thalindra lê até as rasuras. Vou esperar a palavra que ela corrige.','Thalindra reads even the crossings-out. I’ll wait for the word she corrects.']
      }[id]);
    }
    return rows;
  }
  function reply(s,id){
    const node=s.village.node;
    if(!node?.startsWith?.('vida_'))return;
    const shown=node.slice(5);
    return tasks(s,id,shown).find(row=>row.key===shown)?.line;
  }
  function offer(s,area,id,opt){
    for(const {key,label,line} of tasks(s,id)){
      opt(area+':say:vida_'+key,label,'','',()=>{
        const v=s.village,r=v.rescue??={};
        if(r.resolved)r.comfort=key;
        else{
          delete r.plan;
          if(key==='join')r.partner=id;
          else r[key]=true;
        }
        v.node='vida_'+key;
        return line;
      });
    }
  }
  function risks(r,plan){
    const pip=wheel(r)&&plan!=='rush';
    const lost=r.partner&&(!archive(r)||plan==='rush')?r.partner:null;
    return {pip,lost};
  }
  function warning(s){
    const r=live(s.village);
    if(!r.plan)return '';
    const {pip,lost}=risks(r,r.plan);
    const danger=[!pip&&'Pip',lost&&who(r)].filter(Boolean).join(tr([' e ',' and ']));
    return danger?tr(['Savra · Se abrir agora, não consigo salvar '+danger+'. Ainda podemos voltar. A decisão é definitiva.',
      'Savra · If you open it now I can’t save '+danger+'. We can still go back. This is final.']):
      tr(['Savra · Hund está na roda. Pode abrir ao sinal de Sael.','Savra · Hund is at the wheel. Open on Sael’s signal.']);
  }
  function review(s,opt){
    const r=live(s.village);
    function plan(key,label){
      opt('quests:vida:'+key,tr(label),'','',()=>{
        const state=s.village.rescue??={};
        if(key==='back'){delete state.plan;return tr(['A descarga pode esperar.','The discharge can wait.']);}
        state.plan=key;
        return warning(s);
      });
    }
    if(r.plan){plan('back',['Voltar ao preparo','Back to preparations']);return;}
    if(wheel(r)&&r.partner&&archive(r)){
      plan('valve',['Ficar com Pip · enviar a testemunha','Stay with Pip · send the witness']);
      plan('watch',['Acompanhar o arquivo · confiar a roda a Hund','Oversee the archive · leave the wheel to Hund']);
    }else if(wheel(r)||r.partner&&archive(r)){
      plan('ready',wheel(r)?['Isolar o ramal de Pip','Isolate Pip’s branch']:['Separar a voz de '+who(r),'Separate the voice of '+who(r)]);
    }else plan('rush',['Rever os riscos da descarga imediata','Review the risks of immediate discharge']);
  }
  function resolve(s){
    const v=s.village,r=v.rescue;
    const {pip,lost}=risks(r,r.plan);
    r.resolved=s.day;r.pip=pip;
    if(!pip)v.flags.pip_morto=true;
    if(lost){
      r.lost=lost;
      if(lost==='npc_liora')v.flags.liora_morta=true;
    }
    for(const id of [!pip&&'npc_pip',lost].filter(Boolean)){
      const invite=v.invitations?.[id];
      if(['accepted','pending'].includes(invite?.state))invite.state='cancelled';
      if(v.activeCounter===id)v.activeCounter=null;
      if(v.chosen===id){v.chosen=null;v.node=null;}
    }
  }
  function visit(v,day,festivals={}){
    const r=live(v);
    if(!r.resolved)return;
    if(day<=r.resolved||festivals[(day-1)%112+1])return;
    let n=0;
    for(let d=day;d>r.resolved&&n<3;d--)if(!festivals[(d-1)%112+1])n++;
    if(n===1)return r.pip?'npc_pip':'npc_hund';
    if(n===2&&!r.pip&&r.lost)return 'npc_orlan';
  }
  function visitLine(v,id){
    const r=live(v);
    if(!r.resolved)return;
    if(id==='npc_hund'&&!r.pip)return tr(['Trouxe a mochila do Pip. Tive de soltar a fivela com uma colher. Posso deixar aqui?','I brought Pip’s bag. Had to undo the buckle with a spoon. Can I leave it here?']);
    if(id==='npc_orlan'&&!r.pip&&r.lost)return tr(['Trouxe a escala original. Cozinha, visitas, noites no sofá. A primeira foi feita pro Pip.','I brought the original rota. Meals, visits, nights on the couch. The first one was for Pip.']);
    if(id==='npc_pip'&&r.pip){
      if(r.lost)return tr(['Eu só copiei a lista. A primeira era pra mim. Hoje eu posso dormir no sofá ou deixar a chave na varanda.','I just copied the list. The first one was for me. I can sleep on the couch or leave the key on the porch.']);
      return r.plan==='watch'?tr(['Hund ficou comigo. Disse que você tava escutando uma pessoa muito importante. Hoje eu tenho folga. Posso ficar?','Hund stayed with me. Said you were listening for someone very important. It’s my day off. Can I stay?']):
        tr(['Hoje eu vim sem mapa. Acertei o caminho todo. Só errei de propósito ali nas amoras.','I came without a map today. Found the whole way. Only took a wrong turn on purpose by the berries.']);
    }
  }
  function line(s,id){
    if(!active(s))return;
    const v=s.village,r=live(v);
    if(r.resolved){
      if(id==='npc_pip'&&r.pip&&r.lost&&s.day>r.resolved){
        if(!r.comfort)return visitLine(v,id);
        if(s.day-r.resolved<7)return r.comfort==='stay'?
          tr(['Aquele banco range até quando eu sonho. Da próxima eu trago uma almofada.','That stool creaks even in my dreams. I’ll bring a cushion next time.']):
          tr(['Toc, toc. Esperei você abrir. Como prometi.','Knock, knock. I waited for you to open up. Like I promised.']);
      }
      if(id===v.visitor&&s.scene==='farm'&&s.day>r.resolved&&s.day-r.resolved<=3)return visitLine(v,id);
      if(s.day-r.resolved>=7)return;
      if(id===r.partner&&!r.lost)return tr({
        npc_liora:['Errei o começo. Desta vez eu sei a próxima nota.','I missed the opening. This time I know the next note.'],
        npc_alaric:['Contei todo mundo duas vezes. Na segunda, contei comigo.','I counted everyone twice. The second time I counted myself.'],
        npc_savra:['Senta aqui. Já cuidei dos últimos doentes. Agora deixa eu ficar perto de você.','Sit here. I’ve seen the last patients. Let me stay close to you now.'],
        npc_thalindra:['Mara deixou a chave na minha mão. Demorei um pouco pra reconhecer a minha letra.','Mara left the key in my hand. It took a while to know my own writing.']
      }[id]);
      if(id==='npc_velorin'&&r.lost==='npc_alaric')return tr(['Tem uma fatia de torta embrulhada pro turno da noite. Ainda não consegui tirar o nome de Alaric do papel.','There’s pie wrapped up for the night shift. I haven’t managed to take Alaric’s name off the paper.']);
      if(id==='npc_eiran'&&r.lost==='npc_savra')return tr(['Já comi. Era isso que a Savra ia perguntar. Hoje tive de lembrar sozinho.','I’ve eaten. That’s what Savra would have asked. Today I had to remember on my own.']);
      if(id==='npc_mara'&&r.lost==='npc_thalindra')return tr(['A chave ficou comigo. Abri a janela do arquivo como ela gostava.','I kept the key. I opened the archive window the way she liked it.']);
      if(id==='npc_gruta'&&r.lost==='npc_liora'&&s.day===r.resolved+1)return tr(['Hoje fecho cedo. Deixei a última cadeira virada pro palco.','I’m closing early. I left the last chair facing the stage.']);
      if(id==='npc_gruta'&&!r.pip)return tr(['Guardei a colher. Ainda dou por mim separando dois garfos.','I kept the spoon. I still find myself setting out two forks.']);
      if(id==='npc_pip'&&r.pip&&s.day===r.resolved+1)return visitLine(v,id);
      return;
    }
    if(v.quests[crisis]?.done)return;
    if(id==='npc_pip'&&wheel(r))return tr(['O Hund marcou a volta em azul. Se eu me perder, é só seguir o cano.','Hund marked the way back in blue. If I get lost I just follow the pipe.']);
    if(id==='npc_savra'&&wheel(r))return tr(['Sael me deu a hora. Até lá, a gente se reveza aqui na cabeceira.','Sael gave me the time. Until then we take turns by the bed.']);
    if(id==='npc_pip')return tr(['Você é o fazendeiro novo? Espera. Eu já perguntei isso. Nesse mapa, qual dessas duas casas é a minha?','Are you the new farmer? Wait. I already asked that. On this map, which of these houses is mine?']);
    if(id==='npc_savra'&&r.wheel)return tr(['Hund já está na roda. Me traz a hora da maré? Pede ao Sael pra conferir os carimbos de Nela.','Hund’s at the wheel. Can you get me the tide time? Ask Sael to check Nela’s postmarks.']);
    if(id==='npc_savra'&&r.tide)return tr(['Anotei a hora que o Sael passou. Leva o mapa pro Hund antes que a maré vire.','I wrote down the time Sael gave me. Take the map to Hund before the tide turns.']);
    if(id==='npc_savra')return tr(['A febre do Pip baixa e volta. Hund conhece os canos. Sael lê a maré pelos carimbos de Nela. Preciso dos dois.','Pip’s fever keeps coming back. Hund knows the pipes. Sael reads the tide from Nela’s postmarks. I need both.']);
    if(id==='npc_liora'&&!v.stories?.fever)return tr(['Gruta, me dá a entrada? É só o começo que eu perdi. Ah… achei que fosse ela.','Gruta, give me my cue? I only lost the start. Oh… I thought you were her.']);
    if(id==='npc_yael'&&v.encounters?.vida_letra&&v.encounters.vida_letra<s.day){
      return v.flags.pedra_ilessa_yael?tr([
        'Deixei o embrulho junto da chave da Sethra. Ela guardou sem escutar. Eu lavei os pratos, ela secou. Fazia anos.',
        'I left the parcel by Sethra’s key. She put it away without listening. I washed, she dried. It’s been years.'
      ]):tr([
        'Sethra trouxe a vela. Eu segurei até Mara querer apagar. A cera ainda tá aqui, debaixo da unha.',
        'Sethra brought the candle. I held it until Mara was ready to blow it out. Still got wax under my nail.'
      ]);
    }
    if(id==='npc_mara')return tr(['Onze tentativas de escrever meu nome. Mamãe guardou todas. Nem a primeira eu quero apagar.','Eleven tries at writing my name. Mother kept every one. I won’t erase even the first.']);
  }
  const scenes=[];
  function pair(id,a,b,hour,place,title,first,second,third,after,when){
    scenes.push({id:'vida_'+id,hour,place,title,when,after,lines:[['npc_'+a,...first],['npc_'+b,...second],['npc_'+a,...third]]});
  }
  pair('letra','mara','tovin',8,'House_Registry',['Onze tentativas','Eleven tries'],
    ['Vira a escritura. Lina guardou até o primeiro M.','Turn the deed over. Lina kept even the first M.'],
    ['Quer que eu passe a limpo?','Shall I make a clean copy?'],
    ['Quero que você sente aqui e tente fazer igual. Eu começo.','I want you to sit here and try to make one like it. I’ll start.'],
    ['Dois alfabetos na mesma folha.','Two alphabets on one page.'],'before');
  pair('mapa','pip','gruta',8,'House_Inn',['A volta pra casa','The way home'],
    ['Se eu esquecer a rua, tem outra cópia?','If I forget the street, is there another copy?'],
    ['Tem uma em cada bolso. E eu vou esperar na porta.','One in each pocket. And I’ll wait at the door.'],
    ['Desenha você também. Senão eu passo direto.','Draw yourself too. Or I’ll walk right past.'],
    ['Uma figura de avental marca o fim da rua.','A figure in an apron marks the end of the street.'],'before');
  pair('volta','pip','gruta',8,'House_Inn',['A porta aberta','The open door'],
    ['Hoje eu achei a porta sem olhar o papel.','Today I found the door without looking at the paper.'],
    ['Eu devia ter ido buscar você naquela noite.','I should have gone to get you that night.'],
    ['Hoje você veio. Vamos entrar?','You came today. Shall we go in?'],
    ['Um mapa dobrado ao lado de dois pratos.','A folded map beside two plates.'],'pip');
  pair('turnos','hund','orlan',8,'House_Inn',['A escala','The rota'],
    ['Eu levo a mochila. Quem pega a primeira noite?','I’ll take the bag. Who takes the first night?'],
    ['Eu. O Pip escreveu seu nome na segunda.','I will. Pip put your name down for the second.'],
    ['Ele ainda achava que eu precisava dormir.','He still thought I needed sleep.'],
    ['Uma escala de visitas com a letra de Pip.','A visiting rota in Pip’s handwriting.'],'loss');
  pair('ensaio','liora','gruta',19,'House_Inn',['Outra entrada','Another cue'],
    ['Não lembro se era aqui que eu errava.','I forget if this is where I used to go wrong.'],
    ['Aqui você me devia seis jantares.','This is where you owed me six dinners.'],
    ['Sete. Olha, já voltei a lembrar.','Seven. Look, my memory’s coming back.'],
    ['Uma colher volta a marcar o compasso.','A spoon keeps time again.'],'song');
  function eligible(s,row){
    if(!active(s))return false;
    const v=s.village,r=live(v);
    if(row.when==='before')return !v.quests[crisis]?.done;
    if(!r.resolved||s.day<=r.resolved||v.quests.mq_act4_05_final_choice?.done)return false;
    return row.when==='pip'?r.pip:row.when==='loss'?!r.pip:!v.flags.liora_morta;
  }
  function lines(v,row){
    if(row.when==='pip'&&!v.chainLog.sq_pip_3?.done)
      return [row.lines[0],['npc_gruta','Eu esperei no batente mesmo assim.','I waited in the doorway anyway.'],row.lines[2]];
    if(row.when==='pip'&&v.chainLog.sq_pip_3.choice==='cobrar')
      return [row.lines[0],['npc_gruta','Daquela vez sentei no degrau e deixei você falar sozinho. Ainda quer uma resposta?','Last time I sat on the step and let you do all the talking. Still want an answer?'],['npc_pip','Quero. Senta mais pra lá. Hoje eu fico aqui também.','I do. Scoot over. I’m sitting here too.']];
    if(row.when==='song'&&v.stories?.fever?.answer==='beat')
      return [row.lines[0],['npc_gruta','Duas batidas. Quer tentar?','Two taps. Want to try?'],['npc_liora','A primeira é sua.','You take the first one.']];
    return row.lines;
  }
  function valid(v,day){
    const r=v.rescue;
    if(!r||typeof r!=='object'||Array.isArray(r)||!v.quests?.[life]?.done||!v.flags)return false;
    const keys=['wheel','tide','records','voice','partner','plan','resolved','pip','lost','comfort'];
    if('comfort' in r&&(!r.resolved||!r.pip||!r.lost||day<=r.resolved||!['stay','space'].includes(r.comfort)))return false;
    if('lost' in r&&r.lost!==r.partner)return false;
    if(Object.keys(r).some(k=>!keys.includes(k)))return false;
    if(['wheel','tide','records','voice'].some(k=>k in r&&r[k]!==true))return false;
    if('partner' in r&&(typeof r.partner!=='string'||!v.quests.mq_act4_01_litany_complete?.done||!Object.hasOwn(volunteers,r.partner)||v.romance?.[r.partner]?.stage<2||!v.romance?.[r.partner]))return false;
    if(!r.partner&&(r.records||r.voice))return false;
    if('plan' in r){
      const plans=wheel(r)&&archive(r)?['valve','watch']:wheel(r)||archive(r)?['ready']:['rush'];
      if(!plans.includes(r.plan))return false;
    }
    if(!('resolved' in r))return !v.quests[crisis]?.done&&!('lost' in r)&&!('pip' in r);
    const expected=risks(r,r.plan);
    return !!r.plan&&Number.isSafeInteger(r.resolved)&&r.resolved>0&&r.resolved<=day&&
      v.quests[crisis]?.done&&v.quests[crisis].finishedDay===r.resolved&&r.pip===expected.pip&&
      (r.lost||null)===expected.lost&&!!v.flags.pip_morto===!r.pip&&!!v.flags.liora_morta===(r.lost==='npc_liora');
  }
  const api={life,crisis,active,absent,progress,warning,review,resolve,offer,reply,visit,line,scenes,eligible,lines,valid};
  globalThis.VidaMoradores=api;
  if(typeof module!=='undefined')module.exports=api;
})();
