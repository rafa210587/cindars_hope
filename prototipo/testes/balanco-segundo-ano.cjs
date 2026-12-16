'use strict';
const assert=require('node:assert/strict');
const sum=(rows,f)=>rows.reduce((total,r)=>total+f(r),0);
const total=obj=>sum(Object.values(obj),v=>v);
const grape='item_crop_brigandini_grape';
const grapes=k=>k===grape||k.startsWith(grape+'_');
const sales=(r,items,filter=()=>true)=>sum(Object.entries(items||{}),([k,n])=>{
  assert.ok(n>0&&n<=r.units[k]&&Number.isFinite(r.sales[k]),'Remessa D'+r.day+' '+k);
  return filter(k)?n*r.sales[k]/r.units[k]:0;
});
const east=r=>sales(r,r.wings?.[2]);
const glass=r=>sales(r,r.glassUnits);
const qty=(items,filter)=>sum(Object.entries(items||{}),([k,n])=>filter(k)?n:0);
const median=b=>{
  const t=b.map(r=>{const [h,m]=r.hour.split('h').map(Number);return h*60+m;}).sort((a,b)=>a-b);
  const mid=(t[Math.floor((t.length-1)/2)]+t[Math.floor(t.length/2)])/2;
  return Math.floor(mid/60)+'h'+String(mid%60).padStart(2,'0');
};
function audit(rows,previous,complete=true,maintenance=60){
  if(complete)assert.equal(rows.length,112);
  assert.equal(previous.day,112);
  let cash=previous.end,stock=previous.left,paid=0;
  const payback={};
  for(const [i,r] of rows.entries()){
    assert.equal(r.day,113+i);assert.equal(r.start,cash);
    cash+=total(r.sales)-total(r.cost);assert.equal(cash,r.end);
    assert.ok(r.route.every(([,steps])=>steps>0));
    assert.equal(r.route.filter(([n])=>n==='town').length,r.route.filter(([n])=>n==='farm').length);
    assert.equal(r.automatic.length,10);
    stock+=(r.bought||0)-18;assert.equal(stock,r.left);
    assert.equal(r.cost.maintenance,maintenance);
    assert.ok(Math.abs(glass(r)-sum(Object.values(r.wings||{}),w=>sales(r,w)))<.001);
    assert.ok(Object.keys(r.wings?.[2]||{}).every(grapes));
    assert.ok(r.field.slice(30,46).every(id=>id==='item_seed_brigandini_grape'));
    paid+=east(r);
    for(const cost of [8400,8720,12080])if(paid>=cost&&!payback[cost])payback[cost]=[r.day,paid];
  }
  // Na retomada com o save antigo, a marca de rega antes da colheita não
  // corresponde à água preservada. A linha registra 25 regas, 11 externas.
  const wet=r=>maintenance===60&&r.day===169&&r.water===25&&r.irrigated===35?0:r.wetHarvest||0;
  function summary(b){
    const add=f=>sum(b,f);
    const lunar=require('../ciclo-lunar');
    return {days:b.length,cash:b.at(-1).end,sales:add(r=>total(r.sales)),expenses:add(r=>total(r.cost)),
      east:add(east),eastUnits:add(r=>qty(r.wings?.[2],grapes)),glass:add(glass),
      grapes:add(r=>sales(r,r.units,grapes)),outsideGrapes:add(r=>sales(r,r.units,grapes)-sales(r,r.glassUnits,grapes)),
      grapeUnits:add(r=>qty(r.units,grapes)),grapeSpecial:add(r=>qty(r.units,k=>grapes(k)&&k!==grape)),
      wateredHarvest:add(wet),
      manualEquivalent:add(r=>wet(r)*(lunar.event(r.day)==='alihana'?1:2)),irrigated:add(r=>r.irrigated),manual:add(r=>r.water),
      min:Math.min(...b.map(r=>r.min)),median:median(b),latest:b.map(r=>r.hour).sort().at(-1),
      harvest:add(r=>r.harvest),leftRipe:add(r=>(r.ripe||0)-r.harvest),refills:add(r=>r.refills||0),
      trips:add(r=>r.route.filter(([k])=>k==='town').length),
      trees:add(r=>r.trees||0),axeEnergy:add(r=>r.axeEnergy||0),bought:add(r=>r.bought||0),feed:add(r=>r.cost.feed||0)};
  }
  // Rateio pela receita efetivamente recebida de cada qualidade no mesmo dia.
  const crops={};
  for(const id of ['brigandini_grape','sunpepper','crystal_berry']){
    const match=k=>k.startsWith('item_crop_'+id);
    const occupied=sum(rows,r=>r.field.slice(14).filter(seed=>seed==='item_seed_'+id).length);
    const income=sum(rows,r=>sales(r,r.glassUnits,match));
    crops[id]={occupied,income,units:sum(rows,r=>qty(r.glassUnits,match)),daily:income/occupied};
  }
  const seasons=[];
  for(let i=0;i<rows.length;i+=28)seasons.push(summary(rows.slice(i,i+28)));
  return {seasons,year:summary(rows),payback,stock,crops,
    alerts:rows.filter(r=>r.issues.length||r.min<10||r.harvest!==(r.ripe||0)).map(r=>[r.day,r.issues,r.min,r.ripe,r.harvest])};
}
module.exports=audit;
if(require.main===module){
  console.log(JSON.stringify(audit(require('../evidencia/segundo-ano.json').rows,
    require('../evidencia/ano-obras.json').rows.at(-1),!process.argv.includes('--parcial')),null,2));
}
