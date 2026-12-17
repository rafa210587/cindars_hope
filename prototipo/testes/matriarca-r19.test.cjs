'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),D=require('../aventura-dados');
require('../aldeia');require('../mochila');
const bird='enemy_ashwing_matriarch',dive='action_ashwing_matriarch_special';
function arena(type=bird){
  const s=E.novo();A.preview(s,'enemies',type);
  const a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies[0];
  Object.assign(f,{trap:false,nodes:[],terrain:{formations:[]}});
  Object.assign(s,{x:.5,y:.5,hp:100,energy:100});
  Object.assign(e,{x:.5+60/3072,y:.5,next:a.clock,uses:0});
  a.grace=0;a.target=e.id;a.heading='right';a.world=1234;
  return {s,a,e,f};
}
function tickUntil(s,condition,seconds=8){
  for(let i=0;i<seconds*40&&!condition();i++)A.tick(s,.025);
  assert.ok(condition(),'Ação esperada não ocorreu dentro da janela.');
}
function reload(s){
  let raw;assert.ok(E.salvar(s,'teste',{getItem:()=>null,setItem:(_,v)=>raw=v}));
  const next=E.carregar('teste',{getItem:()=>raw});
  return {s:next,e:next.adv.visited[next.adv.run+'-'+next.adv.floor].enemies[0]};
}
test('o alvo que ignora o mergulho recebe o golpe forte e a guarda só reduz dano pela frente',()=>{
  function loss(mode){
    const {s,a,e}=arena();
    tickUntil(s,()=>e.pending?.id===dive);
    assert.equal(e.pending.duration,.85);
    const hp=s.hp,release=e.pending.at;
    tickUntil(s,()=>release-a.clock<.35);
    if(mode!=='parado'){
      a.heading=mode==='frente'?'right':'left';
      A.act(s,'av:block');A.holdGuard(s);
    }
    tickUntil(s,()=>e.landedUntil>a.clock);
    return hp-s.hp;
  }
  const full=loss('parado');
  assert.ok(full>=50);assert.equal(loss('costas'),full);
  assert.ok(Math.abs(loss('frente')-full/2)<=1);
});
test('mergulho trava o ponto de contato e deixa a Matriarca pousada por três segundos, inclusive após recarga',()=>{
  const {s,a,e}=arena();tickUntil(s,()=>e.pending?.id===dive);
  const mark=e.pending.x,hp=s.hp;s.y+=65/2048;
  tickUntil(s,()=>e.landedUntil>a.clock);
  assert.ok(Math.abs(e.x-mark)<1e-10);assert.equal(s.hp,hp);assert.equal(e.coreExposed,e.landedUntil);
  assert.ok(Math.abs(e.landedUntil-a.clock-3)<.00001);
  const copy=reload(s);for(let i=0;i<11;i++)A.tick(copy.s,.25);
  assert.equal(copy.e.pending,null);assert.equal(copy.e.landedUntil,e.landedUntil);
});
test('recarga durante um aviso curto antigo mantém o dano anunciado',()=>{
  const {s,a,e}=arena();tickUntil(s,()=>e.pending?.id===dive);
  e.pending.at=a.clock+.2;e.pending.duration=.2;
  const copy=reload(s),hp=copy.s.hp;
  tickUntil(copy.s,()=>copy.e.landedUntil>copy.s.adv.clock);
  const loss=hp-copy.s.hp;assert.ok(loss>0&&loss<30);
});
test('tempestade aplica um segundo de cegueira apenas a quem está no círculo e fora da esquiva',()=>{
  for(const mode of ['alvo','esquiva','fora']){
    const {s,a,e}=arena();e.uses=1;
    tickUntil(s,()=>e.pending?.id==='ashStorm');const at=e.pending.at;
    if(mode==='fora')s.x=e.x-90/3072;
    if(mode==='esquiva')a.grace=at+.1;
    const hp=s.hp;tickUntil(s,()=>!e.pending);
    assert.equal(s.hp,hp);
    if(mode==='alvo')assert.ok(Math.abs(a.ashBlindUntil-a.clock-1)<.00001);
    else assert.ok(!a.ashBlindUntil);
  }
});
test('novos minichefes escalam pelo andar e os dois gêmeos repartem o teto do marco já superado',()=>{
  for(const [id,d] of Object.entries(D.enemies).filter(([,d])=>d.mini)){
    const {a,e}=arena(id),depth=a.floor,previous=Math.max(10,Math.floor((depth-1)/10)*10);
    const cap=(49+(previous-10)*(830-49)/90)/(id==='enemy_gravelborn_twins'?2:1);
    const base=Math.round(Math.min(d.hp+(depth-1)*(.9+.006*(depth-1)),cap));
    assert.equal(e.maxHp,Math.round(Math.round(base*1.15)*1.10),id);
  }
  const {s,e}=arena();e.hp=11;e.maxHp=95;const old=reload(s);assert.equal(old.e.hp,11);assert.equal(old.e.maxHp,95);
});
test('arco e golpe carregado exploram o voo baixo, a espada leve mantém o dano normal',()=>{
  for(const [weapon,charged,bonus] of [['weapon_bow_basic',false,true],['weapon_sword_iron',true,true],['weapon_sword_iron',false,false]]){
    const sample=air=>{
      const {s,a,e}=arena();s.x=e.x-18/3072;a.right=weapon;a.durability[weapon]=100;s.bag.item_ammo_arrow_wood=3;
      if(charged){A.act(s,'av:charge');a.clock+=.55;}
      if(air)e.pending={id:dive,at:a.clock+.5};
      const hp=e.hp;ateImpacto(s,charged?'av:release':'av:light');return hp-e.hp;
    };
    const normal=sample(false),flying=sample(true);assert.ok(normal>0,weapon);
    if(bonus)assert.ok(flying>normal,weapon);else assert.equal(flying,normal);
  }
});
