'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r32/retirada');
const read=(name)=>JSON.parse(fs.readFileSync(path.join(dir,name+'.json'),'utf8'));
const base=read('ponto-comum'),surface=read('superficie'),back=read('de-volta');
const floor=s=>s.adv.visited['147-80'],boss=s=>floor(s).enemies.find(e=>e.boss);
for(const k of ['depth','terrain','nodes','sites','layout','chest','trap','population'])assert.deepEqual(floor(surface)[k],floor(back)[k],k);
assert.deepEqual(floor(surface).enemies.map(e=>[e.id,e.hp]),floor(back).enemies.map(e=>[e.id,e.hp]));
assert.equal(boss(surface).hp,518);assert.equal(boss(back).hp,boss(surface).hp);
const walks=read('retirada').rows,shops=read('retorno').rows;
const escape=walks.at(-1).wallSec-walks[0].wallSec,shop=shops.at(-1).wallSec-shops[0].wallSec;
const results=[];
for(const name of ['sustentar','reencontro','sustentar2','reencontro2']){
  const rows=read(name).rows,from=rows[0],returned=name.startsWith('reencontro');
  const encounter=rows.find(r=>r.action==='Fim da travessia de volta')||from;
  const final=rows.findLast(r=>r.action.startsWith('Fim do combate'));
  const settled=rows.find(r=>r.action==='Pertences recuperados mediante pagamento');
  const potionsLeft=final.dead?final.corpse?.potions:final.potions;
  results.push({strategy:returned?'retirar e retornar':'sustentar',repeat:name.endsWith('2')?2:1,
    startingHP:base.hp,startingBossHP:boss(base).hp,initialPotions:base.bag.item_consumable_potion_hp_small,bossAtReengagement:encounter.bossHP,
    hpAtReengagement:encounter.hp,distanceAtReengagement:Math.round(encounter.distance),potionPurchased:returned?1:0,
    retreatWallSeconds:returned?+escape.toFixed(1):0,supplyAndReloadWallSeconds:returned?+shop.toFixed(1):0,
    walkBackWallSeconds:returned?+(encounter.wallSec-from.wallSec).toFixed(1):0,combatWorldSeconds:+(final.t-encounter.t).toFixed(1),
    ko:final.dead,heroEnd:final.hp,bossEnd:final.bossHP,potionConsumed:potionsLeft!=null?base.bag.item_consumable_potion_hp_small+(returned?1:0)-potionsLeft:null,
    goldAtCheckpoint:base.gold,purchaseCost:returned?surface.gold-back.gold:0,goldHeldAfterCombat:final.gold,corpseGold:final.corpse?.gold??null,
    goldAfterPaidRecovery:settled?.gold??null,netCashDebit:settled?base.gold-settled.gold:!final.dead?base.gold-final.gold:null});
}
fs.writeFileSync(path.join(dir,'comparacao.json'),JSON.stringify({preserved:{run:back.adv.run,floor:back.adv.floor,bossId:boss(back).id,bossHP:boss(back).hp,enemyIdentitiesAndHP:floor(back).enemies.length},results},null,2));
console.table(results.map(r=>[r.strategy,r.repeat,r.ko,r.heroEnd,r.bossEnd,r.potionConsumed,r.corpseGold,r.goldAfterPaidRecovery,r.netCashDebit]));
