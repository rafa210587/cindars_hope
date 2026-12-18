'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado'),G=require('../grimorio');
const arena=require('./grimorio-arena.cjs')(A,G);
function hero(attrs={},worn={}){
 const s=E.novo();s.level=100;s.scene='cave';
 Object.assign(s.adv,{world:713,attributes:attrs,worn});
 return s;
}
const sheet=s=>Object.fromEntries(A.stats(s).map(r=>[r.id,r.value]));
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' ≠ '+y);
test('marcos e limites da Destreza, sem aumentar invulnerabilidade',()=>{
 const s=hero(),a=s.adv;
 const anchors=new Map([[0,[100,1.2]],[10,[110,1.1]],[20,[119,1]],[30,[127,.92]],[50,[137,.82]],[75,[145,.75]],[99,[145,.75]]]);
 let lastSpeed=1,lastCd=1.2;
 for(let n=0;n<=99;n++){
  a.attributes.dexterity=n;
  const speed=A.speed(s),cd=A.dodgeRecovery(s);
  assert.ok(speed>=lastSpeed&&cd<=lastCd);
  if(anchors.has(n)){const [move,base]=anchors.get(n);near(speed*100,move);near(cd,base)}
  lastSpeed=speed;lastCd=cd;
 }
 assert.equal(sheet(s).baseCrit,25);
 a.worn.cape='cape_2';near(A.dodgeRecovery(s),.7);
 a.rootUntil=a.clock+2;assert.equal(A.speed(s),0);
 a.rootUntil=0;a.grace=0;A.act(s,'av:dodge');
 near(a.grace-a.clock,.40);near(a.cooldowns.dodge-a.clock,.7);
});
test('a superfície acumula uma única aceleração sem afetar cadência, esquiva ou raízes',()=>{
 const s=hero({dexterity:75}),a=s.adv,base=sheet(s);
 for(const scene of ['town','farm','interior','cave']){
  s.scene=scene;near(A.speed(s),scene==='cave'?1.45:1.74);
  const v=sheet(s);
  for(const key of ['attackCooldown','dodgeDistance','dodgeRecovery','baseCrit'])near(v[key],base[key]);
 }
 a.worn.cape='cape_4';near(A.speed(s),1.45);
 s.scene='farm';near(A.speed(s),1.74*1.1);
 a.rootUntil=a.clock+1;near(A.speed(s),0);
});
test('pesos combinados correspondem à marcha, esquiva e regeneração nas duas cenas',()=>{
 for(const [armor,shield,walk,roll,regen] of [
  ['item_armor_robe_arcane',null,1.05,1.1,1.1],
  ['item_shop_armor_leather',null,1,1,1],
  ['item_armor_medium_iron',null,.92,.9,.9],
  ['item_armor_heavy_steel',null,.8,.75,.8],
  ['item_armor_heavy_steel','item_shield_tower_steel',.7,.65,.7]
 ]){
  const s=hero({},{armor,shield}),v=sheet(s);
  near(v.speed,100*walk);near(A.dodgeDistance(s),54*roll);
  near(v.vigorRegen,4.5*regen);near(v.surfaceVigorRegen,15*regen);
  s.scene='farm';near(A.speed(s),walk*1.2);
 }
});
test('Treino de Esquiva e Pulmões da Caverna combinam com Fôlego e cobram o valor projetado',()=>{
 const s=hero({breath:75}),a=s.adv;
 a.ranks[G.catalog.C12.storage]=2;a.ranks[G.catalog.S02.storage]=2;
 near(A.limits(s).energy,270);near(A.dodgeCost(s),10.24);
 const before=s.energy;A.act(s,'av:dodge');near(before-s.energy,10.24);
 near(sheet(s).vigorRegen,5.85);
});
test('Guarda Elemental, retirada, votos e vínculo aplicam custos e prazos sem alongar a proteção',()=>{
 for(const [id,key,base] of [['S06','retreatUntil',5],['S11','retreatUntil',5],['S16','linkUntil',6],['C24','vowUntil',10]]){
  const {s,p}=arena(id,2,0,100);p.attributes={willpower:75};p.grace=0;
  const view=A.grimProfile(s,id,2);
  near(view.seconds,base*1.2);
  assert.equal(A.act(s,'av:slot:0'),G.catalog[id].name);
  near(p[key]-p.clock,view.seconds);
  if(id==='S06'||id==='S11')near(p.grace-p.clock,.6);
 }
 const {s,p}=arena('M06',2,0,100),base=A.grimProfile(s,'M06',2).mana;
 p.attributes={intelligence:75,willpower:24};
 const mana=A.grimProfile(s,'M06',2).mana;
 assert.ok(mana<base&&sheet(s).manaRegen>2&&sheet(s).fireMitigation>0);
 A.act(s,'av:slot:0');assert.equal(s.mana,100-mana);
});
test('Fôlego reduz o custo real de técnicas físicas sem mudar a mana',()=>{
 for(const id of ['C01','D01','M01']){
  const {s,p}=arena(id,2,0,76),base=A.grimProfile(s,id,2);
  p.attributes={breath:75};
  const profile=A.grimProfile(s,id,2);
  assert.equal(profile.energy,Math.round(base.energy*.8));
  assert.equal(profile.mana,base.mana);
  assert.equal(A.act(s,'av:slot:0'),G.catalog[id].name);
  near(s.energy,100-profile.energy);near(s.mana,100-profile.mana);
 }
});
test('cada arma pesa seus próprios atributos sem trocar de escala conforme o investimento',()=>{
 const {s,p}=arena('C01',2,0,76);
 for(const [id,agile] of [['weapon_sword_steel',true],['weapon_dagger_steel',true],['weapon_sword_blackstone',false],['weapon_hammer_steel',false]]){
  p.right=id;p.durability[id]=50;p.attributes={strength:20,dexterity:40};
  const v=A.grimProfile(s,'C01',2);
  assert.equal(v.attribute,agile?'dexterity':'strength');
  assert.equal(v.power,Math.round((8+76*.23+(id==='weapon_dagger_steel'?40:id==='weapon_sword_steel'?33:id==='weapon_sword_blackstone'?27:20)*.48+v.bonus)*1.25));
  assert.equal(A.grimProfile(s,'C24',2).attribute,'strength');
  p.attributes={strength:32,dexterity:40};
  assert.equal(A.grimProfile(s,'C01',2).attribute,agile?'dexterity':'strength');
  p.durability[id]=0;
  p.attributes={dexterity:40};assert.equal(A.grimProfile(s,'C01',2).attribute,'strength');
 }
});
test('Força economiza vigor com martelo e Constituição sustenta a guarda pesada',()=>{
 const s=hero(),a=s.adv;
 a.right='weapon_hammer_steel';a.durability[a.right]=50;
 const base=sheet(s);
 a.attributes.strength=75;
 assert.equal(sheet(s).attackEnergy,Math.round(base.attackEnergy*.85));
 assert.ok(sheet(s).lightDamage>base.lightDamage);
 a.attributes={constitution:75,dexterity:24};
 a.worn={armor:'item_shop_armor_leather'};
 const light=sheet(s);
 assert.equal(light.hp,880);
 a.worn={armor:'item_armor_heavy_steel',shield:'item_shield_tower_steel'};
 const tank=sheet(s);
 assert.ok(tank.defense>light.defense&&tank.blockReduction>light.blockReduction);
 near(tank.speed,light.speed*.7);
});
test('a ficha e o save preservam a escolha de 74 pontos e não acumulam novos bônus na leitura',()=>{
 let s=hero({strength:20,dexterity:28,constitution:12,breath:14});s.level=75;
 assert.equal(A.attributePoints(s),0);
 s.scene='farm';const before=sheet(s);let raw;
 const store={setItem:(_,t)=>raw=t,getItem:()=>raw};
 for(let i=0;i<2;i++){
  assert.ok(E.salvar(s,'teste',store));s=E.carregar('teste',store);
  assert.equal(A.attributePoints(s),0);near(sheet(s).speed,before.speed);near(sheet(s).dodgeRecovery,before.dodgeRecovery);
 }
 s.level=76;
 const row=A.actions(s,'character').find(x=>x.id==='av:attribute:dexterity');
 assert.match(row.preview,/Movimento 25,4% → 26,2%/);
 assert.match(row.preview,/Cadência 11,4% → 11,7%/);
 assert.equal(A.act(s,'av:attribute:dexterity').includes('+1'),true);assert.equal(A.attributePoints(s),0);
});
