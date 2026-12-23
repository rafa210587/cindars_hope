'use strict';
// Recortes independentes. O relógio e a posição vêm do cenário, as ações e o save vêm do jogo.
require('./preparo.cjs');
const assert=require('node:assert/strict'),E=require('../../estado'),V=require('../../aldeia');
const C=require('../../calendario-vinculos'),R=require('../../rotinas-cidade'),I=require('../../convites-moradores');
function meet(s,e){
  const p=R.plan(s,e.npc);
  s.house=p.place.startsWith('House_')?p.place:null;
  s.scene=s.house?'interior':p.place;
  s.village.chosen=e.npc;
  return V.actions(s,'residents').find(a=>a.id==='v:residents:moment:'+e.id&&!a.disabled);
}
function reload(s){
  let raw;
  const store={getItem:()=>raw,setItem:(_,v)=>raw=v};
  assert.ok(E.salvar(s,'ano',store));
  const next=E.carregar('ano',store);assert.ok(next);return next;
}
const missing=[],festivals=[],days=Array.from({length:224},(_,i)=>i+1);
for(const day of days){
  const date=C.date(I.next(day));
  assert.ok(!date.birthday&&!date.festival&&!date.social&&!date.peak);
}
assert.equal(new Set(C.events.map(e=>e.id)).size,67);
for(const e of C.events){
  const s=E.novo(),v=s.village;
  v.treeSeed=17;v.visitor=null;v.weather=e.kind==='rain'?'Chuva':'Sol';
  s.day=v.lastDay=days.find(day=>C.today({day,village:v}).includes(e));
  for(s.hour=C.windowFor(e)[0];s.hour<24&&!C.available(s,e);s.hour++){}
  assert.ok(s.hour<24,e.id);
  const action=meet(s,e);assert.ok(action,e.id);
  const first=structuredClone(s);
  V.act(s,action.id);
  assert.equal(v.moments[e.id],s.day);assert.ok(!meet(s,e));
  if(e.kind!=='festival')continue;
  festivals.push(e.id);
  const next=reload(s);
  for(const state of [first,next])state.village.lastDay=state.day=s.day+112;
  assert.equal(meet(first,e).detail,action.detail);
  const readings=new Set();
  for(const phase of [0,1,2]){
    if(phase===1)next.village.quests.mq_act1_05_fragmento_da_agua={done:true};
    if(phase===2)next.village.quests.mq_act3_05_fragment_of_life={done:true};
    const text=meet(next,e).detail;
    if(text===action.detail&&phase===0)missing.push(e.id+' sem lembrança');
    readings.add(text);
  }
  if(e.id==='momento_mare'){
    const loss=structuredClone(next);loss.village.flags.pip_morto=true;
    assert.notEqual(meet(loss,e).detail,meet(next,e).detail);
  }
  for(const ending of ['protect','seal','use']){
    next.adv.ending=ending;
    first.adv.ending=ending;
    assert.notEqual(meet(first,e).detail,meet(next,e).detail);
    readings.add(meet(next,e).detail);
  }
  if(readings.size!==6)missing.push(e.id+' com '+readings.size+'/6 variantes');
  V.act(next,action.id);
  assert.equal(next.village.moments[e.id],next.day);
  if(['npc_pip','npc_liora'].includes(e.npc)){
    first.village.quests.mq_act3_05_fragment_of_life={done:true};
    first.village.flags[e.npc==='npc_pip'?'pip_morto':'liora_morta']=true;
    assert.ok(!C.today(first).includes(e));
    V.act(first,action.id);assert.ok(!first.village.moments?.[e.id]);
  }
}
assert.equal(festivals.length,8);
// Aniversário, Convergência e Ano Novo coincidem. A carta deve aguardar outra data.
const last=E.novo();
last.day=last.village.lastDay=112;last.hour=21;last.village.treeSeed=17;
last.village.friend.npc_pip=10;last.village.visitor=null;
I.dawn(last);assert.ok(!I.active(last));
for(const id of ['aniversario_npc_maelor','momento_sombras','momento_lacos']){
  const action=meet(last,C.events.find(e=>e.id===id));assert.ok(action,id);
  V.act(last,action.id);assert.equal(last.village.moments[id],112);
}
last.day=last.village.lastDay=113;last.hour=6;
I.dawn(last);assert.equal(I.active(last)?.r.day,I.next(113));
console.log('67 momentos, 224 datas de convite, 8 festas com recarga e ausências de Liora e Pip.',missing);
assert.equal(missing.length,0);

