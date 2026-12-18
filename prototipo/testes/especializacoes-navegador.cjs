'use strict';
// PROTO_ESPECIALIZACOES=1 node prototipo/testes/navegador.cjs
module.exports=async function({c,load,viewport,evaluate,click,press,capture,until,sleep,assert,errors,base,path,pathToFileURL}){
 await viewport(1440,1000);
 await c('Page.navigate',{url:pathToFileURL(path.join(base,'grimorio.html')).href+'?tecnica=M05'});
 await until('typeof currentSkill==="function" && currentSkill().id==="M05" && base.naturalWidth>0');
 if(process.env.PROTO_ESPECIALIZACOES==='clipe'){
   await viewport(1344,576);
   const {spawn}=require('node:child_process'),{once}=require('node:events');
   const output=path.join(base,'evidencia','grimorio-elementos.mp4');
   const proc=spawn(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-threads','1','-f','image2pipe','-framerate','20','-vcodec','png','-i','-','-an','-c:v','libx264','-threads','2','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',output],{stdio:['pipe','ignore','inherit'],windowsHide:true});
   const closed=once(proc,'close');
   try{
     for(const ids of [['M05','M03'],['E1','C20'],['M23','P1']]){
       await evaluate(`(()=>{
         const film=$('film'),pair=document.createElement('canvas');pair.width=1344;pair.height=576;
         const g=pair.getContext('2d');g.imageSmoothingEnabled=false;
         g.fillStyle='#171522';g.fillRect(0,0,1344,576);
         const frames=[];
         simulation.evolutions.M05='a';
         for(const [j,id] of ${JSON.stringify(ids)}.entries()){
           selectSkill(id);facing=id==='M23'?2:0;compare(3);playing=false;
           const x=24+j*656;
           g.textAlign='center';g.font='bold 30px Georgia';g.fillStyle='#ffe2a9';
           g.fillText((id==='M05'?'Bola de Fogo · Supernova':currentSkill().label)+'  III',x+320,48);
           g.fillStyle='#bd925c';g.fillRect(x-2,78,644,452);
           frames[j]=Array.from({length:60},(_,i)=>{
             age=i*50;paint();
             const f=document.createElement('canvas');f.width=320;f.height=224;
             f.getContext('2d').drawImage(film,0,0);return f;
           });
         }
         document.documentElement.style.overflow='hidden';
         document.getElementById('clipSheet')?.remove();
         pair.id='clipSheet';pair.style.cssText='position:fixed;inset:0;z-index:9999';
         document.body.append(pair);
         window.takePair=i=>{
           for(let j=0;j<2;j++)g.drawImage(frames[j][i],24+j*656,80,640,448);
           return true;
         };
         return true;
       })()`);
       for(let i=0;i<60;i++){
         await evaluate('takePair('+i+')');
         const frame=Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64');
         if(i===27&&ids[0]==='M05')require('node:fs').writeFileSync(path.join(base,'evidencia','grimorio-elementos.png'),frame);
         if(!proc.stdin.write(frame))await once(proc.stdin,'drain');
       }
       console.log('60 quadros',ids);
     }
   }finally{proc.stdin.end()}
   assert.equal((await closed)[0],0);assert.deepEqual(errors,[]);console.log(output);return;
 }
 if(process.env.PROTO_ESPECIALIZACOES==='materiais'){
   await viewport(1280,896);
   await evaluate(`(()=>{
     playing=false;facing=0;
     document.documentElement.style.overflow='hidden';
     const sheet=document.createElement('canvas');sheet.width=1280;sheet.height=896;
     sheet.style.cssText='position:fixed;inset:0;z-index:9999';document.body.append(sheet);
     const g=sheet.getContext('2d');
     for(const [row,id] of ['M03','M08','M23','E1','P1','C20'].entries()){
       selectSkill(id);facing=id==='M23'?2:0;compare(3);playing=false;
       for(const [i,ms] of [1090,1300,1430,1540].entries()){
         age=ms;paint();
         const x=i*320,y=row*149;
         g.drawImage($('film'),0,20,320,149,x,y,320,149);
         g.fillStyle='#fff';g.font='bold 13px Georgia';g.fillText(id+' '+(ms-1150)+'ms',x+8,y+18);
       }
     }
     return true;
   })()`);
   await capture('grimorio-materiais','png');assert.deepEqual(errors,[]);return;
 }
 const result=await evaluate(`(()=>{
   const specs=new Set(),evos=new Set();
   for(const tree of trees){
     selectSkill(tree.ids[0]);
     for(const b of $('specBox').querySelectorAll('.path'))specs.add(tree.id+'_'+b.dataset.choice);
     for(const id of tree.ids){
       selectSkill(id);
       if(!currentSkill().fx){if(!$('evoBox').hidden)throw Error('Passiva '+id);continue}
       for(const b of $('evoBox').querySelectorAll('.path'))evos.add(id+'_'+b.dataset.choice);
     }
   }
   $('find').value='supernova';search();$('matches').firstChild.click();
   if(currentSkill().id!=='M05'||rank!==3||!$('evoBox').open)throw Error('Busca por evolução');
   $('specBox').open=$('evoBox').open=true;
   const start=previewProfile.radius;
   $('evoBox').querySelector('.path').click();
   const wide=previewProfile.radius;
   $('evoBox').querySelectorAll('.path')[1].click();
   const heat=previewProfile.radius;
   $('evoBox').querySelector('.path').click();
   $('specBox').querySelector('.path').click();
   playing=false;age=1320;paint();
   return [specs.size,evos.size,start,wide,heat,rank,total()];
 })()`);
 console.log(result);assert.deepEqual(result.slice(0,2),[27,194]);assert.ok(result[3]>result[2]&&result[3]>result[4]);assert.deepEqual(result.slice(-2),[3,0]);
 await capture('especializacoes-grimorio','png');
 await viewport(390,850);
 await evaluate("$('preview').scrollIntoView({block:'start'});true");
 await sleep(250);await capture('especializacoes-mobile','png');
 const overflow=await evaluate(`[document.documentElement.scrollWidth,innerWidth,...[...document.querySelectorAll('*')].filter(el=>el.getBoundingClientRect().right>innerWidth).map(el=>[el.tagName,el.id,el.className,el.getBoundingClientRect().right]).slice(0,10)]`);
 assert.ok(overflow[0]<=overflow[1],JSON.stringify(overflow));
 for(const [width,height] of [[390,850],[840,760],[1160,768],[1440,1000]]){
   await viewport(width,height);
   const overlaps=await evaluate(`(()=>{
     const issues=[];
     for(const tree of trees){
       selectSkill(tree.ids[0]);
       const boxes=[...document.querySelectorAll('#map .nd')].map(el=>el.getBoundingClientRect());
       if(document.documentElement.scrollWidth>innerWidth)issues.push(tree.id+' largura');
       for(const [i,b] of boxes.entries())if(boxes.slice(i+1).some(a=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))issues.push(tree.ids[i]);
     }
     return issues;
   })()`);
   assert.deepEqual(overlaps,[],width+' px '+JSON.stringify(overlaps));
 }
 if(process.env.PROTO_ESPECIALIZACOES==='previa'){assert.deepEqual(errors,[]);return}
 await viewport(1440,1000);await load();
 assert.ok(await evaluate(`(()=>{
   const s=Estado.novo(),a=s.adv;
   s.level=50;s.intro=-1;s.tutorial=false;
   a.awarded=25;a.points=25;a.grimPractice={};
   for(const id of ['M01','E1','M03','M05','M08']){
     a.grimPractice[id]=100;
     for(let r=0;r<3;r++)Grimorio.buy(s,id,r);
   }
   return a.points===10&&Estado.salvar(s,'campanha');
 })()`));
 async function open(){
   await load();await click('#start');await sleep(450);await press('u','KeyU');
   await until('!!document.querySelector("#grimorio")');await sleep(850);
   const frameId=(await c('Page.getFrameTree')).frameTree.childFrames.find(f=>f.frame.url.includes('grimorio.html')).frame.id;
   const {executionContextId:contextId}=await c('Page.createIsolatedWorld',{frameId,worldName:'escolas'});
   return async expression=>{
     const r=await c('Runtime.evaluate',{expression,contextId,returnByValue:true});
     if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);
     return r.result.value;
   };
 }
 const select="document.querySelector('.nd[data-id=M05]').click();document.querySelector('#specBox').open=document.querySelector('#evoBox').open=true";
 let frame=await open();await frame(select);
 for(const box of ['specBox','evoBox']){
   const id=await frame(`(()=>{const b=document.querySelector('#${box} .path');if(b.disabled)throw Error(b.parentElement.parentElement.innerText);b.click();return b.dataset.choice})()`);
   await sleep(400);
   assert.equal(await frame(`document.querySelector('#${box} .path[aria-pressed=true]')?.dataset.choice`),id);
 }
 await capture('especializacoes-campanha','png');
 assert.equal(await evaluate('Estado.carregar("campanha").adv.points'),10);
 frame=await open();await frame(select);
 assert.equal(await frame('document.querySelectorAll(".path[aria-pressed=true]").length'),2);
 await frame('document.querySelector("#evoBox .pathFooter button").click()');await sleep(350);
 assert.ok(await evaluate('!Estado.carregar("campanha").adv.evolutions?.M05'));
 assert.deepEqual(errors,[]);
 console.log('PASS · 27 especializações, 194 evoluções, simulação, escolha, save e reversão.');
};
