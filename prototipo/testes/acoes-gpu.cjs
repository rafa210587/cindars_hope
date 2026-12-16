'use strict';
// Os vídeos passam por outra execução. A medição só lê timestamps e a pose do herói.
module.exports=async({c,evaluate,until,viewport,click,label,press,sleep,assert,errors,fs,path,out,graphics})=>{
 const dir=path.join(out,'acoes-gpu'),film=process.env.PROTO_ACOES_GPU==='video';
 fs.mkdirSync(dir,{recursive:true});
 assert.equal(graphics.canvas,'enabled');assert.equal(graphics.compositor,'enabled');assert.equal(graphics.raster,'enabled');
 assert.doesNotMatch(graphics.renderer,/swiftshader|llvmpipe|basic render/i);
 if(process.env.PROTO_ACOES_GPU==='galeria'){
   await c('Page.navigate',{url:require('node:url').pathToFileURL(path.join(dir,'acoes.html')).href});
   await until("document.querySelectorAll('nav button').length===15");
   for(let i=0;i<15;i++){
     await evaluate("document.querySelectorAll('nav button')["+i+"].click()");
     await until("document.querySelector('video').readyState>=2&&document.querySelector('img').naturalWidth===960");
   }
   await click('#slow');assert.equal(await evaluate("document.querySelector('video').playbackRate"),.35);
   assert.deepEqual(errors,[]);console.log('PASS · 15 vídeos, sequências de quadros e câmera lenta');return;
 }
 const {server,load}=await require('./origem-fazenda.cjs')(c,until);
 const rows=[];
 function observe(){
   const draw=FazendaComponentes.atores,sample=GestosEquipados.sample;
   let cam,state,run;
   FazendaComponentes.atores=(view,...args)=>{cam=view;state=args.at(-1);return draw(view,...args);};
   GestosEquipados.sample=(o,i)=>{
     const result=sample(o,i);
     if(run&&i.world&&o.gesture?.tool===run.tool)run.poses++;
     return result;
   };
   window.ready=()=>!!cam;
   window.snap=()=>({wood:state.bag.item_material_wood||0,energy:state.energy,plot:state.village.plots.at(-1),msg:state.history[0]?.msg,
     pots:FazendaComponentes.catalogo.filter(p=>FazendaComponentes.intacto(state,p)).length,
     wheat:state.bag.item_crop_wheat||0,cells:state.village.paddock?.cells.length,grass:state.village.paddock?.grass.length});
   window.arm=(tool,x,y,film)=>{
     const cv=document.querySelector('#world'),r=cv.getBoundingClientRect();
     const duration=tool==='axe'?1850:tool==='pot'?1650:1050;
     const a=run={tool:tool==='pot'?'axe':tool,poses:0};
     const times=[],frames=tool==='axe'?[130,350,680,875,1120,1710]:tool==='pot'?[155,310,395,500,650,1090]:[90,225,365,450,600,765];
     let begin,last,k=0,ctx,stream,recorder,parts=[];
     window.finished=null;
     if(film){
       const strip=document.createElement('canvas');strip.width=960;strip.height=480;ctx=strip.getContext('2d');
       stream=cv.captureStream(30);
       recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:4500000});
       recorder.ondataavailable=e=>parts.push(e.data);
       recorder.start();
     }
     function tick(t){
       if(!begin){last=t;return requestAnimationFrame(tick);}
       if(last!=null&&t>last)times.push(t-last);
       last=t;
       if(film&&k<frames.length&&t-begin>=frames[k]){
         const w=cv.width*.32,h=w*.75;
         ctx.drawImage(cv,(cv.width-w)/2,(cv.height-h)/2,w,h,k%3*320,Math.floor(k/3)*240,320,240);k++;
       }
       if(t-begin<duration)return requestAnimationFrame(tick);
       run=null;
       const result={times,poses:a.poses,after:snap()};
       if(!film){window.finished=result;return;}
       recorder.onstop=()=>{
         stream.getTracks().forEach(t=>t.stop());
         const reader=new FileReader();
         reader.onload=()=>{window.finished={...result,video:reader.result.split(',')[1],strip:ctx.canvas.toDataURL().split(',')[1]};};
         reader.readAsDataURL(new Blob(parts,{type:'video/webm'}));
       };
       recorder.stop();
     }
     requestAnimationFrame(tick);
     addEventListener(x?'pointerdown':'keydown',()=>begin=performance.now(),{once:true,capture:true});
     return {x:r.left+(x*1.024-cam.left)*cam.scale*r.width/cv.width,y:r.top+(y*1.024-cam.top)*cam.scale*r.height/cv.height};
   };
 }
 async function scene(x,y,setup=''){
   await load();
   await evaluate(`(()=>{const s=Estado.novo(),v=s.village;Object.assign(s,{x:${x}/1500,y:${y}/1000,hour:12,intro:-1,tutorial:false});${setup}
     Estado.salvar(s,'teste');(${observe})();})()`);
   await click('#secondary');await label('Retomar a última cópia de teste');await until('ready()');await sleep(800);
 }
 async function act(tool,x=0,y=0){
   if(tool!=='pot'){
     if(await evaluate('document.querySelector(".rural-box").hidden'))await press('t','KeyT');
     await click('[data-tool="'+tool+'"]');await sleep(155);
   }
   const before=await evaluate('snap()'),pt=await evaluate(`arm('${tool}',${x},${y},${film})`);
   await sleep(film?290:85);
   if(x)for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...pt,button:'left',clickCount:1});
   else await press('e','KeyE');
   await until('!!finished',60);
   const {times,poses,after,video,strip}=await evaluate('finished');
   const name=tool+'-'+(1+rows.filter(r=>r.tool===tool).length);
   if(film)for(const [ext,data] of [['webm',video],['png',strip]])fs.writeFileSync(path.join(dir,name+'.'+ext),Buffer.from(data,'base64'));
   const max=Math.max(...times);
   console.log(name,poses,after.msg,max.toFixed(1));
   assert.ok(poses>5,JSON.stringify({tool,before,after,poses}));
   if(tool==='pot')assert.equal(after.pots,before.pots-1);
   else if(tool==='axe')assert.equal(after.wood,before.wood+4);
   else if(tool==='hoe')assert.ok(after.plot.tilled);
   else if(tool==='seed')assert.ok(after.plot.seed);
   else if(tool==='water')assert.ok(after.plot.watered);
   else if(tool==='fert')assert.ok(after.plot.fert);
   else if(tool==='harvest')assert.ok(after.wheat>before.wheat);
   else if(tool==='fence')assert.equal(after.cells,1);
   else if(tool==='grass')assert.equal(after.grass,1);
   else assert.ok(after.energy<before.energy);
   rows.push({name,tool,poses,times:times.map(n=>+n.toFixed(3)),result:tool==='pot'?'Recipiente quebrado':after.msg});
   if(!film)fs.writeFileSync(path.join(dir,'tempos.json'),JSON.stringify({graphics,rows},null,2));
 }
 try{
   await viewport(1280,800);
   for(const [x,y] of [[451,440],[516,439],[482,490]]){
     await scene(x-23,y);await act('axe',x,y);
     if(x===451){await act('shovel',x,y);await act('sapling',448,432);}
   }
   for(const x of [1076,1098,1120]){
     await scene(x,357);await act('pot',x,319);
   }
   for(let i=0;i<(film?1:3);i++){
     await scene(640,313);for(const tool of ['hoe','seed','water','fert'])await act(tool);
     await scene(805,392,"Object.assign(v.plots[9],{tilled:true,seed:'item_seed_wheat',age:3});");await act('harvest');
   }
   await scene(256,505,"v.homesBuilt.push('expansion');v.chest.item_material_wood=0;s.bag.item_material_wood=8;");
   await act('fence');await act('grass');
   assert.deepEqual(errors,[]);
 }finally{server.close();}
};
