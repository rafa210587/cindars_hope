// O save guarda a data de cada assunto pendente. O texto é escolhido no idioma da conversa.
(()=>{
  'use strict';
  const social=globalThis.DimensoesSociais||(typeof require==='function'?require('./dimensoes-sociais.js'):null);
  const D=globalThis.AldeiaDados||require('./aldeia-dados.js');
  const M=globalThis.EncontrosMoradores||require('./encontros-moradores.js');
  const R=globalThis.RelacoesMoradores||require('./relacoes-moradores.js');
  const missed=globalThis.AniversariosEsquecidos||require('./aniversarios-esquecidos.js');
  const F=globalThis.FalasReacoes||require('./reacoes-falas.js');
  const topics=new Map();
  for(const [key,[who,...text]] of Object.entries(F.lines))topics.set(key,{npc:'npc_'+who,text});
  for(const [npc,text] of Object.entries(missed))topics.set('falta_'+npc,{npc,text});
  for(const [who,recipient,...text] of F.gifts)topics.set('lembranca_'+who,{npc:'npc_'+who,target:'npc_'+recipient,text});
  const present=(v,npc)=>!M.absent(v,npc);
  const active=(v,t)=>present(v,t.npc)&&(!t.target||present(v,t.target));
  function valid(log,day){
    return !!log&&typeof log==='object'&&!Array.isArray(log)&&Object.entries(log).every(([key,n])=>
      topics.has(key)&&Number.isSafeInteger(n)&&n>=1&&n<=day);
  }
  function queue(s,key,delta=0){
    const t=topics.get(key),v=s.village;
    if(!active(v,t))return;
    const log=v.remarks??={};
    if(log[key]&&(!t.target||s.day-log[key]<=7))return;
    log[key]=s.day;
    if(delta)social?.act(v,t.npc,delta>0?'help':'harm');
    if(delta)v.friend[t.npc]=Math.max(0,(v.friend[t.npc]||0)+delta);
  }
  function closing(s,close){
    const v=s.village,date=(s.day-1)%112+1;
    const id=Object.keys(D.birthdays).find(id=>D.birthdays[id]===date);
    if(!id)return;
    const key='falta_'+id;
    if(v.remarks)delete v.remarks[key];
    if(close(v,id)&&!v.daily['talk'+id]&&!v.daily['gift'+id]&&v.moments?.['aniversario_'+id]!==s.day)queue(s,key);
  }
  function gift(s,id){
    const v=s.village,options=[];
    for(const [key,t] of topics){
      if(t.target!==id||!active(v,t)||!v.friend[t.npc]||v.remarks?.[key])continue;
      const link=R.sente(t.npc,id).find(r=>r[2]!=='segredo');
      if(!link)continue;
      options.push({key,score:Math.abs(link[3])+M.bond(s,t.npc,id)});
    }
    if(!options.length)return;
    // Um único conhecido comenta. Entre laços de mesmo peso, varia com o dia.
    const best=options.filter(o=>o.score===Math.max(...options.map(o=>o.score)));
    queue(s,best[(s.day-1)%best.length].key);
  }
  const choices={
    pip_cobrou_gruta:'porta',pip_conversa_gruta:'cadeira',gruta_contou_pip:'cadeira',
    silencio_publico:'recibos',silencio_particular:'visita',thalindra_contou_liora:'livro',
    corvus_copia_mara:'copia',paradeiro_desconhecido:'busca'
  };
  function choice(s,flags){
    for(const flag of flags){
      if(choices[flag])queue(s,choices[flag]);
      if(flag==='tibbet_traido'){queue(s,'confianca');queue(s,'ouvido');}
      if(flag==='vigilia_tibbet'||flag==='tibbet_vela_deixada'){
        for(const key of ['trigo','sopa','mesa'])queue(s,key,1);
      }
    }
  }
  function returned(s){
    if(s.adv.run!==2||!s.village)return;
    if(!s.village.flags.pipPerguntouFila)queue(s,'fila');
    queue(s,M.phase(s.village)===2?'pulso':'aviso');
  }
  function cheapSale(s){
    const v=s.village;
    if(v.daily.cheapSale)return;
    v.daily.cheapSale=true;
    queue(s,'mercadoria',1);queue(s,'pechincha');
  }
  function thrall(s,freed){
    const v=s.village,q=v?.quests?.mq_act3_02_thrall_mercy;
    if(!q)return;
    if(freed){
      if(q.freed===1)for(const key of ['pedra','vigia','margem'])queue(s,key,1);
    }else if(!v.flags.thrallLosses&&Object.entries(s.adv.kills).reduce((n,[id,k])=>n+(id.endsWith('_thrall')?k:0),0)>=3){
      v.flags.thrallLosses=true;
      queue(s,'mortos',-1);queue(s,'velas',-1);
    }
  }
  function current(s,id){
    const t=topics.get(s.village.daily?.remark);
    if(t?.npc===id&&active(s.village,t))return t.text[globalThis.Idioma?.atual()==='en'?1:0];
  }
  function talk(s,id){
    const v=s.village;
    delete v.daily.remark;
    const pending=Object.entries(v.remarks||{});
    const priority=key=>key==='fila'?0:key.startsWith('falta_')?1:topics.get(key).target?3:2;
    pending.sort(([a],[b])=>priority(a)-priority(b));
    for(const [key,day] of pending){
      const t=topics.get(key);
      if(t.npc!==id)continue;
      const age=s.day-day;
      if(key==='fila'&&(age===0||age===1&&s.hour<6))continue;
      delete v.remarks[key];
      if(!active(v,t)||t.target&&age>7)continue;
      if(key==='aviso'&&M.phase(v)===2)continue;
      if(key==='fila')v.flags.pipPerguntouFila=true;
      v.daily.remark=key;
      return current(s,id);
    }
  }
  const api={valid,closing,gift,choice,returned,cheapSale,thrall,current,talk};
  globalThis.ReacoesMoradores=api;
  if(typeof module!=='undefined')module.exports=api;
})();
