'use strict';
// Montagem do catálogo, com as ações efetivamente atribuídas na cidade.
module.exports=async({keys,fs,path,evaluate,errors,assert})=>{
 const phase=process.env.PROTO_CORTES;
 assert(['antes','depois'].includes(phase));
 const round=process.env.CORTES_RODADA||'';
 assert(!round||/^[a-z0-9_-]+$/.test(round));
 const only=process.env.CORTES_NPCS?.split(',');
 if(only)assert(only.every(k=>keys.includes(k)));
 for(const key of only||keys){
   const dir=path.resolve('Library/Cortes29',round,phase,key);
   fs.mkdirSync(dir,{recursive:true});
   const save=(name,data)=>fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from(data,'base64'));
   if(phase==='antes'){
     assert(!fs.existsSync(path.join(dir,'dados.json')),'Referência existente '+key);
     for(const name of ['light.json','heavy.json','skill.json','poses.png',...Array.from({length:8},(_,i)=>'heavy'+i+'.png'),
       ...round==='prisma'?Array.from({length:8},(_,i)=>'skill'+i+'.png'):[]])
       fs.copyFileSync(path.join('Library/IA30',key,name),path.join(dir,name));
   }
   const {images,report,board}=await evaluate('('+capture.toString()+')('+JSON.stringify(key)+')');
   images.forEach((data,i)=>save((i<8?'andar':'oficio')+(i%8),data));
   save('civil',board);
   fs.writeFileSync(path.join(dir,'dados.json'),JSON.stringify(report));
   console.log(key,report.work,report.frames.length);
 }
 assert.deepEqual(errors,[]);
};
async function capture(key){
 const art={},H=HabitantesAnimados,profile=RotinasCidade.profiles[key];
 for(const name of [key,'oficios']){
   const url='arte/habitantes/'+name+'.png',img=new Image();img.src=url;await img.decode();art[url]=img;
 }
 const make=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
 const tile=make(200,208),g=tile.getContext('2d',{willReadFrequently:true});
 const board=make(960,480),b=board.getContext('2d'),sheet=make(1600,624),c=sheet.getContext('2d');
 const encode=cv=>cv.toDataURL().split(',')[1];
 const report={key,work:profile.work[0],frames:[]},images=[];
 const seen=new Uint8Array(200*208),stack=new Int32Array(seen.length);
 function inspect(pixels){
   let x0=200,x1=0,y0=208,y1=0;
   const parts=[];seen.fill(0);
   for(let i=0;i<seen.length;i++)if(!seen[i]&&pixels[i*4+3]>=96){
     let count=0,n=1;stack[0]=i;seen[i]=1;
     while(n){
       const j=stack[--n],x=j%200,y=Math.floor(j/200);
       if(x===0||x===199||y===0||y===207)throw Error(key+' fora da captura');
       x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
       count++;
       for(const d of [-201,-200,-199,-1,1,199,200,201]){
         const k=j+d;
         if(!seen[k]&&pixels[k*4+3]>=96){seen[k]=1;stack[n++]=k}
       }
     }
     if(count>=5)parts.push([count,i%200,Math.floor(i/200)]);
   }
   if(!parts.length)throw Error(key+' vazio');
   return {bounds:[x0,y0,x1,y1],parts:parts.sort((a,b)=>b[0]-a[0])};
 }
 b.fillStyle='#a1b0a0';b.fillRect(0,0,960,480);b.imageSmoothingEnabled=false;
 for(const [j,id] of ['walk',report.work].entries())for(let d=0;d<8;d++){
   const i=(8-d)%8,period=j?H.period(id):20/profile.speed;
   if(!j){
     const {frame,flip}=H.gait(key,i,0),z=H.porte(key,'town')*2/96;
     b.save();b.translate(d*120+60,105);b.scale(flip?-z:z,z);
     b.drawImage(art['arte/habitantes/'+key+'.png'],frame%5*96,Math.floor(frame/5)*96,96,96,-48,-93,96,96);b.restore();
   }
   for(let f=0;f<24;f++){
     g.resetTransform();g.clearRect(0,0,200,208);g.setTransform(2,0,0,2,100,148);g.imageSmoothingEnabled=false;
     desenharMorador(g,art,{key,id},period*f/24,i);
     report.frames.push({id,d,f,...inspect(g.getImageData(0,0,200,208).data)});
     const x=f%8*200,y=Math.floor(f/8)*208;
     c.fillStyle='#45584b';c.fillRect(x,y,200,208);c.fillStyle='#273b32';
     c.beginPath();c.ellipse(x+100,y+148,24,6,0,0,Math.PI*2);c.fill();c.drawImage(tile,x,y);
     if(f===(j?10:5)||j&&f===19)b.drawImage(tile,40,43,120,120,d*120,(j?(f===19?3:2):1)*120,120,120);
   }
   images.push(encode(sheet));
 }
 return {report,images,board:encode(board)};
}
