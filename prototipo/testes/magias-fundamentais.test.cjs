'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),P=require('../piso-caverna');
const setup=require('./grimorio-arena.cjs')(A,G);
const compare=require('./balanco-fundamentais.cjs');
test('a magia de iniciação perde espaço contra as criaturas de profundidade',()=>{
  const early=compare.floorSample(25),late=compare.floorSample(90);
  assert.ok(early.triple/early.hp>.15);
  assert.ok(late.triple/late.hp<.03&&late.M01>late.triple*2&&late.M21>late.triple*8);
  assert.equal(compare(90,3,'triple').total,compare(90,80,'triple').total);
});
const bolt='arcane_projectile',heal='spell_minor_heal';
function arena(id,n,choice){
  const result=setup('M01'),{p,s,e}=result;
  s.hp=10;p.spell=id;p.grimPractice={[id]:n};p.target=e.id;
  if(choice)p.evolutions={[id]:choice};
  return result;
}
function advance(s,ms){for(;ms>0;ms-=50)A.tick(s,Math.min(50,ms)/1000)}
for(const id of [bolt,heal]){
  for(const n of [39,99])test(id+' · promoção após uso efetivo '+(n+1),()=>{
    const {s,p}=arena(id,n);
    A.act(s,'av:magic');
    const end=id===bolt?350:n===39?1200:900;
    advance(s,end-1);assert.equal(G.practice(p,id),n);advance(s,1);
    assert.equal(G.practice(p,id),n+1);
    assert.equal(G.fundamental(p,id).rank,n===39?2:3);
  });
  test(id+' · a nova patente é anunciada uma vez sobre o herói',()=>{
    const {s,p}=arena(id,39);
    assert.equal(A.promotion(s),undefined);
    A.act(s,'av:magic');advance(s,1300);
    const up=A.promotion(s);
    assert.equal(up?.spell,id);assert.equal(up.rank,2);assert.match(up.label,/ II$/);
    const copy=JSON.parse(JSON.stringify(s));A.init(copy);
    assert.equal(A.promotion(copy),undefined);
  });
  test(id+' · cancelar, errar ou curar sem feridas não dá crédito',()=>{
    const {s,p,e}=arena(id,0);A.act(s,'av:magic');A.cancelSpell(s);
    advance(s,4500);assert.equal(G.practice(p,id),0);
    e.x=.9;s.hp=100;A.act(s,'av:magic');advance(s,1300);assert.equal(G.practice(p,id),0);
  });
  test(id+' · trava de patente, combate e escolha fora de combate',()=>{
    const {s,p}=arena(id,99);
    const opt=G.fundamental(p,id).options[0].id,cmd='av:choose:base:'+id+':'+opt;
    A.act(s,cmd);assert.ok(!p.evolutions?.[id]);
    p.grimPractice[id]=100;A.act(s,cmd);assert.ok(!p.evolutions?.[id]);
    s.scene='farm';A.act(s,cmd);
    assert.equal(G.fundamental(p,id).evolution,opt);
    A.act(s,'av:choose:base:'+id+':inválida');assert.equal(p.evolutions[id],opt);
  });
}
test('alcance II atinge a sexta casa',()=>{
  for(const n of [0,40]){
    const {s,e}=arena(bolt,n);e.x=s.x+178/P.width;
    A.act(s,'av:magic');advance(s,400);assert.equal(e.hp<10000,n===40);
  }
});
test('lança segue em linha e salva o voo sem repetir o primeiro impacto',()=>{
  let {s,p,e}=arena(bolt,100,'pierce');
  const group=p.visited['1-1'].enemies;
  for(const [x,y] of [[139,0],[178,0],[144,48]])group.push({...e,id:String(x),x:s.x+x/P.width,y:s.y+y/P.height});
  A.act(s,'av:magic');advance(s,350);
  assert.deepEqual(group.map(o=>o.hp<10000),[true,false,false,false]);
  s=structuredClone(s);A.init(s);advance(s,180);
  const copy=s.adv.visited['1-1'].enemies;
  assert.deepEqual(copy.map(o=>o.hp<10000),[true,true,true,false]);assert.equal(copy[0].hp,e.hp);
});
test('tríade reparte o leque e paga uma vez',()=>{
  const {s,p,e}=arena(bolt,100,'triple'),group=p.visited['1-1'].enemies;
  for(const y of [-42,42])group.push({...e,id:String(y),y:s.y+y/P.height});
  A.act(s,'av:magic');assert.equal(s.mana,92);advance(s,350);
  assert.ok(group.every(o=>o.hp<10000));assert.equal(G.practice(p,bolt),100);
  assert.equal(A.effects(s).find(o=>o.art===bolt&&o.kind==='magic').contacts.length,3);
});
test('cura concede regeneração em quatro pulsos ou barreira com expiração',()=>{
  for(const mode of ['regen','shield']){
    const {s,p}=arena(heal,100,mode);
    A.act(s,'av:magic');advance(s,900);
    assert.equal(s.hp,46);assert.equal(p.barrier,mode==='shield'?10:0);
    for(let i=1;i<=4;i++){advance(s,1000);assert.equal(s.hp,mode==='regen'?46+2*i:46)}
    assert.equal(p.barrier,0);assert.ok(!p.minorRegen);
  }
});
for(const [level,int] of [[1,0],[25,15],[55,40],[100,80]])test('custo e potência em alvo único · nível '+level,()=>{
  const [burst,bolt,spark,missiles,regen,ward,heal]=['triple','pierce','M01','M21','regen','shield','M15'].map(k=>compare(level,int,k));
  assert.ok(burst.total>bolt.total&&burst.total<spark.total&&burst.total<missiles.total);
  assert.ok(burst.perSecond<spark.perSecond*1.1&&burst.perMana<spark.perMana);
  assert.ok(regen.total<heal.total&&ward.total<heal.total&&regen.perMana<heal.perMana);
});
