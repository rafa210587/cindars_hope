'use strict';
// PROTO_IDENTIDADES=1 para cobertura. "filme" usa FFmpeg local e o canvas da prévia.
module.exports=async({c,viewport,evaluate,until,assert,errors,base,path,pathToFileURL})=>{
 const navigate=async()=>{
   await viewport(1440,1000);
   await c('Page.navigate',{url:pathToFileURL(path.join(base,'grimorio.html')).href+'?tecnica=M05'});
   await until('typeof currentSkill==="function" && currentSkill().id==="M05" && base.naturalWidth>0');
 };
 if(process.env.PROTO_IDENTIDADES!=='filme'){
   await navigate();
   const seen=await evaluate(`(()=>{
     const g=Assinaturas,keys=Object.keys(Grimorio.catalog);
     window.auditPage=(start)=>{
       const rows=[];
       for(const id of keys.slice(start,start+8)){
         const d=Grimorio.catalog[id];
         if(!g.motifs[id]&&!g.schools[id]&&!g.passives[id])throw Error(id);
         selectSkill(id);
         for(let r=1;r<=d.maxRank;r++){
           compare(r);playing=false;
           for(let dir=0;dir<8;dir++){
             facing=dir;
             for(age of [980,1270,1510])paint();
           }
         }
         rows.push([id,d.maxRank,!!d.action]);
       }
       return rows;
     };
     return keys.length;
   })()`);
   const rows=[];
   for(let start=0;start<seen;start+=8)rows.push(...await evaluate('auditPage('+start+')'));
   assert.equal(new Set(rows.map(r=>r[0])).size,152);
   assert.equal(rows.filter(r=>r[2]).length,97);
   assert.deepEqual(errors,[]);
   console.log('PASS',seen,'técnicas,',rows.reduce((n,r)=>n+r[1],0)*24,'quadros em oito direções');
   return;
 }
 const {spawn}=require('node:child_process'),{once}=require('node:events');
 const file=path.join(base,'evidencia','identidades-vaalara.mp4');
 const encoder=spawn(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-f','image2pipe','-vcodec','png','-framerate','20','-i','-','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',file],{stdio:['pipe','ignore','inherit'],windowsHide:true});
 const closed=once(encoder,'close');
 const stream=async(count)=>{
   for(let i=0;i<count;i++){
     await evaluate('takeFrame('+i+')');
     const frame=(await c('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:1344,height:576,scale:1}})).data;
     if(!encoder.stdin.write(Buffer.from(frame,'base64')))await once(encoder.stdin,'drain');
   }
 };
 const stage=`const canvas=document.createElement('canvas');canvas.width=1344;canvas.height=576;
 const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.textAlign='center';
 const text=(label,x,y,size,ink)=>{g.fillStyle=ink;g.font='bold '+size+'px Georgia';g.fillText(label,x,y)};
 const paper=()=>{g.fillStyle='#161422';g.fillRect(0,0,1344,576)};
 document.getElementById('videoSheet')?.remove();
 document.documentElement.style.overflow='hidden';canvas.id='videoSheet';canvas.style.cssText='position:fixed;inset:0;z-index:999999;width:1344px;height:576px';
 document.body.append(canvas);
 const exportFrame=()=>true;`;
 try{
   await navigate();
   const pairs=[['C20','N7'],['C24','O24'],['M18','M15'],['L4','S24'],['A3','J1'],
     ['D24','A5'],['C08','D18'],['S08','O23'],['D01','S11'],['O05','L1'],['J4','S21'],
     ['C23','A1'],['J3','L3'],['P1','O10']];
   for(const ids of pairs){
     await evaluate(`(()=>{
       ${stage}
       paper();const film=$('film'),frames=[];
       for(const [j,id] of ${JSON.stringify(ids)}.entries()){
         selectSkill(id);facing=0;compare(3);playing=false;
         const x=24+j*656;
         text(currentSkill().label+'  III',x+320,48,27,'#ffe2a9');
         g.fillStyle='#bd925c';g.fillRect(x-2,78,644,452);
         frames[j]=Array.from({length:44},(_,i)=>{
           age=400+i*50;paint();
           const f=document.createElement('canvas');f.width=320;f.height=224;
           f.getContext('2d').drawImage(film,0,0);return f;
         });
       }
       window.takeFrame=i=>{
         for(let j=0;j<2;j++)g.drawImage(frames[j][i],24+j*656,80,640,448);
         return exportFrame();
       };
       return true;
     })()`);
     await stream(44);
   }
   await evaluate(`(()=>{
     ${stage}
     const ids=['O24','S11','A3','S16','C24','S10','M06','C11','N5','L1'];
     window.takeFrame=i=>{
       paper();text('Vaalara   ✦   Efeitos enquanto a técnica está ativa',672,51,28,'#ffe2a9');
       ids.forEach((id,j)=>{
         const x=144+j%5*264,y=232+Math.floor(j/5)*236;
         g.fillStyle='#232739';g.fillRect(x-126,y-156,252,217);
         g.save();g.translate(x,y);g.scale(2.3,2.3);
         g.save();g.translate(-80,-107);Oficina.paint(g,base,{id:'weapon_sword_steel',action:'idle',dir:'down',suit:'robe',carry:'back'},Math.floor(i/3)%12);g.restore();
         EscolasEfeitos.preview(g,id,0,0,i/20,3);g.restore();
         text(Grimorio.catalog[id].label,x,y+33,18,'#f8dcab');
       });
       return exportFrame();
     };return true;
   })()`);
   await stream(50);
   await c('Page.navigate',{url:pathToFileURL(path.join(base,'index.html')).href});
   await until('typeof PoderesMonstros!=="undefined" && typeof EscolasMonstros!=="undefined" && typeof Grimorio!=="undefined"');
   await evaluate(`(()=>{
     ${stage}
     const H=PoderesMonstros,school=EscolasMonstros.criar(Grimorio);
     window.takeFrame=i=>{
       paper();text('Vaalara   ✦   Técnicas das criaturas',672,46,28,'#ffe2a9');
       Object.entries(school.moves).slice(i<34?0:12,i<34?12:21).forEach(([art,m],j)=>{
         const x=177+j%4*330,y=152+Math.floor(j/4)*167;
         g.fillStyle='#202536';g.fillRect(x-158,y-89,316,156);
         text(m.name,x,y+49,18,'#f8dcab');
         const creature=Object.keys(school.profiles).find(k=>school.profiles[k].includes(m.code));
         const ev={art,element:m.element,creature,form:m.kind,x:-42,y:0,tx:18,ty:0,conePx:m.cone&&60,sweepPx:m.sweep&&45,radiusPx:m.targetRadius||m.groundRadius*18};
         const f=i%34;
         g.save();g.beginPath();g.rect(x-158,y-88,316,113);g.clip();g.translate(x,y-7);g.scale(1.45,1.45);
         if(f<15)H.wind(g,H.style(art,m.element,creature),-42,10,f/15,f>10);
         else{
           H.release(g,ev,(f-15)*50,1,1);
           if((m.kind===1||m.kind===2)&&f<30)H.shot(g,{...ev,dx:1,dy:0},-42+(f-15)*8,-11,i/20);
         }
         g.restore();
       });
       return exportFrame();
     };return true;
   })()`);
   await stream(68);
 }finally{encoder.stdin.end()}
 assert.equal((await closed)[0],0);assert.deepEqual(errors,[]);
 console.log('PASS 28 manifestações, 10 buffs e 21 técnicas hostis',file);
};
