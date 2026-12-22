'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const av=require('../aventura.js');

function game(){
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  av.init(s);s.adv.world=713;av.view(s);
  return s;
}
function encounter(type){
  const s=game(),f=s.adv.visited['1-1'];
  f.terrain.mine.rows=Array(64).fill('.'.repeat(96));
  const e=f.enemies[0];
  for(const other of f.enemies)other.hp=0;
  Object.assign(e,{type,hp:100,maxHp:100,phase:1,next:0,dead:false,uses:0,pending:null,reassembled:false});
  s.x=e.x;s.y=e.y;s.adv.grace=0;s.adv.stableUntil=0;s.adv.target=e.id;f.enemies=[e];
  return {s,f,e};
}
function release(s,e,id,extra={}){
  e.pending={id,at:s.adv.clock+.05,duration:1,x:s.x,y:s.y,element:'arcane',...extra};
  av.tick(s,.1);
}
function copy(value){return JSON.parse(JSON.stringify(value));}
function announcedAction(type,{uses=2,distance=0,companions=[],mirrorReady=0}={}){
  const {s,f,e}=encounter(type);e.uses=uses;e.mirrorReady=mirrorReady;
  s.x=e.x+distance;f.enemies.push(...companions.map((other,index)=>({...e,...other,id:'ally-'+index,pending:null})));
  av.tick(s,.1);return e.pending?.id;
}

test('a IA seleciona as ações autoradas para as fichas 36–42',()=>{
  assert.equal(announcedAction('enemy_verdant_mite',{uses:0,companions:[{type:'enemy_verdant_mite'},{type:'enemy_verdant_mite'}]}),'action_verdant_mite_special');
  assert.equal(announcedAction('enemy_shadow_sentinel',{distance:.03}),'shadowSentinelBeam');
  assert.equal(announcedAction('enemy_whisper_of_veyraath'),'whisperLitany');
  assert.equal(announcedAction('enemy_starfall_remnant',{uses:1}),'starfallMeteorRain');
  assert.equal(announcedAction('enemy_veilkin_witch',{mirrorReady:20,companions:[{type:'enemy_veilkin_witch',illusion:true,mirrorOf:'1-1-e0',hp:1}]}),'witchHex');
  assert.equal(announcedAction('enemy_veilkin_pyromancer'),'pyromancerWall');
});

test('inimigo sem campo de gravidade não move o jogador',()=>{
  const {s,e}=encounter('enemy_cave_bat');s.x=e.x+.02;const x=s.x;
  e.pending={id:'espera',at:s.adv.clock+2,duration:2,x:s.x,y:s.y};
  av.tick(s,.25);assert.equal(s.x,x);
});

test('frenesi de Verdant Mite e Void Brood Larva fortalece o enxame e acelera seus passos',()=>{
  for(const [type,action] of [
    ['enemy_verdant_mite','action_verdant_mite_special'],
    ['enemy_void_brood_larva','action_void_brood_larva_special']
  ]){
    const {s,f,e}=encounter(type),companions=[-1,1].map((side,index)=>({...e,id:'swarm-'+index,x:e.x+side*.003,y:e.y,hp:50,maxHp:50,pending:null}));
    f.enemies.push(...companions);e.pending={id:action,at:.05,duration:.5,x:s.x,y:s.y};
    av.tick(s,.1);
    assert.ok([e,...companions].every(member=>member.frenzyUntil>s.adv.clock),type);
    assert.ok(av.effects(s).some(event=>event.art==='status_frenzy'),type+' deve anunciar o bônus');
  }
  function travelWithFrenzy(active){
    const {s,f,e}=encounter('enemy_verdant_mite');f.enemies=[e];e.next=10;e.frenzyUntil=active?10:0;
    s.x=e.x+300/caveWidth;const before=e.x;av.tick(s,.25);return Math.abs(e.x-before)*caveWidth;
  }
  assert.ok(travelWithFrenzy(true)>travelWithFrenzy(false),'Frenesi deve aumentar a velocidade de marcha');
});

test('Undead Shambler se reergue uma vez ao cruzar 25% e fogo impede o retorno; o timer sobrevive ao save',()=>{
  const {s,f,e}=encounter('enemy_undead_shambler');e.hp=20;e.maxHp=100;
  ateImpacto(s,'av:light');
  assert.equal(e.reassembled,true);assert.equal(e.hp,1);assert.ok(e.reassembleAt>s.adv.clock);
  const loaded=copy(s);av.init(loaded);const snap=loaded.adv.visited['1-1'].enemies[0];
  assert.equal(snap.reassembleAt,e.reassembleAt);
  for(let i=0;i<10;i++)av.tick(loaded,.25);
  assert.equal(snap.hp,25);assert.equal(snap.reassembled,true);
  const burned=encounter('enemy_undead_shambler');burned.e.hp=1;burned.e.maxHp=100;burned.e.burned=true;
  ateImpacto(burned.s,'av:light');assert.equal(burned.e.hp,0);assert.equal(burned.e.dead,true);
});

test('Whisper of Veyraath aplica silêncio em cone e medo após 10 segundos de exposição acumulada',()=>{
  const {s,e}=encounter('enemy_whisper_of_veyraath');
  release(s,e,'whisperLitany',{conePx:2.5*16*require('../piso-caverna.js').escala});
  assert.ok(s.adv.silenceUntil>s.adv.clock);
  av.act(s,'av:spell:spell_minor_heal');assert.match(av.act(s,'av:cast'),/Silêncio impede/);
  e.pending={id:'aguarda',at:s.adv.clock+20,duration:20,x:s.x,y:s.y};
  for(let i=0;i<42;i++)av.tick(s,.25);
  assert.ok(e.whisperSeconds>=0);assert.ok(s.adv.fearUntil>s.adv.clock,'o sussurro acumulado deve aplicar fear');
});

