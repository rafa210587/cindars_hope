'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),V=require('../aldeia');
const key='enemy_goblin_warchief',crest='item_accessory_warchief_crest';
function build({old=false}={}){
  const s=E.novo();A.preview(s,'enemies',key);V.init(s);
  const a=s.adv,f=a.visited[a.run+'-'+a.floor],chief=f.enemies.find(e=>e.type===key);
  const shared='guardas',make=(id,pack)=>({...chief,type:'enemy_goblin_shredder',id,hp:50,maxHp:50,pack,x:chief.x+.08,y:chief.y+.02,pending:null});
  const member=make('guarda',shared),other=make('outro','saqueadores');
  if(!old){chief.pack=shared;f.enemies.push(member);}
  f.enemies.push(other);s.x=chief.x-.004;s.y=chief.y;
  f.testPosition={x:chief.x,y:chief.y};return {s,a,f,chief,member,other};
}
const action=(s,id)=>V.act(s,'v:battle:'+id);
const option=(s,id)=>V.actions(s,'battle').find(row=>row.id==='v:battle:'+id);
function kill(s,foe){
  const a=s.adv,f=a.visited[a.run+'-'+a.floor];const {x,y}=f.testPosition;
  for(const e of f.enemies){e.x=x+.12;e.y=y+.12;}
  foe.x=x;foe.y=y;s.x=x-.004;s.y=y;foe.hp=1;a.target=foe.id;a.clock+=3;
  ateImpacto(s,'av:light');assert.equal(foe.hp,0);
}
test('o ritual exige proximidade e escoltas com IDs reais; saves sem grupo mantêm a arena',()=>{
  const {s,a,f,chief,other}=build({old:true});s.x=0;s.y=0;
  assert.ok(!option(s,'duel'));s.x=chief.x-.004;s.y=chief.y;
  s.village.duel={run:a.run,totalPack:1,chief:1};
  action(s,'duel');assert.deepEqual(s.village.duel.members,[]);assert.equal(f.enemies.length,2);
  kill(s,other);assert.equal(s.village.duel.outcome,'active');
  kill(s,chief);assert.equal(s.village.duel.outcome,'won');
  action(s,'truce');action(s,'truce');assert.equal(s.bag[crest],1);
});
test('outro goblin pode morrer; a trégua e a insígnia persistem e somente os guardas ficam neutros',()=>{
  const {s,a,f,chief,member,other}=build();member.pending={at:a.clock+1};f.shots=[{id:member.id},{id:other.id}];
  action(s,'duel');assert.deepEqual(s.village.duel.members,[member.id]);assert.equal(member.pending,null);
  assert.deepEqual(f.shots,[{id:other.id}]);
  const roster=A.view(s).enemies;assert.match(roster.find(e=>e.id===member.id).name,/Guarda do ritual/);assert.doesNotMatch(roster.find(e=>e.id===other.id).name,/Guarda do ritual/);
  kill(s,other);assert.equal(s.village.duel.outcome,'active');
  kill(s,chief);assert.equal(s.village.duel.outcome,'won');
  const restored=JSON.parse(JSON.stringify(s));action(restored,'truce');action(restored,'truce');
  const back=JSON.parse(JSON.stringify(restored));assert.equal(back.bag[crest],1);assert.ok(!option(back,'truce'));
  const current=back.adv.visited[a.run+'-'+a.floor];current.enemies.find(e=>e.id===other.id).hp=20;
  const view=A.view(back).enemies;assert.equal(view.find(e=>e.id===member.id).neutral,true);assert.equal(view.find(e=>e.id===other.id).neutral,false);
});
test('a morte de um guarda real impede trégua e nova tentativa nesta incursão',()=>{
  const {s,chief,member}=build();action(s,'duel');kill(s,member);kill(s,chief);
  assert.equal(s.village.duel.outcome,'failed');assert.ok(!option(s,'duel'));action(s,'truce');assert.ok(!s.bag[crest]);
});
test('a saída da arena encerra o duelo e um abate histórico de outro chefe não paga',()=>{
  const {s,a}=build();action(s,'duel');a.kills[key]=17;action(s,'truce');assert.ok(!s.bag[crest]);
  s.scene='farm';A.tick(s,.1);assert.equal(s.village.duel.outcome,'abandoned');
});

test('mochila cheia recebe a insígnia uma vez em Entregas pelo dispatcher normal',()=>{
  const {s,chief}=build();const bag=require('../mochila');bag.init(s);
  const id='item_material_fiber',n=bag.stackLimit(id);s.bag={[id]:s.pack.length*n};
  s.pack=s.pack.map(()=>({id,n}));bag.sync(s,true);
  action(s,'duel');kill(s,chief);assert.equal(s.village.duel.outcome,'won');
  E.dispatch(s,'v:battle:truce');assert.equal(s.deliveries[crest],1);
  E.dispatch(s,'v:battle:truce');assert.equal(s.deliveries[crest],1);assert.ok(s.village.flags.scq_goblin_truce);
});

test('morrer durante o duelo encerra a tentativa mesmo que uma lágrima reviva o jogador',()=>{
  const {s,a}=build();action(s,'duel');s.hp=1;s.bag.item_goddess_tear=1;a.grace=0;a.clock+=2;
  a.dot={status:'bleed',damage:1000,end:a.clock+2,next:a.clock};A.tick(s,.1);assert.equal(a.dead,true);
  assert.equal(s.village.duel.outcome,'abandoned');
  A.act(s,'av:tear');A.act(s,'av:tear');assert.equal(a.dead,false);assert.ok(!option(s,'duel'));assert.ok(!option(s,'truce'));
});
