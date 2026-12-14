'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados');
function arena(id='sword_steel',px=30){
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.5,bag:{item_ammo_arrow_wood:10}};
  A.init(s);const a=s.adv;a.world=713;a.heading='right';a.right='weapon_'+id;a.durability[a.right]=100;
  const e={id:'alvo',type:'enemy_kobold_scout',hp:300,maxHp:300,x:s.x+px/3072,y:s.y,phase:1,next:100};
  a.target=e.id;
  const f=a.visited['1-1']={depth:1,layout:1,enemies:[e],nodes:[],sites:[],trap:false,
    terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  return {s,a,e,f};
}
test('o custo entra no comando, o dano só na fase de contato, inclusive no último uso',()=>{
  for(const id of Object.keys(D.weapons))for(const cmd of ['light','heavy']){
    const {s,e,a}=arena(id.slice(7),20);a.durability[id]=1;
    A.act(s,'av:'+cmd);
    const ev=A.effects(s).find(v=>v.kind===cmd);
    assert.ok(ev.delaySeconds>0,id);assert.equal(e.hp,300);assert.equal(a.durability[id],0);
    const paid=s.energy;assert.ok(paid<100);
    A.advanceWeapons(s,ev.delaySeconds-.0001);assert.equal(e.hp,300,id);
    A.advanceWeapons(s,.0001);
    if(ev.projectile){assert.equal(e.hp,300,id);A.advanceWeapons(s,.1);}
    assert.ok(e.hp<300,id);
    const remaining=e.hp;
    A.advanceWeapons(s,2);assert.equal(e.hp,remaining);assert.equal(s.energy,paid);
    assert.equal(A.effects(s).filter(v=>v.kind==='impact'&&v.resolved).length,1);
  }
});
test('a IA pode sair do arco antes da descida ou entrar na trajetória de um golpe livre',()=>{
  for(const swap of [true,false]){
    const {s,e}=arena('axe_steel',swap?40:128);
    A.act(s,'av:heavy');
    e.x=s.x+(swap?-40:40)/3072;
    A.advanceWeapons(s,1);
    assert.equal(e.hp===300,swap);
  }
});
test('a mira acompanha a preparação, depois o alvo pode esquivar sem curva da flecha',()=>{
  for(const id of ['bow_steel','crossbow_steel','wand_fire','staff_oak']){
    const {s,e}=arena(id,70);A.act(s,'av:light');
    const ev=A.effects(s).find(v=>v.kind==='light');
    e.y+=25/2048;A.advanceWeapons(s,ev.delaySeconds+.01);
    assert.ok(ev.flight.y>s.y);assert.equal(e.hp,300);
    e.y-=50/2048;A.advanceWeapons(s,1);
    assert.equal(e.hp,300);assert.equal(ev.done,true);
    assert.equal(s.bag.item_ammo_arrow_wood,id.includes('bow')?9:10);
  }
});
test('um único passo de simulação não atravessa parede, caixote nem criatura intermediária',()=>{
  for(const block of ['wall','box','foe']){
    const {s,e,f}=arena('bow_steel',160);A.act(s,'av:light');
    const ev=A.effects(s).find(v=>v.kind==='light');A.advanceWeapons(s,ev.delaySeconds+.01);
    const entry={...e,id:'intercepta',x:s.x+88/3072};
    if(block==='wall')f.terrain.mine.rows[32]='.'.repeat(50)+'#'+'.'.repeat(45);
    if(block==='box'){entry.kind='breakable';f.sites.push(entry);}
    if(block==='foe')f.enemies.push(entry);
    A.advanceWeapons(s,.25);assert.equal(e.hp,300);assert.equal(ev.done,true);
    if(block!=='wall')assert.ok(entry.hp<300);
  }
});
test('tick processa contato e cancela o ataque ao mudar de cenário, andar ou incursão',()=>{
  for(const change of ['none','scene','floor','run','dead']){
    const {s,a,e}=arena();A.act(s,'av:light');
    if(change==='scene')s.scene='farm';
    if(change==='floor')a.floor++;
    if(change==='run')a.run++;
    if(change==='dead')a.dead=true;
    if(change==='none')A.tick(s,.16);else A.advanceWeapons(s,.16);
    assert.equal(e.hp<300,change==='none');
    a.floor=a.run=1;a.dead=false;s.scene='cave';const hp=e.hp;
    A.advanceWeapons(s,1);assert.equal(e.hp,hp);
  }
});