// A data vem do calendário. Uma entrega ocupa dois tipos e fecha as duas ações.
const spot=require('../../barraca-festival').spot;
for(const e of C.events.filter(e=>e.kind==='festival')){
  const s=E.novo();
  s.day=s.village.lastDay=days.find(d=>C.date(d).festival?.id===e.when);
  Object.assign(s,{scene:'town',hour:C.windowFor(e)[0],x:spot.x,y:spot.y});
  const entregar=(q,id)=>E.dispatch(q,'v:festival:'+id);
  const manual=structuredClone(s);
  entregar(manual,'festival');
  const itens=Object.keys(manual.bag).filter(id=>manual.bag[id]>(s.bag[id]||0));
  assert.equal(itens.length,2,e.id);
  const cheio=structuredClone(s);
  for(let i=0;i<23;i++)cheio.village.chest['ocupado'+i]=1;
  entregar(cheio,'festival-chest');
  assert.equal(Object.keys(cheio.village.chest).length,23);
  assert.ok(!cheio.village.daily.festival);
  entregar(cheio,'festival');assert.ok(cheio.village.daily.festival);
  entregar(manual,'festival-chest');assert.deepEqual(manual.village.chest,{});
  const bag=structuredClone(s.bag);
  entregar(s,'festival-chest');
  const saved=reload(s);
  entregar(saved,'festival');entregar(saved,'festival-chest');
  assert.deepEqual(saved.bag,bag);
  for(const id of itens)assert.equal(saved.village.chest[id],1);
  saved.day=saved.village.lastDay+=112;saved.village.daily={};
  for(let i=0;i<22;i++)saved.village.chest['ocupado'+i]=1;
  entregar(saved,'festival-chest');
  for(const id of itens)assert.equal(saved.village.chest[id],2);
}
// Uma recusa e uma remarcação entre as duas primeiras visitas não pulam a segunda cena.
let visitas=0;
for(const [id,card] of Object.entries(I.cards)){
  let s=E.novo();
  s.village.friend[id]=8;
  const textos=new Set(),recordacoes=new Set();
  for(let i=0;i<=card.returns.length+1;i++){
    let a;
    for(let j=0;j<140&&!a;j++){
      s.village.lastDay=++s.day;s.hour=7;s.village.daily={};I.dawn(s);a=I.active(s);
    }
    assert.equal(a?.id,id);
    const responder=verb=>{
      const act=V.actions(s,'invites').find(x=>x.id.startsWith('v:invites:'+verb+':'));
      assert.ok(act,verb);E.dispatch(s,act.id);
    };
    if(i===1){responder('decline');continue;}
    responder('accept');if(i===2)responder('move');
    s.day=s.village.lastDay=a.r.day;s.hour=a.start;s.village.daily={};
    s=reload(structuredClone(s));
    const p=R.plan(s,id);
    s.scene=p.place.startsWith('House_')?'interior':p.place;s.house=s.scene==='interior'?p.place:null;
    s.village.chosen=id;
    const key='v:residents:invitation:'+id+':'+s.day;
    const msg=E.dispatch(s,key);
    assert.equal(s.village.invitations[id].state,'done',id+' '+msg);
    textos.add(msg);visitas++;
    const amizade=s.village.friend[id];
    E.dispatch(s,key);assert.equal(s.village.friend[id],amizade);
    s=reload(structuredClone(s));s.village.lastDay=++s.day;s.village.daily={};
    recordacoes.add(I.recall(s,id,true));
    assert.ok(!I.recall(s,id,true));
  }
  assert.equal(textos.size,card.returns.length+1,id);
  assert.equal(recordacoes.size,textos.size,id);
}
console.log(visitas+' visitas com recusa, remarcação e recarga. Oito entregas duplas bloqueadas.');
