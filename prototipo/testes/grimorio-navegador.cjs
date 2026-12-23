'use strict';
module.exports=async function({c,load,viewport,evaluate,click,press,capture,until,sleep,assert,errors,base,path,pathToFileURL}){
 await viewport(1440,960);
 await c('Page.navigate',{url:pathToFileURL(path.join(base,'grimorio.html')).href});
 await until('document.readyState==="complete" && typeof paint==="function"');
 await until('base.naturalWidth>0');
 const save=capture;
 if(process.env.PROTO_GRIMORIO==='maestria')capture=(name,...args)=>['vontade-campanha','grimorio-compra','sinergias'].includes(name)?save('maestria-'+name,...args):Promise.resolve();
 if(process.env.PROTO_GALERIA_TECNICAS){
   await viewport(1120,1000);
   await evaluate("document.documentElement.style.overflow='hidden';true");
   await evaluate(`(()=>{
     const sheet=document.createElement('canvas');sheet.width=1120;sheet.height=1000;
     sheet.style.cssText='position:fixed;top:0;left:0;z-index:10000';document.body.append(sheet);
     const g=sheet.getContext('2d');g.fillStyle='#16242a';g.fillRect(0,0,1120,1000);
     g.fillStyle='#f7d9a1';g.font='bold 19px Georgia';g.textAlign='center';
     for(let k=0;k<5;k++)for(let r=1;r<=3;r++){
       selectSkill('CDMSO'[k]+'24');facing=0;compare(r);playing=false;age=[1440,2005,1375,1550,1620][k];paint();
       const x=9+(r-1)*368,y=200*k;
       g.fillText(Grimorio.catalog['CDMSO'[k]+'24'].name+'  ·  '+'I'.repeat(r),x+180,y+25);
       if(k===0)g.drawImage($('film'),0,0,320,166,x,y+31,360,164);
       else g.drawImage($('film'),0,20,320,146,x,y+31,360,164);
     }
     sheet.id='finais';return true;
   })()`);
   await capture('patentes-finais','png');
   await evaluate("document.documentElement.style.overflow='';document.getElementById('finais').remove();selectSkill('C03');compare(2);playing=false;age=1330;paint();true");
   await viewport(1440,960);
   await capture('guarda-travessia','png');
 }
 if(process.env.PROTO_GRIMORIO==='nove'){
   assert.equal(await evaluate(`(()=>{
     let nodes=0;
     for(let i=0;i<3;i++){
       $('groups').children[i].click();
       for(let j=0;j<$('nav').childElementCount;j++){
         $('nav').children[j].click();nodes+=$('map').querySelectorAll('.nd').length;
       }
     }
     $('find').value='silencio final';search();$('matches').firstChild.click();
     if(currentSkill().id!=='N7')throw Error('busca');
     compare(3);playing=false;age=1240;paint();
     return nodes;
   })()`),152);
   await capture('nove-escolas','png');
   await viewport(410,900);await sleep(220);
   assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
   await capture('nove-escolas-mobile','png');
   await viewport(1440,960);
   assert(await evaluate(`(()=>{
     for(const k of kits){
       $('npc').value=kits.indexOf(k);companion();
       if($('comp').querySelectorAll('button').length!==15)throw Error(k.name);
     }
     return kits.length===30;
   })()`));
   capture=(name,...args)=>save('escolas-'+name,...args);
 }
 let checked=0;
 const idsBySchool=await evaluate("Array.from({length:5},(_,k)=>Object.values(Grimorio.catalog).filter(a=>a.k===k).map(a=>a.id))");
 for(const ids of idsBySchool)for(let start=0;start<ids.length;start+=4)checked+=await evaluate(`(()=>{
   const seen=new Set(),original=PoderesVisuais.drawEvent;
   PoderesVisuais.drawEvent=(ctx,ev,...rest)=>{
     if(ev.kind==='grimPulse')seen.add(ev.art+'-'+ev.rank);
     original(ctx,ev,...rest);
   };
   try{
     for(const d of Object.values(Grimorio.catalog)){
       if(!${JSON.stringify(ids.slice(start,start+4))}.includes(d.id))continue;
       selectSkill(d.id);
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
 assert.equal(checked,291);console.log('Efeitos compartilhados',checked);
 if(process.env.PROTO_GRIMORIO==='efeitos'){assert.deepEqual(errors,[]);return;}
 await evaluate(`(()=>{
   selectSkill('M05');compare(3);
   if($('duos').children.length!==2||$('rank3').hidden||!$('practiceLabel').textContent.includes('100'))throw Error('M05');
   $('duos').firstChild.click();
   if(currentSkill().id!=='M16')throw Error('M16');
   selectSkill('M02');
   if(!$('rank3').hidden||!$('practice').hidden||!$('seeDuos').hidden||$('duos').children.length)throw Error('M02');
   selectSkill('S24');
   if(!$('practiceLabel').textContent.includes('8 usos'))throw Error('S24');
   return true;
 })()`);
 await evaluate(`(()=>{
   for(const id of Grimorio.willSpells){
     const d=Grimorio.catalog[id];selectSkill(d.id);
     $('willPoints').value='40';compare(2);playing=false;
     if($('willPanel').hidden||previewProfile.areaBonus!==24)throw Error(id+' Vontade');
     const boosted=previewProfile.radius;
     $('willToggle').click();
     if(previewProfile.areaBonus!==0||id!=='M08'&&previewProfile.radius>=boosted)throw Error(id+' comparação');
     $('willToggle').click();
     if(previewProfile.radius!==boosted)throw Error(id+' restauração');
   }
   selectSkill('M05');compare(2);facing=0;playing=false;age=1370;sync();paint();
   return true;
 })()`);
 await capture('arvore-vontade','png');
 await evaluate("$('willPoints').value='0';true");
 await evaluate('selectSkill("M10");turn(0);compare(2);playing=false;age=1240;sync();paint();true');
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
         selectSkill(d.id);facing=0;compare(2);playing=false;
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
 if(!process.env.PROTO_SO_COMBATE){
   const ids=await evaluate('Object.keys(Grimorio.catalog)');
   for(let first=0;first<ids.length;first+=3)total+=await evaluate(`(()=>{
     let frames=0;
     for(const id of ${JSON.stringify(ids.slice(first,first+3))}){
       selectSkill(id);
       for(let r=1;r<=currentSkill().maxRank;r++){
         compare(r);playing=false;
         for(let dir=0;dir<8;dir++){facing=dir;for(age=0;age<duration();age+=125){paint();frames++}}
       }
     }
     return frames;
   })()`);
   assert(total>=401*8*24);
 }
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
       const {s,p}=setup(d.id,r,dir);
       if(d.id==='P1'){p.right='weapon_hammer_iron';p.durability[p.right]=40}
       if(['N2','N4','N7'].includes(d.id))p.rites={floor:1,run:1,buffs:{},echoes:{hero:3},summons:{},zones:[]};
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
 await evaluate('(()=>{const s=Estado.novo();Aventura.preset(s,"av-cave");s.level=38;s.adv.attributes={willpower:20};s.intro=-1;s.tutorial=false;Aventura.actions(s,"skills");s.adv.grimPractice={M01:40,M03:40,M08:40,M10:40,M18:40,M24:100};return Estado.salvar(s,"campanha")})()');
 await load();await click("#start");await sleep(400);await press("u","KeyU");await until('!!document.querySelector("#grimorio")');await sleep(700);
 const id=(await c("Page.getFrameTree")).frameTree.childFrames.find(f=>f.frame.url.includes("grimorio.html")).frame.id;
 const {executionContextId:contextId}=await c("Page.createIsolatedWorld",{frameId:id,worldName:"grimorio-teste"});
 async function inside(expression){const r=await c('Runtime.evaluate',{expression,contextId,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);return r.result.value}
 console.log(await inside('document.body.innerText.slice(0,380)'),errors.slice(0,1));
 await capture("grimorio-jogo");
 await inside('Array.from(document.querySelectorAll(".nd")).find(el=>+el.dataset.i===5).click()');
 assert.match(await inside('document.querySelector("#willLabel").textContent'),/20 .*12%/);
 assert(await inside('document.querySelector("#willSim").hidden'));
 assert.match(await inside('document.querySelector("#practiceLabel").textContent'),/0\/40/);
 assert.equal(await inside('document.querySelectorAll("#duos button").length'),2);
 await capture('vontade-campanha','png');
 await inside('document.querySelector("#seeDuos").click()');
 assert(await inside('document.activeElement.matches("#duos button")'));
 await capture('sinergias','png');
 await inside('document.querySelector("#allyMode").value="protect";document.querySelector("#allyMode").dispatchEvent(new Event("change"))');await sleep(250);
 assert(await evaluate('Estado.carregar("campanha").adv.allyMode==="protect"'));
 for(let i of [1,3,9,8,10,18,22,24]){
   await inside('Array.from(document.querySelectorAll(".nd")).find(el=>el.dataset.id==="M' + String(i).padStart(2,'0') + '").click()');
   for(let j=0;j<(i===24?3:2);j++){
     const result=await inside('(()=>{const b=document.querySelector("#buy");if(b.disabled)return b.textContent;b.click();return ""})()');
     assert(!result,'Compra '+i+' '+result);await sleep(130)
   }
   if(i===1)assert(await inside('document.querySelector("#buy").disabled && document.querySelector("#practiceLabel").textContent.includes("40/100")'));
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
