// Inspeção do visor de poderes com o relógio parado. Um quadro por fase.
const fs=require('node:fs'),assert=require('node:assert/strict');
function mount(){
 const body=document.createElement('div'),raf=window.requestAnimationFrame;
 let paint;
 function step(fn){
   window.requestAnimationFrame=cb=>{paint=cb;return 0};
   try{fn()}finally{window.requestAnimationFrame=raf}
 }
 step(()=>VisorPoderes.mount(body));
 const [group,choose]=body.querySelectorAll('select'),time=body.querySelector('input'),canvas=body.querySelector('canvas');
 const ctx=canvas.getContext('2d'),sheet=document.createElement('canvas');
 sheet.width=1260;sheet.height=356;
 const g=sheet.getContext('2d'),d=AventuraDados,owners=new Map();
 for(const [key,enemy] of Object.entries(d.enemies))for(const a of d.sets[enemy.actionset]?.actions||[]){
   if(!owners.has(a))owners.set(a,[]);
   owners.get(a).push(key);
 }
 const list=[];
 for(const id of ['spells','skills','light','heavy','enemyActions']){
   group.value=id;group.onchange();
   for(const opt of choose.options)list.push([id,opt.value]);
 }
 let before;
 const fx=CombateAnimado,draw=fx.drawEffects;
 fx.drawEffects=function(c,...args){
   if(c===ctx)before=c.getImageData(0,0,420,canvas.height).data;
   return draw.call(this,c,...args);
 };
 const show=ms=>{time.value=ms;time.oninput();step(()=>paint(0))};
 window.powerActor=()=>canvas.dataset.owner;
 window.inspectPower=([kind,id],warm)=>{
   if(group.value!==kind){group.value=kind;group.onchange()}
   choose.value=id;choose.onchange();
   const users=owners.get(id)||[],preview=JSON.parse(canvas.dataset.preview),actor=canvas.dataset.owner;
   const h=canvas.height;
   if(sheet.height!==2*h)sheet.height=2*h;
   const start=+canvas.dataset.start;
   const times=[Math.floor(start*.55),start-35,start+45,start+165,start+325,start+595];
   const tool=globalThis.OficioVisual?.actions[id];
   if(tool?.kind==='hammer'||tool?.kind==='patch')times.splice(2,4,start+tool.release,start+tool.contact-25,start+tool.contact+65,start+tool.contact+320);
   if((kind==='heavy'||kind==='light')&&id.startsWith('weapon_crossbow_')){
     const m=ArsenalVisual.motion(id,kind==='heavy',0);
     const shot=m.duration*m.w.wind*1000,hit=ArsenalVisual.impactTime(id,kind==='heavy');
     times.splice(1,5,start+shot*.55,start+shot-25,start+(shot+hit)/2,start+hit,start+hit+100);
   }
   if(warm){show(times[0]);show(times[3]);return}
   const scores=[];
   for(const [i,ms] of times.entries()){
     before=null;show(ms);
     const pixels=ctx.getImageData(0,0,420,h).data;
     let change=0,border=0,hero=0;
     for(let j=0;j<pixels.length;j+=4){
       if(Math.abs(pixels[j]-before[j])+Math.abs(pixels[j+1]-before[j+1])+Math.abs(pixels[j+2]-before[j+2])<110)continue;
       const x=j/4%420,y=Math.floor(j/1680);
       change++;if(x===0||y===0||x===419||y===h-1)border++;
       if(x>=114&&x<=130&&y>=75&&y<=91)hero++;
     }
     scores.push({ms:+time.value,change,border,hero});
     g.drawImage(canvas,i%3*420,Math.floor(i/3)*h);
   }
   return {kind,id,users,preview,actor,start,scores,png:sheet.toDataURL().split(',')[1]};
 };
 return list;
}
module.exports=async evaluate=>{
 const out='prototipo/evidencia/auditoria-poderes/';
 fs.mkdirSync(out,{recursive:true});
 const list=await evaluate('('+mount.toString()+')()'),rows=[];
 for(let i=0;i<list.length;i+=20){
   const batch=list.slice(i,i+20);
   await evaluate('('+JSON.stringify(batch)+').forEach(a=>inspectPower(a,true));true');
   await evaluate('Promise.all(Array.from(document.images).map(im=>im.decode().catch(()=>{}))).then(()=>true)');
   await evaluate(`Promise.all(${JSON.stringify(batch)}.map(async job=>{
     if(job[0]!=='enemyActions')return;
     inspectPower(job,true);
     const id=powerActor();
     if(LotesIso.catalog[id])await LotesIso.load(id).decode();
     if(LotesIso.fixGestures[id])await LotesIso.loadFix(id).decode();
   })).then(()=>true)`);
   await new Promise(r=>setTimeout(r,250));
   for(const job of batch){
     const {png,...row}=await evaluate('inspectPower('+JSON.stringify(job)+')');
     assert.equal(row.scores.length,6);
     if(row.kind==='enemyActions')assert(row.actor&&(row.users.includes(row.actor)||row.preview?.type===row.actor),row.id);
     fs.writeFileSync(out+job.join('-')+'.png',Buffer.from(png,'base64'));rows.push(row);
   }
 }
 fs.writeFileSync(out+'amostras.js','globalThis.amostras='+JSON.stringify(rows)+';\n');
 for(const k of new Set(rows.map(a=>a.kind))){
   const group=rows.filter(a=>a.kind===k);
   console.log(k,group.length,'borda',group.filter(a=>a.scores.some(r=>r.border)).length,'sem efeito frontal',group.filter(a=>a.scores.every(r=>!r.change)).length);
 }
};
