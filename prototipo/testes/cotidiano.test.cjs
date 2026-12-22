'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),D=require('../aldeia-dados'),C=require('../cotidiano');
const R=require('../rotinas-cidade'),social=require('../dimensoes-sociais'),links=require('../relacoes-moradores');
require('../aventura');
const talk=(s,id,write=true)=>C.pick(s,id,write,D,false,social);
test('os 30 moradores têm vozes próprias, pares traduzidos e vínculos válidos',()=>{
  assert.equal(Object.keys(C.rows).length,30);
  const lines=new Set();
  for(const [id,r] of Object.entries(C.rows)){
    assert.ok(D.people[id],id);
    for(const key of Object.keys(r.choices)){
      const [q,c]=key.split(':');
      assert.ok(require('../cenas-moradores').get(q)?.choices.some(x=>x.id===c),key);
    }
    if(r.peer){
      const peer=r.peer[0];
      assert.ok(links.sente(id,peer).length||links.sente(peer,id).length,id);
    }
    for(const pair of [...r.base,r.rain,r.late,r.close,r.water,r.memory,r.life,r.peer?.slice(1)||r.dawn,...Object.values(r.choices)]){
      assert.ok(pair?.length===2&&pair.every(t=>t.trim())&&pair[0]!==pair[1],id);
      assert.ok(!lines.has(pair[0]),pair[0]);lines.add(pair[0]);
    }
    const s=E.novo(),v=s.village,heard=new Set();
    if(id==='npc_nymiriano')v.quests.mq_act3_05_fragment_of_life={done:true};
    for(s.day=1;s.day<=8;s.day++){
      const before=JSON.stringify(v.smallTalk),preview=talk(s,id,false);
      assert.equal(JSON.stringify(v.smallTalk),before);
      assert.equal(preview,talk(s,id),id);assert.equal(talk(s,id,false),preview,id);
      assert.ok(!heard.has(preview),id+' '+preview);heard.add(preview);
      assert.ok(C.valid(v.smallTalk,s.day),id);
    }
  }
  assert.ok(lines.size>=526);
});
test('a tela, uma nova conversa e a recarga mantêm a mesma fala e os pontos',()=>{
  let s=E.novo(),raw;
  const store={getItem:()=>raw,setItem:(_,x)=>raw=x},id='npc_renko';
  s.day=2;s.hour=11;
  const place=R.plan(s,id).place;
  if(place.startsWith('House_')){s.scene='town';V.act(s,'v:enter:'+place);}else s.scene=place;
  s.village.chosen=id;
  const preview=V.info(s,'residents')[1];
  assert.equal(s.village.smallTalk,undefined);
  assert.equal(V.act(s,'v:residents:talk'),preview);
  assert.ok(E.salvar(s,'teste',store));s=E.carregar('teste',store);
  s.village.node=null;
  assert.equal(V.info(s,'residents')[1],preview);
  assert.equal(V.act(s,'v:residents:talk'),preview);
  assert.equal(s.village.friend[id],1);
  assert.ok(!C.valid(s.village.smallTalk,1));
});
test('pista ouvida continua acessível após a troca de dia',()=>{
  const s=E.novo(),v=s.village,id='npc_corvus';
  s.hour=11;s.scene='town';V.act(s,'v:enter:'+R.plan(s,id).place);v.chosen=id;
  const clue=V.act(s,'v:residents:talk');
  assert.match(clue,/Thalindra/);
  s.day++;v.daily={};v.node=null;
  assert.notEqual(V.act(s,'v:residents:talk'),clue);
  assert.equal(V.act(s,'v:residents:say:mission'),clue);
  assert.match(V.act(s,'v:residents:say:arrival'),/botas/);
});
test('vínculo, ausência, clima, horário e pedido resolvido filtram sugestões',()=>{
  const s=E.novo(),v=s.village,id='npc_sylveth',r=C.rows[id];
  s.hour=11;v.weather='Sol';v.friend[id]=2;
  assert.equal(talk(s,id,false),r.base[0][0]);
  v.friend.npc_pip=1;assert.equal(talk(s,id,false),r.peer[1]);
  v.flags.pip_morto=true;assert.equal(talk(s,id,false),r.base[0][0]);
  v.weather='Chuva';assert.equal(talk(s,id),r.rain[0]);
  s.day++;s.hour=19;assert.equal(talk(s,id),r.late[0]);
  const key=Object.keys(r.choices)[0],[quest,choice]=key.split(':');
  v.chainLog[quest]={choice};s.day++;assert.notEqual(talk(s,id,false),r.choices[key][0]);
  v.chainLog[quest].done=true;assert.equal(talk(s,id),r.choices[key][0]);
  s.day++;assert.notEqual(talk(s,id),r.choices[key][0]);
});
test('a história do cachorro exige o relato anterior e um intervalo',()=>{
  const s=E.novo(),id='npc_pip';s.hour=12;s.village.weather='Sol';s.village.friend[id]=2;
  talk(s,id);s.day++;assert.match(talk(s,id),/cachorro/);
  s.day++;assert.doesNotMatch(talk(s,id),/Lembra do cachorro/);
  s.day++;assert.match(talk(s,id),/Lembra do cachorro/);
});
test('a intimidade depende do vínculo e cada fragmento libera sua própria fase',()=>{
  const s=E.novo(),v=s.village,id='npc_dagna',r=C.rows[id];
  v.weather='Sol';s.hour=11;v.friend[id]=12;
  v.attitude={[id]:'disdain'};
  assert.equal(talk(s,id,false),r.base[0][0]);
  delete v.attitude[id];assert.equal(talk(s,id),r.close[0]);
  for(const [quest,line] of [['mq_act1_05_fragmento_da_agua',r.water],['mq_act2_05_fragment_of_memory',r.memory],['mq_act3_05_fragment_of_life',r.life]]){
    s.day++;v.quests[quest]={done:false};
    assert.notEqual(talk(s,id,false),line[0]);
    v.quests[quest].done=true;
    const first=talk(s,id);s.day++;
    assert.ok([first,talk(s,id)].includes(line[0]),quest);
  }
});
test('as quatro noites têm uma pista distinta por interlocutor',()=>{
  for(const event of ['alihana','senya','nyx','convergencia']){
    const lines=['yael','maelor','sylveth','renko'].map(id=>C.lunarLine('npc_'+id,event));
    assert.ok(lines.every(Boolean));assert.equal(new Set(lines).size,4);
  }
});
