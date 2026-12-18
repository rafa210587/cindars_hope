'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const av=require('../aventura.js');
const art=require('../combate-animado.js');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

function arena(){
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  av.init(s);
  av.preview(s,'enemies','enemy_goblin_scrounger');
  const enemy=s.adv.visited['1-'+s.adv.floor].enemies[0];
  s.x=enemy.x-.015;s.y=enemy.y;
  return {s,enemy};
}

for(const id of ['C01','D01','M01'])test('pose, dano e barra seguem o tempo ativo · '+id,t=>{
  let now=10000;t.mock.method(Date,'now',()=>now);
  const {s,p,e}=require('./grimorio-arena.cjs')(av,require('../grimorio'))(id);
  p.target=e.id;e.postureStun=e.recoverUntil=10;
  av.act(s,id==='M01'?'av:slot:0':'av:light');
  const ev=av.effects(s)[0];
  now+=500;
  assert.equal(art.attackAge(ev,p.clock,.5),0);
  let prior=0;
  for(let i=0;i<100&&e.hp===10000;i++){
    prior=p.clock;now+=10;av.tick(s,.01);
    assert.equal(av.view(s).enemies[0].hp,e.hp);
    assert.equal(av.effects(s).some(v=>v.kind==='impact'&&v.target===e.id),e.hp<10000);
  }
  assert.ok(e.hp<10000);
  const contact=id==='M01'?.32:ev.delaySeconds;
  if(ev.projectile)assert.ok(ev.flight&&ev.done&&prior>contact);
  else assert.ok(prior<contact&&art.attackAge(ev,p.clock,1)>=contact);
});
test('magia desenha o dano confirmado, expira e não reaparece ao carregar',t=>{
  let now=10000;
  t.mock.method(Date,'now',()=>now);
  const {s,enemy}=arena(),before=enemy.hp;
  av.act(s,'av:magic');
  const cast=av.effects(s)[0];assert.equal(cast.kind,'magic');
  assert.equal(enemy.hp,before);
  now+=190;av.tick(s,.19);assert.equal(enemy.hp,before);
  now+=159;av.tick(s,.159);assert.equal(enemy.hp,before);
  now+=1;av.tick(s,.001);
  const impact=av.effects(s).find(e=>e.kind==='impact'&&e.target===enemy.id);
  assert.equal(cast.art,'arcane_projectile');
  assert.equal(impact.amount,before-enemy.hp);
  assert.equal(impact.down,enemy.dead);
  const labels=[],baselines=[];
  const ctx=new Proxy({globalAlpha:1,fillText:(value,x,y)=>{labels.push(value);baselines.push(y);}},{
    get(target,key){return target[key]??(()=>{});}
  });
  assert.equal(impact.delay,0);
  art.drawEffects(ctx,s,av.view(s),1,1536,1024,{},()=>{});
  assert.deepEqual(labels,['−'+impact.amount+(impact.critical?'!':'')]);
  assert.ok(baselines[0]<=impact.ty*1024-require('../escala-criaturas').altura(enemy.type)-10,'valor do dano acima da cabeça e da barra da criatura');
  now+=1500;
  art.drawEffects(ctx,s,av.view(s),2,1536,1024,{},()=>{});
  assert.equal(labels.length,1);
  const restored=JSON.parse(JSON.stringify(s));
  av.init(restored);
  assert.deepEqual(av.effects(restored),[]);
});

test('aviso guarda destino e duração e um ataque esquivado não produz dano visual',()=>{
  const {s,enemy}=arena();
  s.x=enemy.x-22/3072;
  enemy.next=0;
  av.tick(s,.1);
  const warn=av.effects(s).find(e=>e.kind==='windup');
  assert.ok(warn.duration>=.25);
  const targetX=s.x,targetY=s.y,hp=s.hp;
  s.x+=.13;
  for(let n=0;n<20&&enemy.pending;n++)av.tick(s,.15);
  const release=av.effects(s).find(e=>e.kind==='release');
  assert.equal(release.art,warn.art);
  assert.deepEqual([release.tx,release.ty],[targetX,targetY]);
  assert.equal(s.hp,hp);
  assert.equal(av.effects(s).some(e=>e.kind==='impact'),false);
});