test('Shadow Sentinel dispara feixe alinhado e perfurante a longa distância',()=>{
  const {s,f,e}=encounter('enemy_shadow_sentinel');
  const target=[{x:e.x+.03,y:e.y},{x:e.x-.03,y:e.y},{x:e.x,y:e.y+.03},{x:e.x,y:e.y-.03}].find(point=>av.sight(s,e,point));
  assert.ok(target,'o teste precisa de uma linha aberta');Object.assign(s,target);const before=s.hp;
  const dx=s.x-e.x,dy=s.y-e.y,len=Math.hypot(dx*caveWidth,dy*caveHeight)||1;
  const lane={x:e.x,y:e.y,tx:s.x+dx/len*10/caveWidth,ty:s.y+dy/len*10/caveHeight};
  release(s,e,'shadowSentinelBeam',{beamWidth:12,lanes:[lane],x:s.x,y:s.y});
  assert.ok(s.hp<before);assert.ok(av.effects(s).some(event=>event.art==='shadowSentinelBeam'&&event.kind==='release'));
  assert.equal(f.enemies[0],e);
});

test('Spore Crawler explode ao morrer, causam 10% dos PV máximos e mantêm o blast no snapshot',()=>{
  const {s,f,e}=encounter('enemy_spore_crawler');e.hp=1;const before=s.hp;
  ateImpacto(s,'av:light');assert.equal(f.blasts[0].art,'sporeCrawlerPop');assert.equal(f.blasts[0].damage,10);
  const loaded=copy(s);av.init(loaded);assert.equal(loaded.adv.visited['1-1'].blasts[0].art,'sporeCrawlerPop');
  for(let i=0;i<4;i++)av.tick(s,.25);
  assert.ok(s.hp<before);assert.ok(s.adv.dot?.status==='status_poison');
});

test('Starfall Remnant telegrapha três estilhaços e o poço puxa por 1,5s com timer salvo',()=>{
  const {s,f,e}=encounter('enemy_starfall_remnant');
  const areas=[-24,0,24].map((offset,index)=>({x:s.x+offset/caveWidth,y:s.y,radiusPx:24}));
  release(s,e,'starfallMeteorRain',{areas});
  assert.equal(f.blasts.filter(blast=>blast.kind==='meteor').length,3);
  const loaded=copy(s);av.init(loaded);assert.equal(loaded.adv.visited['1-1'].blasts.filter(blast=>blast.kind==='meteor').length,3);
  s.x=e.x+120/caveWidth;
  e.pending={id:'starfallGravityWell',at:s.adv.clock+.05,duration:.8,x:s.x,y:s.y};
  const start=Math.hypot((s.x-e.x)*caveWidth,(s.y-e.y)*caveHeight);av.tick(s,.1);
  assert.equal(e.gravityPullUntil,s.adv.clock+1.5);
  const vortex=av.view(s).enemies.find(enemy=>enemy.id===e.id);
  assert.equal(vortex.gravityPullUntil,e.gravityPullUntil);assert.ok(vortex.gravityRadiusPx>0);
  for(let i=0;i<4;i++)av.tick(s,.1);
  const end=Math.hypot((s.x-e.x)*caveWidth,(s.y-e.y)*caveHeight);assert.ok(end<start,'o poço deve aproximar o jogador do Remnant');
});

test('Veilkin Witch cria duas cópias de 1 PV, abre janela ao quebrar a última, lança salva de 3 e Hex',()=>{
  const {s,f,e}=encounter('enemy_veilkin_witch');
  release(s,e,'witchMirrorVeil');
  const copies=f.enemies.filter(other=>other.illusion&&other.mirrorOf===e.id);
  assert.equal(copies.length,2);assert.ok(copies.every(copy=>copy.hp===1&&copy.maxHp===1));
  for(const illusion of copies){illusion.hp=0;illusion.dead=true;}
  const last=copies.at(-1);last.hp=1;last.dead=false;s.x=last.x;s.y=last.y;s.adv.target=last.id;ateImpacto(s,'av:light');
  assert.ok(e.mirrorBrokenUntil>s.adv.clock);
  e.pending={id:'action_veilkin_witch_ranged',at:s.adv.clock+.05,duration:.8,x:s.x,y:s.y};av.tick(s,.1);
  assert.equal(f.shots.filter(shot=>shot.id===e.id).length,3);
  e.pending={id:'witchHex',at:s.adv.clock+.05,duration:.7,x:s.x,y:s.y};av.tick(s,.1);
  assert.ok(s.adv.weaknessUntil>s.adv.clock);
});

test('Veilkin Pyromancer deixa muralha de fogo de três tiles por quatro segundos',()=>{
  const {s,f,e}=encounter('enemy_veilkin_pyromancer'),before=s.hp;
  const lane={x:s.x-.02,y:s.y,tx:s.x+.02,ty:s.y};
  release(s,e,'pyromancerWall',{lanes:[lane]});
  assert.equal(f.hazards.length,1);assert.ok(Math.abs(f.hazards[0].end-s.adv.clock-4)<1e-9);
  assert.deepEqual(Object.keys(av.view(s).hazards[0]).filter(key=>['start','end','x','y','tx','ty','width'].includes(key)).sort(),['end','start','tx','ty','width','x','y']);
  const loaded=copy(s);av.init(loaded);assert.equal(loaded.adv.visited['1-1'].hazards.length,1);
  av.tick(s,.25);assert.ok(s.hp<before,'atravessar ou permanecer na muralha deve causar dano');
});
