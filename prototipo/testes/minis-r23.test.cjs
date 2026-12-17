'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const {measure,isolated}=require('./ciclos-minis-r23.cjs');
const E=require('../estado'),A=require('../aventura');
function restored(s){
  let raw;assert.ok(E.salvar(s,'regressao',{getItem:()=>null,setItem:(_,v)=>{raw=v;}}));
  return E.carregar('regressao',{getItem:()=>raw});
}
test('caldeira abre quatro segundos a cada 25 de combate e preserva investida e salva de três projéteis',()=>{
  const golem=measure()[70];
  assert.deepEqual(golem.heats,[{t:25,hot:true},{t:29,hot:false},{t:50,hot:true},{t:54,hot:false}]);
  assert.ok(golem.releases.some(e=>e.action==='wargolemSteam'));
  const first=golem.releases.findIndex(e=>e.action==='action_gnome_wargolem_special');
  assert.equal(golem.releases.slice(first,first+3).filter(e=>e.action==='action_gnome_wargolem_special').length,3);
});
test('acólito começa com três invocações e respeita a recarga autorada independentemente dos raios',()=>{
  const {s,e,f}=isolated(68);const start=s.adv.clock;
  for(let i=0;i<25;i++)A.tick(s,.05);
  assert.equal(f.enemies.filter(o=>o.id.startsWith(e.id+'-add')).length,3);
  assert.ok(e.summonReady-start>20&&e.summonReady-start<21);
  for(let i=0;i<350;i++)A.tick(s,.05);
  assert.equal(f.enemies.filter(o=>o.id.startsWith(e.id+'-add')).length,3);
  assert.ok(e.uses>2);
});
test('a proteção nega só um golpe fatal; objeto, carga restante e recompensa sobrevivem à recarga',()=>{
  for(const smash of [true,false]){
    const {s,e}=isolated(68),v=e.soulVessel,start=s.adv.kills[e.type]||0;e.hp=1;
    assert.equal(A.view(s).sites.find(o=>o.lichOwner===e.id)?.id,v.id);
    if(smash){const old=s.adv.heading;Object.assign(v,{x:s.x+12/3072,y:s.y});s.adv.heading='right';ateImpacto(s,'av:light');s.adv.heading=old;s.adv.clock+=2;assert.equal(v.hp,0);}
    ateImpacto(s,'av:light');assert.equal(e.hp,smash?0:1);
    const back=restored(s),foe=back.adv.visited['128-68'].enemies.find(o=>o.id===e.id);
    assert.deepEqual(foe.soulVessel,v);
    if(!smash){assert.equal(foe.deathWardUsed,true);assert.equal(back.adv.kills[foe.type]||0,start);for(let i=0;i<20;i++)A.tick(back,.05);ateImpacto(back,'av:light');}
    assert.equal(foe.hp,0);assert.equal(back.adv.kills[foe.type],start+1);
    assert.ok(!A.view(back).sites.some(o=>o.lichOwner===foe.id));
  }
});
