const fs=require('fs'),{execFileSync:run}=require('child_process'),assert=require('assert/strict');
const root='Library/EstilosGurd/',out='prototipo/historico/npcs/estilos-gurd/';
fs.mkdirSync(out,{recursive:true});
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(x=>x.endsWith('.exe'));
const label=(txt,x,y,size,color,extra='')=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+txt+"':x="+x+":y="+y+":fontsize="+size+":fontcolor=0x"+color+extra;
const titles={andar:'Caminhada   /   8 direções',trabalho:'Mineração   /   Picareta',luta:'Combate   /   Ataque leve e pesado'};
const labels=['Herói atual','Gurd A','Gurd B','Gurd C','Herói detalhado'];
const desc=['Referência','Estilo do herói','Híbrido','Arte original','Estilo do Gurd'];
for(const mode of process.argv.slice(2)){
 const path=root+'final-'+mode+'/',log=JSON.parse(fs.readFileSync(path+'log.json'));
 assert.equal(log.length,{andar:160,trabalho:144,luta:272}[mode]);
 assert.equal(new Set(log.map(r=>r[3])).size,mode==='andar'?8:4);
  if(mode==='andar')log.forEach((r,i)=>{
   assert(r[7]&&r[3]===r[6]&&r[5]>(log[i-1]?.[5]??0),'Passada interrompida no quadro '+i);
 });
 for(const r of log){
  assert.equal(r[4].length,5);
  for(const [action,f,head,tool] of r[4]){
   assert(head.every(Number.isFinite));
   assert.equal(action,r[4][0][0]);
   assert.equal(f,r[4][0][1]);
   if(mode==='trabalho')assert.equal(tool,'pick');
  }
 }
 const filter=['pad=1250:460:0:84:color=0x151c22'];
 for(let j=0;j<5;j++){
  const x=125+250*j+'-tw/2';
  filter.push(label(labels[j],x,17,23,j===1?'ffcc78':'fff5e1'),label(desc[j],x,48,16,'b0c3c5'));
 }
 filter.push(label(titles[mode],25,426,18,'ffcf84'),label('CINDAR’S HOPE     /     ESTUDO DE PERSONAGENS','w-tw-24',428,14,'b0c3c5'));
 run(ff,['-loglevel','error','-y','-framerate','20','-i',path+'%03d.webp','-frames:v',String(log.length),'-vf',filter.join(','),'-c:v','libx264','-preset','fast','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart',out+mode+'.mp4']);
 console.log(mode,log.length);
}

