// Repetição controlada de poses no mundo. Nenhuma alteração no save ou na IA.
const fs=require('node:fs');
async function arena(ids,fixedClock){
 const s=Estado.novo();s.scene='cave';s.intro=-1;Aventura.init(s);
 const a=s.adv;a.world=713;a.heading='right';a.left=null;Aventura.view(s);
 const f=a.visited['1-1'],e=f.enemies[0];
 f.enemies=[e];e.hp=e.maxHp=200;a.target=e.id;
 const W=PisoCaverna.width,H=PisoCaverna.height;
 let spot;
 for(let j=23;j<42&&!spot;j++)for(let i=26;i<67&&!spot;i++){
   const x=(i+.5)/96,y=(j+.5)/64;
   if(Array.from({length:8},(_,d)=>d*Math.PI/4).every(b=>[0,35,70,105,140,175].every(r=>PisoCaverna.clear(x+r*Math.cos(b)/W,y+r*Math.sin(b)/H,f.nodes))))spot={x,y};
 }
 if(!spot)throw Error('Sem área livre');
 Object.assign(s,spot);Object.assign(e,spot);
 const canvas=document.createElement('canvas');canvas.style.cssText='width:960px;height:560px;position:absolute;left:-2000px;top:0';document.body.append(canvas);
 let next,t=fixedClock||performance.now(),events=[],foot,trace;
 const raf=window.requestAnimationFrame;
 function manual(fn){window.requestAnimationFrame=f=>{next=f;return 1};try{return fn()}finally{window.requestAnimationFrame=raf}}
 const world=manual(()=>Mundo.mount(canvas,{state:()=>s,blocked:()=>false,near(){},save(){}}));
 world.zoomBy(4);
 const original=Aventura.effects,drawEnemy=CombateAnimado.drawEnemy,texture=CriaturasAnimadas.texture;
 Aventura.effects=state=>state===s?events:original(state);
 CombateAnimado.drawEnemy=function(ctx,state,v,time,enemy,x,y,...rest){
   if(state===s)foot=ctx.getTransform().transformPoint({x,y});
   return drawEnemy.apply(this,arguments);
 };
 CriaturasAnimadas.texture=function(type,pose,dir,facing,action){
   const im=texture.apply(this,arguments);
   if(type===e.type&&pose)trace=[pose[0],pose[1],dir,facing,action,im?.rigId,!!im?.art2d,im?.pixelVersion,pose[2]||0];
   return im;
 };
 const paint=()=>manual(()=>next(t));
 paint();
 await Promise.all([LoteB.ready,BestiarioB.ready,IsoCriaturas.ready,IsoCriaturas.fixReady,...ids.flatMap(id=>[LotesIso.load(id)?.decode(),LotesIso.loadFix(id)?.decode()])]);
 if(!await IsoCriaturas.trioReady)throw Error('Pranchas 2D incompletas');
 await new Promise(r=>setTimeout(r,900));
 const cv=document.createElement('canvas');cv.width=448;cv.height=480;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 window.film=(type,d,short)=>{
   const epoch=1800000000000,old=Date.now,orig=performance.now;
   Date.now=()=>epoch+Math.round(t);performance.now=()=>t;
   try{
     const b=d*Math.PI/4,dx=Math.cos(b),dy=Math.sin(b),wy=type.endsWith('wyvern');
     if(wy)world.zoomBy(-5);
     const place=r=>{e.x=s.x-r*dx/W;e.y=s.y-r*dy/H};
     const ids=Object.keys(FichasCriaturas[type][2]),actions=[ids[0],ids[1],...wy?[ids[2]]:[]];
     const keys=[],frames=[];
     e.type=type;e.id='trio-'+type;a.target=e.id;events=[];delete e.pending;
     a.heading=['left','upleft','up','upright','right','downright','down','downleft'][d];
     let r=wy?68:48;
     place(r+102);t+=3000;a.clock+=3;paint();t+=300;a.clock+=.3;paint();
     function step(){
       t+=1000/32;a.clock+=1/32;trace=foot=null;paint();
       if(!foot||!trace)throw Error(JSON.stringify({type,foot,trace,W,H}));
       const cx=Math.round((foot.x+canvas.width/2)/2),cy=Math.max(240,Math.min(320,Math.round((foot.y+canvas.height/2)/2)-63));
       g.drawImage(canvas,cx-224,cy-240,448,480,0,0,448,480);
       frames.push(cv.toDataURL().split(',')[1]);keys.push(trace);
     }
     for(let i=0;i<=72;i++){place(r+100*(72-i)/72);step()}
     for(const id of actions){
       const move=AventuraDados.enemyActions[id]||{...Aventura.visualMove(id),windup:.9};
       const duration=CriaturasAnimadas.prepare(move,false),recovery=IsoCriaturas.duration(type,id)/1000;
       const n=Math.ceil(duration*32);
       if(wy&&id===actions[2])r=68;
       place(r);e.pending={id,x:s.x,y:s.y,at:a.clock+(n+.45)/32,duration};
       for(let i=0;i<n;i++){
         if(wy&&id===actions[2])place(r-25*Math.pow((i+1)/n,5));
         step();
       }
       delete e.pending;
       events=[{kind:'release',actor:e.id,art:id,creature:type,x:e.x,y:e.y,tx:s.x,ty:s.y,element:move.element,form:move.kind,scene:s.scene,run:a.run,floor:a.floor,at:Date.now()+31,started:a.clock+1/32}];
       for(let i=0;i<Math.ceil((wy&&id===actions[1]?1.25:recovery)*32)+6;i++)step();
       events=[];
     }
     // Dois impactos controlados após a ação, com e sem exposição.
     for(const exposed of [false,true]){
       events=[{kind:'impact',target:e.id,actor:'player',x:s.x,y:s.y,tx:e.x,ty:e.y,
         creature:type,art:'sword',element:'physical',force:1,weight:exposed?2:0,exposed,
         resolved:true,scene:s.scene,run:a.run,floor:a.floor,at:Date.now()+31,started:a.clock+1/32}];
       for(let j=0;j<24;j++)step();
       events=[];
     }
     if(wy)world.zoomBy(5);
     return {frames:short?frames.filter((_,i)=>[0,9,24,29,44,50].includes(i)):frames,keys};
   }finally{Date.now=old;performance.now=orig}
 };
 return [W,H,canvas.width,canvas.height];
}
module.exports=async evaluate=>{
 const ids=['enemy_corrupted_orc_champion','enemy_blackstone_wyvern','enemy_mirror_golem'];
 if(process.argv.includes('--fidelidade')){
   const audit=await evaluate(`(async()=>{
     const ids=${JSON.stringify(ids)};
     await Promise.all([IsoCriaturas.trioReady,IsoCriaturas.ready,IsoCriaturas.fixReady,...ids.flatMap(id=>[LotesIso.load(id)?.decode(),LotesIso.loadFix(id)?.decode()])]);
     const c=document.createElement('canvas'); c.width=c.height=160;
     const g=c.getContext('2d',{willReadFrequently:true});
     const gaps=[];
     function view(id,row,k,dir,facing,action,old,half=0){
       IsoCriaturas.usarArquivoAnterior=old;
       const a=IsoCriaturas.tile(id,[row,k,half],dir,action,{facing});
       if(!a||(!old&&a.pixelVersion!==9))throw Error(id);
       g.clearRect(0,0,160,160);g.save();g.translate(80,0);
       g.scale(a.authoredSides?1:facing,1);g.drawImage(a,-80,0);g.restore();
       if(!old){
         const pix=g.getImageData(0,0,160,160).data;
         let count=0;
         for(let n=3;n<pix.length;n+=4)if(pix[n]>100){
           count++;
           const x=(n>>2)%160,y=n>>2;
           if(x===0||x===159||y<160||y>=159*160)throw Error('Recorte '+[id,row,k,dir]);
         }
         if(!count)throw Error('Vazio '+[id,row,k,dir]);
         if(row===1){
           const seen=new Uint8Array(25600),sizes=[];
           for(let n=0;n<seen.length;n++){
             if(seen[n]||pix[n*4+3]<=100)continue;
             const stack=[n];seen[n]=1;let size=0;
             while(stack.length){
               const p=stack.pop();size++;
               for(const diff of [-161,-160,-159,-1,1,159,160,161]){
                 const m=p+diff;
                 if(!seen[m]&&pix[m*4+3]>100){stack.push(m);seen[m]=1}
               }
             }
             sizes.push([size,n%160,Math.floor(n/160)]);
           }
           const fragments=sizes.sort((a,b)=>b[0]-a[0]).slice(1);
           if(fragments.length)gaps.push({id,dir,facing,k,fragments});
         }
       }
       return c.toDataURL();
     }
     return ids.map((id,i)=>{
       const stats={id,fragments:[],keys:0,changed:0,heldBefore:0,heldAfter:0,byRow:{}};
       for(let row=0;row<(i===2?6:7);row++)for(let d=0;d<8;d++){
         const {dir,facing}=CriaturasAnimadas.direction(Math.cos(d*Math.PI/4),Math.sin(d*Math.PI/4));
         const map=FichasCriaturas[id][2],action=Object.keys(map).find(a=>map[a]===row)||'';
         const part=stats.byRow[row]??={action,before:0,after:0,modified:Array(16).fill(0)};
         let a,b,windup=false,recovery=false;
         const walk=new Set();
         for(let k=0;k<16;k++){
           const p=view(id,row,k,dir,facing,action,true),q=view(id,row,k,dir,facing,action,false);
           if(row===1)walk.add(q);
           if(p===a)part.before++;if(q===b)part.after++;if(p!==q)part.modified[k]++;
           if(row>=4?(k===0||k===8||k===15):row===0?p!==a:row>=2&&k===0){stats.keys++;if(p!==q)stats.changed++}
           if(p!==q&&k>0&&k<8)windup=true;
           if(p!==q&&k>8&&k<15)recovery=true;
           if(row===1||row>=4){if(p===a)stats.heldBefore++;if(q===b)stats.heldAfter++}
           a=p;b=q;
         }
         if(row===1){(part.uniqueSteps??=[]).push(walk.size);if(walk.size!==16)throw Error('Passada repetida '+[id,d,walk.size])}
         if(row>0&&(!windup||!recovery))throw Error('Sem movimento '+[id,row,d]);
       }
       stats.fragments=gaps.filter(g=>g.id===id);
       return stats;
     });
   })()`);
   console.log(audit);
   fs.writeFileSync('prototipo/evidencia/trio-feras/fidelidade.json',JSON.stringify(audit,null,2));
   if(audit.some(a=>a.changed||a.heldAfter>=a.heldBefore))throw Error('Divergência de pose ou repetição');
   return;
 }
 if(process.argv.includes('--originais')){
   await evaluate('('+require('./originais-trio.cjs').toString()+')('+JSON.stringify(ids)+')');
   fs.mkdirSync('Library/TrioCels',{recursive:true});
   for(const [i,id] of ids.entries())for(let r=0;r<(i===2?6:7);r++){
     const data=await evaluate('exportSource('+JSON.stringify(id)+','+r+')');
     fs.writeFileSync('Library/TrioCels/'+i+'-'+r+'.png',Buffer.from(data,'base64'));
   }
   return;
 }
 const rig=process.argv.includes('--articular'),fluid=rig||process.argv.includes('--intervalos');
 if(fluid||process.argv.includes('--exportar-2d')){
   await evaluate('('+require(fluid?'./intervalos-trio.cjs':'./pranchas-trio.cjs').toString()+')('+JSON.stringify(ids)+(rig?','+require('./articulacao-trio.cjs').toString():'')+')');
   const dest=rig?'prototipo/arte/trio-passo/':fluid?'prototipo/arte/trio-fluido/':'prototipo/arte/trio-2d/';
   fs.mkdirSync(dest,{recursive:true});
   for(const [i,id] of ids.entries())for(let row=0;row<(i===2?6:7);row++){
     const data=await evaluate('exportRow('+JSON.stringify(id)+','+row+')');
     fs.writeFileSync(dest+i+'-'+row+'.png',Buffer.from(data,'base64'));
   }
   return;
 }
 if(process.argv.includes('--folhas')){
   const panel=await evaluate(`(async()=>{
     const ids=${JSON.stringify(ids)};
     await Promise.all([IsoCriaturas.trioReady,BestiarioB.ready,IsoCriaturas.ready,IsoCriaturas.fixReady,...ids.flatMap(id=>[LotesIso.load(id)?.decode(),LotesIso.loadFix(id)?.decode()])]);
     IsoCriaturas.usarArquivoAnterior=!!${process.argv.includes('--antes')};
     const c=document.createElement('canvas');c.width=1280;c.height=960;
     const ctx=c.getContext('2d');ctx.fillStyle='#364446';ctx.fillRect(0,0,c.width,c.height);
     for(const [i,id] of ids.entries())for(let n=0;n<2;n++){
       const action=Object.keys(FichasCriaturas[id][2]);
       for(const [j,[r,k,dir]] of [[1,2,'downRight'],[1,2,'upRight'],[4,6,'downRight'],[4,8,'downRight'],[4,8,'upRight'],[FichasCriaturas[id][2][action.at(-1)],6,'downRight'],[FichasCriaturas[id][2][action.at(-1)],8,'downRight'],[FichasCriaturas[id][2][action.at(-1)],8,'upRight']].entries()){
         const a=action.find(x=>FichasCriaturas[id][2][x]===r);
         const im=n?BestiarioB.tile(id,[r,k],dir,a):IsoCriaturas.tile(id,[r,k],dir,a,{facing:1});
         if(im)ctx.drawImage(im,160*j,160*(2*i+n));
       }
     }
     return c.toDataURL().split(',')[1];
   })()`);
   fs.writeFileSync('Library/trio-fontes.png',Buffer.from(panel,'base64'));return;
 }
 const only=process.argv.find(v=>v.startsWith('--direcoes='))?.slice(11).split(',').map(Number);
 const candidate=process.env.TRIO_CANDIDATO,mode=process.argv.includes('--candidato')?'candidato':process.argv.includes('--controle')?'controle':process.argv.includes('--cels')?'cels':process.argv.includes('--passo8')?'passo8':process.argv.includes('--passo7')?'passo7':process.argv.includes('--v6')?'v6':process.argv.includes('--v7')?'v7':process.argv.includes('--articulado')?'articulado':process.argv.includes('--fluido')?'fluido':process.argv.includes('--antes')?'antes':process.argv.includes('--pixel')?'pixel':process.argv.includes('--arte2d')?'arte2d':'depois',short=process.argv.includes('--amostra');
 if((mode==='candidato')!==!!candidate)throw Error('Use --candidato junto de TRIO_CANDIDATO.');
 if(['v6','v7','passo7','passo8'].includes(mode))throw Error('Use a referência preservada.');
 if(mode==="antes")await evaluate("IsoCriaturas.usarArquivoAnterior=true");
 if(mode==="fluido"||mode==="depois"||mode==="pixel"||mode==="arte2d")await evaluate(`(async()=>{
   await IsoCriaturas.trioReady;
   const tile=IsoCriaturas.tile,archive=new Map();
   for(const [i,id] of ${JSON.stringify(ids)}.entries())for(let r=0;r<(i===2?6:7);r++){
     const im=new Image();im.src='${mode}'==='fluido'?'historico/trio-v5/trio-fluido/'+i+'-'+r+'.png':'${mode}'==='arte2d'?'historico/trio-v3/trio-2d/'+i+'-'+r+'.png':'historico/trio-${mode==='pixel'?'v2':'v1'}/trio-feras/'+i+'-'+r+'.png';await im.decode();archive.set(id+r,im);
   }
   IsoCriaturas.tile=function(id,pose,dir,action,phase){
     const base=tile.apply(this,arguments),im=archive.get(id+pose[0]);
     if(!im||!base?.rigId)return base;
     const side=phase?.facing<0;
     const d=dir==='up'?6:dir==='down'?2:dir==='upRight'?(side?5:7):dir==='downRight'?(side?3:1):side?4:0;
     const cv=document.createElement('canvas');cv.width=cv.height=160;
     if('${mode}'==='fluido'){cv.pixelVersion=5;cv.art2d=true}
     cv.bodyHeight=['arte2d','fluido'].includes('${mode}')?34:[${mode==='pixel'?39:37},51,40][${JSON.stringify(ids)}.indexOf(id)];cv.rigId=id;cv.authoredSides=true;
     cv.getContext('2d').drawImage(im,pose[1]*160,d*160,160,160,0,0,160,160);
     return cv;
   };
 })()`);
 console.log(await evaluate('('+arena.toString()+')('+JSON.stringify(ids)+(['controle','candidato'].includes(mode)?',60000':'')+')'));
 for(const [i,id] of ids.entries()){
   if(process.argv.includes('--campeao')&&i!==0)continue;
   if(process.argv.includes('--serpe')&&i!==1)continue;
   if(process.argv.includes('--terrestres')&&i===1)continue;
   for(const d of only||(short?[1]:[0,1,2,3,4,5,6,7])){
     const dir=(mode==='candidato'?require('node:path').resolve(candidate)+'/captura/':'Library/TrioFeras/'+(short?'teste-':'')+mode+'/')+i+'/'+d;
     fs.mkdirSync(dir,{recursive:true});
     const {frames,keys}=await evaluate('film('+JSON.stringify(id)+','+d+','+short+')');
     for(const [n,img] of frames.entries())fs.writeFileSync(dir+'/'+n+'.png',Buffer.from(img,'base64'));
     fs.writeFileSync(dir+'/poses.json',JSON.stringify(keys));
     console.log(i,d,frames.length,[...new Set(keys.map(k=>k[0]))]);
   }
 }
};
