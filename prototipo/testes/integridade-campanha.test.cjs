'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');require('../aldeia');require('../mochila');
const armor='item_shop_armor_leather',shield='item_shield_round_iron',kit='item_consumable_repair_kit_basic';
function arena(){
  const s=E.novo();A.preview(s,'enemies','enemy_undead_shambler');
  const a=s.adv,f=a.visited[a.run+'-'+a.floor];
  f.enemies=[];f.trap=false;f.shots=[];a.grace=0;a.heading='left';s.energy=100;s.hp=100;
  a.worn={armor,shield,ring:'item_accessory_scrounger_ring'};
  return s;
}
function launch(s,dt=.2){
  const a=s.adv,f=a.visited[a.run+'-'+a.floor];
  f.shots=[{x:s.x,y:s.y,dx:1,dy:0,left:50,speed:380,damage:50,element:'physical',statuses:[]}];
  A.tick(s,dt);
}
test('armadura absorve impacto, escudo exige bloqueio e a defesa perfeita poupa ambos',()=>{
  const s=arena(),a=s.adv;launch(s);
  assert.ok(A.integrity(a,armor)<100);assert.equal(A.integrity(a,shield),100);
  assert.equal(A.integrity(a,a.worn.ring),null);
  const guarded=arena(),perfect=arena();
  for(const x of [guarded,perfect]){A.act(x,'av:block');A.holdGuard(x);}
  launch(guarded);launch(perfect,.10);
  assert.ok(A.integrity(guarded.adv,shield)<A.integrity(perfect.adv,shield));
  assert.equal(A.integrity(perfect.adv,armor),100);
  const barrier=arena();barrier.adv.barrier=100;launch(barrier);
  assert.equal(A.integrity(barrier.adv,armor),100);
});
test('as duas mãos sofrem desgaste e a pior condição aparece a 25 e 10%',()=>{
  const s=arena(),a=s.adv;delete a.worn.shield;
  a.left='weapon_sword_steel';a.durability[a.left]=100;
  const right=a.durability[a.right];A.act(s,'av:light');
  assert.equal(a.durability[a.right],right-1);assert.equal(a.durability[a.left],99.5);
  a.protectionWear={[armor]:74};assert.equal(A.equipmentWarning(a),'');
  a.protectionWear[armor]=75;assert.match(A.equipmentWarning(a),/25%/);
  a.protectionWear[armor]=90;assert.match(A.equipmentWarning(a),/Crítico.*10%/);
});
test('corte comum e C05 cobram por execução e o corte secundário poupa a principal',()=>{
  for(const key of ['skill_melee_whirl_cut','skill_melee_grim_C05_art','skill_melee_offhand_cut']){
    const s=E.novo();A.preview(s,'enemies','enemy_undead_shambler');
    const a=s.adv;a.right='weapon_sword_iron';a.left='weapon_sword_steel';
    a.durability[a.right]=a.durability[a.left]=100;
    a.ranks.melee_whirl_cut=a.ranks.melee_offhand_cut=2;a.slots[0]=key;
    A.act(s,'av:slot:0');A.act(s,'av:slot:0'); // Repetição durante recarga.
    const offhand=key==='skill_melee_offhand_cut';
    assert.equal(a.durability[a.right],offhand?100:99,key);
    assert.equal(a.durability[a.left],offhand?99:99.5,key);
  }
});
test('kit só consome uma unidade em peça avariada e respeita o limite de campo',()=>{
  const s=E.novo(),a=s.adv;a.worn={armor};s.bag[kit]=2;
  const action='av:kitRepair:'+armor+':basic';
  A.act(s,action);assert.equal(s.bag[kit],2);
  a.protectionWear={[armor]:50};A.act(s,action);
  assert.equal(A.integrity(a,armor),60);assert.equal(s.bag[kit],1);
  A.act(s,action);assert.equal(s.bag[kit],1);
});
test('ferreiro revalida preço, local e saldo e repara conjunto sem apagar melhorias',()=>{
  const s=E.novo(),a=s.adv;a.worn={armor,shield};a.protectionWear={[armor]:20,[shield]:30};
  a.durability[a.right]=40;s.scene='town';s.hour=11;s.village.shop='shop_weapons_armor';
  const quote=()=>A.actions(s,'inventory').find(r=>r.id.startsWith('av:repairSet:'));
  a.equipMode=true;s.gold=500;const first=quote();
  A.act(s,'av:repair:'+shield);assert.equal(A.integrity(a,shield),100);
  const balance=s.gold;A.act(s,first.id);assert.equal(s.gold,balance);
  const chosen=quote(),price=Number(chosen.id.split(':')[2]);
  s.gold=price-1;A.act(s,chosen.id);assert.equal(s.gold,price-1);
  s.gold=balance;s.scene='farm';A.act(s,chosen.id);assert.equal(s.gold,balance);
  s.scene='town';a.upgrades={[a.right]:{rank:2,element:'none',runes:['leech']}};
  const upgrades=JSON.stringify(a.upgrades);
  A.act(s,chosen.id);assert.equal(s.gold,balance-price);
  assert.equal(JSON.stringify(a.upgrades),upgrades);
  assert.equal(A.integrity(a,armor),100);assert.equal(a.durability[a.right],100);assert.equal(quote(),undefined);
});
test('condição resiste à troca, save, derrota e recuperação dos pertences',()=>{
  const s=arena();s.gold=100;const a=s.adv;
  a.protectionWear={[armor]:48};A.act(s,'av:takeOff:armor');assert.equal(a.worn.armor,undefined);
  A.act(s,'av:wear:'+armor);assert.equal(a.worn.armor,armor);assert.equal(A.integrity(a,armor),52);
  s.hp=1;launch(s);assert.ok(a.dead);const condition=A.integrity(a,armor);
  const storage={getItem(){return this.v??null;},setItem(k,v){this.v=v;}};
  assert.equal(E.salvar(s,'campanha',storage),true);const restored=E.carregar('campanha',storage);
  A.act(restored,'av:respawn');A.act(restored,'av:recoverPaid');
  assert.equal(restored.adv.worn.armor,armor);assert.equal(A.integrity(restored.adv,armor),condition);
  restored.adv.protectionWear[armor]=101;assert.equal(E.salvar(restored,'campanha',storage),false);
});
