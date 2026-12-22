'use strict';
// Inventário do protótipo. Somente leitura, usa partidas novas em memória.
const E=require('../estado'),V=require('../aldeia'),D=require('../aldeia-dados'),R=require('../rotinas-cidade');
const C=require('../cenas-moradores'),J=require('../escolhas-oficios'),M=require('../encontros-moradores');
const A=require('../aventura'),fs=require('node:fs'),path=require('node:path');
const ids=Object.keys(R.profiles),rows=Object.entries(J.scenes);
const arcs=rows.filter(([k])=>k.endsWith('_return')).map(([k,[owner,,,outcomes]])=>{
  const key=k.slice(0,-7),answers=Object.keys(J.scenes[key][3]);
  return {key,owner,peer:J.scenes[key+'_'+answers[0]][0],endings:Object.keys(outcomes).length};
});
const meetings=Object.values(M.scenes).filter(q=>q.request||q.story);
const dir=path.resolve(__dirname,'..');
const sources=fs.readdirSync(dir).filter(p=>p.endsWith('.js')&&p!=='cenas-moradores.js')
  .map(p=>[p,fs.readFileSync(path.join(dir,p),'utf8')]);
const roster=ids.map(id=>{
  const scenes=C.ids.filter(k=>k.startsWith('sq_'+id.slice(4)+'_')||k.startsWith('trust_'+id+'_'));
  const own=arcs.filter(x=>x.owner===id);
  return {id,name:D.people[id].name,scenes:scenes.length,choices:scenes.flatMap(k=>C.get(k).choices).length,
    arcs:own.map(x=>x.key),endings:own.reduce((a,x)=>a+x.endings,0),peer:arcs.filter(x=>x.peer===id).map(x=>x.key),
    meetings:meetings.filter(q=>q.story?q.story.a===id:scenes.includes(q.request)).map(q=>q.id)};
});
const flags=[...new Set(C.ids.flatMap(k=>C.get(k).choices.flatMap(c=>c.flags||[])))];
const noLiteral=flags.filter(flag=>!sources.some(([,src])=>new RegExp('\\b'+flag+'\\b').test(src)));
function setup(id,hour){
  const s=E.novo();A.init(s);V.init(s);s.hour=hour;
  const v=s.village;v.quests.mq_act1_00.done=true;v.friend[id]=150;v.chosen=id;
  const p=R.plan(s,id);s.scene=p.place?.startsWith('House_')?'interior':p.place;
  s.house=s.scene==='interior'?p.place:null;v.room=D.homes[s.house]?.rooms[0];return s;
}
const pending=[],exposed=[];
for(const q of D.chains){
  const s=setup(q.npc,R.night(q.npc)?21:12),v=s.village;
  s.adv.chapter=5;
  for(const prev of D.chains.filter(a=>a.npc===q.npc&&a.step<q.step))v.chainLog[prev.id]={done:true};
  V.act(s,'v:residents:request:'+q.id);
  const options=V.actions(s,'residents').filter(a=>a.id.startsWith('v:residents:scene:'+q.id+':')&&a.disabled);
  for(const a of options){
    if(C.get(q.id).choices.some(c=>[a.label,a.detail,a.disabled].some(t=>t.includes(c.label.pt))))exposed.push(a.id);
  }
  if(options.length)pending.push({quest:q.id,labels:options.map(a=>a.label),reason:options[0].disabled});
}
const rest=[];
for(const hour of [10,21]){
  const s=setup('npc_orlan',hour),id='v:residents:favor:npc_orlan';
  s.hp=1;s.gold=1000;s.village.flags.service_unlock_orlan_reserved_room=true;s.bag.reserved_room_key=1;
  const row=V.actions(s,'residents').find(a=>a.id===id);
  const random=Math.random;
  try{
    Math.random=()=>0;
    if(row&&!row.disabled)V.act(s,id);
  }finally{Math.random=random;}
  rest.push({hour,allowed:!!row&&!row.disabled,day:s.day,wake:s.hour,hp:s.hp,gold:s.gold});
}
const pip=setup('npc_pip',12);pip.village.flags.pip_morto=true;
const talk='v:residents:talk',before=pip.village.friend.npc_pip;
const allowed=V.actions(pip,'residents').some(a=>a.id===talk&&!a.disabled);
if(allowed)V.act(pip,talk);
console.log(JSON.stringify({summary:{residents:ids.length,scenes:C.ids.length,choices:roster.reduce((a,x)=>a+x.choices,0),
  owners:new Set(arcs.map(a=>a.owner)).size,arcs:arcs.length,endings:arcs.reduce((a,x)=>a+x.endings,0),
  meetings:meetings.length,flags:flags.length,noLiteral:noLiteral.length,pending:pending.length,exposed:exposed.length,pendingLabels:pending.reduce((n,q)=>n+q.labels.length,0)},
  rest,pip:{place:R.plan(pip,'npc_pip').place,allowed,before,after:pip.village.friend.npc_pip},roster,arcs,noLiteral,pending},null,2));
