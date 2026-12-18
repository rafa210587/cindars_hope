'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados');
const arena=require('./grimorio-arena.cjs')(A,require('../grimorio'));
const sword='weapon_sword_iron',bow='weapon_bow_basic';
function setup(id=sword,distance=24){
  const {p,s,e}=arena('C01');
  p.right=id;p.durability[id]=100;p.ranks={};p.left=null;p.slots.fill(null);
  e.x=s.x+distance/caveWidth;s.mana=25;
  return {s,p,e};
}
function input(s,key){
  const msg=A.act(s,key==='X'?'av:light':'av:heavy');
  assert.ok(!msg||msg==='Golpe no ar.',msg);
  return A.effects(s).findLast(ev=>ev.kind==='light'||ev.kind==='heavy');
}
function strike(s,key){
  const ev=input(s,key);
  A.advanceWeapons(s,4);
  s.adv.clock=s.adv.cooldowns.weapon;
  return ev;
}
test('40 armas executam sequências sem treino nem munição extra, pá e punhos ficam de fora',()=>{
  const families=new Set();
  let count=0;
  for(const id of Object.keys(D.weapons)){
    const {s,e}=setup(id),info=A.comboInfo(s);
    if(id==='weapon_tool_shovel'){assert.equal(info,null);continue;}
    families.add(info.name);count++;
    for(const [i,key] of [...info.keys].entries()){
      const hp=e.hp,ev=strike(s,key);
      assert.equal(ev.comboStep,i+1,id);assert.equal(ev.finisher,i+1===info.keys.length,id);
      assert.equal(ev.comboName,info.name);assert.ok(e.hp<hp,id);
      assert.equal(A.comboInfo(s).step,ev.finisher?0:i+1,id);
    }
    assert.equal(s.bag.item_ammo_arrow_wood,20-(D.weapons[id].type===4?info.keys.length:0),id);
  }
  assert.equal(count,40);assert.equal(families.size,12);
  const {s,p}=setup();p.durability[sword]=0;
  assert.equal(A.comboInfo(s),null);assert.equal(strike(s,'X').comboStep,0);
});
test('janela respeita recuperação, prefixo válido, comando recusado e troca de contexto',()=>{
  const {s,p}=setup();
  input(s,'X');assert.match(A.act(s,'av:heavy'),/Recarga/);assert.equal(A.comboInfo(s).step,1);
  A.advanceWeapons(s,4);p.clock=p.cooldowns.weapon+.65;
  assert.equal(strike(s,'X').comboStep,2);assert.equal(strike(s,'X').comboStep,2);
  p.clock+=.651;assert.equal(A.comboInfo(s).step,0);
  assert.equal(strike(s,'Q').finisher,false);
  strike(s,'X');assert.equal(A.comboInfo(structuredClone(s)).step,0);
  p.floor++;assert.equal(A.comboInfo(s).step,0);
  p.floor--;strike(s,'X');p.right=bow;p.durability[bow]=40;
  assert.equal(A.comboInfo(s).step,0);
});
for(const cmd of ['av:dodge','av:block']){
  test(cmd+' interrompe o preparo, sem reembolso, e limpa a carga',()=>{
    for(const id of [sword,bow]){
      const {s,p,e}=setup(id),ev=input(s,'X'),ready=p.cooldowns.weapon,after=s.energy;
      A.advanceWeapons(s,ev.delaySeconds-.001);A.act(s,cmd);A.advanceWeapons(s,2);
      assert.ok(ev.cancelled&&ev.done);assert.equal(e.hp,e.maxHp);
      assert.equal(A.comboInfo(s).step,0);assert.ok(s.energy<after);
      assert.equal(p.cooldowns.weapon,ready);assert.equal(s.bag.item_ammo_arrow_wood,id===bow?19:20);
      p.clock+=3;A.act(s,'av:charge');assert.ok(p.charge);
      A.act(s,cmd);assert.equal(p.charge,null);
    }
  });
  test(cmd+' mantém flecha em voo e não repete contato já resolvido',()=>{
    const {s,e}=setup(bow,130),ev=input(s,'X');
    A.advanceWeapons(s,ev.delaySeconds+.01);assert.ok(ev.flight&&!ev.done);
    A.act(s,cmd);A.advanceWeapons(s,1);
    assert.ok(e.hp<e.maxHp&&!ev.cancelled);assert.equal(s.bag.item_ammo_arrow_wood,19);
    const melee=setup();strike(melee.s,'X');const hp=melee.e.hp;
    A.act(melee.s,cmd);A.advanceWeapons(melee.s,4);assert.equal(melee.e.hp,hp);
  });
}
test('esquiva bloqueada por raízes preserva golpe e sequência',()=>{
  const {s,p,e}=setup(),ev=input(s,'X');p.rootUntil=p.clock+3;
  A.act(s,'av:dodge');A.advanceWeapons(s,2);
  assert.ok(!ev.cancelled&&e.hp<e.maxHp);assert.equal(A.comboInfo(s).step,1);
});
function compare(id,distance=24,configure=()=>{}){
  const {s,e}=setup(id,distance),keys=A.comboInfo(s).keys;
  for(const k of keys.slice(0,-1))strike(s,k);
  configure(e,s);const hp=e.hp;
  const control=structuredClone(s),target=control.adv.visited['1-1'].enemies[0];
  const ev=strike(s,keys.at(-1)),plain=strike(control,keys.at(-1));
  return {s,e,ev,plain,target,damage:hp-e.hp,base:hp-target.hp};
}
test('dano de espada, execução, disparo distante e réplica respeitam condições de impacto',()=>{
  assert.ok(compare(sword).damage>compare(sword).base);
  for(const [id,d,fn] of [['weapon_axe_iron',24,e=>e.hp=4500],[bow,120,()=>{}],['weapon_crossbow_wood',80,e=>e.pending={id:'bite'}]]){
    const hit=compare(id,d,fn),miss=compare(id);
    assert.ok(hit.damage>hit.base,id);assert.equal(miss.damage,miss.base,id);
  }
});
test('mana só no impacto, aceleração das armas leves e alcance da lança',()=>{
  assert.equal(compare('weapon_staff_oak').s.mana,29);
  assert.equal(compare('weapon_staff_oak',150).s.mana,25);
  for(const id of ['weapon_dagger_copper','weapon_wand_fire','weapon_mace_steel']){
    const {ev,plain}=compare(id);assert.ok(ev.recovery<plain.recovery);
    if(id.includes('wand'))assert.equal(ev.flightSpeed,1.4);
  }
  const thrust=compare('weapon_spear_iron',78);assert.ok(thrust.damage>0);assert.equal(thrust.base,0);
});
test('soltar uma flecha carregada e esquivar no mesmo quadro preserva a origem do disparo',()=>{
  const {s,p,e}=setup(bow,120);
  A.act(s,'av:charge');p.clock+=1;
  A.act(s,'av:release');
  const ev=A.effects(s).findLast(ev=>ev.kind==='heavy');
  assert.equal(ev.delaySeconds,0);
  const x=s.x,y=s.y;p.heading='down';
  A.act(s,'av:dodge');A.advanceWeapons(s,1);
  assert.equal(ev.x,x);assert.equal(ev.y,y);
  assert.ok(!ev.cancelled&&e.hp<e.maxHp);
  assert.equal(s.bag.item_ammo_arrow_wood,19);
});
test('maça e martelo amplificam o impacto na postura',()=>{
  for(const id of ['weapon_mace_steel','weapon_hammer_iron']){
    const {e,target}=compare(id,24,e=>{e.posture=220;e.postureStun=0;e.type='boss_ithryndor';});
    assert.ok(e.posture<target.posture,id);
  }
});
test('o arco do espadão e do mangual alcança um alvo lateral fora da varredura normal',()=>{
  for(const [id,degrees] of [['weapon_sword_blackstone',81],['weapon_flail_iron',72]]){
    const {s,e,p}=setup(id),keys=A.comboInfo(s).keys;
    for(const key of keys.slice(0,-1))strike(s,key);
    const angle=degrees*Math.PI/180;
    const side={...e,id:'outro',x:s.x+Math.cos(angle)*30/caveWidth,y:s.y+Math.sin(angle)*30/caveHeight};
    p.visited['1-1'].enemies.push(side);
    const control=structuredClone(s);
    strike(control,keys.at(-1));strike(s,keys.at(-1));
    assert.ok(side.hp<control.adv.visited['1-1'].enemies[1].hp,id);
  }
});
