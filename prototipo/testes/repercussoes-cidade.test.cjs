'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),R=require('../rotinas-cidade'),M=require('../encontros-moradores');
const D=require('../aldeia-dados'),J=require('../escolhas-oficios');
require('../aventura');
const stores=new WeakMap();
function reload(s){
  let raw;
  const store=stores.get(s)||{getItem:()=>raw,setItem:(_,x)=>raw=x};
  stores.set(s,store);
  assert.ok(E.salvar(s,'teste',store));
  const copy=E.carregar('teste',store);assert.ok(copy);return copy;
}
function setup(q){
  const s=E.novo(),v=s.village,k=q.story.key,[path,answer]=q.answer.split('_');
  s.day=3;s.hour=12;s.gold=5000;v.visitor=null;v.weather='Sol';
  v.quests.mq_act1_00.done=true;
  if(M.city.requirements[k])v.quests[M.city.requirements[k]]={done:true};
  v.stories={[k]:{answer:path,day:1},[k+'_'+path]:{answer,day:2},[k+'_return']:{answer:q.answer,day:3}};
  assert.ok(J.valid(v.stories));
  return s;
}
const stories=M.scenes.filter(q=>q.story);
const objects=require('../objetos-moradores');
test('31 posições em 16 casas, com apoio na parede sem novas colisões',()=>{
  require('../mundo-dados');
  const world=require('../mundo'),s=E.novo();
  assert.equal(Object.keys(objects.slots).length,16);
  assert.equal(new Set(Object.values(objects.slots).flat().map(o=>o[0])).size,31);
  for(const [house,slots] of Object.entries(objects.slots)){
    s.house=house;s.scene='interior';
    const g=world.interiorGeo(s),walls=g.walls.filter(w=>w.top==null),front=Math.max(...walls.map(w=>w.y));
    for(const [key,x] of slots){
      assert.equal(walls.filter(w=>w.y===front&&w.x1+18<=x&&x<=w.x2-18).length,1,key);
      assert.ok(slots.every(([other,u])=>key===other||Math.abs(x-u)>=34),key);
      assert.equal(world.collision('interior:'+house,x/1536,front/1024),false,key);
    }
  }
});
test('as lembranças pessoais permanecem sem convocar Pip ou Liora ausentes',()=>{
  const s=E.novo(),v=s.village;
  s.day=3;v.visitor=null;
  v.stories={letters:{answer:'hand',day:1},hand:{answer:'slow',day:2},rose:{answer:'alone',day:2},song:{answer:'mime',day:2}};
  for(const [house,name,shape,hour] of [['House_Pip','pip','boot',17],['House_Inn','liora','fish',20],['House_Temple','tibbet','flower',18]]){
    s.house=house;s.scene='interior';s.hour=hour;
    assert.equal(objects.items(s)[0].shape,shape);
    assert.equal(R.plan(s,'npc_'+name).intent,M.city.keepsake(s,name).note[0]);
    assert.deepEqual(M.traces(s,house,'npc_alaric'),[]);
  }
  v.flags.pip_morto=v.flags.liora_morta=true;
  v.quests.mq_act3_05_fragment_of_life={done:true};
  const copy=reload(s);
  for(const [name,house,hour] of [['pip','House_Pip',17],['liora','House_Inn',20]]){
    copy.house=house;copy.hour=hour;
    assert.ok(!R.plan(copy,'npc_'+name).place);
    assert.equal(objects.items(copy).length,1);
  }
});
test('acordos simultâneos revezam o lote sem apagar objetos',()=>{
  const s=E.novo(),v=s.village;
  s.day=6;v.quests.mq_act1_00.done=true;v.stories={};
  for(const q of stories)if(!v.stories[q.story.key+'_return'])Object.assign(v.stories,setup(q).village.stories);
  v.quests.mq_act1_05_fragmento_da_agua=v.quests.mq_act3_05_fragment_of_life={done:true};
  const copy=reload(s),seen=new Set();
  for(let i=0;i<3;i++){
    seen.add(M.city.lot(copy,'npc_zrix').where[0]);
    copy.house='House_Archive';assert.equal(objects.items(copy).length,3);copy.day++;
  }
  assert.equal(seen.size,3);
});
test('os desfechos de cada ofício têm reencontros distintos',()=>{
  assert.equal(stories.length,120);
  for(const {story} of stories)assert.deepEqual(Object.keys(story.branches).sort(),Object.keys(J.scenes[story.key+'_return'][3]).sort());
});
for(const q of stories)test(q.id+' · rotina, estoque, missão, encontro e recarga',()=>{
  const s=setup(q),v=s.village,{visitor,shift,shop,gate}=q.story;
  assert.equal(M.city.lot(s,shop),undefined);
  assert.equal(M.traces(s,q.place).length,0);
  s.day++;s.hour=shift;
  const p=R.plan(s,visitor);
  assert.equal(p.place,q.place);assert.equal(p.intent,q.story.branches[q.answer][2]);
  if(q.route)assert.equal(p.route,q.route);
  v.party=[visitor];assert.notEqual(R.plan(s,visitor).intent,p.intent);v.party=[];
  v.visitor=visitor;assert.notEqual(R.plan(s,visitor).intent,p.intent);v.visitor=null;
  assert.equal(M.traces(s,q.place,q.story.a).length,1);
  assert.equal(M.traces(s,q.place,'npc_pip').length,0);
  s.hour=R.night(shop)?21:12;s.scene='town';
  const place=R.plan(s,shop).place;
  if(place!=='town')V.act(s,'v:enter:'+place);
  const sid=D.people[shop].shop,{item,extra}=M.city.lot(s,shop);
  v.shop=sid;v.marketTab='buy';
  const key=sid+'/'+item,limit=D.shops[sid].stock[item][0];
  v.stock[key]=limit;
  const action=x=>V.actions(x,'market').find(a=>a.id==='v:market:buy:'+item);
  assert.equal(action(s).offer.stock,extra);assert.ok(action(s).offer.note.includes('+'+extra));
  const paid=s.gold-extra*action(s).offer.price;
  for(let i=0;i<extra;i++){assert.ok(!action(s).disabled,action(s).disabled);V.act(s,action(s).id);}
  assert.equal(s.gold,paid);assert.ok(action(s).disabled);
  const copy=reload(s);assert.equal(action(copy).offer.stock,0);
  const house=Object.keys(objects.slots).find(h=>objects.slots[h].some(([key])=>key===q.story.key));
  const obj=objects.items({...copy,house})[0];
  assert.ok(objects.shapes[obj.shape],q.id);
  assert.equal(obj.key,q.story.key);
  s.hour=q.hour-.5;const floor=s.adv.floor;s.adv.floor=101;
  for(let seed=0;seed<60;seed++){v.treeSeed=seed;assert.notEqual(M.schedule(s,R),q);}
  s.adv.floor=floor;v.quests[gate]={done:true};
  for(let seed=0;seed<500;seed++){
    v.treeSeed=seed;
    const next=M.schedule(s,R);
    if(next?.story===q.story){assert.equal(next,q);break;}
  }
  assert.equal(M.schedule(s,R),q);
  V.advanceHours(s,.5);
  const live=reload(s);assert.equal(M.active(live),q);assert.equal(live.gold,paid);
  V.advanceHours(live,1);assert.equal(M.traces(live,q.place).length,1);
  live.day++;assert.notEqual(M.schedule(live,R),q);
});
