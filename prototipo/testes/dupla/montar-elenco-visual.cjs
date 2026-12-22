'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const jobs={guard:'Guarda',craft:'Fabricação',listen:'Atendimento',examine:'Inspeção',tend:'Cuidados',cook:'Cozinha',play:'Música',read:'Leitura',trade:'Comércio',deliver:'Entrega',fish:'Pesca'};

// Executada na página do simulador, com os atlas reais de ?articulados=1.
async function capture(key,atlas){
 if(atlas&&!globalThis.atlasElenco){
   for(const name of ['atlas-bracos','atlas-pernas','atlas-elenco']){
     await new Promise((resolve,reject)=>{
       const scr=document.createElement('script');
       scr.onload=resolve;scr.onerror=()=>reject(Error(name));scr.src='testes/dupla/'+name+'.js';document.head.append(scr);
     });
   }
 }
 const H=HabitantesAnimados,G=GrupoCampanha,job=RotinasCidade.profiles[key].work[0];
 const images={},load=name=>images[name],actor=G.create(key);
 for(const name of ['arte/habitantes/'+key+'.png','arte/habitantes/oficios.png','arte/personagem.png']){
   const img=images[name]=new Image();
   const hd=name.startsWith('arte/habitantes/')&&ArteHD.fontes.includes(name);
   if(hd&&ArteHD.fatores[name]!==1)throw Error('Rever recorte HD de '+name);
   img.src=hd?'arte-hd/'+name.replace(/\.png$/,'.webp'):name;
   await img.decode();
 }
 actor.sheet=load('arte/habitantes/'+key+'.png');
 actor.views=Piloto.dirs.map(dir=>ElencoArticulado.companion(key,dir,actor.sheet));
 const size=224,feet=150,scale=2;
 const tile=document.createElement('canvas');tile.width=tile.height=size;
 const c=tile.getContext('2d',{willReadFrequently:true});
 const sheet=document.createElement('canvas');sheet.width=size*12;sheet.height=size*2;
 const g=sheet.getContext('2d'),result={job,periodo:H.period(job),frames:0,margin:size,porte:H.porte(key,'cave'),alturas:[]};
 let dir,poses;
 const paint=Oficina.paint,sources=new Set();
 Oficina.paint=function(ctx,base,opt,frame,part,p){
   if(opt.rigKey!==key||opt.dir!==dir||!opt.portrait||p?.limbs.length!==2)throw Error(key+' rig '+opt.rigKey+' '+opt.dir+' '+dir);
   if(atlas){
     if(!actor.roupa){
       const a=H.body(key,'npc',{x:0,y:0,dx:0,dy:1,moving:false,distance:0,sinceStop:0},H.porte(key,'town'),0);
       actor.roupa=ElencoArticulado.options(a,null,actor.sheet,load).opt.costume;
     }
     const {sleeve,pants,shoes}=actor.roupa;
     opt.costume={...opt.costume,sleeve,pants,shoes};
     globalThis.atlasElenco(opt,actor.sheet);
     if(!opt.atlasIndividual)throw Error('atlas ausente '+key);
   }
   const points=p.limbs.flatMap(l=>[...l.hand,...l.elbow,...l.foot,...l.shoulder]);
   if(!points.every(Number.isFinite))throw Error(key+' articulações inválidas');
   poses.add(points.join());result.frames++;
   const draw=ctx.drawImage;
   ctx.drawImage=function(img,...args){
     const path=img===opt.tintedAtlas?'testes/dupla/sael-brumdar.png':img.getAttribute?.('src');
     if(path&&/\.(png|webp)$/.test(path))sources.add(path);
     return draw.call(this,img,...args);
   };
   try{return paint.apply(this,arguments)}finally{ctx.drawImage=draw}
 };
 try{
   for(const action of ['andar','oficio']){
     result[action]=[];
     for(let d=0;d<8;d++){
       g.fillStyle='#45584b';g.fillRect(0,0,sheet.width,sheet.height);
       const heights=[],i=(8-d)%8;dir=Piloto.dirs[i];poses=new Set();
       for(let f=0;f<24;f++){
         const t=f/24,time=t*H.period(job),before=result.frames;
         c.resetTransform();c.clearRect(0,0,size,size);c.translate(size/2,feet);
         if(action==='andar'){
           G.draw(c,{key,actor,gear:actor.gear,x:0,y:0,dir:i,walk:true,stride:38*t,lastCombat:time},0,0,scale,load,time);
         }else{
           const a=H.body(key,'npc',{x:0,y:0,dx:Math.cos(i*Math.PI/4),dy:Math.sin(i*Math.PI/4),moving:false,distance:0,sinceStop:time},H.porte(key,'town'),time);
           a.activity=job;
           let {opt,frame}=ElencoArticulado.options(a,H.workPose(a),actor.sheet,load);
           if(['npc_sael','npc_brumdar','npc_gurd'].includes(key)){
             opt=G.equipped(null,actor,dir,'idle',null);
             const fish=job==='fish',id='skill_crafting_quick_repair';
             const pose=fish?{action:'fish',age:t*1600,t,dir}:OficioVisual.pose(id,dir,t*OficioVisual.actions[id].end);
             Object.assign(opt,{empty:true,inHand:false,carry:'back',hideStarter:true,shield:false,element:null,gesture:GestosEquipados.gesture(pose,fish?'fish':'hammer')});
             opt.oficioRevisto=true;
             frame=f%12;
           }
           if(!opt.oficioRevisto||!globalThis.FerramentasOficio)throw Error(key+' sem revisão de ofício');
           const body=actor.views[i];
           opt.unitY=body.height*scale/66*H.porte(key,'cave')/49;opt.unitX=opt.unitY*body.width;
           c.fillStyle='#0b12174d';c.beginPath();c.ellipse(0,0,24,8,0,0,Math.PI*2);c.fill();
           PreviaOficioCompanheiro(c,load('arte/personagem.png'),42*scale,opt,frame,actor);
         }
         if(result.frames!==before+1)throw Error(key+' sem rig de campanha');
         const pixels=c.getImageData(0,0,size,size).data;
         // Faixa central acima dos pés. Evita sombra e armas laterais.
         let top=feet;
         for(let y=0;y<feet&&top===feet;y++)for(let x=size/2-6;x<=size/2+6;x++)
           if(pixels[4*(y*size+x)+3]>180){top=y;break}
         heights.push(feet-top);
         for(let j=0;j<size*size;j++)if(pixels[j*4+3]>90){
           const x=j%size,y=Math.floor(j/size);
           result.margin=Math.min(result.margin,x,y,size-1-x,size-1-y);
         }
         if(result.margin<=20)throw Error([key,action,dir,f,'corte'].join(' '));
         g.drawImage(tile,f%12*size,Math.floor(f/12)*size);
       }
       result.alturas.push(heights.sort((a,b)=>a-b)[12]);
       if(poses.size<2)throw Error(key+' '+action+' '+dir+' imóvel');
       result[action].push(sheet.toDataURL().split(',')[1]);
     }
   }
 }finally{Oficina.paint=paint}
 result.fontes=[...sources];
 return result;
}

