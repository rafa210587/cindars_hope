'use strict';
const animacao=require('./webp-quadros.cjs');
module.exports=async function({c,load,viewport,evaluate,click,press,capture,until,sleep,assert,errors,base,path}){
 if(process.env.PROTO_APARICOES==='gestos'){
   await viewport(1280,1170);
   await c('Page.navigate',{url:require('node:url').pathToFileURL(path.join(base,'grimorio.html')).href});
   await until('typeof currentSkill==="function" && base.naturalWidth>0');
   const total=await evaluate(`(()=>{
     playing=false;facing=0;
     document.documentElement.style.overflow='hidden';
     const sheet=document.createElement('canvas');sheet.width=1280;sheet.height=1170;
     sheet.style.cssText='position:fixed;inset:0;z-index:10000';document.body.append(sheet);
     const g=sheet.getContext('2d');g.fillStyle='#141525';g.fillRect(0,0,1280,1170);
     g.textAlign='center';g.imageSmoothingEnabled=false;
     const names=['M18','M15','L4','S24','C24','C20','A3','O24','J1','N7'];
     const found=new Set();
     for(const [i,id] of names.entries()){
       selectSkill(id);compare(3);playing=false;
       const name=AparicoesVaalara.gods[id],x=(i%2)*640,y=Math.floor(i/2)*234;
       found.add(name);
       g.font='bold 19px Georgia';g.fillStyle='#ffe5a3';g.fillText(name+'   ·   '+currentSkill().label+' III',x+320,y+26);
       for(const [j,ms] of [180,480].entries()){
         age=1150-PoderesVisuais.windMs(currentSkill())+ms;paint();
         g.drawImage($('film'),0,0,320,184,x+j*320,y+38,320,184);
       }
     }
     return found.size;
   })()`);
   assert.equal(total,10);
   await capture('gestos-divinos','png');assert.deepEqual(errors,[]);console.log(total+' deuses');return;
 }
 await viewport(1000,1000);
 await c('Page.navigate',{url:'http://127.0.0.1:8785/grimorio.html?tecnica=M18'});
 await until('document.readyState==="complete" && typeof paint==="function" && base.naturalWidth>0');
 assert(await evaluate('currentSkill().id==="M18" && rank===3 && !live'));
 const count=await evaluate(`(()=>{
   document.documentElement.style.overflow='hidden';
   const sheet=document.createElement('canvas');sheet.width=1000;sheet.height=1000;
   sheet.style.cssText='position:fixed;inset:0;z-index:10000';document.body.append(sheet);
   const g=sheet.getContext('2d');g.fillStyle='#101421';g.fillRect(0,0,1000,1000);
   g.fillStyle='#ffda96';g.font='bold 24px Georgia';g.textAlign='center';g.fillText('Vaalara   ✦   Manifestações divinas',500,36);
   const ids=['M18','M15','C24','D24','D18','C20','O05','S24','O24'];
   for(const [id,name] of Object.entries(AparicoesVaalara.gods)){
     const d=Grimorio.catalog[id];
     if(!d)continue;
     facing=0;selectSkill(id);compare(3);playing=false;
     for(age of [970,1110,1260,1390,1600])paint();
     age=1150-PoderesVisuais.windMs(d)+410;paint();
     const i=ids.indexOf(id);if(i<0)continue;
     const x=10+i%3*330,y=62+Math.floor(i/3)*309;
     g.font='bold 19px Georgia';g.fillStyle='#ffda96';g.fillText(d.name,x+160,y+24);
     g.drawImage($('film'),x,y+36);g.fillStyle='#a7c8d3';g.font='14px Georgia';g.fillText(name+'   ·   III',x+160,y+282);
   }
   return Object.keys(AparicoesVaalara.gods).length;
 })()`);
 assert(count>=19);await capture('aparicoes-divinas','png');
 const frames=await evaluate(`(()=>{
   const sheet=document.createElement('canvas');sheet.width=960;sheet.height=320;
   const g=sheet.getContext('2d'),frames=[];
   for(const trio of [['M18','M15','C24'],['D24','D18','C20'],['O05','S24','O24']]){
     const row=[];
     for(const id of trio){
       const d=Grimorio.catalog[id];facing=0;selectSkill(id);compare(3);playing=false;
       const shots=[];
       for(let i=0;i<45;i++){
         age=540+i*40;paint();
         const image=document.createElement('canvas');image.width=320;image.height=224;
         image.getContext('2d').drawImage($('film'),0,0);shots.push(image);
       }
       row.push({shots,d});
     }
     for(let i=0;i<45;i++){
       g.fillStyle='#101421';g.fillRect(0,0,960,320);g.textAlign='center';
       for(const [j,{shots,d}] of row.entries()){
         g.fillStyle='#ffda96';g.font='bold 19px Georgia';g.fillText(d.name,160+320*j,32);
         g.drawImage(shots[i],320*j,48);
         g.font='15px Georgia';g.fillStyle='#a7c8d3';g.fillText(AparicoesVaalara.gods[d.id]+'   ·   III',160+320*j,301);
       }
       frames.push(sheet.toDataURL('image/webp',.9).split(',')[1]);
     }
   }
   return frames;
 })()`);
 require('node:fs').writeFileSync(path.join(base,'evidencia','aparicoes-divinas.webp'),animacao(frames,960,320,55));
 assert.equal(await evaluate(`(async()=>{
   const data=await (await fetch('evidencia/aparicoes-divinas.webp',{cache:'no-store'})).arrayBuffer();
   const decoder=new ImageDecoder({type:'image/webp',data});
   await decoder.tracks.ready;
   const last=await decoder.decode({frameIndex:134});last.image.close();
   return decoder.tracks.selectedTrack.frameCount;
 })()`),135);
 await viewport(1200,780);await load();
 await evaluate(`(()=>{const s=Estado.novo();Aventura.preset(s,'av-cave');s.level=50;s.intro=-1;s.tutorial=false;
   const d=Grimorio.catalog.M18;s.adv.ranks[d.storage]=3;s.adv.slots[0]=d.action;s.adv.grimPractice={M18:100};
   return Estado.salvar(s,'campanha')})()`);
 await load();await click('#start');await sleep(900);
 await evaluate(`(()=>{const draw=AparicoesVaalara.draw;window.seen=[];AparicoesVaalara.draw=(ctx,id,x,y,ms,h)=>{seen.push([id,ms]);draw(ctx,id,x,y,ms,h)}})()`);
 await press('1','Digit1');await sleep(130);await capture('senya-patente-iii','png');
 assert(await evaluate('seen.some(([id,ms])=>id==="M18"&&ms>0&&ms<910)'));
 assert.deepEqual(errors,[]);console.log('PASS '+count+' manifestações e campanha M18');
};
