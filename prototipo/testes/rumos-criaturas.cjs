'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async({load,evaluate,assert,errors,out,viewport,click,label,until,capture})=>{
 await load();
 const ids=await evaluate(`(async()=>{
   window.ids=[...LotesIso.ids,...IsoCriaturas.ids];
   for(let i=0;i<ids.length;i+=10)await Promise.all(ids.slice(i,i+10).filter(id=>LotesIso.catalog[id]).map(id=>LotesIso.load(id).decode()));
   window.grid=(face,k)=>{
     const cv=document.createElement('canvas'),g=cv.getContext('2d');
     cv.width=1440;cv.height=15*82;
     g.fillStyle='#817668';g.fillRect(0,0,cv.width,cv.height);
     ids.forEach((id,i)=>{
       const n=LotesIso.catalog[id]?.[0]??168+IsoCriaturas.ids.indexOf(id);
       const x=n%12*120,y=Math.floor(n/12)*82;
       g.fillStyle='#fff';g.fillText(n,x+3,y+10);
       for(const [j,dir] of ['downRight','upRight'].entries()){
         const pose=[1,k],tex=IsoCriaturas.tile(id,pose,dir,null,{facing:face});
         if(!tex)throw Error(id);
         g.save();g.translate(x+30+j*60,y+69);CriaturasAnimadas.draw(g,tex,id,pose,face,34);g.restore();
       }
     });
     return cv.toDataURL('image/png').split(',')[1];
   };
   window.sample=start=>{
     const cv=document.createElement('canvas'),g=cv.getContext('2d');
     cv.width=1440;cv.height=1100;
     g.fillStyle='#817668';g.fillRect(0,0,cv.width,cv.height);
     ids.forEach(id=>{
       const n=LotesIso.catalog[id]?.[0]??168+IsoCriaturas.ids.indexOf(id),a=n-start;
       if(a<0||a>=80)return;
       const x=a%8*180,y=Math.floor(a/8)*110;
       g.fillStyle='#fff';g.fillText(n,x+2,y+12);
       for(const [j,pose] of [[1,6],[4,9]].entries()){
         const tex=IsoCriaturas.tile(id,pose,'downRight',null,{facing:1,progress:.4});
         if(!tex)continue;
         g.save();g.translate(x+45+j*90,y+89);CriaturasAnimadas.draw(g,tex,id,pose,1,52);g.restore();
       }
     });
     return cv.toDataURL('image/png').split(',')[1];
   };
   return ids.length;
 })()`);
 assert.equal(ids,178);
 for(const face of [1,-1]){
   const png=await evaluate('grid('+face+',2)');
   fs.writeFileSync(path.join(out,face===1?'rumos-direita.png':'rumos-esquerda.png'),Buffer.from(png,'base64'));
 }
 for(const start of [0,80,160])fs.writeFileSync(path.join(out,'gestos-'+start+'.png'),Buffer.from(await evaluate('sample('+start+')'),'base64'));
 const checks=await evaluate(`(()=>{
   const c=document.createElement('canvas'),ctx=c.getContext('2d');
   c.width=480;c.height=220;
   const paint=(s,e,t)=>{
     s.adv.clock=t/1000;
     CombateAnimado.studyFrame(s,t,[]);
     CombateAnimado.drawEnemy(ctx,s,{},t,e,e.x*480,e.y*220,EscalaCriaturas.altura(e.type)*1.6,480,220,{}, {},()=>{},(x,y,h)=>{
       ctx.fillStyle='#281f2399';ctx.beginPath();ctx.ellipse(x,y,h*.45,6,0,0,Math.PI*2);ctx.fill();
     });
   };
   // A cabeça do rato e do rastejante fica à esquerda na arte original.
   for(const id of ['enemy_stone_rat','enemy_spore_crawler']){
     const src=LotesIso.load(id),expected=document.createElement('canvas');
     expected.width=expected.height=160;
     const g=expected.getContext('2d');
     for(const dir of ['downRight','upRight'])for(const k of [0,4,7,10,14]){
       const tex=IsoCriaturas.tile(id,[1,k],dir,null,{facing:1});
       g.clearRect(0,0,160,160);g.save();g.translate(160,0);g.scale(-1,1);
       g.drawImage(src,Math.floor(k*5/16)*128,dir==='upRight'?640:0,128,128,16,28,128,128);g.restore();
       if(tex.toDataURL()!==expected.toDataURL()||tex.authoredSides)throw Error(id+' '+dir+' '+k);
     }
   }
   const sample=type=>({id:type,type,hp:100,maxHp:100,x:.5,y:.5,phase:1,provokedUntil:100});
   const state=()=>({x:.49,y:.51,adv:{clock:0}});
   const actor=CriaturasAnimadas,texture=actor.texture;
   let seen,count=0;
   actor.texture=(...args)=>{seen=args;return texture(...args)};
   try{
     for(const type of ids){
       const e=sample(type),s=state();paint(s,e,0);
       for(let i=0;i<8;i++){
         const a=i*Math.PI/4;
         e.x+=Math.cos(a)*4/480;e.y+=Math.sin(a)*4/220;
         seen=null;paint(s,e,(i+1)*60);
         if(!seen||seen[2]!==['right','downRight','down','downRight','right','upRight','up','upRight'][i]||
             seen[3]!==((i>=3&&i<=5)?-1:1))throw Error(type+' / '+i+' / '+JSON.stringify(seen));
         count++;
       }
     }
   }finally{actor.texture=texture}
   const s=state(),group=['enemy_stone_rat','enemy_spore_crawler','enemy_stone_rat'].map(sample);
   group[2].id='rat2';
   window.walk=t=>{
     ctx.fillStyle='#534b44';ctx.fillRect(0,0,480,220);
     for(let i=0;i<600;i++){
       ctx.fillStyle=i%2?'#5b534b':'#4c443f';
       ctx.fillRect(i*71%480,i*127%220,3+i%9,2+i%4);
     }
     const q=t%40,x=80+16*Math.abs(q-20);
     group.forEach((e,i)=>{
       e.x=(x+(i===1?30:-20))/480;
       e.y=(64+i*68+(x-240)*(i===2?.09:-.09))/220;
       paint(s,e,t*75);
     });
     return c.toDataURL('image/png').split(',')[1];
   };
   walk(0);return count;
 })()`);
 assert.equal(checks,178*8);
 console.log('Direções em movimento',checks);
 if(process.env.PROTO_RUMOS_GIF){
   for(let t=1;t<=40;t++)fs.writeFileSync(path.join(process.env.PROTO_RUMOS_GIF,t+'.png'),Buffer.from(await evaluate('walk('+t+')'),'base64'));
 }
 await viewport(1280,760);
 await evaluate(`(()=>{
   const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
   const a=s.adv;a.world=713;a.grace=1000;
   a.visited={};Aventura.view(s);Aventura.arrive(s,PisoCaverna.patamar('ascent'));
   a.visited[a.run+'-'+a.floor].enemies=[];Estado.salvar(s,'teste');
   const resume=Estado.carregar;
   Estado.carregar=(...args)=>{const v=resume(...args);if(args[0]==='teste')window.mine=v;return v};
 })()`);
 await click('#secondary');await label('Retomar a última cópia de teste');
 await until('window.mine&&document.querySelector("#shade").hidden');
 await evaluate(`(()=>{
   const s=mine,a=s.adv,f=a.visited[a.run+'-'+a.floor];
   window.runs=[];
   const texture=CriaturasAnimadas.texture;
   CriaturasAnimadas.texture=(id,pose,dir,side,...args)=>{
     if(pose?.[0]===1)runs.push([id,dir,side]);
     return texture(id,pose,dir,side,...args);
   };
   for(const [i,type] of ['enemy_stone_rat','enemy_spore_crawler','enemy_stone_rat'].entries())
     f.enemies.push({id:'c'+i,type,hp:100,maxHp:100,phase:1,x:s.x+(130+i*24)/PisoCaverna.width,y:s.y+(i-1)*42/PisoCaverna.height,next:0});
   a.grace=0;
 })()`);
 await until("['enemy_stone_rat','enemy_spore_crawler'].every(type=>runs.some(([id,dir,side])=>id===type&&side===-1))");
 await capture('rumos-camera');
 assert.deepEqual(errors,[]);
};
