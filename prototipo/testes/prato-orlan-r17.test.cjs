'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const V=require('../aldeia'),M=require('../mochila'),E=require('../estado');require('../aventura');
const cmd='v:services:profession:service_orlan_daily_dish';
function inn(day,friend=30){
  const s=E.novo();s.adv.world=3107;s.scene='interior';s.house='House_Inn';s.village.room='kitchen';s.day=day;s.hour=10;
  s.village.friend.npc_orlan=friend;
  return s;
}
const goods=s=>Object.keys(s.bag).filter(k=>k.startsWith('item_consumable_food_'));
test('prato de Orlan exige amizade 2, é gratuito e dá um alimento com efeito real',()=>{
  const s=inn(776,29);assert.match(V.act(s,cmd),/amizade nível 2/);assert.deepEqual(goods(s),[]);
  s.village.friend.npc_orlan=30;const gold=s.gold;V.act(s,cmd);const [id]=goods(s);
  assert.ok(id);assert.equal(s.gold,gold);assert.equal(s.bag[id],1);assert.match(M.description(id),/\+.*h$/);
  assert.equal(require('../procedencia').quote(s,'bag',id,1,100).total,0);
  assert.match(V.act(s,cmd),/servido hoje/);assert.equal(s.bag[id],1);
  s.hunger=20;M.act(s,'pack:food:'+id);assert.equal(s.bag[id],undefined);
  assert.ok(M.activeEffects(s).length);
});
test('seleção do prato depende do dia e continua a mesma ao retomar antes de servir',()=>{
  const menus=new Set();
  for(let i=0;i<12;i++){
    const s=inn(770+i),other=JSON.parse(JSON.stringify(s));V.act(s,cmd);V.act(other,cmd);
    const [id]=goods(s);assert.ok(id);assert.deepEqual(goods(other),[id]);menus.add(id);
    const claimed=JSON.parse(JSON.stringify(s));assert.match(V.act(claimed,cmd),/servido hoje/);
  }
  assert.ok(menus.size>=2);
});
