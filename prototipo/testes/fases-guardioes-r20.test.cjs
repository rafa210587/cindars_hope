'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');
require('../aldeia');require('../mochila');
const {raw,sample}=require('./duelos-guardioes-r20.cjs');
function floor(depth,ratio){
  const s=E.carregar('teste',{getItem:()=>raw}),a=s.adv;
  if(a.floor!==depth)A.act(s,'av:check:'+depth);
  const f=a.visited[a.run+'-'+depth],e=f.enemies.find(e=>e.boss);
  for(const other of f.enemies)if(other!==e)other.sealed=true;
  f.trap=false;f.shots=[];Object.assign(a,{conflict:null,grace:0,barrier:0,dot:null,fonteExposure:null});
  Object.assign(e,{hp:Math.ceil(e.maxHp*ratio),uses:0,next:a.clock,pending:null});
  const near=Array.from({length:16},(_,i)=>({x:e.x+Math.cos(i*Math.PI/8)*36/caveWidth,y:e.y+Math.sin(i*Math.PI/8)*36/caveHeight})).find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,e));
  Object.assign(s,near);s.hp=100;
  return {s,a,f,e};
}
function tickUntil(s,p,limit=360){for(let i=0;i<limit&&!p();i++)A.tick(s,.025);assert.ok(p());}
function save(s){
  let saved=raw;assert.ok(E.salvar(s,'teste',{getItem:()=>saved,setItem:(_,text)=>saved=text}));
  const copy=E.carregar('teste',{getItem:()=>saved}),a=copy.adv,f=a.visited[a.run+'-'+a.floor];
  return {s:copy,a,f,e:f.enemies.find(e=>e.boss)};
}
function release(s,e){const pending=e.pending;tickUntil(s,()=>e.pending!==pending);}
const ids={80:['gateTentacles','gatePortal','gateErosion'],90:['heraldLance','heraldInversion','heraldRift']};
test('Guardião na parede chama dois espreitadores em piso livre e eles saem da emboscada',()=>{
  const {s,a,e,f}=floor(80,1);
  const gap=(p,q)=>Math.hypot((p.x-q.x)*caveWidth,(p.y-q.y)*caveHeight);
  while(P.clear(e.x+4/caveWidth,e.y,f.nodes))e.x+=4/caveWidth;
  s.x=e.x-120/caveWidth;s.y=e.y;
  assert.ok(P.clear(s.x,s.y,f.nodes)&&A.sight(s,s,e));
  e.pressureReady=a.clock+10;
  tickUntil(s,()=>e.pending?.id==='action_abyssal_gatekeeper_special');
  release(s,e);
  const adds=f.enemies.filter(o=>!o.sealed&&o.hp>0&&o.id.startsWith(e.id+'-add'));
  assert.equal(adds.length,2);
  assert.ok(gap(...adds)>=45);
  for(const p of adds){
    assert.ok(P.clear(p.x,p.y,f.nodes)&&gap(e,p)>=54&&P.separado(p,s));
    assert.ok(p.provokedUntil>a.clock);
  }
  const start=adds.map(p=>gap(p,s));
  for(let i=0;i<20;i++)A.tick(s,.025);
  adds.forEach((p,i)=>assert.ok(gap(p,s)<start[i]));
});
test('atacantes desviam para o lado oposto ao aliado à frente, sem reagir a mortos ou a quem está atrás',()=>{
  const T=require('../taticas-inimigos'),e={x:.5,y:.5},s={x:.55,y:.5};
  const turn=(dx,dy,hp=1)=>T.flancoLivre(e,[e,{x:e.x+dx/caveWidth,y:e.y+dy/caveHeight,hp}],s,caveWidth,caveHeight,1);
  assert.equal(turn(36,8),-1);assert.equal(turn(36,-8),1);
  assert.equal(turn(-18,5),0);assert.equal(turn(36,8,0),0);assert.equal(turn(36,40),0);
});
test('o primeiro ataque após dano real usa o kit do limiar nos dois marcos',()=>{
  // sample arredonda para cima. Começar um PV acima do limiar, mesmo com
  // os 1.632 PV do Arauto e o golpe de um PV deste personagem.
  for(const depth of [80,90])for(const [index,fraction] of [1,.66,.33].entries()){
    const r=sample(E,A,P,raw,depth,fraction,'parado');assert.ok(r.hit>0);
    if(index)assert.ok(Math.ceil(r.maxHp*fraction)>r.maxHp*fraction);
    assert.equal(r.phaseAfterBlow,index+1);assert.equal(r.releases[0]?.art,ids[depth][index]);
  }
});
test('portal anuncia a origem e o destino; recarregar mantém o mesmo ciclo entre três plataformas',()=>{
  const {s,e}=floor(80,.55);tickUntil(s,()=>e.pending);
  assert.equal(e.pending.id,'gatePortal');assert.equal(e.gatePads.length,3);
  const dest={...e.pending.landing},index=e.gatePadIndex,hp=s.hp;
  const c=save(s);assert.deepEqual(c.e.pending.landing,dest);assert.deepEqual(c.e.gatePads,e.gatePads);
  release(c.s,c.e);assert.equal(c.s.x,dest.x);assert.equal(c.s.y,dest.y);assert.equal(c.s.hp,hp);
  assert.equal(c.e.gatePadIndex,index);assert.ok(c.e.coreExposed>c.a.clock);
  for(const p of e.gatePads)assert.ok(P.clear(p.x,p.y,c.f.nodes));
  for(let i=1;i<3;i++){
    tickUntil(c.s,()=>c.e.pending?.id==='gatePortal');assert.deepEqual(c.e.pending.landing,c.e.gatePads[(index+i-1)%3]);
    release(c.s,c.e);
  }
});
test('esquiva evita portal, confusão e fenda; fenda sem defesa causa dano e reposiciona',()=>{
  for(const [depth,ratio] of [[80,.55],[90,.55],[90,.25]]){
    const {s,a,e}=floor(depth,ratio);tickUntil(s,()=>e.pending);
    const before=[s.x,s.y],hp=s.hp,at=e.pending.at;
    tickUntil(s,()=>at-a.clock<.12);
    assert.ok(A.act(s,'av:dodge'));const afterDodge=[s.x,s.y];release(s,e);
    assert.equal(s.hp,hp);assert.deepEqual([s.x,s.y],afterDodge);
    assert.ok(!(a.confusedUntil>a.clock));
    const caught=sample(E,A,P,raw,depth,ratio===.25?.33:.66,'parado').result;
    if(depth===90&&ratio===.25){assert.ok(caught.after.hp<caught.before.hp);assert.notEqual(caught.before.x,caught.after.x);}
    if(depth===90&&ratio===.55)assert.equal(caught.confusion,true);
    if(depth===80)assert.notDeepEqual(before,[caught.after.x,caught.after.y]);
  }
});
test('as bordas avançam entre pulsos, ferem fora da zona segura e preservam o jogador dentro dela',()=>{
  for(const unsafe of [true,false]){
    const {s,a,e}=floor(80,.20);tickUntil(s,()=>e.pending);
    assert.equal(e.pending.safeRadiusPx,120);
    if(unsafe){
      const outside=Array.from({length:32},(_,i)=>({x:e.x+Math.cos(i*Math.PI/16)*145/caveWidth,y:e.y+Math.sin(i*Math.PI/16)*145/caveHeight})).find(p=>P.clear(p.x,p.y,a.visited[a.run+'-80'].nodes)&&A.sight(s,p,e));
      assert.ok(outside);Object.assign(s,outside);
    }
    const hp=s.hp;release(s,e);assert.equal(s.hp<hp,unsafe);
    tickUntil(s,()=>e.pending?.id==='gateErosion');assert.equal(e.pending.safeRadiusPx,104);
  }
});
test('uma ação anunciada sobrevive à mudança de fase e ao save; a fase seguinte abre em seguida',()=>{
  const {s,e,a}=floor(90,1);tickUntil(s,()=>e.pending?.id==='heraldLance');
  e.hp=Math.floor(e.maxHp*.28);A.tick(s,.025);assert.equal(e.phase,3);assert.equal(e.pending.id,'heraldLance');
  const c=save(s),at=c.e.pending.at;assert.equal(at,e.pending.at);release(c.s,c.e);
  assert.equal(c.e.gateOpening,1);assert.equal(c.f.shots.length,1);
  tickUntil(c.s,()=>c.e.pending);assert.equal(c.e.pending.id,'heraldRift');assert.ok(c.a.clock>a.clock);
});
test('chamado da primeira fase do Arauto cria dois husks e persiste o próximo chamado',()=>{
  const {s,a,e,f}=floor(90,1);tickUntil(s,()=>e.pending);release(s,e);
  tickUntil(s,()=>e.pending?.id==='action_void_herald_special');release(s,e);
  assert.equal(f.enemies.filter(o=>o.id.startsWith(e.id+'-add')&&o.type==='enemy_void_husk').length,2);
  assert.ok(e.summonReady>a.clock);
  const c=save(s);assert.equal(c.e.summonReady,e.summonReady);assert.equal(c.f.enemies.length,f.enemies.length);
});
