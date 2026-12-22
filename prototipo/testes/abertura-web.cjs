'use strict';
module.exports=async({c,load,viewport,evaluate:e,press,sleep,until,assert,errors,click})=>{
 const auto=process.env.PROTO_ABERTURA==='auto';
 const shot=async id=>require('fs').writeFileSync('Library/chegada-'+id+'.jpg',Buffer.from((await c('Page.captureScreenshot',{format:'jpeg',quality:88})).data,'base64'));
 const start=async()=>{
   await load();await sleep(350);await click('#start');
   await until('!!document.querySelector(".arrival-scene.current")&&!shade.hidden');
   await until('[...document.querySelectorAll(".arrival-art img")].filter(i=>i.naturalWidth>0).length===5');
 };
 const scene=i=>'document.querySelector(".arrival-scene.current")?.dataset.scene==="'+i+'"';
 await viewport(1280,720);await start();
 assert.ok(await e(scene(1)));
 if(auto){
   const t=Date.now();
   for(let i=2;i<=5;i++)await until(scene(i),220);
   await until('shade.hidden',220);
   const duration=(Date.now()-t)/1000;
   console.log('Segundos',duration);assert.ok(duration>40&&duration<53);
 }else{
   await click('.arrival-hold');await sleep(950);
   await shot('estrada');
   const progress=await e('document.querySelector(".arrival-progress i").style.cssText');
   await sleep(350);assert.equal(await e('document.querySelector(".arrival-progress i").style.cssText'),progress);
   await click('.arrival-next');await until(scene(2));
   await click('.arrival-next');await until(scene(3));
   assert.equal(await e('Estado.carregar().intro'),2);
   await viewport(390,844);await start();await until(scene(3));await sleep(1000);await shot('celular');
   for(let i=3;i<=5;i++){
     await until(scene(i));
     if(i===5){await sleep(850);await shot('templo');}
     assert.ok(await e('panelBody.scrollWidth<=panelBody.clientWidth&&panelBody.scrollHeight<=panelBody.clientHeight'));
     await press('e','KeyE');
   }
   await until('shade.hidden');
 }
 assert.ok(await e('Estado.carregar().intro===-1&&Estado.carregar().scene==="farm"&&document.activeElement===world'));
 await load();await sleep(400);await click('#start');await sleep(300);assert.ok(await e('shade.hidden'));
 await e('Estado.salvar(Estado.novo());true');await start();await click('.arrival-skip');await until('shade.hidden');
 assert.equal(await e('Estado.carregar().intro'),-1);
 assert.deepEqual(errors,[]);console.log('Abertura OK');
};
