'use strict';
module.exports=async function({load,evaluate,click,label,press,until,sleep,assert,errors,capture,c,viewport}){
 for(const type of ['altar','lake','wall']){
   await load();
   const sample=await evaluate(`(()=>{
     const s=Estado.novo();s.scene='cave';s.intro=-1;s.tutorial=false;
     Object.assign(s.adv,{world:713,grace:1000,pick:3});
     for(let depth=2;depth<100;depth++){
       s.adv.floor=depth;
       const p=Aventura.view(s).sites.find(p=>p.type==='${type}'&&p.kind==='discovery');
       if(!p){s.adv.visited={};continue;}
       const f=s.adv.visited['1-'+depth];f.enemies=[];
       s.x=p.x;s.y=p.y+42/PisoCaverna.height;s.hp=30;
       Estado.salvar(s,'teste');return {depth,god:p.god,id:p.id,label:p.label};
     }
   })()`);
   await click('#secondary');await label('Retomar a última cópia de teste');
   await until('document.querySelector("#place").textContent.includes("'+sample.depth+'")');
   await sleep(420);await capture('descoberta-'+type);
   await press('e','KeyE');
   await until('document.querySelector("#panelTitle").textContent==='+JSON.stringify(sample.label),30);
   await click('#panelBody button');
   await until('JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).adv.visited["1-'+sample.depth+'"].discoveries['+sample.id+'].used',40);
   await capture('descoberta-'+type+'-uso');
   if(type==='lake'){
     await sleep(1020);await capture('descoberta-lake-anya');
   }
   if(type!=='wall'){
     await sleep(2700);await capture('descoberta-'+type+'-esgotado');
   }
   console.log(type,sample);assert.deepEqual(errors,[]);
 }
 await viewport(1224,1330);
 await evaluate(`(async()=>{
   const sheet=document.createElement('canvas');sheet.width=1224;sheet.height=1330;
   Object.assign(sheet.style,{position:'fixed',inset:'0',zIndex:99999,background:'#292331'});
   const ctx=sheet.getContext('2d'),imgs={};
   const gods=['Kaand','Kanthor','Merithus','Finan','Thoren','Thandra','Telisandra','Selen','Nyx','Alihana','Senya','Anya'];
   await Promise.all(gods.filter(g=>!['Selen','Telisandra'].includes(g)).map(async g=>{
     const src='arte/selo-'+g.toLowerCase()+'.svg',image=imgs[src]=new Image();
     image.src=src;await image.decode();
   }));
   const types=Object.keys(Descobertas.names).filter(k=>k!=='lake');
   for(let i=0;i<42;i++){
     const god=i<18?undefined:gods[(i-18)%12];
     const site={type:types[i]||(god==='Anya'?'lake':'altar'),god,x:.55,y:.5,used:i>=30,activated:1};
     const x=102+i%6*204,y=i<18?75+Math.floor(i/6)*110:455+Math.floor((i-18)/6)*255;
     ctx.save();ctx.translate(x,y);ctx.scale(1.5,1.5);
     DescobertasArte.draw(ctx,site,0,0,1.45,2.6,k=>imgs[k]);ctx.restore();
     ctx.fillStyle='#eee0bf';ctx.textAlign='center';ctx.font='14px Georgia';
     ctx.fillText(god||Descobertas.names[site.type],x,y+(god?74:26));
   }
   document.body.append(sheet);
 })()`);
 const shot=await c('Page.captureScreenshot',{format:'png'});
 require('node:fs').writeFileSync(require('node:path').join(__dirname,'../evidencia/descobertas-grade.png'),Buffer.from(shot.data,'base64'));
 assert.deepEqual(errors,[]);
};
