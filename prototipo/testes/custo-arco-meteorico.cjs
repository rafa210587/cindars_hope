'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const V=require('../aldeia'),A=require('../aventura');require('../mochila');
const E=require('../estado'),D=require('../aldeia-dados');
const base='prototipo/evidencia/pos-correcoes/campanha-45-r14/',source='antes-da-escolha.json';
const s=E.carregar('teste',{getItem:()=>fs.readFileSync(base+source,'utf8')});
const plan=D.recipes.recipe_forge_meteoric_bow,ore='item_material_star_iron',bows={};
const ids=['lightDamage','heavyDamage','attackEnergy','attackCooldown','reach'];
s.adv.equipMode=true;
for(const id of ['weapon_bow_basic','weapon_bow_meteoric']){
  s.adv.durability[id]=40;s.adv.right=id;
  const stats=Object.fromEntries(A.stats(s).filter(r=>ids.includes(r.id)).map(r=>[r.id,r.value]));
  const repair=A.actions(s,'inventory').find(r=>r.id==='av:repair:'+id).detail;
  bows[id]={stats,repairQuoteAt40:repair,catalogValue:D.items['item_'+id].value};
}
function quote(item){
  s.bag[item]=1;
  return V.actions(s,'shipping').find(a=>a.id==='v:shipping:put:'+item).detail;
}
const finishedQuote=quote(plan.output),unit=quote(ore);
const result={source,method:'Comparação controlada em memória do mesmo personagem com os dois arcos a 40/80. Cotações de remessa de uma unidade própria e de reparo. Nenhuma venda ou reparo executado.',level:s.level,ingredients:plan.ingredients,
  fullValueOfOre:D.items[ore].value*plan.ingredients[ore],oreUnitQuote:unit,craftedBowQuote:finishedQuote,bows};
assert.equal(bows.weapon_bow_meteoric.stats.lightDamage-bows.weapon_bow_basic.stats.lightDamage,2);
assert.equal(plan.ingredients[ore],5);assert.equal(result.fullValueOfOre,600);
fs.writeFileSync(base+'custo-arco-meteorico.json',JSON.stringify(result,null,2)+'\n');
