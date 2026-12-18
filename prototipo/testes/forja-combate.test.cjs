'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura.js'),forge=require('../equipamento-jogo.js');
function campaign(id='weapon_sword_iron'){
  const s={scene:'cave',day:1,hour:8,gold:9999,hp:40,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  av.init(s);
  const a=s.adv;
  a.world=713;a.right=id;a.durability[id]=100;a.worn={};
  const foe={id:'bat',type:'enemy_cave_bat',hp:500,maxHp:500,x:s.x+20/caveWidth,y:s.y,phase:1,next:30};
  a.visited['1-1']={depth:1,layout:1,enemies:[foe],nodes:[],sites:[],trap:false,
    terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  a.target=foe.id;
  return {s,a,foe};
}
function apply(s,...commands){
  for(const cmd of commands){
    assert.equal(forge.quote(s,s.adv.right,cmd).disabled,'');
    forge.act(s,'forge:'+s.adv.right+':'+cmd);
  }
}
const sheet=s=>Object.fromEntries(av.stats(s).map(row=>[row.id,row.value]));
test('reforço puro +10 usa o dano base sem ampliar atributo e respeita o último uso íntegro',()=>{
  const {s,a,foe}=campaign();a.durability[a.right]=1;a.deepestXpFloor=91;
  apply(s,...Array(10).fill('plus'));
  const before=sheet(s);
  assert.equal(before.lightDamage,Math.round(15*1.30+1));
  ateImpacto(s,'av:light');assert.equal(500-foe.hp,before.lightDamage);
  assert.equal(a.durability[a.right],0);assert.ok(sheet(s).lightDamage<before.lightDamage);
});
test('sifão, precisão, agilidade e eco alteram o contato sem recursão',()=>{
  const {s,a,foe}=campaign('weapon_hammer_steel'),base=sheet(s);
  apply(s,'focus','swift','leech','echo');
  const stats=sheet(s);assert.equal(stats.baseCrit,base.baseCrit+3);
  ateImpacto(s,'av:heavy');
  const events=av.effects(s),strike=events.find(e=>e.kind==='heavy');
  assert.equal(strike.echo,true);
  assert.ok(Math.abs(strike.recovery-.75*1.2/.75/1.12)<.0001);
  const impacts=events.filter(e=>e.kind==='impact');
  assert.equal(impacts.length,2);assert.equal(impacts[1].amount,Math.round(impacts[0].amount/4));
  assert.equal(500-foe.hp,impacts[0].amount+impacts[1].amount);
  assert.equal(s.hp,40+Math.floor(.03*impacts[0].amount));
  assert.equal(a.cooldowns.weapon-a.clock,strike.recovery);
});
test('Sifão na espada premia golpe pesado, crítico ou abertura sem empilhar',()=>{
  function ratio(cmd,open,seed=713,id='weapon_sword_steel'){
    const {s,a,foe}=campaign(id);a.world=seed;
    apply(s,'leech');
    if(open)foe.recoverUntil=a.clock+1;
    ateImpacto(s,cmd);
    const ev=av.effects(s).find(x=>x.kind==='impact');
    assert.ok(ev.amount>0);
    const rate=(s.hp-40+a.leechCarry)/ev.amount;
    return [Math.round(rate*1000)/10,ev.critical];
  }
  assert.deepEqual(ratio('av:light',false),[1.5,false]);
  assert.equal(ratio('av:heavy',false)[0],3);
  assert.equal(ratio('av:light',true)[0],3);
  assert.equal(ratio('av:light',false,713,'weapon_sword_blackstone')[0],3);
  let crit;
  for(let seed=1;seed<=128&&!crit;seed++){
    const [rate,critical]=ratio('av:light',false,seed);
    if(critical)crit=rate;
  }
  assert.equal(crit,3);
});
test('marca, distância e abertura do chefe mudam a flecha e a indicação da barra',()=>{
  function shoot(gap,marked,open=false){
    const {s,a,foe}=campaign('weapon_bow_steel');
    s.bag.item_ammo_arrow_wood=10;
    Object.assign(foe,{level:100,boss:true,x:s.x+gap/caveWidth,markedUntil:marked?10:0,recoverUntil:open?2:0});
    const cue=av.view(s).enemies[0].shotCue;
    ateImpacto(s,'av:light');
    const impact=av.effects(s).find(x=>x.kind==='impact');
    assert.ok(impact?.amount>0);
    assert.equal(s.bag.item_ammo_arrow_wood,9);
    return {cue,damage:impact.amount,aimed:impact.aimed};
  }
  const near=shoot(85,true),far=shoot(120,true),open=shoot(120,true,true),plain=shoot(120,false);
  assert.equal(plain.cue,undefined);
  assert.equal(near.cue,'near');assert.equal(near.aimed,false);
  assert.equal(far.cue,'far');assert.ok(far.aimed&&far.damage>plain.damage);
  assert.equal(open.cue,'open');assert.ok(open.damage>far.damage);
  const closeOpening=shoot(85,true,true);
  assert.equal(closeOpening.cue,'open');assert.ok(closeOpening.aimed);
});
test('a esquiva com arco exige disparo recente e presa marcada, sem ampliar proteção',()=>{
  const {s,a,foe}=campaign('weapon_bow_steel');
  s.bag.item_ammo_arrow_wood=10;
  foe.x=s.x+120/caveWidth;foe.markedUntil=10;a.heading='up';
  assert.equal(av.dodgeDistance(s),54);
  ateImpacto(s,'av:light');
  assert.ok(Math.abs(a.attackStepUntil-a.clock-.12)<1e-8);
  a.heading='right';assert.equal(av.dodgeDistance(s),54);
  a.heading='left';assert.equal(av.dodgeDistance(s),81);
  a.heading='up';assert.equal(av.dodgeDistance(s),81);
  const start=s.y,energy=s.energy,cost=av.dodgeCost(s);
  av.act(s,'av:dodge');
  assert.ok(Math.abs((start-s.y)*caveHeight-81)<1e-6);
  assert.equal(s.energy,energy-cost);
  assert.equal(a.grace-a.clock,.40);
  a.clock=2;assert.equal(av.dodgeDistance(s),54);
  a.kiteUntil=3;foe.markedUntil=2;assert.equal(av.dodgeDistance(s),54);
});
test('afinidades imbuem a besta e as adagas e não adiam o primeiro pulso',()=>{
  for(const element of ['fire','venom','frost','storm']){
    const {s,a,foe}=campaign(element==='fire'?'weapon_crossbow_steel':'weapon_dagger_steel');
    s.bag.item_ammo_arrow_wood=3;apply(s,element);ateImpacto(s,'av:light');
    assert.equal(av.effects(s).find(e=>e.kind==='light').element,element);
    if(element==='fire')assert.equal(s.bag.item_ammo_arrow_wood,2);
    if(element==='fire'||element==='venom'){
      const status=element==='fire'?'status_burn':'status_poison';
      assert.equal(foe.periodic[status].next,1);
      if(element==='venom'){
        a.clock=a.cooldowns.weapon;ateImpacto(s,'av:light');assert.equal(foe.periodic[status].next,1);
      }
    }else assert.ok(foe.slow>a.clock);
  }
});
test('capas, armadura, amuletos e runas defensivas repercutem na ficha e nos limites',()=>{
  const {s,a}=campaign(),base=sheet(s);
  a.worn.armor='item_armor_heavy_steel';a.worn.cape='cape_0';a.worn.amulet='item_acc_amulet_aurora';
  const plain=sheet(s);
  assert.equal(plain.fireMitigation,30);
  for(const cmd of ['fire','focus','swift','leech','plus','plus'])forge.act(s,'forge:'+a.worn.armor+':'+cmd);
  const enhanced=sheet(s);
  assert.equal(enhanced.fireMitigation,40);assert.equal(enhanced.specialResist,3);
  assert.equal(enhanced.healing,6);assert.ok(enhanced.defense>plain.defense);
  assert.ok(enhanced.surfaceVigorRegen>plain.surfaceVigorRegen);
  a.worn={cape:'cape_2',amulet:'item_acc_amulet_maré'};
  assert.equal(av.limits(s).energy,110);assert.ok(av.dodgeRecovery(s)<base.dodgeRecovery);
  a.worn={cape:'cape_6',amulet:'item_acc_amulet_nyx'};
  assert.equal(av.limits(s).mana,110);assert.ok(sheet(s).manaRegen>base.manaRegen);
  a.worn={cape:'cape_7',amulet:'item_acc_amulet_senya'};
  assert.equal(av.limits(s).hp,110);assert.ok(sheet(s).blockReduction>base.blockReduction);
});
test('adagas equipadas em par impedem escudo e ativam o talento de duas lâminas',()=>{
  const {s,a}=campaign('weapon_dagger_copper');
  s.bag.item_shield_buckler=1;
  const first=sheet(s);assert.ok(first.attackCooldown<.32);
  assert.match(av.act(s,'av:wear:item_shield_buckler'),/duas mãos/);
  a.ranks.melee_dual_wield_flow=3;
  assert.ok(sheet(s).attackCooldown<first.attackCooldown);
  a.left=a.right;a.right='weapon_sword_iron';
  const old=structuredClone(s);av.init(old);
  assert.equal(old.adv.left,null);assert.ok(old.adv.durability.weapon_dagger_copper>0);
});
