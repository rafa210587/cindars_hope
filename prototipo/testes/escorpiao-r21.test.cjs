'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');
require('../aldeia');require('../mochila');
const {prepare,read,special}=require('./escorpiao-r21.cjs');
const setup=()=>prepare(E,A,P,read());
function tick(s,seconds){for(let i=0;i<Math.round(seconds/.025);i++)A.tick(s,.025);}
function warning({s,e}){tick(s,.55);assert.equal(e.pending?.id,special);return {...e.pending};}
test('investida do escorpião marca quatro quadrados, uma linha e um contato por alvo',()=>{
  for(const distance of [127,130]){
    const q=setup(),{s,e}=q;const sign=s.x<e.x?-1:1;
    s.x=e.x+sign*distance/caveWidth;e.next=s.adv.clock;
    A.tick(s,.001);
    if(distance>128){assert.equal(e.pending,null);continue;}
    assert.equal(e.pending?.id,special);assert.equal(e.pending.chargeWidth,25.6);
  }
  const q=setup(),p=warning(q),{s,a,e}=q;tick(s,p.at-a.clock+.03);
  assert.equal(e.pending,null);assert.equal(e.uses,2);
  assert.ok(a.dot?.end-a.clock>2.95&&a.dot.end-a.clock<=3);
  assert.ok(s.hp<100);assert.ok(e.chargeReady>a.clock+4);
});
test('sair da linha evita o ferrão e não desvia o ataque para a nova posição do herói',()=>{
  const q=setup(),{s,e,key,f}=q,p=warning(q),side=key==='w'?-1:1;
  P.move(s,s.x,s.y+side*65/caveHeight,f.nodes,[e]);tick(s,p.at-s.adv.clock+.1);
  assert.equal(s.hp,100);assert.equal(e.pending,null);assert.equal(s.adv.dot,null);
  assert.ok(Math.abs((e.y-p.y)*caveHeight)<2);
});
test('gelo interrompe a preparação, expõe o abdômen e conserva a recuperação após recarga',()=>{
  const q=setup(),{s,e,a}=q;warning(q);A.act(s,'av:magic');tick(s,.425);
  assert.ok(e.hp>0&&e.hp<56);assert.equal(e.pending,null);
  assert.ok(e.coreExposed-a.clock>.5);assert.equal(e.coreExposed,e.stingRecoverUntil);
  let raw=read();assert.ok(E.salvar(s,'teste',{getItem:()=>raw,setItem:(_,v)=>raw=v}));
  const restored=E.carregar('teste',{getItem:()=>raw}),f=restored.adv.visited[a.run+'-45'],foe=f.enemies.find(o=>o.id===e.id);
  assert.equal(foe.coreExposed,e.coreExposed);tick(restored,.5);
  assert.equal(restored.hp,100);assert.equal(foe.pending,null);
});
test('uma preparação antiga do escorpião conserva os impactos já anunciados',()=>{
  const legacy=setup();warning(legacy);delete legacy.e.pending.chargeWidth;
  tick(legacy.s,1);assert.equal(legacy.e.pending?.follow,true);assert.equal(legacy.e.pending.remaining,2);
});
