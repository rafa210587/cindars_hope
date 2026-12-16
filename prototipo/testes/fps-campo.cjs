'use strict';
module.exports=async({c,evaluate,load,click,until,sleep,assert,errors,fs,path,out,viewport})=>{
 const phase=process.env.PROTO_FPS_CAMPO==='antes'?'antes':'depois';
 const dir=path.join(out,'camadas');fs.mkdirSync(dir,{recursive:true});
 await viewport(1280,800);
 if(process.env.PROTO_FPS_CAMPO==='galeria'){
   const url=require('node:url').pathToFileURL(path.join(dir,'jardim.html')).href;
   await c('Page.navigate',{url});
   await until('document.querySelectorAll(".pair").length===5');
   assert.equal(await evaluate("Promise.all([...document.images].map(im=>im.decode())).then(a=>a.length)"),14);
   assert.equal(await evaluate(`(()=>{const el=document.querySelector('input');el.value=50;el.dispatchEvent(new Event('input'));return getComputedStyle(document.querySelector('.new')).clipPath.includes('50%')})()`),true);
   await viewport(360,800);assert.ok(await evaluate("document.documentElement.scrollWidth<=360"));
   assert.deepEqual(errors,[]);console.log('14 capturas, controle de comparação e largura de 360 px conferidos');return;
 }
 const stats={};
 for(const [area,x,y] of [['pasto',460,430],['jardim',1050,350],['rio',1070,740]]){
   await load();
   if(area==='pasto'){
    await evaluate(`(async()=>{const img=new Image();img.src='evidencia/varredura/fundo.webp';await img.decode();document.body.replaceChildren(img);img.style='position:fixed;inset:0;width:1500px;height:1000px;max-width:none';})()`);
    await viewport(1500,1000);await sleep(100);
    fs.writeFileSync(path.join(dir,phase+'-solo.png'),Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await viewport(1280,800);await load();
   }
   await evaluate(`(()=>{const s=Estado.novo();s.x=${x}/1500;s.y=${y}/1000;s.intro=-1;s.tutorial=false;s.hour=12;s.village.homesBuilt.push('barn','coop','wine','cheese','greenhouse');Estado.salvar(s,'campanha')})()`);
   await load();await click('#start');await sleep(1700);
   const r=await evaluate(`new Promise(resolve=>{let start,last;const a=[];function frame(t){
     if(last)a.push(t-last);else start=t;last=t;
     if(a.length<180)return requestAnimationFrame(frame);
     a.sort((a,b)=>a-b);resolve({fps:+(180000/(t-start)).toFixed(2),p95:+a[170].toFixed(2),longos:a.filter(v=>v>25).length});
   }requestAnimationFrame(frame)})`);
   stats[area]=r;console.log(area,r);
   fs.writeFileSync(path.join(dir,phase+'-'+area+'.png'),Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
 }
 fs.writeFileSync(path.join(dir,phase+'.json'),JSON.stringify(stats,null,2));
 assert.deepEqual(errors,[]);
};