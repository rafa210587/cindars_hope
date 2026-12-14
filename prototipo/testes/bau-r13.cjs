'use strict';
const fs=require('node:fs');
module.exports=async function({c,load,evaluate,click,label,press,until,assert,errors,capture}){
  const base='prototipo/evidencia/pos-correcoes/campanha-45-r13/',source='base-bau.json',output='prototipo/evidencia/bau-vaalara/',rows=[];
  fs.mkdirSync(output,{recursive:true});
  const eye='item_material_lurker_eye';
  async function note(action){
    const row=await evaluate(`(()=>{const s=Estado.carregar('teste'),id='${eye}',qty=loc=>Procedencia.quote(s,loc,id,loc==='bag'?s.bag[id]||0:s.village.chest[id]||0,1000).total;return {day:s.day,gold:s.gold,bag:s.bag[id]||0,chest:s.village.chest[id]||0,places:Object.keys(s.village.chest).length,deliveries:s.deliveries?.[id]||0,payout:qty('bag')+qty('chest')}})()`);
    rows.push({action,...row});fs.writeFileSync(output+'campanha-recarga-mobile.json',JSON.stringify({source,viewport:[390,844],rows},null,2));console.log(action,row);return row;
  }
  async function map(n){for(let i=0;i<6&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');await press('m','KeyM');await label(n);}
  async function resume(){await load();await click('#secondary');await label('Retomar a última cópia de teste');}
  async function transfer(op,qty){
    const side=op==='Guardar'?'bag':'chest';
    const cards='[data-chest-side="'+side+'"][data-item="'+eye+'"]';
    await until('document.querySelector('+JSON.stringify(cards)+')',700);
    async function tap(selector){
      const pt=await evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});el.scrollIntoView({block:'center'});const box=el.getBoundingClientRect();return{x:box.left+box.width/2,y:box.top+box.height/2}})()`);
      await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }
    const initial=await evaluate(`[...document.querySelectorAll(${JSON.stringify(cards)})].map(el=>({index:el.dataset.slotIndex,max:Number(el.querySelector('input').max)}))`);
    let remaining=qty;
    for(const {index,max} of initial){
      if(remaining===0)break;
      const card=cards+'[data-slot-index="'+index+'"]';
      if(qty==='all'||remaining>=max){
        await tap(card+' [data-chest-max]');
        if(qty!=='all')remaining-=max;
      }else{
        const input=card+' input';
        await tap(input);await evaluate('document.querySelector('+JSON.stringify(input)+').select()');await c('Input.insertText',{text:String(remaining)});
        remaining=0;
      }
    }
    assert.ok(qty==='all'||remaining===0);
    await until("document.querySelector('#chest-transfer-confirm')?.disabled===false");
    if(op==='Guardar'&&qty==='all')await capture('bau-vaalara/campanha-recarga-390');
    await tap('#chest-transfer-confirm');return note(op+' '+qty);
  }
  const fixture=JSON.parse(fs.readFileSync(base+source,'utf8'));
  Object.assign(fixture,{scene:'farm',x:.612,y:.41});
  await evaluate('Estado.salvar('+JSON.stringify(fixture)+',"teste")');
  await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await resume();const initial=await note('Retomada');
  assert.equal(initial.bag,153);assert.equal(initial.chest,33);assert.equal(initial.places,24);
  await map('Baú');const split=await transfer('Guardar',7);assert.equal(split.bag,146);assert.equal(split.chest,40);
  const all=await transfer('Guardar','all');assert.equal(all.bag,0);assert.equal(all.chest,186);await resume();
  await map('Baú');const take=await transfer('Retirar',33);assert.equal(take.bag,33);assert.equal(take.chest,153);
  const finish=await transfer('Retirar','all');assert.equal(finish.bag,186);assert.equal(finish.chest,0);
  await resume();const end=await note('Segunda recarga');assert.deepEqual(end,finish);
  for(const r of rows){assert.equal(r.payout,initial.payout);assert.equal(r.deliveries,initial.deliveries);assert.equal(r.gold,initial.gold);}
  assert.deepEqual(errors,[]);
};
