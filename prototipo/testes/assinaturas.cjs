'use strict';
module.exports=async({evaluate,capture,errors,assert})=>{
 await evaluate(`(()=>{
   document.documentElement.style.overflow='hidden';
   const sheet=document.createElement('canvas');sheet.width=1280;sheet.height=1440;
   sheet.style.cssText='position:fixed;inset:0;z-index:10000';document.body.append(sheet);
   const g=sheet.getContext('2d');g.fillStyle='#111521';g.fillRect(0,0,1280,1440);
   g.imageSmoothingEnabled=false;
   g.fillStyle='#ffda96';g.font='bold 24px Georgia';g.textAlign='center';g.fillText('Vaalara   ✦   Assinaturas de combate   ·   III',640,38);
   const ids=['C05','C08','C10','C23','D06','D10','D15','D24','M03','M10','M11','M18','M20','M24','S03','S08','S11','S15','S21','S24','O05','O10','O15','O23'];
   const draw=Assinaturas.draw,seen=new Set();
   Assinaturas.draw=(ctx,e,ms,w,h)=>{
     if(e.kind==='grimPulse'&&e.step===0&&ms>0&&ms<600&&Assinaturas.motifs[e.code])seen.add(e.code+'-'+e.rank+'-'+facing);
     draw(ctx,e,ms,w,h);
   };
   window.checkPage=letter=>{
   for(const {id,newSkill} of Object.values(Grimorio.actions)){
     if(newSkill||id[0]!==letter)continue;
     facing=0;selectSkill(id);
     for(let r=1;r<=3;r++){
       facing=0;compare(r);playing=false;
       for(facing=0;facing<8;facing++)for(age of [1270,1430,1620])paint();
     }
     const i=ids.indexOf(id);if(i<0)continue;
     facing=0;age=1430;paint();
     const x=i%4*320,y=55+Math.floor(i/4)*230;
     g.font='bold 17px Georgia';g.fillStyle='#ffda96';g.fillText(Grimorio.catalog[id].name,x+160,y+19);
     g.drawImage($('film'),0,0,320,192,x,y+27,320,192);
   }
   return seen.size;
   };
 })()`);
 let count=0;
 for(const letter of 'CDMSO')count=await evaluate("checkPage('"+letter+"')");
 await capture('assinaturas','png');
 assert.equal(count,75*3*8);
 assert.deepEqual(errors,[]);
 console.log('PASS 75 assinaturas em três patentes e oito direções, 5400 quadros');
};
