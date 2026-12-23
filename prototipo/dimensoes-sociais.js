// A amizade continua no registro original. As demais medidas são independentes.
(()=>{
  'use strict';
  const D=globalThis.AldeiaDados||require('./aldeia-dados.js');
  const M=globalThis.EncontrosMoradores||require('./encontros-moradores.js');
  const R=globalThis.RelacoesMoradores||require('./relacoes-moradores.js');
  const profiles={...(globalThis.VinculosSemeioBrasa||require('./vinculos-semeio-brasa.js')),
    ...(globalThis.VinculosVeuGelo||require('./vinculos-veu-gelo.js'))};
  const known=id=>Object.hasOwn(profiles,id);
  const candidate=id=>known(id)&&D.romanceable.includes(id);
  const absent=M.absent;
  const tr=(pt,en)=>globalThis.Idioma?.atual()==='en'?en:pt;
  const clamp=n=>Math.max(0,Math.min(100,n));
  function snapshot(v,id){
    if(!known(id))return null;
    if(v.social?.[id])return {...v.social[id]};
    const steps=[1,2,3].filter(i=>v.chainLog?.['sq_'+id.slice(4)+'_'+i]?.done||v.chainLog?.['trust_'+id+'_'+i]?.done).length;
    const stage=candidate(id)&&v.romance?.[id]?.stage;
    const betrayal=id==='npc_tibbet'&&v.flags?.tibbet_traido;
    const resentment=betrayal?60:v.attitude?.[id]==='hatred'?40:v.attitude?.[id]==='disdain'?20:0;
    const row={trust:betrayal?0:Math.max(stage?24:0,steps*12),respect:Math.max(stage?12:0,steps*8),resentment};
    if(stage)row.attraction=stage===1?10:30;
    return row;
  }
  const causes={
    request:['Pedido cumprido','Request fulfilled'],visit:['Presença no calendário','Calendar visit'],
    invite:['Encontro','Invitation'],talk:['Conversa','Conversation'],offend:['Presente indesejado','Unwanted gift'],
    help:['Gesto de ajuda','Helping out'],harm:['Violência','Violence'],confess:['Interesse correspondido','Mutual interest'],
    choice:['Escolha pessoal','Personal choice'],echo:['Reação de alguém próximo','Response through a close tie'],
    repair:['Pedido de desculpas','Apology']
  };
  const measures={trust:['Confiança','Trust'],respect:['Respeito','Respect'],resentment:['Ressentimento','Resentment'],attraction:['Atração','Attraction']};
  function feedback(r){
    if(!r.last)return '';
    return [tr(...causes[r.last]),...Object.keys(measures).filter(k=>r['d_'+k]).map(k=>{
      const n=r['d_'+k];return tr(...measures[k])+' '+(n>0?'+':'')+n;
    })].join(' · ');
  }
  const gifts=globalThis.DescobertasPresentes||require('./descobertas-presentes.js');
  const fish='item_fish_common';
  function tasteKey(id,gift){
    if(!known(id)||!gift||/_senya[123]$/.test(gift))return;
    if(id==='npc_pip'&&gift===fish)return fish;
    const tags=D.giftItems[gift]||(gift.startsWith('item_fish_')?['gift_fish']:[]);
    const [love,like,avoid,hate]=D.preferences[id];
    return tags.find(t=>hate.includes(t))||tags.find(t=>avoid.includes(t))||
      (love.includes(gift)?gift:tags.find(t=>like.includes(t)));
  }
  function gift(v,id,item){
    const key=tasteKey(id,item);
    if(!key||absent(v,id))return;
    const row=change(v,id,'gift',0,0);
    const list=row.tastes??=[];
    if(!list.includes(key))list.push(key);
    return key;
  }
  // Cada chave identifica uma fala efetivamente ouvida. A variante fica congelada no diário.
  const topics={...(globalThis.DescobertasSemeio||require('./descobertas-semeio.js')),
    ...(globalThis.DescobertasBrasa||require('./descobertas-brasa.js')),
    ...(globalThis.DescobertasVeu||require('./descobertas-veu.js'))};
  const facts=['role','color','goal','principle','inspiration'];
  const sources={
    pip:'hund',sylveth:'tibbet',eiran:'hund',mirela:'liora',liora:'gruta',renko:'mella',
    yael:'maelor',thalindra:'liora',corvus:'tibbet',mara:'tovin',gurd:'hund',ozzra:'sael',
    hess:'mirela',hund:'gurd',gruta:'orlan',alaric:'hund',orlan:'gruta',tovin:'mara'
  };
  function discovery(v,id){
    const r=snapshot(v,id),heard=r.heard||{};
    const met=!!(Object.keys(heard).length||r.conversations||r.outing||r.tastes?.length||r.attraction!=null||
      v.invitations?.[id]?.state==='done'||v.moments?.['aniversario_'+id]||
      v.chainLog?.['sq_'+id.slice(4)+'_1']?.done||v.chainLog?.['trust_'+id+'_1']?.done);
    return {met,tastes:r.tastes||[],...Object.fromEntries(facts.map(k=>[k,Object.hasOwn(heard,k)]))};
  }
  function memory(v,id,key){
    const phase=v.social?.[id]?.heard?.[key];
    if(phase==null)return null;
    if(key==='role'){
      const line=D.dialogues[id].node_role.text;
      return globalThis.Idioma?.texto?.(line)||line;
    }
    const row=topics[id][key],index=key==='inspiration'?2+2*phase:2;
    return tr(row[index],row[index+1]);
  }
  function remember(v,id,key){
    if(!known(id)||absent(v,id))return;
    const row=change(v,id,'heard',0,0);
    (row.heard??={})[key]??=M.phase(v);
  }
  function introduce(v,id){remember(v,id,'role');}
  function subject(s,id,plan){
    const v=s.village,r=snapshot(v,id);
    if(!r||absent(v,id)||r.resentment||plan.meeting||!v.daily['talk'+id])return;
    if(id==='npc_corvus'&&!v.quests.mq_act1_00?.done)return;
    const found=discovery(v,id),node=v.node;
    const related=sources[id.slice(4)],peer=related&&'npc_'+related;
    const shared=peer&&together(v,id,peer);
    const personal=!!(r.outing||v.invitations?.[id]?.state==='done'||
      v.chainLog?.['sq_'+id.slice(4)+'_1']?.done||v.chainLog?.['trust_'+id+'_1']?.done);
    const occasion=v.daily['gift'+id]||v.moments?.['aniversario_'+id]===s.day;
    const canTell=!peer||!absent(v,peer);
    const work=node==='node_service'||node==='node_service_2';
    const local=node==='node_town'||node==='node_town_2'||node==='node_rumor'||node==='node_rumor_2';
    if(!found.inspiration&&canTell&&(local||work||node==='node_greeting')&&
      (shared||v.daily.inviteRecall===id||((personal||r.trust>=24)&&(local||work))))return 'inspiration';
    if(!found.color&&(node==='node_role'||node==='node_role_2'||occasion&&node==='node_greeting'))return 'color';
    if(!found.goal&&work){
      if(id==='npc_sael'&&absent(v,'npc_pip'))return;
      if(id==='npc_maelor'&&!M.phase(v)&&!personal)return;
      return 'goal';
    }
    if(!found.principle&&(node==='node_advice'||personal&&local))return 'principle';
  }
  function followUp(s,area,id,plan,opt){
    const v=s.village,key=subject(s,id,plan);
    if(!key)return;
    const row=topics[id][key];
    opt(area+':say:learn_'+key,tr(row[0],row[1]),'','',()=>{
      remember(v,id,key);
      v.node='heard_'+id+'_'+key;
      return memory(v,id,key);
    });
    return true;
  }
  // O relógio registra encontros mesmo sem o jogador. O diário só guarda os presenciados.
  function witness(s,q){
    const v=s.village;
    if(!q||v.witnessed?.[q.id]||M.active(s)!==q)return false;
    (v.witnessed??={})[q.id]=s.day;
    return true;
  }
  function together(v,a,b){
    return M.scenes.some(q=>v.witnessed?.[q.id]&&q.pairs.some(pair=>pair.includes(a)&&pair.includes(b)));
  }
  function valid(v,day){
    const log=v.social;
    if(!log||typeof log!=='object'||Array.isArray(log))return false;
    return Object.entries(log).every(([id,r])=>{
      if(!known(id)||!r||typeof r!=='object'||Array.isArray(r))return false;
      const fields=['trust','respect','resentment'];
      if(candidate(id)&&v.romance?.[id]?.stage)fields.push('attraction');
      return fields.every(k=>Number.isInteger(r[k])&&r[k]>=0&&r[k]<=100)&&
        Object.keys(r).every(k=>fields.includes(k)||
          k==='heard'&&r[k]&&typeof r[k]==='object'&&!Array.isArray(r[k])&&
          Object.entries(r[k]).every(([fact,n])=>facts.includes(fact)&&Number.isInteger(n)&&n>=0&&n<=2)||
          k==='conversations'&&Number.isInteger(r[k])&&r[k]>=1&&r[k]<=5||
          k==='outing'&&r[k]===true||
          k==='tastes'&&Array.isArray(r[k])&&new Set(r[k]).size===r[k].length&&
          r[k].every(t=>(id==='npc_pip'&&t===fish)||D.preferences[id].flat().includes(t))||
          k==='last'&&typeof r.last==='string'&&Object.hasOwn(causes,r.last)||
          k.startsWith('d_')&&fields.includes(k.slice(2))&&Number.isInteger(r[k])&&Math.abs(r[k])<=100||
          k==='repairDay'&&Number.isInteger(r[k])&&r[k]>=1&&r[k]<=day);
    });
  }
  function change(v,id,cause,trust,respect,hurt=0,interest=0){
    const r=snapshot(v,id);
    if(!r||absent(v,id))return;
    const before={...r};
    r.trust=clamp(r.trust+trust);
    r.respect=clamp(r.respect+respect);
    r.resentment=clamp(r.resentment+hurt);
    if(r.attraction!=null)r.attraction=clamp(r.attraction+interest);
    const keys=Object.keys(measures).filter(k=>r[k]!=null);
    if(keys.some(k=>before[k]!==r[k])){
      r.last=cause;
      for(const k of keys)r['d_'+k]=r[k]-before[k];
    }
    (v.social??={})[id]=r;
    if(!r.resentment&&['hatred','disdain'].includes(v.attitude?.[id]))delete v.attitude[id];
    return r;
  }
  const strained=(v,id)=>snapshot(v,id)?.resentment>=15;
  function act(v,id,kind){
    const r=snapshot(v,id);
    if(!r)return;
    switch(kind){
      case 'request':change(v,id,kind,12,8);break;
      case 'visit':change(v,id,kind,3,1);break;
      case 'invite':if(!absent(v,id))change(v,id,kind,5,3,0,strained(v,id)?0:4).outing=true;break;
      case 'talk':{
        const row=change(v,id,kind,r.trust<10&&!r.resentment?1:0,0,0,r.resentment?0:2);
        if(row)row.conversations??=1;
        break;
      }
      case 'offend':change(v,id,kind,-1,0,3,-1);break;
      case 'help':change(v,id,kind,2,4);break;
      case 'harm':change(v,id,kind,-3,-4,8,-2);break;
      case 'confess':if(candidate(id)&&v.romance?.[id]?.stage){
        const row=change(v,id,kind,0,0);if(row){
          for(const key of Object.keys(measures))delete row['d_'+key];
          row.attraction=10;row.last=kind;row.d_attraction=10;
        }
      }break;
    }
  }
  const privateChoice=c=>c.tags?.some(tag=>['guardar_segredo','discricao','expor_segredo'].includes(tag))&&!c.tags.includes('verdade_publica');
  function choice(s,actor,c){
    const v=s.village,tags=c.tags||[],direct={[actor]:0,...c.friend};
    const match=id=>tags.reduce((n,key)=>n+(profiles[id].values[key]||0),0);
    const echoes=new Map();
    for(const [id,delta] of Object.entries(direct)){
      if(!known(id)||absent(v,id))continue;
      const emotion=c.attitude?.[id],hurt=Math.max(emotion==='hatred'?40:emotion==='disdain'?20:0,Math.min(60,-delta*8));
      change(v,id,'choice',hurt?-Math.max(6,hurt):delta,4*match(id),hurt,hurt?-5:0);
      if(privateChoice(c)||!delta)continue;
      for(const [peer,,layer,strength] of R.quemSentePor(id)){
        if(!known(peer)||absent(v,peer)||!v.friend[peer]||peer in direct||layer==='segredo'||!strength)continue;
        const live=Math.max(-3,Math.min(3,strength+R.movimento(v,peer,id)));
        if(!live)continue;
        const weight=Math.abs(live)+(M.bond(s,peer,id)?1:0);
        echoes.set(peer,(echoes.get(peer)||0)+Math.sign(live*delta)*weight);
      }
    }
    for(const [id,n] of echoes){
      const effect=Math.max(-6,Math.min(6,n+2*match(id)));
      change(v,id,'echo',0,effect,Math.max(0,-effect));
    }
  }
  function block(v,id){
    if(!known(id))return '';
    if(!candidate(id)||absent(v,id))return tr('Indisponível.','Unavailable.');
    if(id==='npc_maelor'&&(!v.chainLog?.sq_maelor_3?.done||M.phase(v)<2))
      return tr('Maelor ainda não está pronto. Avance na história.','Maelor is not ready yet. Continue the story.');
    const r=snapshot(v,id);
    if(r.resentment)return tr('Conversem sobre o que aconteceu.','Talk about what happened.');
    return r.trust<24||r.respect<12?tr('Requer 24 de confiança e 12 de respeito.','Requires 24 trust and 12 respect.'):'';
  }
  function ready(v,id){
    if(!known(id))return true;
    const r=snapshot(v,id);
    return !block(v,id)&&r.attraction>=(v.romance[id].stage===1?16:22);
  }
  function voice(v,id,day){
    const r=snapshot(v,id),p=profiles[id];
    if(!r||absent(v,id))return null;
    if(r.resentment)return p.hurt;
    const lines=[];
    if(r.trust>=24)lines.push(p.trust[M.phase(v)]);
    if(r.respect>=16)lines.push(p.respect);
    if(r.attraction&&!block(v,id))lines.push(p.attraction);
    return lines.length?lines[(day-1)%lines.length]:null;
  }
  function reply(s,id){
    const v=s.village;
    if(!known(id)||absent(v,id))return null;
    if(v.node==='gift_'+id&&v.daily['gift'+id]){
      const index=['disdain','hatred'].includes(v.daily['mood'+id])?2:0;
      return tr(gifts[id][index],gifts[id][index+1]);
    }
    if(v.node?.startsWith?.('heard_'+id+'_'))return memory(v,id,v.node.slice(id.length+7));
    if(v.node==='repair_'+id&&v.social?.[id]?.repairDay===s.day)return tr(...profiles[id].repair);
    const line=v.node==='bond_'+id&&voice(v,id,s.day);
    return line?tr(...line):null;
  }
  function offer(s,area,id,opt){
    const v=s.village,r=snapshot(v,id);
    if(!r||absent(v,id))return;
    const line=voice(v,id,s.day);
    if(line)opt(area+':bond',tr('Como estamos?','How are we doing?'),discovery(v,id).principle?tr(...profiles[id].principle):'','',()=>{v.node='bond_'+id;return tr(...line);});
    if(!r.resentment)return;
    if(id==='npc_tibbet'&&v.flags.tibbet_traido&&v.chainLog.trust_npc_tibbet_3?.done&&!v.stories?.open&&!v.stories?.space)return;
    const wait=r.repairDay+7-s.day;
    opt(area+':repair',tr('Pedir desculpas e ouvir','Apologise and listen'),
      tr('Reduz a mágoa em até 12.','Eases resentment by up to 12.'),
      wait>0?tr('Dê tempo. Dias restantes · ','Give it time. Days left · ')+wait:'',()=>{
        change(v,id,'repair',2,0,-12).repairDay=s.day;v.node='repair_'+id;
        return tr(...profiles[id].repair);
      });
  }
  function reconcile(v,id,day){change(v,id,'repair',2,0,-12).repairDay=day;}
  function consequence(v,id,trust,respect,hurt){
    // Peregrino e Nymirian usam amizade. A variação de confiança da cena vale pontos de amizade.
    if(!known(id)&&(id==='npc_vaalara_wanderer_01'||id==='npc_nymiriano'&&v.quests.mq_act3_05_fragment_of_life?.done)){
      v.friend[id]=Math.max(0,(v.friend[id]||0)+trust);
      return;
    }
    change(v,id,'choice',trust,respect,hurt);
  }
  const api={consequence,reconcile,profiles,topics,memory,followUp,introduce,snapshot,witness,together,discovery,gift,tasteKey,feedback,valid,act,choice,privateChoice,block,ready,voice,reply,offer,strained,candidate,absent};
  globalThis.DimensoesSociais=api;
  if(typeof module!=='undefined')module.exports=api;
})();
