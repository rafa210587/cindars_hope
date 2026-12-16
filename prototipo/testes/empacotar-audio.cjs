/* Empacota a escuta aprovada em arquivos locais. Executar da raiz com Node e FFmpeg. */
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const root=path.resolve(__dirname,'../..'),out=path.join(root,'prototipo/audio')
const {render,ff,R}=require(path.join(root,'trilha-vaalara/arranjos.cjs'))
const ffmpeg=process.env.FFMPEG||(fs.existsSync(ff)?ff:'ffmpeg')
const {faixas}=require('node:vm').runInNewContext(fs.readFileSync('escuta/lista.js','utf8')+';({faixas})')
fs.mkdirSync(out,{recursive:true})
function encode(name,args,input){
 cp.execFileSync(ffmpeg,['-v','error','-y',...args,'-map_metadata','-1','-b:a','144k','-metadata','title='+name,path.join(out,name+'.mp3')],{input,windowsHide:true})
}
const arq=['Caverna','O céu guardado','arquivo',63,3,62,'m','05231440','42065102','bell']
encode('arquivo',['-f','s16le','-ar',String(R),'-ac','2','-i','pipe:0','-af','afade=t=in:d=0.3,afade=t=out:st=90:d=1.4'],Buffer.concat([render(arq,12,0,3),render(arq,12,1,3)]))
for(const [i,t] of faixas.entries()){
 const src='escuta/'+t.file
 if(i<16){fs.copyFileSync(src,path.join(out,t.id+'.mp3'));continue}
 const cuts=t.cuts.slice(0,3)
 if(t.id==='boss_ithryndor')cuts.push(216)
 for(const [j,start] of cuts.entries()){
  const length=(cuts[j+1]??t.duration)-start
  encode(j===3?'vitoria':t.id+'-'+j,['-ss',String(start),'-i',src,'-t',String(length),'-af','afade=t=in:d=0.025,afade=t=out:st='+Math.max(0,length-.12)+':d=0.12'])
 }
}
