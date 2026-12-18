'use strict';
module.exports=async({load,evaluate,assert,errors,viewport,capture,click,label,until})=>{
 await viewport(1280,760);await load();
 await evaluate(`(()=>{
   const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
   const a=s.adv,d=Grimorio.catalog.M06;
   a.grace=1000;a.ranks[d.storage]=3;
   Aventura.act(s,'av:equipSkill:0:'+d.action);Estado.salvar(s,'teste');
   const resume=Estado.carregar;
   Estado.carregar=(...args)=>{const v=resume(...args);if(args[0]==='teste')window.demo=v;return v};
   const draw=Assinaturas.draw;window.pulses=[];
   Assinaturas.draw=(g,e,age,...rest)=>{
     if(e.kind==='grimPulse'&&e.code==='M06'&&e.rank===3&&age<600)pulses.push(age);
     draw(g,e,age,...rest);
   };
 })()`);
 await click('#secondary');await label('Retomar a última cópia de teste');
 await until('window.demo&&!document.querySelector(".ro-bar").hidden');
 assert.equal(await evaluate('Aventura.act(demo,"av:slot:0")'),'Guarda Elemental');
 await until('pulses.length>1');await capture('guarda-elemental-iii');
 await viewport(960,1660);
 await evaluate(`(()=>{
   const canvas=document.createElement('canvas');canvas.width=960;canvas.height=1660;
   canvas.style='position:fixed;inset:0;z-index:999999;width:960px;height:1660px';document.body.append(canvas);
   const g=canvas.getContext('2d'),W=PisoCaverna.width,H=PisoCaverna.height;
   window.compareRanks=(page,age)=>{
     g.fillStyle='#161522';g.fillRect(0,0,960,1660);
     const ids=['M01 M05 M03 M08 E1 M10 M18 M24 M16','M20 M21 M23 M11 N1 N2 N3 N5 N6','N7 M06 M13 M15 A1 A2 A3 A4 A5'][page].split(' ');
     g.fillStyle='#ffde98';g.font='bold 22px Georgia';g.textAlign='center';
     for(let i=1;i<=3;i++)g.fillText('Patente '+['','I','II','III'][i],109+i*242,35);
     const results=[];
     ids.forEach((id,row)=>{
       const d=Grimorio.catalog[id],y=row*178+182;
       g.fillStyle=row%2?'#1e1c2c':'#252133';g.fillRect(0,y-130,960,176);
       g.fillStyle='#fff0ce';g.font='bold 17px Georgia';g.fillText(d.name,116,y-22,214);
       const frames=[];
       for(let rank=1;rank<=3;rank++){
         const x=109+rank*242;
         g.save();g.translate(x,y);g.scale(id==='M18'? .95 : 1.42,id==='M18'? .95 : 1.42);g.translate(-120,-120);
         const event={kind:'grimPulse',art:d.action,code:id,rank,step:0,x:(['A1','A2','A3','A5','M06','M15','M16'].includes(id)?120:74)/W,y:120/H,tx:120/W,ty:120/H,radius:28+rank*6,scene:'cave'};
         PoderesVisuais.drawEvent(g,event,['M10','M18'].includes(id)&&age===195?140:age,W,H);
         g.restore();
         const pix=g.getImageData(x-105,y-126,210,168).data;
         let hash=0;
         for(let k=0;k<pix.length;k+=4)hash=(Math.imul(hash,31)+pix[k]+pix[k+1]*256+pix[k+2]*65536)|0;
         frames.push(hash);
       }
       if(new Set(frames).size!==3)results.push(id);
     });
     return results;
   };
 })()`);
 for(let i=0;i<3;i++){
   for(const age of [100,350,195])assert.deepEqual(await evaluate('compareRanks('+i+','+age+')'),[]);
   await capture('magias-patentes-'+(i+1),'png');
 }
 assert.deepEqual(errors,[]);
};
