'use strict';
module.exports=async function({c,load,viewport,evaluate,click,press,capture,until,sleep,assert,errors,base,path,pathToFileURL}){
 await viewport(1440,960);
 await c('Page.navigate',{url:pathToFileURL(path.join(base,'grimorio.html')).href});
 await until('document.readyState==="complete" && typeof paint==="function"');
 await until('base.naturalWidth>0');
 if(process.env.PROTO_GALERIA_TECNICAS){
   await viewport(1120,1000);
   await evaluate("document.documentElement.style.overflow='hidden';true");
   await evaluate(`(()=>{
     const sheet=document.createElement('canvas');sheet.width=1120;sheet.height=1000;
     sheet.style.cssText='position:fixed;top:0;left:0;z-index:10000';document.body.append(sheet);
     const g=sheet.getContext('2d');g.fillStyle='#16242a';g.fillRect(0,0,1120,1000);
     g.fillStyle='#f7d9a1';g.font='bold 19px Georgia';g.textAlign='center';
     for(let k=0;k<5;k++)for(let r=1;r<=3;r++){
       t=k;n=24;facing=0;compare(r);playing=false;age=[1440,2005,1375,1550,1620][k];paint();
       const x=9+(r-1)*368,y=200*k;
       g.fillText(Grimorio.catalog['CDMSO'[k]+'24'].name+'  ·  '+'I'.repeat(r),x+180,y+25);
       if(k===0)g.drawImage($('film'),0,0,320,166,x,y+31,360,164);
       else g.drawImage($('film'),0,20,320,146,x,y+31,360,164);
     }
     sheet.id='finais';return true;
   })()`);
   await capture('patentes-finais','png');
   await evaluate("document.documentElement.style.overflow='';document.getElementById('finais').remove();t=0;n=3;render();compare(2);playing=false;age=1330;paint();true");
   await viewport(1440,960);
   await capture('guarda-travessia','png');
 }
 let checked=0;
 for(let school=0;school<5;school++)checked+=await evaluate(`(()=>{
   const seen=new Set(),original=PoderesVisuais.drawEvent;
   PoderesVisuais.drawEvent=(ctx,ev,...rest)=>{
     if(ev.kind==='grimPulse')seen.add(ev.art+'-'+ev.rank);
     original(ctx,ev,...rest);
   };
   try{
     for(const d of Object.values(Grimorio.catalog)){
       if(d.k!==${school})continue;
       t=d.k;n=d.i;
       for(let r=1;r<=d.maxRank;r++){
         compare(r);playing=false;
         for(facing=0;facing<8;facing++)for(age of [990,1190,1340])paint();
         facing=1;
         if(d.fx&&!seen.has(d.action+'-'+r))throw Error(d.id+' nível '+r);
       }
     }
     return seen.size;
   }finally{PoderesVisuais.drawEvent=original;}
 })()`);
 assert.equal(checked,155);console.log('Efeitos compartilhados',checked);
 await evaluate(`(()=>{
   for(const id of Grimorio.willSpells){
     const d=Grimorio.catalog[id];t=d.k;n=d.i;
     $('willPoints').value='40';compare(2);playing=false;
     if($('willPanel').hidden||previewProfile.areaBonus!==24)throw Error(id+' Vontade');
     const boosted=previewProfile.radius;
     $('willToggle').click();
     if(previewProfile.areaBonus!==0||id!=='M08'&&previewProfile.radius>=boosted)throw Error(id+' comparação');
     $('willToggle').click();
     if(previewProfile.radius!==boosted)throw Error(id+' restauração');
   }
   t=2;n=5;render();compare(2);facing=0;playing=false;age=1370;sync();paint();
   return true;
 })()`);
 await capture('arvore-vontade','png');
 await evaluate("$('willPoints').value='0';true");
 await evaluate('t=2;n=10;render();turn(0);compare(2);playing=false;age=1240;sync();paint();true');
 await capture('arvore-corrente','png');
 if(process.env.PROTO_GALERIA_TECNICAS){
   await viewport(1600,810);
   for(let school=0;school<5;school++){
     await evaluate(`(()=>{
       const sheet=document.createElement('canvas');sheet.id='amostras';
       sheet.width=1600;sheet.height=810;
       sheet.style.cssText='position:fixed;top:0;left:0;z-index:10000';
       document.body.append(sheet);
       const g=sheet.getContext('2d');
       g.fillStyle='#201c26';g.fillRect(0,0,1600,810);
       g.font='bold 16px Georgia';g.textAlign='center';
       let i=0;
       for(const d of Object.values(Grimorio.actions).filter(d=>d.k===${school})){
         t=d.k;n=d.i;facing=0;compare(2);playing=false;
         age=({M10:1240,M18:1187,M21:1320,M24:1440,D10:1320,D16:1240,D05:1088,D20:1088,O23:1185,M08:1120})[d.id]||1310;
         paint();
         const x=i%5*320,y=Math.floor(i/5)*270;
         g.drawImage(canvas,x,y);g.fillStyle='#f5dba0';
         g.fillText(d.id+' · '+d.name,x+160,y+251,300);i++;
       }
       return i;
     })()`);
     await capture('tecnicas-'+['corpo','arco','magia','sobrevivencia','oficio'][school],'png');
     await evaluate('document.querySelector("#amostras").remove()');
   }
   await viewport(1440,960);
 }
 let total=0;
 if(!process.env.PROTO_SO_COMBATE)for(let i=0;i<5;i++)for(let r=1;r<=2;r++){
   let frames=0;
   for(let first=1;first<=24;first+=3)frames+=await evaluate('(()=>{playing=false;t='+i+';rank='+r+';let frames=0;for(n='+first+';n<'+(first+3)+';n++){compare(rank);playing=false;for(let dir=0;dir<8;dir++){facing=dir;for(age=0;age<duration();age+=125){paint();frames++}}}facing=1;n=24;return frames})()');
   assert(frames>=4608);total+=frames;
   console.log(i,r,frames);
 }
 if(!process.env.PROTO_SO_COMBATE)total+=await evaluate('(()=>{let frames=0;rank=3;n=24;for(t=0;t<5;t++){compare(3);playing=false;for(let dir=0;dir<8;dir++){facing=dir;for(age=0;age<duration();age+=125){paint();frames++}}}t=2;facing=1;return frames})()');
 console.log('Quadros',total);
 if(process.env.PROTO_GRIMORIO_PORTATIL){
   await c('Page.navigate',{url:pathToFileURL(path.join(base,'evidencia/grimorio-animado.html')).href});
   await until('document.readyState==="complete" && document.querySelector("#pick")?.options.length===120 && base.naturalWidth>0');
   assert(await evaluate(`(()=>{
     const pick=$('pick');pick.value='57';pick.onchange();turn(0);compare(2);
     $('time').value=1240;$('time').oninput();
     return !playing&&age===1240&&$('name').textContent===Grimorio.catalog.M10.name;
   })()`));
   await capture('arvore-portatil','png');
   assert.deepEqual(errors,[]);
 }
 await load();
 const arena=require('./grimorio-arena.cjs');
 for(let k=0;k<5;k++){
   const count=await evaluate(`(()=>{
     const setup=(${arena})(Aventura,Grimorio),canvas=document.createElement('canvas');
     canvas.width=560;canvas.height=480;
     const ctx=canvas.getContext('2d');ctx.translate(-1256,-990);
     let frames=0;
     for(const d of Object.values(Grimorio.actions).filter(d=>d.k===${k}))for(let r=1;r<=d.maxRank;r++)for(let dir=0;dir<8;dir++){
       const {s}=setup(d.id,r,dir);
       const msg=Aventura.act(s,'av:slot:0');
       if(msg!==d.name)throw Error(d.id+' '+msg);
       const seen=new Map();
       for(let i=0;i<100;i++){
         Aventura.tick(s,.1);
         ctx.clearRect(1256,990,560,480);
         GrimorioEfeitos.fields(ctx,s,3072,2048);
         for(const ev of Aventura.effects(s)){
           if(!ev.kind.startsWith('grim'))continue;
           if(!seen.has(ev))seen.set(ev,i);
           const age=i-seen.get(ev);
           if(age<=11)PoderesVisuais.drawEvent(ctx,ev,age*100,3072,2048);
         }
         frames++;
         if(!s.adv.grimCasts&&i>=Math.max(...seen.values())+6)break;
       }
       if(![...seen.keys()].some(e=>e.kind==='grimPulse'))throw Error(d.id);
     }
     return frames;
   })()`);
   console.log('Combate',k,count);assert(count>0);
 }
 await evaluate('(()=>{const s=Estado.novo();Aventura.preset(s,"av-cave");s.level=38;s.adv.attributes={willpower:20};s.intro=-1;s.tutorial=false;Aventura.actions(s,"skills");return Estado.salvar(s,"campanha")})()');
 await load();await click("#start");await sleep(400);await press("u","KeyU");await until('!!document.querySelector("#grimorio")');await sleep(700);
 const id=(await c("Page.getFrameTree")).frameTree.childFrames.find(f=>f.frame.url.includes("grimorio.html")).frame.id;
 const {executionContextId:contextId}=await c("Page.createIsolatedWorld",{frameId:id,worldName:"grimorio-teste"});
 async function inside(expression){const r=await c('Runtime.evaluate',{expression,contextId,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);return r.result.value}
 console.log(await inside('document.body.innerText.slice(0,380)'),errors.slice(0,1));
 await capture("grimorio-jogo");
 await inside('Array.from(document.querySelectorAll(".nd")).find(el=>+el.dataset.i===5).click()');
 assert.match(await inside('document.querySelector("#willLabel").textContent'),/20 .*12%/);
 assert(await inside('document.querySelector("#willSim").hidden'));
 await capture('vontade-campanha','png');
 for(let i of [1,2,3,6,10,17,20,22,24]){
   await inside('Array.from(document.querySelectorAll(".nd")).find(el=>+el.dataset.i==='+i+').click()');
   for(let j=0;j<(i===24?3:2);j++){
     const result=await inside('(()=>{const b=document.querySelector("#buy");if(b.disabled)return b.textContent;b.click();return ""})()');
     assert(!result,'Compra '+i+' '+result);await sleep(130)
   }
 }
 await inside('document.querySelector("#slots button").click()');await sleep(450);
 console.log(await evaluate('Estado.carregar("campanha").adv.slots'));
 await capture("grimorio-compra");await load();await click('#start');await sleep(500);
 assert(await evaluate('Estado.carregar("campanha").adv.slots[0]===Grimorio.catalog.M24.action && Grimorio.rank(Estado.carregar("campanha").adv,"M24")===3'));
 await press("1","Digit1");await sleep(320);await capture("grimorio-meteoros");
 await sleep(1250);await capture("grimorio-meteoros-2");
 console.log(await evaluate('(()=>{const s=Estado.carregar("campanha");return [s.scene,s.mana,s.adv.grimCasts?.[0]?.step,s.history[0]?.msg]})()'));
 assert.deepEqual(errors,[]);
 console.log("PASS campanha");
}
