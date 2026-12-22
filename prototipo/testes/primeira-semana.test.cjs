'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../idioma-catalogo');require('../idioma');
const E=require('../estado'),V=require('../aldeia'),D=require('../aldeia-dados'),R=require('../rotinas-cidade');
require('../aventura');const M=require('../marcas'),F=require('../fazenda-visual');
const act=(s,id)=>V.act(s,'v:'+id);
function meet(s,id,hour=11){
  s.hour=hour;
  const place=R.plan(s,id).place;
  s.house=place.startsWith('House_')?place:null;s.scene=s.house?'interior':place;
  Object.assign(s.village,{room:D.homes[s.house]?.rooms[0],chosen:id,node:null});
}
const saves=new WeakMap();
function reload(s){
  let raw;
  const store=saves.get(s)||{getItem:()=>raw,setItem:(_,x)=>raw=x};
  assert.ok(E.salvar(s,'teste',store));
  const copy=E.carregar('teste',store);assert.ok(copy);saves.set(copy,store);return copy;
}
test('carta, pistas, entrega única e reflexo no momento certo',()=>{
  let s=E.novo();
  const letter=F.info(s,'farmLetter');
  assert.match(letter.join(' '),/pratos.*Corvus.*Dário/);
  assert.ok(!s.village.flags.letter_read);
  F.act(s,'farm:letter');s=reload(s);assert.ok(s.village.flags.letter_read);
  s.bag.item_material_stone=6;
  const gold=s.gold;
  for(const [i,main,extra] of [[0,/Thalindra/,/botas/],[1,/cinco pedras.*Maelor/,/Litania/],[2,/quinto andar/,/luas/]]){
    const q=D.story[i];meet(s,q.talk,i===2?21:11);
    for(const [action,expected] of [['talk',main],['say:arrival',extra]]){
      const answer=act(s,'residents:'+action);
      assert.match(answer,expected);assert.equal(V.info(s,'residents')[1],answer);
      assert.ok(globalThis.VaalaraLocales.en[answer]);
    }
    act(s,'quests:finish:'+q.id);
    assert.ok(s.village.quests[q.id].done);
    s=reload(s);s.scene='farm';s.house=null;
    assert.equal(V.info(s,'shrine').some(x=>x.includes('reflexos')),i===2);
  }
  act(s,'quests:finish:'+D.story[2].id);
  assert.equal(s.gold,gold+40);assert.equal(s.bag.item_material_stone,1);
  s.village.quests[D.story[3].id].done=true;
  assert.deepEqual(V.info(s,'shrine'),[]);
});
test('aniversário de Corvus não substitui a pista da carta',()=>{
  const s=E.novo();s.day=D.birthdays.npc_corvus;meet(s,'npc_corvus');
  assert.doesNotMatch(act(s,'residents:talk'),/Litania/);
  assert.ok(!s.village.quests.mq_act1_00.spoken);
  assert.match(act(s,'residents:say:mission'),/Thalindra/);
  assert.ok(s.village.quests.mq_act1_00.spoken);
});
for(const choice of ['ler','devolver'])test('Pip lembra da ficha depois da recarga · '+choice,()=>{
  let s=E.novo();meet(s,'npc_pip',9);
  act(s,'residents:request:sq_pip_1');
  act(s,'services:objective:sq_pip_1');
  const gold=s.gold,result=act(s,'residents:scene:sq_pip_1:'+choice);
  assert.equal(s.gold,gold+33);
  const answer=V.info(s,'residents')[1];
  assert.ok(result.startsWith(answer));
  assert.equal(answer.includes('portão sul'),choice==='ler');
  s=reload(s);s.day++;meet(s,'npc_pip',10);
  const question=act(s,'residents:say:story_letters');
  assert.match(question,choice==='ler'?/virar a ficha/:/me devolveu/);
  assert.equal(V.info(s,'residents')[1],question);
  assert.equal(s.gold,gold+33);
});
test('no Plantio a barraca informa a contagem e não promete outra torta amanhã',()=>{
  const s=E.novo();s.day=7;s.hour=10;s.scene='town';
  const {x,y}=require('../barraca-festival').spot;Object.assign(s,{x,y});
  act(s,'festival:festival');act(s,'festival:enroll');
  const action=id=>V.actions(s,'festival').find(a=>a.id==='v:festival:'+id);
  assert.match(action('festival').disabled,/Já recebeu/);
  assert.match(action('festival-finish').disabled,/0\/5/);
  s.village.daily.thandra=4;
  assert.match(V.info(s,'festival').join(' '),/4\/5/);
});
test('Alihana dá o bônus agora e revela o sonho só ao despertar',()=>{
  let s=E.novo();s.day=7;s.hour=21;
  E.dispatch(s,'mark:pray:mark_alihana_mirror');s=reload(s);
  assert.equal(M.modifier(s,'RareSeedChancePercent'),.05);
  assert.doesNotMatch(M.info(s,'shrine').join(' '),/ao acordar/);
  assert.match(act(s,'bed:sleep'),/Sonhei com sementes/);
  s=reload(s);
  assert.match(M.info(s,'shrine').join(' '),/ao acordar/);
  assert.doesNotMatch(act(s,'bed:sleep'),/Sonhei com sementes/);
});
