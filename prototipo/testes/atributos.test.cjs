'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const av=require('../aventura.js');
const data=require('../aventura-dados.js');
function game(){
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  av.init(s);s.adv.world=713;
  s.adv.visited['1-1']={depth:1,layout:1,enemies:[],nodes:[],sites:[],trap:false,
    terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  return s;
}
function sheet(s){return Object.fromEntries(av.stats(s).map(row=>[row.id,row.value]));}
test('o aviso da última fração de recarga distingue um ataque bloqueado de um ataque pronto',()=>{
  const s=game(),e=enemy(s),a=s.adv;
  a.cooldowns.weapon=a.clock+.03;
  assert.equal(ateImpacto(s,'av:light'),'Recarga · 0.1 s');
  assert.equal(e.hp,200);
  a.clock=a.cooldowns.weapon;
  ateImpacto(s,'av:light');assert.ok(e.hp<200);
});
test('Mira Longa acrescenta meio tile por ponto tanto à ficha quanto ao disparo',()=>{
  for(const rank of [0,1,3])for(const offset of [-1,1]){
    const s=game(),e=enemy(s),a=s.adv;
    a.right='weapon_bow_basic';a.durability[a.right]=80;
    a.ranks.ranged_long_sight=rank;s.bag.item_ammo_arrow_wood=3;
    const expected=192+rank*16;e.x=s.x+(expected+offset)/caveWidth;
    assert.equal(sheet(s).reach,expected);assert.equal(av.weaponTargetInReach(s,e.id),offset<0);
    ateImpacto(s,'av:light');assert.equal(e.hp<200,offset<0);assert.equal(s.bag.item_ammo_arrow_wood,2);
  }
});
test('ficha, seleção e golpes usam o mesmo limite nas oito direções',()=>{
  const reach={sword:1.35,axe:1.60,hammer:1.35,spear:2.20,dagger:1,staff:2.50,tool:1.10,wand:3.25,flail:1.65,mace:1.30,bow:6,crossbow:7};
  for(const id of Object.keys(data.weapons)){
    const tiles=id==='weapon_sword_blackstone'?1.75:id==='weapon_sword_mithril'?1.45:reach[id.split('_')[1]];
    assert.ok(tiles,id);
    for(const action of ['light','heavy'])for(let dir=0;dir<8;dir++)for(const offset of [-1,0,1]){
      const s=game(),e=enemy(s);s.adv.right=id;s.adv.durability[id]=80;s.bag.item_ammo_arrow_wood=4;
      const flight=/^weapon_(bow|crossbow|wand|staff)_/.test(id);
      const distance=32*tiles+(flight?0:4)+offset,angle=dir*Math.PI/4;
      e.x=s.x+Math.cos(angle)*distance/caveWidth;e.y=s.y+Math.sin(angle)*distance/caveHeight;
      const label=[id,action,dir,offset].join(' ');
      assert.equal(sheet(s).reach,32*tiles,label);
      assert.equal(av.weaponTargetInReach(s,e.id),offset<=0,label);
      const hp=e.hp,msg=ateImpacto(s,'av:'+action);
      assert.equal(e.hp<hp,offset<=0,label);
      assert.equal(msg==='Golpe no ar.',offset>0,label);
    }
  }
});
function enemy(s){
  const e={id:'bat',type:'enemy_cave_bat',hp:200,maxHp:200,x:s.x+20/caveWidth,y:s.y,phase:1,next:0};
  s.adv.visited['1-1'].enemies=[e];s.adv.target=e.id;return e;
}
test('a Força investida altera o dano do golpe conforme a afinidade da arma',()=>{
  for(const [weapon,start,end] of [['hammer_iron',28,38],['sword_iron',16,20],['bow_meteoric',26,27],['wand_simple',18,18]]){
    for(const [strength,expected] of [[0,start],[10,end]]){
      const s=game(),e=enemy(s),a=s.adv;s.level=11;a.attributes={strength};
      a.right='weapon_'+weapon;a.durability[a.right]=80;s.bag.item_ammo_arrow_wood=1;
      assert.equal(sheet(s).lightDamage,expected,weapon);
      ateImpacto(s,'av:light');assert.equal(200-e.hp,expected,weapon);
    }
  }
});
test('cada arma cobra o vigor e o intervalo projetados e aplica o dano no último golpe íntegro',()=>{
  for(const id of Object.keys(data.weapons)){
    const s=game(),e=enemy(s);s.adv.right=id;s.adv.durability[id]=1;if(data.weapons[id].type===4)s.bag.item_ammo_arrow_wood=1;
    const before=sheet(s);ateImpacto(s,'av:light');
    assert.equal(100-s.energy,before.attackEnergy,id);
    assert.ok(Math.abs(s.adv.cooldowns.weapon-s.adv.clock-before.attackCooldown)<.006,id);
    assert.equal(200-e.hp,before.lightDamage,id);
    assert.equal(s.adv.durability[id],0,id);
    const broken=sheet(s);s.adv.right=null;assert.equal(broken.lightDamage,sheet(s).lightDamage,id);
    assert.equal(broken.reach,sheet(s).reach,id);
  }
});
test('materiais e famílias mudam dano, cadência e alcance; secundária quebrada perde bônus',()=>{
  const s=game(),equip=id=>{s.adv.right=id;s.adv.durability[id]=80;return sheet(s);};
  const iron=equip('weapon_sword_iron'),steel=equip('weapon_sword_steel');
  assert.ok(steel.lightDamage>iron.lightDamage);
  const dagger=equip('weapon_dagger_copper'),hammer=equip('weapon_hammer_iron'),spear=equip('weapon_spear_steel');
  assert.ok(dagger.attackCooldown<hammer.attackCooldown);assert.ok(hammer.lightDamage>dagger.lightDamage);
  assert.ok(spear.reach>steel.reach);
  equip('weapon_sword_steel');s.adv.left='weapon_sword_iron';
  assert.ok(sheet(s).lightDamage>steel.lightDamage);
  s.adv.durability[s.adv.left]=0;assert.equal(sheet(s).lightDamage,steel.lightDamage);
});
test('escudo, armadura e anel refletem defesa, guarda e esquiva nas ações',()=>{
  const s=game(),a=s.adv;a.worn={shield:'item_shield_buckler'};
  a.grace=0;a.guard=a.clock+2;
  const f=a.visited['1-1'];f.trap=true;f.terrain.mine.encounter.trap={x:s.x,y:s.y};
  const row=sheet(s);av.stepTrap(s);
  assert.equal(100-s.hp,Math.ceil((8-row.defense)*(1-row.blockReduction/100)));
  a.worn={armor:'item_armor_heavy_steel',shield:'item_shield_tower_steel',ring:'item_acc_ring_swiftcurrent'};
  const heavy=sheet(s);assert.ok(heavy.blockReduction>row.blockReduction);
  assert.ok(heavy.speed<100&&heavy.defense>row.defense);
  av.act(s,'av:dodge');assert.equal(+(100-s.energy).toFixed(2),heavy.dodgeCost);
  assert.equal(+(a.cooldowns.dodge-a.clock).toFixed(2),heavy.dodgeRecovery);
});
test('magia preparada cobra custo exibido e aplica dano com amuleto e treinamento',()=>{
  const s=game(),e=enemy(s);s.adv.worn={amulet:'item_acc_amulet_senya'};s.adv.ranks.magic_arcane_edge=2;
  const stat=sheet(s),cost=av.spellCost(s,s.adv.spell);
  assert.equal(cost.mana,stat.spellMana);av.act(s,'av:magic');
  assert.equal(100-s.mana,cost.mana);assert.equal(s.adv.cooldowns[s.adv.spell]-s.adv.clock,cost.cooldown);
  assert.equal(e.hp,200);av.tick(s,.2);
  assert.equal(e.hp,200);av.tick(s,.15);
  assert.equal(200-e.hp,stat.spellDamage);
});
test('projétil arcano aceita espada na abertura, mas dano na preparação interrompe e devolve mana uma vez',()=>{
  const s=game(),e=enemy(s),a=s.adv;
  ateImpacto(s,'av:light');const afterSword=e.hp;assert.ok(afterSword<200);
  av.act(s,'av:magic');assert.equal(e.hp,afterSword);assert.ok(s.mana<100);
  assert.match(av.act(s,'av:magic'),/em andamento/);
  a.grace=0;const f=a.visited['1-1'];f.trap=true;f.terrain.mine.encounter.trap={x:s.x,y:s.y};
  av.stepTrap(s);assert.ok(s.hp<100);assert.equal(s.mana,100);assert.ok(!a.pendingSpell);
  av.tick(s,.21);assert.equal(e.hp,afterSword);assert.equal(s.mana,100);
});
test('foco comercial exige talento e escolha válida e alterna compra com venda',()=>{
  const s=game(),a=s.adv;a.selected='crafting_shop_sense';a.tree='crafting';
  av.act(s,'av:trade:buy');assert.ok(!a.tradeFocus);
  a.ranks.crafting_shop_sense=2;av.act(s,'av:trade:invalid');assert.ok(!a.tradeFocus);
  av.act(s,'av:trade:buy');assert.equal(sheet(s).buyDiscount,10);assert.equal(sheet(s).saleBonus,0);
  av.act(s,'av:trade:sell');assert.equal(sheet(s).buyDiscount,0);assert.equal(sheet(s).saleBonus,10);
});
test('mercado cobra e paga a cotação arredondada com o foco ativo',()=>{
  const village=require('../aldeia.js'),s=game();s.scene='town';s.hour=9;village.init(s);
  const a=s.adv,id='item_seed_wheat',quote=cmd=>{
    const row=village.actions(s,'market').find(r=>r.id==='v:market:'+cmd+':'+id);
    assert.ok(row&&!row.disabled);return parseInt(row.detail,10);
  };
  const buy=quote('buy');
  a.tree='crafting';a.selected='crafting_shop_sense';a.ranks.crafting_shop_sense=3;
  av.act(s,'av:trade:buy');const discounted=quote('buy'),gold=s.gold;
  assert.equal(discounted,Math.max(1,Math.round(buy*(1-sheet(s).buyDiscount/100))));
  village.act(s,'v:market:buy:'+id);assert.equal(gold-s.gold,discounted);
  s.village.marketTab='sell';av.act(s,'av:trade:sell');
  const paid=quote('sell'),balance=s.gold;
  village.act(s,'v:market:sell:'+id);assert.equal(s.gold-balance,paid);
});
test('Fonte restaura os máximos treinados e redistribuição respeita a nova ficha',()=>{
  const s=game(),a=s.adv;a.fragments=['water','memory','life'];
  a.ranks={survival_hard_skin:2,survival_cave_lungs:3,magic_mana_well:4};
  av.act(s,'av:water');assert.deepEqual([s.hp,s.energy,s.mana],[110,130,140]);
  s.hp=1;av.act(s,'av:purifyPlus');assert.equal(s.hp,110);
  av.act(s,'av:respec');av.act(s,'av:refund');assert.deepEqual([s.hp,s.energy,s.mana],[100,100,100]);
});

test('ficha mostra a cura e a barreira efetivas da magia preparada',()=>{
  for(const [spell,stat] of [['spell_heal','spellHealing'],['spell_arcane_barrier','spellBarrier']]){
    const s=game(),a=s.adv;
    s.hp=5;a.spell=spell;a.grimoire.push(spell);
    a.variants={magic:'anya'};a.confluence={rank:1,until:a.clock+10};
    a.worn={amulet:'item_acc_amulet_anya'};
    const preview=sheet(s);
    assert.equal(preview.spellDamage,undefined);
    assert.ok(preview[stat]>0);
    av.act(s,'av:magic');
    for(let t=0;t<data.spells[spell].castTime+.001;t+=.05)av.tick(s,.05);
    assert.equal(stat==='spellHealing'?s.hp-5:a.barrier,preview[stat],spell);
  }
});

test('inspecionar as resistências da ficha conserva as cargas de guarda elemental',()=>{
  const s=game(),a=s.adv;
  a.wardHits=1;a.wardUntil=a.clock+10;a.fireResistUntil=a.clock+10;
  assert.equal(sheet(s).fireMitigation,75);
  assert.equal(sheet(s).iceMitigation,50);
  assert.equal(a.wardHits,1);
  a.wardHits=0;
  assert.equal(sheet(s).fireMitigation,50);
  assert.equal(sheet(s).iceMitigation,0);
});