module.exports=async(evaluate,keys,publish)=>{
 const atlas=process.argv.includes('--atlas27');
 if(atlas)keys=keys.filter(k=>!['npc_gurd','npc_sael','npc_brumdar'].includes(k));
 const stage=atlas?'Library/Atlas27/':'Library/GradeCampo/',out=atlas?'prototipo/evidencia/atlas27/':'prototipo/evidencia/elenco-campo/',index={},report={};
 fs.mkdirSync(stage,{recursive:true});
 for(const key of keys){
   const {andar,oficio,...info}=await evaluate('('+capture.toString()+')('+JSON.stringify(key)+','+atlas+')');
   assert.equal(info.frames,384);assert(jobs[info.job],key+' '+info.job);
   for(const [name,dirs] of Object.entries({andar,oficio}))dirs.forEach((data,d)=>
     fs.writeFileSync(stage+key+'-'+name+'-'+d+'.png',Buffer.from(data,'base64')));
   report[key]=info;index[key]=jobs[info.job];console.log(key,info.porte,info.alturas.slice(0,8).join(','));
 }
 fs.writeFileSync(stage+'medidas.json',JSON.stringify(report,null,2));
 if(!publish)return;
 const hash=file=>require('node:crypto').createHash('sha256').update(fs.readFileSync('prototipo/'+file)).digest('hex');
 const files=new Set(['arte-hd/manifesto.js','rig-em-campo.js','habitantes-animados.js','elenco-articulado.js','grupo-campanha.js',
   'piloto-arte.js',...['gestos-oficio.js','camadas-oficio.js','ferramentas-oficio.js','dupla.js','npcs.js','estilo-npcs.js','sael-brumdar.png','corpos.png','membros.png','heroi.png','gurd.png','rostos.png'].map(x=>'testes/dupla/'+x)]);
 for(const key of keys){
   files.add('arte/habitantes/'+key+'.png');
   const sources=report[key].fontes;
   for(const file of sources)files.add(file);
   const original=['npc_nymiriano','npc_sael','npc_brumdar'].includes(key);
   const expected=original?'arte/habitantes/'+key+'.png':'arte-hd/arte/habitantes/'+key+'.webp';
   assert(sources.includes(key==='npc_gurd'?'testes/dupla/gurd.png':expected),key+' sem folha própria '+sources.join());
   if(['npc_sael','npc_brumdar'].includes(key))assert(sources.includes('testes/dupla/sael-brumdar.png'));
   if(atlas){
     for(const f of ['atlas-bracos','atlas-pernas','atlas-elenco'])files.add('testes/dupla/'+f+'.js');
     for(const action of ['andar','oficio'])for(let d=0;d<8;d++){
       const file=key+'-'+action+'-'+d+'.png';
       assert(!fs.readFileSync(stage+file).equals(fs.readFileSync('prototipo/evidencia/elenco-campo/'+file)),file+' sem mudança');
     }
   }
   const {alturas,porte}=report[key];
   const median=alturas.slice(0,8).sort((a,b)=>a-b)[4];
   assert(Math.abs(median/porte-1.52)<.21,key+' fora de escala '+median+'/'+porte);
 }
 assert.equal(Object.keys(index).length,atlas?27:30);
 fs.mkdirSync(out,{recursive:true});
 for(const key of keys)for(const action of ['andar','oficio'])for(let d=0;d<8;d++){
   const file=key+'-'+action+'-'+d+'.png';fs.copyFileSync(stage+file,out+file);
 }
 fs.writeFileSync(out+'oficios.js','globalThis.oficios='+JSON.stringify(index,null,1)+';\nglobalThis.periodosOficio='+JSON.stringify(Object.fromEntries(keys.map(k=>[k,report[k].periodo])))+';\n');
 fs.writeFileSync(out+'fontes.json',JSON.stringify(Object.fromEntries([...files].map(f=>[f,hash(f)])),null,2));
 fs.writeFileSync(out+'captura.json',JSON.stringify(report,null,2));
};
