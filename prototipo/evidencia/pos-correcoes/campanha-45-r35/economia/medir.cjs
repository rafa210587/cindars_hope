'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const archive=path.resolve(__dirname,'../..'),game=path.resolve(archive,'../..');
const A=require(path.join(game,'aldeia.js'));require(path.join(game,'aventura.js'));const bag=require(path.join(game,'mochila.js')),E=require(path.join(game,'estado.js'));
const data=(round,name)=>path.join(archive,'campanha-45-r'+round,name);
const read=(r,n)=>JSON.parse(fs.readFileSync(data(r,n))),lines=(r,n)=>fs.readFileSync(data(r,n),'utf8').trim().split(/\r?\n/).map(JSON.parse);
const hp='item_consumable_potion_hp_small';
function pressure(round){
  const events=lines(round,'eventos.jsonl');let current='',segment=0;
  const doses=[];
  for(const e of events){
    if(e.scene&&e.run&&e.floor){
      const scope=[e.scene,e.run,e.floor].join('/');
      if(current!==scope){current=scope;segment++;}
    }
    if(e.action==='Uso de poção pelo atalho'&&e.applied&&e.floor>=75&&e.floor<=85&&current==='cave/'+e.run+'/'+e.floor)
      doses.push({...e,segment});
  }
  let peak=null;
  for(const first of doses){
    const inside=doses.filter(e=>e.segment===first.segment&&e.activeMs>=first.activeMs&&e.activeMs<first.activeMs+90000);
    if(!peak||peak.count<inside.length)peak={floor:first.floor,firstMs:first.activeMs,lastMs:inside.at(-1).activeMs,count:inside.length,openingStock:first.beforeCount,closingStock:inside.at(-1).afterCount,netHP:inside.reduce((n,e)=>n+e.afterHP-e.beforeHP,0)};
  }
  return {round,floors:[...new Set(doses.map(x=>x.floor))],count:doses.length,peak};
}
const complete=[30,31,32,33,34].map(pressure),source=read(34,'partida-final.json'),opening=read(33,'partida-final.json');
const tx=lines(34,'transacoes.jsonl').filter(x=>x.action==='Comprar · Poção pequena de vida'&&x.delta<0);
const daily={};for(const t of tx)daily[t.before.day]=(daily[t.before.day]||0)+1;
const units=source.bag[hp]||0,room=bag.roomFor(source,hp),price=40;
const s=structuredClone(source),purchase='v:market:buy:'+hp,key='shop_general_store/'+hp;
Object.assign(s,{scene:'town',hour:12});Object.assign(s.village,{shop:'shop_general_store',marketTab:'buy',activeCounter:null});s.day++;s.village.stock={};
const before=s.gold,shop=()=>A.actions(s,'market').find(r=>r.id===purchase);
for(let i=0;i<5;i++){assert.ok(!shop().disabled);E.dispatch(s,purchase);}
const sixth=shop().disabled;E.dispatch(s,purchase);assert.equal(before-s.gold,200);assert.equal(s.bag[hp]-units,5);assert.equal(s.village.stock[key],5);
s.scene='cave';const cave=shop()?.disabled||'oferta indisponível';assert.ok(cave);
const costs=tx.reduce((sum,x)=>sum-x.delta,0);
const result={scope:'R30–R34 completas; janelas móveis de até 90 segundos ativos da campanha dentro da mesma visita ao mesmo andar',complete,
  r34:{goldOpening:opening.gold,goldClosing:source.gold,stockOpening:opening.bag[hp],stockClosing:units,purchases:tx.length,costs,actualPrices:[...new Set(tx.map(t=>-t.delta))],purchaseDays:Object.keys(daily).length,maxInDay:Math.max(...Object.values(daily)),bagSize:source.pack.length,free:source.pack.filter(p=>!p).length,room,stackLimit:bag.stackLimit(hp),buyingPower:Math.floor(source.gold/price),potionBudgetShare:costs/opening.gold,merchant:Object.entries(source.adv.visited).filter(([,f])=>f.depth>=75&&f.depth<=85).map(([id,f])=>({id,hasMerchant:!!f.merchant,offers:f.merchant?.offers||[]}))},isolatedShop:{price,units:5,spent:before-s.gold,sixth,cave}};
assert.equal(tx.length,100);assert.equal(result.r34.maxInDay,5);assert.match(sixth,/esgotado/);
fs.writeFileSync(path.join(__dirname,'medidas.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
