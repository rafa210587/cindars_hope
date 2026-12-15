'use strict';
const assert=require('node:assert/strict');
const sum=(rows,f)=>rows.reduce((n,r)=>n+(f(r)||0),0);
const total=obj=>sum(Object.values(obj),n=>n);
function audit(rows){
  assert.equal(rows.length,112);
  let cash=100,stock=5;
  for(const [i,r] of rows.entries()){
    assert.equal(r.day,i+1);
    assert.equal(r.start,cash);
    cash+=total(r.sales)-total(r.cost);
    assert.equal(cash,r.end);
    assert.ok(r.route.length&&r.route.every(([,steps])=>steps>0));
    stock+=(r.bought||0)-total(r.feed)-sum(r.automatic,id=>id.startsWith('animal_chicken')?1:id.startsWith('animal_cow')?3:2);
    assert.equal(stock,r.left??r.stock,'Ração D'+r.day);
    for(const [id,n] of Object.entries(r.glassUnits||{}))assert.ok(!n||n<=r.units[id]);
  }
  function revenue(r,items){
    return sum(Object.entries(items||{}),([id,n])=>n?n*r.sales[id]/r.units[id]:0);
  }
  // A primeira coleta separada por ala começou no dia 91. A divisão anterior
  // só vale para o plantio documentado, por isso o auditor soma a estufa toda.
  const result=[];
  for(let i=0;i<112;i+=28){
    const b=rows.slice(i,i+28);
    result.push({season:i/28+1,sales:sum(b,r=>total(r.sales)),cost:sum(b,r=>total(r.cost)),cash:b.at(-1).end,
      glass:sum(b,r=>revenue(r,r.glassUnits)),automatic:sum(b,r=>r.automatic.length),irrigated:sum(b,r=>r.irrigated),
      min:Math.min(...b.map(r=>r.min)),refills:sum(b,r=>r.refills),issues:b.flatMap(r=>r.issues)});
  }
  return result;
}
module.exports=audit;
if(require.main===module){
  const {rows}=require('../evidencia/ano-obras.json');
  console.table(audit(rows));
  for(const k of ['coop','barn']){
    const meals=sum(rows,r=>r.automatic.filter(id=>(k==='coop')===id.startsWith('animal_chicken')).length);
    const collected=sum(rows,r=>r[k+'Batch']);
    console.log(k,{meals,collected,batches:rows.filter(r=>r[k+'Batch']).length});
  }
  for(let level=0;level<=4;level++){
    const days=rows.filter((r,i)=>(rows[i-1]?.tools.water||0)===level);
    console.log('Regador',level,{days:days.length,manual:sum(days,r=>r.water),refills:sum(days,r=>r.refills)});
  }
}
