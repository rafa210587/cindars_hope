'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async({load,viewport,evaluate,click,until,capture,assert,errors})=>{
  const dir=path.join(__dirname,'../evidencia/pos-correcoes'),origin=path.join(dir,'campanha-45-r25');
  const phase=process.env.PROTO_ATALHO_R26,checks=[],dest=path.join(dir,'campanha-45-r26/provisoes');
  fs.mkdirSync(dest,{recursive:true});await viewport(412,840);
  for(const [source,quantity] of [['partida-final.json',0],['antes-da-radial-spell_ice_nova.json',12]]){
    await load();const raw=fs.readFileSync(path.join(origin,source),'utf8');
    await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');
    await click('#start');await until('!!document.querySelector("#quickHud button")');
    const snapshot=()=>evaluate("(()=>{const b=document.querySelector('#quickHud button');return {text:b.innerText,count:b.querySelector('[data-quantity]')?.textContent??null,disabled:b.disabled,title:b.title,visible:b.getBoundingClientRect().width>0};})()");
    const start=await snapshot();
    if(phase==='depois'){assert.equal(start.count,String(quantity));assert.equal(start.disabled,!quantity);}
    else{assert.equal(start.count,null);assert.equal(start.disabled,false);}
    await capture('pos-correcoes/campanha-45-r26/provisoes/atalho-'+phase+'-'+quantity);
    if(quantity&&phase==='depois'){
      await evaluate("window.firstQuick=document.querySelector('#quickHud button');firstQuick.click()");
      await until("document.querySelector('#quickHud [data-quantity]').textContent==='11'");
      assert.ok(await evaluate("firstQuick===document.querySelector('#quickHud button')"));
    }
    checks.push({source,quantity,start,end:await snapshot()});
  }
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dest,'atalho-'+phase+'.json'),JSON.stringify(checks,null,2));
};
