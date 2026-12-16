'use strict';
// A referência antiga é imutável. Cada comparação usa os mesmos dias dos dois diários.
const assert=require('node:assert/strict');
const audit=require('./balanco-segundo-ano.cjs');
const base=require('../evidencia/ano-obras.json').rows.at(-1);
const old=require('../evidencia/segundo-ano.json').rows;
const sum=(rows,f)=>rows.reduce((n,r)=>n+f(r),0);
function compare(rows,complete=true){
  const before=audit(old.slice(0,rows.length),base,complete);
  const after=audit(rows,base,complete,162);
  let recovery=0;
  const cashFlow=[],trips=[];
  for(const r of rows){
    const legs=r.route.filter(([k])=>['town','Mercado','farm'].includes(k));
    if(legs.length){
      assert.deepEqual(legs.map(([k])=>k),['town','Mercado','farm']);
      assert.ok(legs[1][1]>0&&legs[1][1]<=260);
      trips.push({day:r.day,frames:legs[1][1],end:r.hour});
    }
    const income=sum(Object.entries(r.wings?.[2]||{}),([k,n])=>n*r.sales[k]/r.units[k]);
    assert.equal(r.occupied,32);
    recovery+=income-16*3;
    cashFlow.push({day:r.day,income,net:recovery});
  }
  if(complete){
    assert.deepEqual(trips.map(t=>t.day),[113,141,169,197,206,214]);
    assert.equal(rows.at(-1).tools.axe,4);assert.equal(rows.at(-1).tools.hoe,4);
    assert.deepEqual(rows.flatMap(r=>r.issues),[]);
  }
  const tool=k=>/^(hoe|axe|water)/.test(k);
  const maintenance=sum(rows,r=>r.cost.maintenance);
  const smith=sum(rows,r=>sum(Object.entries(r.cost),([k,v])=>tool(k)?v:0));
  const seeds=after.year.expenses-maintenance-smith-after.year.feed;
  const start=base.end,net=after.year.cash-start,prior=before.year.cash-start;
  const paid=cashFlow.find(r=>r.net>=12080);
  const drop=prior-net;
  assert.equal(drop,before.year.sales-after.year.sales+after.year.expenses-before.year.expenses);
  return {before,after,net,prior,drop,seeds,smith,maintenance,trips,cashFlow,paid};
}
module.exports=compare;
if(require.main===module){
  const rows=require('../evidencia/ano-ajustado.json').rows;
  const {before,after,net,prior,drop,seeds,smith,maintenance,trips,paid}=compare(rows,!process.argv.includes('--parcial'));
  console.log({days:rows.length,net,prior,drop,seeds,smith,maintenance,trips,paid,gross:after.payback,crops:after.crops,alerts:after.alerts});
}
