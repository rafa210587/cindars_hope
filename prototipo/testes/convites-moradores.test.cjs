'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),C=require('../calendario-vinculos');
const I=require('../convites-moradores'),R=require('../rotinas-cidade');
require('../aventura');
function game(id,phase=0){
  const s=E.novo(),v=s.village;
  if(id)v.friend[id]=5;
  if(phase)v.quests.mq_act1_05_fragmento_da_agua={done:true};
  if(phase===2)v.quests.mq_act3_04_warden_of_silence={done:true};
  V.advanceHours(s,24);
  return s;
}
function reload(s){
  let raw;
  const mem={getItem:()=>raw,setItem:(_,x)=>raw=x};
  assert.ok(E.salvar(s,'teste',mem));
  const copy=E.carregar('teste',mem);assert.ok(copy);return copy;
}
function meet(s,id){
  const place=R.plan(s,id).place;
  s.scene='town';s.house=null;
  if(place.startsWith('House_')){V.act(s,'v:enter:'+place);assert.equal(s.house,place,id);}
  else s.scene=place;
  s.village.chosen=id;
}
const response=(s,verb)=>V.actions(s,'invites').find(o=>o.id.includes(':'+verb+':'))?.id;
const visit=s=>V.actions(s,'residents').find(o=>o.id.includes(':invitation:'));
test('o calendário distribui 24 datas, com aniversário da fazenda a partir do segundo ano',()=>{
  assert.ok(!C.date(1).social);
  const events=new Set();
  for(let i=113;i<=224;i++){
    const d=C.date(i);
    if(d.social||d.festival)events.add(d.n);
    assert.equal(C.date(i+112).social,d.social);
  }
  assert.equal(events.size,24);
  for(let i=0;i<4;i++)assert.equal([...events].filter(n=>C.date(n).season===i).length,6);
  assert.ok(!C.valid({social_fazenda:1},1));
  const s=game();s.day=113;s.hour=11;meet(s,'npc_sylveth');
  const action='v:residents:moment:social_fazenda';V.act(s,action);V.act(s,action);
  assert.equal(s.village.friend.npc_sylveth,1);assert.ok(C.valid(s.village.moments,113));
});
test('as 28 cartas nas três fases podem ser respondidas e cumpridas pessoalmente uma vez',()=>{
  assert.deepEqual(Object.keys(I.cards).sort(),[...C.roster].sort());
  for(const id of C.roster){
    const card=I.cards[id];
    assert.ok(C.links(id).some(([a,b])=>a===card.tie||b===card.tie),id);
    assert.equal(new Set(card.lines.map(pair=>pair[0])).size,3);
    for(const [pt,en] of [card.title,...card.lines,card.visit,card.result,card.later])assert.ok(pt&&en&&pt!==en,id);
    for(const phase of [0,1,2]){
      const s=game(id,phase),a=I.active(s);assert.equal(a.id,id);
      assert.equal(a.r.phase,phase);assert.equal(a.r.day,4);
      const accept=response(s,'accept');E.dispatch(s,accept);assert.equal(a.r.state,'accepted');
      assert.equal(response(s,'accept'),undefined);
      V.advanceHours(s,24*(a.r.day-s.day)+a.start-s.hour);
      assert.equal(s.day,4);assert.equal(s.hour,a.start);
      const key='v:residents:invitation:'+id+':4';
      V.act(s,key);assert.equal(a.r.state,'accepted');
      meet(s,id);const row=visit(s);assert.ok(row&&row.detail.includes(card.lines[phase][0]),id);
      assert.ok(V.act(s,row.id).includes(card.result[0]));
      V.act(s,row.id);assert.equal(s.village.friend[id],7);
      assert.equal(a.r.state,'done');assert.ok(!I.active(s));
      if(id==='npc_corvus')s.village.quests.mq_act1_00.done=true;
      V.advanceHours(s,id==='npc_velorin'?48:24);meet(s,id);
      assert.equal(V.act(s,'v:residents:talk'),card.later[0],id);
      assert.notEqual(V.act(s,'v:residents:talk'),card.later[0],id);
    }
  }
});
test('remarcar uma vez invalida a carta anterior, preserva o idioma e a fase de emissão',()=>{
  const s=game('npc_pip'),old=response(s,'accept');
  V.act(s,old);V.act(s,response(s,'move'));
  const copy=reload(s),a=I.active(copy);
  assert.equal(a.r.day,6);assert.equal(a.r.moved,true);assert.equal(a.r.state,'accepted');
  assert.ok(!response(copy,'move'));V.act(copy,old);assert.equal(a.r.day,6);
  copy.village.quests.mq_act1_05_fragmento_da_agua={done:true};
  assert.equal(I.active(copy).r.phase,0);
  V.advanceHours(copy,24*4+6);meet(copy,a.id);assert.equal(visit(copy),undefined);
  V.advanceHours(copy,24);assert.equal(a.r.state,'missed');assert.equal(copy.village.friend.npc_pip,5);
});
test('recusa, ausências, atitudes e luto não penalizam a amizade',()=>{
  const s=game('npc_liora');V.act(s,response(s,'decline'));V.advanceHours(s,24*10);
  assert.ok(!I.active(s));assert.equal(s.village.friend.npc_liora,5);
  for(const reason of ['loss','away','upset']){
    const x=game('npc_liora'),v=x.village;
    if(reason==='loss'){v.quests.mq_act3_05_fragment_of_life={done:true};v.flags.liora_morta=true;}
    if(reason==='away')v.party=['npc_liora'];
    if(reason==='upset')v.attitude={npc_liora:'hatred'};
    V.advanceHours(x,24);assert.equal(v.invitations.npc_liora.state,'cancelled');assert.ok(!I.active(x));
  }
});
test('a rede favorece quem se encontrou e a agenda evita datas ocupadas, inclusive na virada do ano',()=>{
  const s=game(),v=s.village;
  v.friend.npc_sylveth=5;v.friend.npc_eiran=4;v.encounters={arreio:1};
  I.dawn(s);assert.equal(I.active(s).id,'npc_eiran');
  for(let n=1;n<=225;n++){
    const next=I.next(n),date=C.date(next);
    assert.ok(next>n&&!date.festival&&!date.birthday&&!date.social&&!date.peak);
  }
  const r=I.active(s).r;
  for(const log of [{npc_pip:{...r,day:3}},{npc_pip:{...r,phase:3}},{x:r},{npc_pip:r,npc_hund:r},[]])
    assert.equal(I.valid(log,s.day),false);
});
