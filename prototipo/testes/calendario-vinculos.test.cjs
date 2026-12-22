'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),D=require('../aldeia-dados'),C=require('../calendario-vinculos');
const R=require('../rotinas-cidade'),L=require('../ciclo-lunar');
require('../aventura');require('../idioma-catalogo');require('../idioma');
function state(day,hour=11,phase=0){
  const s=E.novo();Object.assign(s,{day,hour,scene:'town',x:308/1250,y:399/833});
  const v=s.village;v.weather='Sol';v.visitor=null;
  if(phase>=1)v.quests.mq_act1_05_fragmento_da_agua={done:true};
  if(phase===2)v.chainLog.sq_thalindra_3={done:true,choice:'liora'};
  return s;
}
function meet(s,id){
  const p=R.plan(s,id);s.house=p.place?.startsWith('House_')?p.place:null;
  s.scene=s.house?'interior':p.place;s.village.chosen=id;
  s.village.room=D.homes[s.house]?.rooms[0];
}
const key=e=>'v:residents:moment:'+e.id;
function reload(s){
  let raw;const store={getItem:()=>raw,setItem:(_,v)=>raw=v};
  assert.ok(E.salvar(s,'teste',store));const copy=E.carregar('teste',store);assert.ok(copy);return copy;
}
test('28 moradores, 112 dias, luas e vínculos públicos sem notas privadas',()=>{
  assert.equal(C.roster.length,28);assert.deepEqual(Object.keys(C.profiles).sort(),[...C.roster].sort());
  assert.equal(new Set(Object.values(D.birthdays)).size,28);
  for(const id of C.roster){
    const p=C.profiles[id],birth=C.date(D.birthdays[id]+112);
    assert.equal(birth.birthday,id);assert.equal(birth.year,2);
    assert.equal(birth.moon,L.phase(D.birthdays[id]).moon);
    assert.match(p.hex,/^#[0-9a-f]{6}$/i);
    for(const pair of [p.goal,p.description,p.inspiration,p.color])assert.ok(pair[0]&&pair[1]);
    for(const tag of D.preferences[id].flat())assert.ok(C.taste(tag)?.every(Boolean),tag);
    assert.ok(C.links(id).length);
    for(const [from,to,type,...notes] of C.links(id)){
      assert.ok(D.people[from]&&D.people[to]);assert.ok(!['segredo','amor'].includes(type));assert.equal(notes.length,0);
    }
  }
  for(let n=1;n<=224;n++){
    const d=C.date(n),v=V.calendar(state(n));
    assert.equal(C.seasons[d.season][0],v.season);assert.equal(d.day,v.day);
    assert.equal(d.year,v.year);assert.equal(d.peak,L.event(n));
  }
});
test('todos os 67 momentos estão disponíveis na rotina e mudam de fala nas três fases',()=>{
  assert.equal(new Set(C.events.map(e=>e.id)).size,67);
  for(const e of C.events){
    assert.equal(e.lines.length,3);assert.equal(new Set(e.lines.map(p=>p[0])).size,3,e.id);
    for(const [pt,en] of [e.title,...e.lines,e.visit,e.result])assert.ok(pt&&en&&pt!==en,e.id);
    const day=Array.from({length:224},(_,i)=>i+1).find(n=>C.today({day:n,village:{weather:'Chuva'}}).includes(e));
    assert.ok(day,e.id);
    for(const phase of [0,1,2]){
      const s=state(day,0,phase);if(e.kind==='rain')s.village.weather='Chuva';
      for(;s.hour<24;s.hour++)if(C.available(s,e)&&s.hour>=C.windowFor(e)[0])break;
      assert.ok(s.hour<24,e.id);meet(s,e.npc);
      const v=s.village,act=V.actions(s,'residents').find(a=>a.id===key(e));
      assert.ok(act&&!act.disabled,e.id);assert.ok(act.detail.includes(e.lines[phase][0]),act.detail);
      if(e.kind==='birthday')assert.equal(V.act(s,'v:residents:talk'),e.lines[phase][0]);
      const before=v.friend[e.npc]||0,gold=s.gold;
      assert.ok(V.act(s,key(e)).includes(e.result[0]));
      V.act(s,key(e));assert.equal(v.friend[e.npc],before+1);assert.equal(s.gold,gold);
      assert.equal(v.moments[e.id],s.day);
    }
  }
});
test('a barraca exige presença e compartilha a participação com a conversa e o save',()=>{
  const s=state(7),id='npc_sylveth',action='v:festival:moment:momento_trigo';
  s.x=.9;V.act(s,action);assert.equal(s.village.moments,undefined);
  s.x=308/1250;V.act(s,action);assert.equal(s.village.friend[id],1);
  const copy=reload(s);meet(copy,id);V.act(copy,'v:residents:moment:momento_trigo');
  assert.equal(copy.village.friend[id],1);assert.equal(copy.village.daily.festival,undefined);
  copy.day+=112;V.act(copy,'v:residents:moment:momento_trigo');assert.equal(copy.village.friend[id],2);
});
test('aniversário, festa e convergência convivem no último dia sem vazar para o ano seguinte',()=>{
  const s=state(112,21),v=s.village;meet(s,'npc_maelor');
  const active=()=>V.actions(s,'residents').filter(a=>a.id.includes(':moment:'));
  assert.equal(active().length,2);
  for(const a of active())V.act(s,a.id);
  V.act(s,'v:festival:moment:momento_lacos');
  assert.equal(v.friend.npc_maelor,2);assert.equal(v.friend.npc_pip,1);
  V.advanceHours(s,3);assert.equal(s.day,113);assert.equal(active().length,0);
  assert.equal(C.date(s.day).day,1);
});
test('noite, madrugada e chuva respeitam os limites e o período de repetição',()=>{
  const s=state(21,19),v=s.village;
  const nyx=C.events.find(e=>e.id==='momento_lamparina'),late=C.events.find(e=>e.kind==='late');
  assert.ok(!C.available(s,nyx));s.hour=20;meet(s,nyx.npc);V.act(s,key(nyx));assert.ok(C.taken(s,nyx));
  V.advanceHours(s,4);assert.ok(!C.today(s).includes(nyx));assert.ok(C.available(s,late));
  V.act(s,key(late));assert.ok(C.taken(s,late));s.hour=2;assert.ok(!C.available(s,late));
  s.day=29;assert.ok(!C.taken(s,late));s.hour=11;meet(s,'npc_savra');
  const rain=C.events.find(e=>e.kind==='rain'&&e.npc==='npc_savra');
  v.weather='Sol';V.act(s,key(rain));assert.ok(!C.taken(s,rain));
  v.weather='Chuva';meet(s,rain.npc);V.act(s,key(rain));assert.ok(C.taken(s,rain));
  s.day=30;assert.ok(C.taken(s,rain));s.day=57;assert.ok(!C.taken(s,rain));
});
test('visita à fazenda, aniversário em inglês, recarga e limites do registro',()=>{
  const s=state(3,8);s.scene='farm';s.village.visitor='npc_pip';
  const id='v:visitors:moment:aniversario_npc_pip';
  Idioma.selecionar('en');
  try{
    assert.equal(V.actions(s,'visitors').find(a=>a.id===id).label,C.profiles.npc_pip.visit[1]);
    assert.match(V.act(s,id),/pigeonhole/);
  }finally{Idioma.selecionar('pt-BR');}
  const copy=reload(s);copy.hour=11;meet(copy,'npc_pip');
  V.act(copy,'v:residents:moment:aniversario_npc_pip');assert.equal(copy.village.friend.npc_pip,1);
  for(const bad of [{fake:1},{aniversario_npc_pip:4},{aniversario_npc_pip:115},{momento_trigo:{}},[]])assert.ok(!C.valid(bad,3));
});
test('Liora só deixa de participar com perda confirmada depois do Fragmento da Vida',()=>{
  const s=state(42,19,2);assert.ok(C.today(s,'npc_liora').length);
  s.village.quests.mq_act3_05_fragment_of_life={done:true};assert.ok(C.today(s,'npc_liora').length);
  s.village.flags.liora_morta=true;assert.equal(C.today(s,'npc_liora').length,0);
});

test('picos lunares respeitam os turnos e não começam na madrugada anterior',()=>{
  const s=state(7,0);
  const moon=C.today(s).filter(e=>e.kind==='moon');
  assert.equal(moon.length,2);
  const maelor=moon.find(e=>e.npc==='npc_maelor'),liora=moon.find(e=>e.npc==='npc_liora');
  assert.equal(C.available(s,maelor),false);
  s.hour=18;
  assert.equal(C.available(s,maelor),false);
  assert.equal(C.available(s,liora),true);
  s.hour=20;
  assert.equal(C.available(s,maelor),true);
  s.hour=22;
  assert.equal(C.available(s,liora),false);
});
