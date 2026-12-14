'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const dir=path.resolve('Assets/_Game/Art/Generated/World/PrototypeTownInteriors');
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--allow-file-access-from-files']});
 try{
  fs.mkdirSync(dir,{recursive:true});
  const page=await browser.newPage();await page.goto(pathToFileURL(path.resolve('prototipo/index.html')).href);
  const source=fs.readFileSync('prototipo/mundo.js','utf8');
  await page.addScriptTag({content:source.replace('globalThis.Mundo={mount','globalThis.VisitArt={ground,drawSprite,interiorDetail,cache,collision,rooms,interiorGeo,interiorSpots};globalThis.Mundo={mount')});
  const plans=await page.evaluate(()=>{
   const label=fn=>{Idioma.selecionar('pt-BR');const pt=fn();Idioma.selecionar('en');return {pt,en:Idioma.texto(pt)};};
   return Object.keys(VisitArt.rooms).map(id=>{
    const s={house:id},g=VisitArt.interiorGeo(s),spots=VisitArt.interiorSpots(s);
    return {id,...label(()=>Aldeia.homeName(id)),residentNames:label(()=>AldeiaDados.homes[id]?.residents.map(n=>AldeiaDados.people[n]?.name).filter(Boolean).join(" · ")||"Edifício público"),frame:g.frame,
     rooms:g.rectangles.map(r=>({...r,...label(()=>Aldeia.roomName(r.id)),locked:g.locked(r.id),waypoint:spots.find(p=>p.area==='room:'+r.id)})),
     counters:spots.filter(p=>p.counter).map(p=>({npc:p.counter,x:p.x,y:p.y})), markers:spots.filter(p=>!p.waypoint&&!p.npc).map(p=>({x:p.x,y:p.y,kind:p.area}))};
   });
  });
  fs.writeFileSync(path.join(dir,'RoomPlans.json'),JSON.stringify({plans}));
  const diamond=await page.evaluate(()=>{
   const c=Object.assign(document.createElement('canvas'),{width:12,height:12}),cx=c.getContext('2d');cx.translate(6,9);
   cx.fillStyle='#fde7a7';cx.strokeStyle='#3a3527';cx.lineWidth=1.6;cx.beginPath();cx.moveTo(0,-7);cx.lineTo(4,-3);cx.lineTo(0,1);cx.lineTo(-4,-3);cx.closePath();cx.fill();cx.stroke();return c.toDataURL().split(',')[1];
  });
  fs.writeFileSync(path.join(dir,'Marker.png'),Buffer.from(diamond,'base64'));
  const animation=fs.readFileSync("prototipo/habitantes-animados.js","utf8");
  await page.addScriptTag({content:animation.replace("const api={town,farm,interior,draw,body","const api={gestures,town,farm,interior,draw,body")});
  const inhabitants=await page.evaluate(async()=>{
   const s=Estado.novo();s.scene='interior';s.hour=12;
   const poses=new Map(),images=new Map(),load=path=>{if(!images.has(path)){const i=new Image();i.src=path;images.set(path,i);}const i=images.get(path);return i.naturalWidth?i:null;};
   for(const h of Object.keys(VisitArt.rooms)){s.house=h;const g=VisitArt.interiorGeo(s);
    for(const a of HabitantesAnimados.interior(s,4,g,(x,y)=>VisitArt.collision('interior:'+h,x,y)))if(a.kind==='npc')poses.set(a.key,a);
    for(const id of AldeiaDados.homes[h]?.residents||[])if(!poses.has(id))poses.set(id,HabitantesAnimados.body(id,'npc',{x:0,y:0,dx:0,dy:1,moving:false,distance:0},55,4));
   }
   const c=Object.assign(document.createElement('canvas'),{width:1024,height:1024}),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
   const frames=[];for(let pass=0;pass<4;pass++){let n=0;frames.length=0;ctx.clearRect(0,0,1024,1024);for(const [key,a] of poses){
    const seconds=HabitantesAnimados.gestures[a.activity]?.[1]||1;
    for(let i=0;i<6;i++){
     const u=n%16*64,v=Math.floor(n/16)*64;HabitantesAnimados.draw(ctx,{...a,x:u+32,y:v+61,height:55,clock:i*seconds/6,sinceStop:Infinity},load);
     frames.push({name:key+'_'+i,u,v,w:64,h:64,seconds});n++;
    }
   }await Promise.all([...images.values()].map(i=>i.decode().catch(()=>{})));}
   return {frames,image:c.toDataURL().split(',')[1]};
  });
  fs.writeFileSync(path.join(dir,'IndoorPeople.json'),JSON.stringify({frames:inhabitants.frames}));
  fs.writeFileSync(path.join(dir,'IndoorPeople.png'),Buffer.from(inhabitants.image,'base64'));
  if(process.argv.includes('--plans'))return;
  const doors=await page.evaluate(async()=>{
   const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
   const cache=new Map(),img=path=>{if(!cache.has(path)){const image=new Image();image.src=path;cache.set(path,image);}const image=cache.get(path);return image.complete&&image.naturalWidth?image:null;};
   const cam={left:0,right:1536,top:0,bottom:1024};let actors;
   for(let i=0;i<4;i++){actors=CidadeComponentes.atores(cam,img,{});img('referencias/cidade.webp');await Promise.all([...cache.values()].map(im=>im.decode().catch(()=>{})));}
   const s=Estado.novo();s.scene='town';s.hour=12;
   const atlas=canvas(1024,1024),ac=atlas.getContext('2d'),frames=[];let u=1,v=1,row=0;
   for(const actor of actors.filter(a=>a.componente.tipo==='porta')){
    const p=actor.componente,house='House_'+p.id.slice(6);s.village.door=house;
    const layer=canvas(p.w,p.h),ctx=layer.getContext('2d');ctx.translate(-p.x,-p.y);ctx.scale(1250/1536,833/1024);ctx.imageSmoothingEnabled=false;
    for(let i=0;i<=6;i++){
     ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,p.w,p.h);ctx.restore();
     AmbienteAnimado.townPiece(ctx,s,p,img('referencias/cidade.webp'),i*.08,actor.draw);
     if(u+p.w+1>1024){u=1;v+=row+2;row=0;}
     if(v+p.h>=1024)throw Error('Door atlas full');
     ac.drawImage(layer,u,v);frames.push({name:house+'_'+i,left:p.x,top:p.y,foot:p.pe,w:p.w,h:p.h,u,v});u+=p.w+2;row=Math.max(row,p.h);
    }
   }
   return {frames,image:atlas.toDataURL().split(',')[1]};
  });
  fs.writeFileSync(path.join(dir,'DoorPoses.json'),JSON.stringify({frames:doors.frames}));
  fs.writeFileSync(path.join(dir,'DoorPoses.png'),Buffer.from(doors.image,'base64'));
  const atmosphere=await page.evaluate(()=>{
   const c=Object.assign(document.createElement('canvas'),{width:512,height:384}),ctx=c.getContext('2d');
   ctx.scale(.25,.25);ctx.translate(256,256);
   const light=ctx.createRadialGradient(1536*.49,1024*.45,60,1536*.5,1024*.45,620);
   light.addColorStop(0,'#f9cb7210');light.addColorStop(.7,'#51311a0f');light.addColorStop(1,'#24191b72');
   ctx.fillStyle=light;ctx.fillRect(-256,-256,2048,1536);
   const overlay=c.toDataURL().split(',')[1];
   c.width=c.height=32;ctx.fillStyle='#191a16';ctx.fillRect(0,0,32,32);
   return {overlay,back:c.toDataURL().split(',')[1]};
  });
  for(const [key,value] of Object.entries(atmosphere))fs.writeFileSync(path.join(dir,'Indoor-'+key+'.png'),Buffer.from(value,'base64'));
  if(process.argv.includes('--doors')){console.log('Exported '+doors.frames.length+' door poses');return;}
  const houses=await page.evaluate(()=>Object.keys(VisitArt.rooms));
  if(houses.length!==24)throw Error('Expected 24 addresses; got '+houses.length);
  const manifest=[];
  for(const house of houses){
   const data=await page.evaluate(async house=>{
    const {ground,drawSprite,interiorDetail,cache,collision,interiorGeo}=VisitArt;
    const state=Estado.novo();Object.assign(state,{scene:'interior',house,x:.5,y:.832,hour:12});
    const g=interiorGeo(state),W=1536,H=1024;
    const left=Math.floor(g.frame.l-40),top=Math.floor(g.frame.t-100),right=Math.ceil(g.frame.r+40),bottom=Math.ceil(g.frame.b+50);
    const width=right-left,height=bottom-top,cam={left,top,right,bottom,width,height};
    const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
    const layer=canvas(width,height),ctx=layer.getContext('2d',{willReadFrequently:true});ctx.translate(-left,-top);ctx.imageSmoothingEnabled=false;
    const actors=[];
    g.furniture.filter(p=>p.sprite!=='rug').forEach((p,index)=>actors.push({name:p.name+'_'+index,foot:p.y,draw(){
     const {x,y,sprite:key,height,fixture}=p;
     if(fixture){ctx.fillStyle='#211c142f';ctx.fillRect(Math.round(x-fixture.width*.46)+3,Math.round(y-fixture.depth*.65)+2,Math.round(fixture.width*.92),Math.round(fixture.depth*.65));InterioresUrbanos.drawFixture(ctx,fixture,x,y);}
     else{
      ctx.fillStyle='#17191154';ctx.beginPath();ctx.ellipse(x,y-1,height*.39,height*.105,0,0,Math.PI*2);ctx.fill();
      if(key==='room_lamp'){ctx.fillStyle='#644a30';ctx.fillRect(x-5,y-3,10,3);ctx.fillRect(x-2,y-14,4,12);ctx.fillStyle='#ceb986';ctx.fillRect(x-4,y-20,8,8);ctx.fillStyle='#f7de92';ctx.fillRect(x-2,y-25,4,6);}
      else drawSprite(ctx,key,x,y,height);
      interiorDetail(ctx,p.name,x,y,height);
     }
     globalThis.AmbienteAnimado?.prop?.(ctx,key,x,y,height,0);
    }}));
    g.doors.forEach((d,i)=>actors.push({name:'door_'+i,foot:d.y+.5,draw:()=>drawSprite(ctx,'door_wood',d.x,d.y+1,57,0,38)}));
    g.walls.forEach((wall,i)=>actors.push({name:'wall_'+i,foot:wall.y,draw:()=>InterioresUrbanos.wall(ctx,wall)}));
    for(let pass=0;pass<6;pass++){
     const count=cache.size;ground(ctx,'interior',state,cam);actors.forEach(a=>a.draw());
     await Promise.all([...cache.values()].map(img=>img.decode().catch(()=>{})));if(count===cache.size&&pass>1)break;
    }
    ctx.clearRect(left,top,width,height);ground(ctx,'interior',state,cam);
    const floor=layer.toDataURL().split(',')[1],atlas=canvas(2048,2048),ac=atlas.getContext('2d');
    const frames=[];let u=1,v=1,row=0;
    for(const actor of actors){
     ctx.clearRect(left,top,width,height);actor.draw();
     const pixels=ctx.getImageData(0,0,width,height).data;let l=width,t=height,r=0,b=0;
     for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(pixels[(y*width+x)*4+3]){
      l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1);
     }
     if(r<=l||b<=t)continue;
     const w=r-l,h=b-t;if(u+w+2>2048){u=1;v+=row+2;row=0;}
     if(v+h>=2048)throw Error('Interior atlas overflow '+house);
     ac.drawImage(layer,l,t,w,h,u,v,w,h);frames.push({name:actor.name,left:l+left,top:t+top,w,h,foot:actor.foot,u,v});u+=w+2;row=Math.max(row,h);
    }
    const sheet=canvas(2048,Math.min(2048,2**Math.ceil(Math.log2(v+row+1))));sheet.getContext('2d').drawImage(atlas,0,0);
    const step=6,blocks=[],active=new Map();const fw=g.frame.r-g.frame.l,fh=g.frame.b-g.frame.t;
    const cols=Math.ceil((fw+48)/step),rows=Math.ceil((fh+48)/step),originX=Math.floor(g.frame.l)-24,originY=Math.floor(g.frame.t)-24;
    const free=(x,y)=>collision('interior:'+house,(originX+x*step)/W,(originY+y*step)/H);
    for(let y=0;y<rows;y++){const seen=new Set();
     for(let x=0;x<cols;){if(free(x,y)){x++;continue;}const a=x;while(x<cols&&!free(x,y))x++;const key=a+'/'+x;seen.add(key);
      if(active.has(key))active.get(key).h+=step;else{const b={x:originX+(a-.5)*step,y:originY+(y-.5)*step,w:(x-a)*step,h:step};blocks.push(b);active.set(key,b);}
     }for(const key of active.keys())if(!seen.has(key))active.delete(key);
    }
    const posts=Object.entries(g.servicePosts).map(([id,p])=>({id,point:p.back||p.work||p.front})).filter(p=>p.point).map(p=>({id:p.id,x:p.point.x*W,y:p.point.y*H}));
    const beds=g.furniture.filter(p=>p.name.startsWith('bed_')).map(p=>({id:'npc_'+p.name.slice(4).replace(/^npc_/,''),x:p.x,y:p.y}));
    return {entry:{id:house,left,top,width,height,atlasHeight:sheet.height,frame:g.frame,frames,blocks,posts,beds},floor,sheet:sheet.toDataURL().split(',')[1]};
   },house);
   fs.writeFileSync(path.join(dir,house+'-floor.png'),Buffer.from(data.floor,'base64'));
   fs.writeFileSync(path.join(dir,house+'-props.png'),Buffer.from(data.sheet,'base64'));manifest.push(data.entry);
  }
  fs.writeFileSync(path.join(dir,'Interiors.json'),JSON.stringify({houses:manifest}));
  console.log('Exported',manifest.length,'interiors,',manifest.reduce((n,h)=>n+h.frames.length,0),'depth actors,',manifest.reduce((n,h)=>n+h.blocks.length,0),'solid spans');
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