test('silhuetas e paletas distinguem projétil de fogo, nova de gelo e proteção',()=>{
  assert.equal(art.shape('spell_fireball',0),'bolt');
  assert.equal(art.shape('spell_ice_nova',2),'nova');
  assert.equal(art.shape('spell_arcane_barrier',0),'ward');
  assert.notEqual(art.element('spell_fireball'),art.element('spell_ice_nova'));
});

test('besouro gerado no andar três abre as pinças, fecha no contato e recolhe no recovery',t=>{
  const png=fs.readFileSync(path.join(__dirname,'../arte/rot-beetle-mordida.png'));
  class Texture{
    complete=true;
    naturalWidth=png.readUInt32BE(16);
    naturalHeight=png.readUInt32BE(20);
  }
  const realm={Aventura:av,AventuraDados:require('../aventura-dados.js'),Image:Texture,Date};
  vm.runInNewContext(fs.readFileSync(require.resolve('../combate-animado.js'),'utf8'),realm);
  const {s}=arena();
  delete s.adv;
  av.init(s);s.adv.world=4;
  av.act(s,'av:down');av.act(s,'av:down');
  const beetle=av.view(s).enemies.find(e=>e.type==='enemy_rot_beetle');
  assert.ok(beetle);s.x=beetle.x+24/require('../piso-caverna').width;s.y=beetle.y;
  const frames=[],orientation=[];
  const ctx=new Proxy({drawImage:(img,x,y,w)=>frames.push(x/w),scale:(x,y)=>orientation.push([x,y])},{
    get(target,key){return target[key]??(()=>{});}
  });
  let now=10000;
  t.mock.method(Date,'now',()=>now);
  function render(step){
    const view=av.view(s),e=view.enemies.find(x=>x.id===beetle.id);
    realm.CombateAnimado.drawEnemy(ctx,s,view,step,e,e.x*1536,e.y*1024,39,1536,1024,{}, {},()=>{},()=>{});
  }
  av.tick(s,.05);render(0);
  now+=150;av.tick(s,.15);render(1);
  const hp=s.hp;
  s.adv.grace=0;
  now+=240;av.tick(s,.24);render(2);
  const hit=av.effects(s).find(e=>e.kind==='impact'&&e.actor===beetle.id);
  assert.ok(hit?.amount>0&&s.hp<hp);
  now+=160;render(3);
  assert.deepEqual(frames,[0,1,2,3]);
  assert.deepEqual(orientation.at(-1),[-1,1]);
});

test('o contorno do ataque tem o raio de dano em pixels nas duas direções',()=>{
  const fx=require('../combate-animado.js');
  for(const [kind,radius] of [[3,96],[9,140.8]]){
    const shape=fx.footprint(kind,.3,.4,.7,.6,1536,1024);
    assert.ok(Math.abs(shape.rx-radius)<.001);assert.ok(Math.abs(shape.ry-radius)<.001);
  }
});
test('fontes de combate contêm os cels exportados e as armas usam suas trajetórias',()=>{
  for(const [file,count,w,h] of [['combate-efeitos',90,192,480],['combate-monstros',54,480,648]]){
    const base=path.join(__dirname,'../arte',file);
    assert.equal(fs.readFileSync(base+'.aseprite').readUInt16LE(6),count);
    const tex=fs.readFileSync(base+'.png');
    assert.deepEqual([tex.readUInt32BE(16),tex.readUInt32BE(20)],[w,h]);
  }
  for(const [id,form] of [['weapon_sword_steel','slash'],['weapon_spear_iron','thrust'],['weapon_bow_wood','arrow'],['weapon_staff_oak','bolt'],['weapon_hammer_iron','crush']])
    assert.equal(art.shape(id),form);
});
test('mordida e garrada sinalizam a preparação no corpo, sem aviso textual sobre o jogo',()=>{
  for(const id of ['enemy_rot_beetle','enemy_frostshard_wisp']){
    const {s}=arena();av.preview(s,'enemies',id);const e=av.view(s).enemies[0];
    s.x=e.x;s.y=e.y;
    assert.equal(av.tick(s,.01),'');
    assert.equal(av.view(s).enemies[0].pending.id,'action_'+id.slice(6)+'_melee');
    assert.ok(av.effects(s).some(v=>v.actor===e.id&&v.kind==='windup'));
  }
});
