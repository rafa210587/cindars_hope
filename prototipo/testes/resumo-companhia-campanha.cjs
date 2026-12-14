'use strict';
const fs=require('node:fs');
const path=require('node:path');
function report(directory){
 const events=fs.readFileSync(path.join(directory,'eventos.jsonl'),'utf8').trim().split(/\r?\n/).map(JSON.parse);
 const rows=label=>events.filter(e=>e.action===label);
 const last=label=>rows(label).at(-1);
 const change=(before,after)=>({before,after,change:after-before});
 const wool=last('Pano foi tecido com lã da criação'),recipe=last('Receita de lã selecionada na alfaiataria'),shipment=last('Pano de lã foi despachado'),settled=last('Remessa de pano de lã liquidada'),jobs=last('Dois trabalhos de companheiros ao amanhecer');
 const quests=rows('Ação da carta comercial de Tovin').filter(e=>/^Concluir pedido/.test(e.op)).map(e=>({part:e.part,day:e.day,gold:change(...e.gold),xp:change(...e.xp),friend:e.after.friend}));
 const fights=rows('Pagamento de festa marcial').map(e=>({id:e.key,day:e.day,wins:Object.entries(e.after.events).findLast(([k])=>k.startsWith(e.key+'_y'))?.[1].wins,gold:change(e.before.gold,e.after.gold),xp:change(e.before.xp,e.after.xp)}));
 const x={caveEntries:rows('Percurso intermediário R17').map(({run,floor,hp,arrows})=>({run,floor,hp,arrows})),wool:wool&&{day:wool.day,woolSpent:recipe&&change(recipe.before.wool,recipe.after.wool),cloth:change(wool.before.cloth,wool.after.cloth),shipped:shipment?.after.shipment,settlementDay:settled?.day,wholeReceipt:settled?.receipt},
 simultaneousCompanionJobs:jobs&&{day:jobs.after.day,feed:change(jobs.before.feed,jobs.after.feed),stone:change(jobs.before.stone,jobs.after.stone),sheepFedOn:jobs.after.sheep?.fed,roles:[jobs.after.dagna,jobs.after.role]},
 firstSheepReplacement:rows('Reposição da ovelha no celeiro').map(e=>({day:e.day,gold:change(e.before.gold,e.after.gold)})),feedPurchases:rows('Reposição da reserva de ração').map(e=>({day:e.day,feed:change(e.before,e.after),gold:change(...e.gold)})),
 zrix:last('Desconto de resgate de Zrix liberado'),tovin:{completed:quests,unlocked:!!last('Carta comercial de Tovin reconhecida'),contacts:rows('Ação da carta comercial de Tovin').findLast(e=>e.part===3)?.after.steps[2]?.contacts},festivals:fights,
 simultaneousEffects:rows('Sangramento e queimadura no mesmo alvo').map(e=>({floor:e.floor,run:e.run,creatures:e.after,arrow:e.arrow,fire:e.fire})),
 actualXpLosses:rows('Perda de XP exibida na derrota').map(e=>({run:e.run,floor:e.floor,lost:e.lost,retainedLevel:e.level,coinsOnBody:e.bodyGold,panel:e.lines})),
 steelRoute:rows('Entrada da expedição de aço').map(e=>({run:e.run,floor:e.floor,kills:e.kills,weapon:e.weapon,spell:e.spell})),
 steelBreaks:rows('Espada de aço quebrada em combate'),steelRepairs:rows('Reparo da espada de aço na cidade').map(e=>({gold:change(e.before,e.after),integrity:e.integrity})),
 rations:rows('Alimento consumido na expedição').map(e=>({id:e.id,day:e.day,floor:e.floor,satiety:change(e.before,e.after),stamina:change(...e.energy)})),
 potionUses:rows('Uso de poção na mochila').filter(e=>e.applied).map(e=>({run:e.run,floor:e.floor,count:change(e.beforeCount,e.afterCount),hp:change(e.beforeHP,e.afterHP)}))};
 fs.writeFileSync(path.join(directory,'companhia-e-expedicao.json'),JSON.stringify(x,null,2)+'\n');
 return x;
}
if(require.main===module)report(process.argv[2]);
module.exports={report};
