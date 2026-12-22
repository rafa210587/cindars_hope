// Uma pista é uma lembrança de quem falou. A preferência confirmada continua no registro de presentes.
(()=>{
  'use strict';
  const D=globalThis.AldeiaDados||require('./aldeia-dados.js');
  const R=globalThis.RelacoesMoradores||require('./relacoes-moradores.js');
  const M=globalThis.EncontrosMoradores||require('./encontros-moradores.js');
  const S=globalThis.DimensoesSociais||require('./dimensoes-sociais.js');
  const stories=[...(globalThis.PistasLar||require('./pistas-lar.js')),
    ...(globalThis.PistasOficios||require('./pistas-oficios.js')),
    ...(globalThis.PistasPraca||require('./pistas-praca.js'))];
  const catalog=new Map(),speakers=new Map();
  const local=pair=>pair[globalThis.Idioma?.atual()==='en'?1:0];
  for(const [who,about,subject,pt,en,...lines] of stories){
    const item=subject.startsWith('item_')?subject:null;
    const tag=item?S.tasteKey(about,item):subject;
    const id=[who,about,subject].join('~');
    const ties=[...R.sente(who,about),...R.sente(about,who)].filter(link=>link[2]!=='segredo');
    const kind=about==='npc_pip'&&tag==='item_fish_common'?1:D.preferences[about].findIndex(row=>row.includes(tag));
    if(!ties.length||kind<0||catalog.has(id)||![2,6].includes(lines.length))throw Error('Pista inválida · '+id);
    const entry={id,who,about,tag,item,kind,question:[pt,en],lines,ties};
    catalog.set(id,entry);
    if(!speakers.has(who))speakers.set(who,[]);
    speakers.get(who).push(entry);
  }
  function valid(log,v){
    if(!log||typeof log!=='object'||Array.isArray(log))return false;
    const seen=new Set();
    for(const [id,record] of Object.entries(log)){
      const entry=catalog.get(id);
      if(!entry||!record||typeof record!=='object'||Array.isArray(record)||
        !Number.isInteger(record.phase)||record.phase<0||record.phase>2||
        Object.keys(record).some(k=>k!=='phase'&&k!=='confirmed'))return false;
      const tastes=v?.social?.[entry.about]?.tastes;
      if('confirmed' in record&&(record.confirmed!==true||!Array.isArray(tastes)||!tastes.includes(entry.tag)))return false;
      const key=entry.about+'~'+entry.tag;
      if(seen.has(key))return false;
      seen.add(key);
    }
    return true;
  }
  function line(entry,phase){
    const i=entry.lines.length===6?phase*2:0;
    return local(entry.lines.slice(i,i+2));
  }
  function confirm(v,id,item,tag){
    for(const [key,record] of Object.entries(v.tasteHints||{})){
      const entry=catalog.get(key);
      if(entry?.about===id&&entry.tag===tag&&(!entry.item||entry.item===item))record.confirmed=true;
    }
  }
  function notes(v,id){
    const rows=[];
    for(const [key,record] of Object.entries(v.tasteHints||{})){
      const entry=catalog.get(key);
      if(entry?.about!==id)continue;
      const {who,tag,kind}=entry;
      rows.push({who,tag,kind,subject:entry.item||tag,quote:line(entry,record.phase),confirmed:!!record.confirmed});
    }
    return rows;
  }
  function reply(s,who){
    const v=s.village;
    if(!v.node?.startsWith?.('hint_')||S.absent(v,who))return null;
    const id=v.node.slice(5),entry=catalog.get(id),phase=v.tasteHints?.[id]?.phase;
    return entry?.who===who&&phase!=null&&v.daily['hint'+who]===id?line(entry,phase):null;
  }
  function select(s,who,plan){
    const v=s.village,node=v.node,options=speakers.get(who);
    if(!options||!v.daily['talk'+who]||v.daily['hint'+who]||plan.meeting||S.absent(v,who)||
      S.snapshot(v,who).resentment||who==='npc_corvus'&&!v.quests.mq_act1_00?.done)return;
    const work=node==='node_service'||node==='node_service_2';
    const town=node==='node_town'||node==='node_town_2'||node==='node_rumor'||node==='node_rumor_2';
    const greeting=node==='node_greeting'&&!v.daily.inviteRecall&&!v.daily.remark;
    if(!work&&!town&&!greeting)return;
    let best,top=-Infinity;
    for(const entry of options){
      const {about,tag,ties}=entry;
      if(S.absent(v,about)||v.social?.[about]?.tastes?.includes(tag)||
        notes(v,about).some(note=>note.tag===tag))continue;
      const witnessed=S.together(v,who,about);
      // A história que chegou ao palco faz parte da confissão de Yael.
      if(who==='npc_yael'&&about==='npc_gurd'&&!v.chainLog?.sq_yael_3?.done)continue;
      if(who==='npc_yael'&&about==='npc_thalindra'&&!witnessed&&M.phase(v)<2)continue;
      const colleagues=ties.some(t=>t[2]==='oficio'||t[2]==='mentoria');
      if(work&&!colleagues&&!witnessed)continue;
      const until=(D.birthdays[about]-(s.day-1)%112+111)%112;
      if(greeting&&(until>3||!S.discovery(v,about).met))continue;
      const score=(until<=3?12-until:0)+(witnessed?6:0)+(S.discovery(v,about).met?3:0)+
        Math.max(...ties.map(t=>Math.abs(t[3])))+(node.startsWith('node_rumor')&&entry.kind>=2?2:0);
      if(score>top){best=entry;top=score;}
    }
    return best;
  }
  function offer(s,area,who,plan,opt){
    const entry=select(s,who,plan);
    if(!entry)return;
    opt(area+':say:hint_'+entry.id,local(entry.question),'','',()=>{
      const v=s.village;
      (v.tasteHints??={})[entry.id]={phase:M.phase(v)};
      v.daily['hint'+who]=entry.id;
      v.node='hint_'+entry.id;
      return reply(s,who);
    });
  }
  const api={catalog,offer,confirm,notes,reply,valid};
  globalThis.PistasMoradores=api;
  if(typeof module!=='undefined')module.exports=api;
})();
