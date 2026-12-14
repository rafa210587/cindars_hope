'use strict';
const fs=require('node:fs'),path=require('node:path');
const round=process.argv.includes('--r9')?9:process.argv.includes('--r8')?8:7,source='campanha-45-r'+(round-1)+'/partida-final.json';
const base=path.join('prototipo','evidencia','pos-correcoes'),directory=path.join(base,'campanha-45-r'+round);
const start=JSON.parse(fs.readFileSync(path.join(base,source)));
const saved=()=>fs.readdirSync(directory,{recursive:true}).filter(f=>path.basename(f)==='sessao.json').map(f=>path.join(directory,f)).sort((a,b)=>fs.statSync(b).mtimeMs-fs.statSync(a).mtimeMs)[0];
const ore='item_material_bromecian_alloy',key='recipe_unlock_bromecian_work',output=path.join(base,'economia-rota-liga-r'+round+'.json');
const logs=suffix=>fs.readdirSync(directory,{recursive:true}).filter(p=>path.basename(p)===suffix).flatMap(p=>fs.readFileSync(path.join(directory,p),'utf8').trim().split(String.fromCharCode(10)).filter(Boolean).flatMap(line=>{try{return [JSON.parse(line)];}catch{return []}})).sort((a,b)=>a.timestamp.localeCompare(b.timestamp));
const rows=fs.existsSync(output)?JSON.parse(fs.readFileSync(output)).milestones:[],keys=new Set(rows.map(r=>r.key));
function measure(stop=false){
  const file=saved(),j=JSON.parse(fs.readFileSync(file)),s=JSON.parse(j.save),a=s.adv,grant=!!s.village.unlocks[key],k=a.run+'/'+a.floor+'/'+grant;
  const nextTier=round===9?{blackstone:s.bag.item_material_stabilized_blackstone||0,corruptedShards:s.bag.item_blackstone_corrupted_shard||0,blackstoneUnlocked:!!s.village.unlocks.recipe_unlock_blackstone_work,bromecianArmor:a.worn?.armor==='item_armor_medium_bromecian'}:{};
  const row={key:k,...nextTier,run:a.run,floor:a.floor,day:s.day,level:s.level,gold:s.gold,corpseGold:a.corpse?.gold||0,alloy:s.bag[ore]||0,accessible:grant,swordIntegrity:a.durability.weapon_sword_mithril,timestamp:j.updatedAt,checkpoint:file};
  if(!keys.has(k)){rows.push(row);keys.add(k);console.log(k,row.gold,row.alloy);}
  const done=(round===9?s.village.unlocks.recipe_unlock_blackstone_work:grant)||j.activeMs>=j.targetMs;
  if(done||stop||rows.at(-1)===row){
    const shops=logs('transacoes.jsonl'),balances={};
    for(const t of shops){const label=t.action.startsWith('Vender')?'Vendas':t.action.startsWith('Comprar')?'Compras':t.action;const b=balances[label]||={n:0,gold:0};b.n++;b.gold+=t.delta+(t.after.corpseGold||0)-(t.before.corpseGold||0);}
    const net=Object.values(balances).reduce((sum,b)=>sum+b.gold,0);
    fs.writeFileSync(output,JSON.stringify({source,origin:{day:start.day,floor:start.adv.floor,gold:start.gold,alloy:start.bag[ore],mithrilSwordCondition:start.adv.durability.weapon_sword_mithril},milestones:rows,latest:row,transactionTotals:balances,transactionsNet:net,otherGoldChange:s.gold+(a.corpse?.gold||0)-start.gold-net,note:'Amostras de checkpoints. As categorias vêm do ledger. Os valores incluem moedas da bolsa e do corpo antes e depois de cada transação. O resíduo inclui outros ganhos ou perdas e não identifica sua causa por si só. Receitas da liga consomem 5 unidades e exigem derrota do guardião 75.'},null,2));
  }
  return done;
}
if(!measure(process.argv.includes('--once'))&&!process.argv.includes('--once')){const timer=setInterval(()=>{if(measure())clearInterval(timer);},6000);}
