'use strict';
// Conciliação das anotações de uma campanha. Não importa o jogo nem simula receitas.
const assert=require('node:assert/strict');
const sum=xs=>xs.reduce((a,b)=>a+b,0),total=o=>sum(Object.values(o));
const species={chicken:'egg',cow:'cow_milk',goat:'goat_milk',sheep:'wool'};
const costKeys=['coop','expansion','barn','feed','maintenance'];
const seed=k=>!costKeys.includes(k)&&!k.startsWith('adopt_');
const median=a=>[...a].sort()[Math.floor(a.length/2)];
const market=x=>x.route.some(([p])=>p==='Mercado');
const group=(rows,field,filter=()=>true)=>sum(rows.map(x=>sum(Object.entries(x[field]).filter(([k])=>filter(k)).map(([,n])=>n))));
const count=x=>total(x.herd);
function balance(rows,complete=true){
  if(complete)assert.equal(rows.length,112);
  let stock=5,gold=100;
  for(const [i,x] of rows.entries()){
    assert.equal(x.day,i+1);assert.equal(x.start,gold);
    stock+=(x.bought||0)+(x.produced||0)-total(x.feed);assert.equal(stock,x.stock);
    assert.ok(stock>=0&&x.min>=0&&x.energy>=x.min);
    gold+=total(x.sales)-total(x.cost);assert.equal(gold,x.end);
    if(x.mix){
      assert.equal(x.produced||0,sum(Object.entries(x.mix).map(([k,n])=>n*({wheat:4,carrot:5,frost_turnip:6})[k])));
      assert.deepEqual([...x.served].sort(),[...x.grazing].sort());
      assert.equal(new Set(x.served).size,x.served.length);
      if(x.day>=85)assert.equal(x.served.length,0);
      assert.equal(x.cost.maintenance||0,Math.min(Math.max(0,count(x)-4)*10,x.end+(x.cost.maintenance||0)));
    }
    for(const [key,n] of Object.entries(x.herd)){
      const grazing=(x.served||[]).filter(id=>id.split('#')[0]==='animal_'+key).length;
      assert.equal(x.feed[key]||0,(n-grazing)*({chicken:1,cow:3,goat:2,sheep:2})[key]);
    }
    assert.equal(x.route.at(-1)[0],'Descanso');
    assert.ok(x.route.every(([,frames])=>frames>0));
    if(x.field){
      assert.equal(x.plots,x.field.filter(Boolean).length);
      assert.equal(x.field.length-1,x.route.filter(([k])=>k==='Próximo canteiro').length);
      assert.equal(x.refills||0,x.route.filter(([k])=>k==='Pesca').length);
      assert.ok(x.spent>=count(x)-(x.served?.length||0));
    }
    if(market(x))assert.deepEqual(x.route.map(([k])=>k).filter(k=>['town','farm','Mercado'].includes(k)),['town','Mercado','farm']);
  }
  function period(a){
    const revenue=group(a,'sales'),costs=group(a,'cost');
    return {days:a.length,end:a.at(-1).end,net:revenue-costs,revenue,costs,
      crop:group(a,'sales',k=>k.startsWith('item_crop_')),animal:group(a,'sales',k=>k.startsWith('item_animal_')),
      fiber:group(a,'sales',k=>k==='item_material_fiber'),seeds:group(a,'cost',seed),feed:group(a,'cost',k=>k==='feed'),
      adoption:group(a,'cost',k=>k.startsWith('adopt_')),building:group(a,'cost',k=>['coop','barn','expansion'].includes(k)),
      maintenance:group(a,'cost',k=>k==='maintenance'),produced:sum(a.map(x=>x.produced||0)),
      grazed:sum(a.map(x=>x.served?.length||0)),replaced:sum(a.flatMap(x=>(x.served||[]).map(k=>k.startsWith('animal_cow')?3:2))),
      portions:group(a,'feed'),water:sum(a.map(x=>x.water)),fills:sum(a.map(x=>x.refills||0)),
      harvest:sum(a.map(x=>x.harvest)),min:Math.min(...a.map(x=>x.min)),peak:Math.max(...a.map(x=>x.spent)),
      median:median(a.map(x=>x.hour)),latest:a.map(x=>x.hour).sort().at(-1),issues:a.flatMap(x=>x.issues)};
  }
  const year=period(rows),bought=sum(rows.map(x=>x.bought||0));
  const animals=Object.entries(species).map(([key,item])=>{
    const is=k=>k==='item_animal_'+item||k.startsWith('item_animal_'+item+'_');
    const animalDays=group(rows,'herd',k=>k===key),sold=group(rows,'units',is),revenue=group(rows,'sales',is);
    const adoption=group(rows,'cost',k=>k==='adopt_'+key),portions=group(rows,'feed',k=>k===key);
    // Rateio de caixa por consumo. Inclui estoque pago ainda na mochila.
    const feed=year.portions?Math.round(year.feed*portions/year.portions*100)/100:0;
    return {key,animalDays,sold,revenue,adoption,portions,feed,net:+(revenue-adoption-feed).toFixed(2)};
  });
  assert.equal(sum(animals.map(x=>x.revenue)),year.animal);
  const crops=[...new Set(rows.flatMap(x=>[...Object.keys(x.cost).filter(seed),...Object.keys(x.sales).filter(k=>k.startsWith('item_crop_')).map(k=>k.slice(10).replace(/_senya[123]$/,''))]))].map(key=>{
    const is=k=>k==='item_crop_'+key||k.startsWith('item_crop_'+key+'_senya');
    const cost=group(rows,'cost',k=>k===key),sales=group(rows,'sales',is);
    return {key,planted:sum(rows.map(x=>x.planted.filter(id=>id==='item_seed_'+key).length)),units:group(rows,'units',is),cost,sales,net:sales-cost};
  });
  assert.equal(sum(crops.map(x=>x.sales)),year.crop);
  const seasons=[];for(let i=0;i<rows.length;i+=28)seasons.push(period(rows.slice(i,i+28)));
  const full=rows.filter(x=>count(x)===10);
  const routine={};
  for(const [k,f] of Object.entries({market,regular:x=>!market(x),dry:x=>!market(x)&&x.water>=10,rain:x=>!market(x)&&!x.water})){
    const a=full.filter(f);if(a.length)routine[k]=period(a);
  }
  const buildings={};
  for(const [key,groupKeys] of Object.entries({coop:['chicken'],barn:['cow','goat','sheep']})){
    let invested=0,receipts=0,food=0,lastNegative=null;
    for(const x of rows){
      invested+=(x.cost[key]||0)+sum(groupKeys.map(k=>x.cost['adopt_'+k]||0));
      if(key==='barn')food+=x.cost.maintenance||0;
      food+=year.portions?sum(groupKeys.map(k=>x.feed[k]||0))*year.feed/year.portions:0;
      receipts+=group([x],'sales',id=>groupKeys.some(k=>id.startsWith('item_animal_'+species[k])));
      if(receipts<invested+food)lastNegative=x.day;
    }
    buildings[key]={invested,receipts,food:+food.toFixed(2),net:+(receipts-invested-food).toFixed(2),
      breakEven:lastNegative&&lastNegative<rows.length?lastNegative+1:null};
  }
  const mix=Object.fromEntries(['wheat','carrot','frost_turnip'].map(k=>[k,sum(rows.map(x=>x.mix?.[k]||0))]));
  const mixValue=mix.wheat*12+mix.carrot*16+mix.frost_turnip*18;
  const netHerd=year.animal-year.feed-year.maintenance-buildings.coop.invested-buildings.barn.invested;
  assert.equal(year.net,netHerd+year.crop-year.seeds-group(rows,'cost',k=>k==='expansion')+year.fiber);
  if(complete){
    assert.ok(full.length>=56);
    assert.ok(Math.max(...rows.map(x=>x.plots))>=14);
    if(rows[0].mix){assert.ok(year.grazed>0&&year.produced>0);}
    else if(rows[0].field){
      assert.ok(rows.slice(84).some(x=>x.plots===14));
      assert.ok(['snow_radish','winter_leek','ember_berry'].every(k=>crops.some(c=>c.key===k&&c.units>0)));
    }
  }
  return {year,mix,mixValue,bought,stock,seasons,animals,crops,routine,buildings,netHerd};
}
module.exports=balance;
if(require.main===module){
  const rows=require(process.argv.includes('--autonoma')?'../evidencia/ano-autonoma.json':process.argv.includes('--pasto')?'../evidencia/ano-pasto.json':process.argv.includes('--controle')?'../evidencia/ano-intensivo-ajustado.json':'../evidencia/ano-intensivo-final.json').rows;
  const result=balance(rows,!process.argv.includes('--partial'));
  if(process.argv.includes('--autonoma'))assert.equal(result.bought,0);
  console.log(JSON.stringify(result,null,2));
}
