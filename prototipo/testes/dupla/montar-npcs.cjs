const fs=require('node:fs'),{execFileSync:run}=require('node:child_process'),assert=require('node:assert/strict');
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(x=>x.endsWith('.exe'));
const out='prototipo/evidencia/dupla/';
const label=(txt,x,color)=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+txt+"':x="+x+"-tw/2:y=19:fontsize=25:fontcolor=0x"+color;
const vf="scale=1240:640:flags=neighbor,pad=1240:706:0:66:color=0x151c22,"+label('Antes',310,'e8e6dd')+','+label('Depois',930,'ffcc78');
const args=['-c:v','libx264','-preset','fast','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart'];
const estilo=process.argv.includes('--estilo');
for(const mode of process.argv.slice(2).filter(m=>m!=='--estilo')){
 if(mode==='gurd'){
   run(ff,['-v','error','-y','-i',out+'gurd-pre-giro.mp4','-i',out+'luta.mp4','-filter_complex','[0:v]crop=620:600:620:66[a];[1:v]crop=310:300:624:76,scale=620:600:flags=neighbor[b];[a][b]hstack,pad=1240:666:0:66:color=0x151c22,'+label('Antes',310,'e8e6dd')+','+label('Depois',930,'ffcc78'),...args,out+'gurd-maos.mp4']);continue;
 }
 const folder='Library/EstilosGurd/'+(estilo?'estilo-':'npcs-')+mode+'/',log=JSON.parse(fs.readFileSync(folder+'log.json'));
 const len={andar:20,trabalho:32,luta:68,guarda:12}[mode];
 assert.equal(log.length,8*len);
 log.forEach((r,i)=>{
   assert.equal(r[3],['down','downright','right','upright','up','upleft','left','downleft'][Math.floor(i/len)]);
   if(mode==='andar')assert(r[7]&&r[3]===r[6]&&r[5]>(log[i-1]?.[5]??0));
   for(const j of [0,2]){
     const a=r[4][j],b=r[4][j+1];
     assert.equal(b[4],j?'weapon_hammer_bromecian':'weapon_bow_steel');
     assert.deepEqual(a.slice(0,5),b.slice(0,5));
     assert(b[7].every(Number.isFinite));
     for(const k of [0,1])assert.deepEqual(a[6][k][1],b[6][k][1]);
     if(mode==='luta')assert.equal(b[0],j?(i%len<24?'light':'heavy'):(i%len<16?'aim':'shot'));
   }
 });
 for(const [actor,x] of [['sael',4],['brumdar',624]]){
   run(ff,['-v','error','-y','-framerate',mode==='luta'?'30':'20','-i',folder+'%03d.webp','-frames:v',String(log.length),'-vf','crop=620:320:'+x+':4,'+vf,...args,out+(estilo?'novo-':'')+actor+'-'+mode+'.mp4']);
 }
 console.log(mode,log.length);
}
