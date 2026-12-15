'use strict';
module.exports=async function({c,load,viewport,evaluate,click,press,capture,until,sleep,assert,errors,base,path,pathToFileURL}){
 await viewport(1440,960);
 await c('Page.navigate',{url:pathToFileURL(path.join(base,'grimorio.html')).href});
 await until('document.readyState==="complete" && typeof paint==="function"');
 let total=0;
 if(!process.env.PROTO_SO_COMBATE)for(let i=0;i<5;i++)for(let r=1;r<=2;r++){
   let frames=0;
   for(let first=1;first<=24;first+=3)frames+=await evaluate('(()=>{playing=false;t='+i+';rank='+r+';let frames=0;for(n='+first+';n<'+(first+3)+';n++){compare(rank);playing=false;for(let dir=0;dir<8;dir++){facing=dir;for(age=0;age<duration();age+=125){paint();frames++}}}facing=1;n=24;return frames})()');
   assert(frames>=4608);total+=frames;
   console.log(i,r,frames);
 }
 if(!process.env.PROTO_SO_COMBATE)total+=await evaluate('(()=>{let frames=0;rank=3;n=24;for(t=0;t<5;t++){compare(3);playing=false;for(let dir=0;dir<8;dir++){facing=dir;for(age=0;age<duration();age+=125){paint();frames++}}}t=2;facing=1;return frames})()');
 console.log('Quadros',total);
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
           if(age<=6)GrimorioEfeitos.draw(ctx,ev,age*100,3072,2048);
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
 await evaluate('(()=>{const s=Estado.novo();Aventura.preset(s,"av-cave");s.level=38;s.intro=-1;s.tutorial=false;Aventura.actions(s,"skills");return Estado.salvar(s,"campanha")})()');
 await load();await click("#start");await sleep(400);await press("u","KeyU");await until('!!document.querySelector("#grimorio")');await sleep(700);
 const id=(await c("Page.getFrameTree")).frameTree.childFrames.find(f=>f.frame.url.includes("grimorio.html")).frame.id;
 const {executionContextId:contextId}=await c("Page.createIsolatedWorld",{frameId:id,worldName:"grimorio-teste"});
 async function inside(expression){const r=await c('Runtime.evaluate',{expression,contextId,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);return r.result.value}
 console.log(await inside('document.body.innerText.slice(0,380)'),errors.slice(0,1));
 await capture("grimorio-jogo");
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
