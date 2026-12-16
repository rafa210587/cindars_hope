// Ensaio linear por compassos. A vida do chefe é simulada para a escuta.
const {scores,render,R,ff}=require('./arranjos.cjs')
const fs=require('fs'),cp=require('child_process')
const {paisagem}=require('./paisagem.cjs')
const nomes=JSON.parse(fs.readFileSync('guia.js','utf8').split('=')[1])
const casa=['0-245-4-','2--10---','4-567-5-','4---2---','3-245-2-','1--02-4-','5-421-1-','0-------']
function melodia(n,b,tipo,v){
 const frase=casa[b%8]
 for(let j=0;j<8;j++){
  if(frase[j]==='-')continue
  let span=1
  while(frase[j+span]==='-')span++
  n(tipo,b*4+j/2,+frase[j],span*.46,v*(j?.83:1),.07)
 }
}
function diretor(index,p,count,phase){
 const [,,,bpm,B,,,roots,hook,voice]=scores[index]
 const boss=index>=17,night=index===16,home=index<8,city=index>=4&&home
 const aurora=index===30&&phase===2&&p===count-1
 const variation=p%5
 return {aurora,vozes:n=>(k,t,d,l,v,pan=0,shift=0)=>{
  const bar=Math.floor(t/B),i=bar%8
  if(aurora)return
  if(home){
   if(p>0&&p<count-1){
    const solo=(bar+2*p)%8
    if(variation===1&&solo>=4&&['drum','hat','wood','choir'].includes(k))return
    if(variation===2&&bar<8&&['drum','hat','bass'].includes(k))return
    if(variation===3&&bar>=8&&['reed','flute'].includes(k))k='felt'
    if(variation===4&&solo<4&&['flute','reed','felt'].includes(k)&&d>=0)k='harp'
    if(variation===0&&solo<4&&k==='harp')return
    if(city&&p===1&&bar>=6&&bar<10)return
    if(!city&&p===1&&bar>=12)return
    if(index%4===1&&p>=4&&bar%4===2&&['reed','flute'].includes(k)&&t%B>=1)return
   }
  }else if(night){
   if(phase===0&&(['drum','wood'].includes(k)||bar%2===1&&k==='harp'))return
   if(phase===1&&k==='drum')v*=.68
   if(phase===2&&bar>=14&&p===count-1)return
  }else if(boss){
   if(phase===0&&['hat','snare'].includes(k))return
   if(phase===0&&k==='drum')v*=.66
   if(phase===0&&k==='brass'&&d<0)return
   if(phase===2&&k==='choir')v*=.6
  }else if(p>0&&p<count-1){
   if((bar+index+p)%8===3&&k!=='choir')return
   if(p===1&&bar===7)return
  }
  n(k,t,d,l,v,pan,shift)
 },camadas:n=>{
  for(let b=0;b<16;b++){
   const T=b*B,i=b%8,d=+roots[i],r=d>3?d-7:d
   const put=(k,t,x,l,v,pan=0)=>n(k,T+t,x,l,v,pan)
   if(aurora){
    const root=[0,3,-2,2,3,-3,-3,0][i]
    melodia(n,b,'felt',.345)
    if(b>=4)melodia(n,b,'flute',.152)
    put('bass',0,root-14,3.8,.3)
    for(const j of [0,2,4])put('bow',.025*j,root+j-7,3.9,b>=8?.116:.067,(j-2)*.21)
    if(b>=8&&b<15){
     put('choir',0,root+2,3.75,.087,-.19)
     put('brass',0,root-3,1.55,.111,-.28)
     for(let j=0;j<8;j++)put('harp',j*.5,root+[0,4,7,9][j%4]-7,.65,.133,.39)
    }
    if(b<15){
     put('drum',0,0,.6,.45)
     put('drum',2,0,.6,.36)
     if(b>=8)put('snare',3,0,.27,.25)
    }else put('drum',0,0,.44,.51)
   }else if(home){
    if(p===0||p===count-1||index%4===3||p===1&&(city?b>=6&&b<10:b>=12))continue
    if(index%4===2){
     if((b+p)%4===1)put('felt',B-.74,2,.7,.054,.38)
     continue
    }
    if((b+p)%3===0||p>=4&&b%4===2){
     const a=[r+4,r+2,r+1,r+2]
     if(p%2)a.reverse()
     for(let j=0;j<4;j++)put(p%2?'harp':'felt',B-2+j*.5,a[j],.47,.106-j*.009,.37)
    }
    if(variation===3&&b%2===1)put('bow',.06,r-3,B*.84,.072,-.31)
   }else if(night){
    if(b>=14&&p===count-1)continue
    const step=[B,2,1][phase]
    for(let j=0;j<B;j+=step){
     put('drum',j,0,.38,.24)
     put('drum',j+.29,0,.23,.115)
    }
    if(phase===2){
     for(let j=0;j<8;j++)put('bow',j*.5,r+(j%2?-3:-7),.27,.124,-.27)
     if(i%2===0)put('bell',.5,1,1,.068,.45)
    }
   }else if(boss){
    if(index===28&&i===3||phase===0)continue
    const root=[2,4,5].includes(p%6)&&p!==count-1?+[5,0,3,1,6,1,4,0][i]:d
    const low=root>3?root-7:root
    const accent=(b+index)%B
    put('bow',0,low-3,B*.92,.115,-.26)
    put('drum',accent+.5,0,.29,.24)
    if(i===7||phase===2)for(let j=0;j<4;j++)put('snare',B-1+j*.25,0,.14,.066+j*.037,.22)
    if(phase===2){
     for(let j=0;j<2*B;j++){
      put('harp',j/2,low+[0,4,7,9][(index+j)%4]-7,.42,.147,.42)
      if(j%2===0)put('brass',j/2,low-7,.29,.122,-.24)
     }
     put(voice,B-.75,+hook[(i+2)%8],.55,.145,.29)
     if(i%2===0)put('choir',0,low+2,B*.84,.104,.15)
    }
   }
  }
 }}
}
function mix(index){
 const t=nomes[index],score=scores[index],B=score[4],seconds=t.seconds
 if(index===3||index===7)return fs.copyFileSync(t.long,'escuta/'+t.long.split('/')[1])
 const parts=index===16?6:Math.round(t.VaalaraSamples/t.SelecaoSamples)
 const cuts=[0,Math.round(parts*.32),Math.round(parts*.69),parts]
 const chunks=[]
 for(let p=0;p<parts;p++){
  const phase=p<cuts[1]?0:p<cuts[2]?1:2
  const dir=diretor(index,p,parts,phase)
  const buf=render(score,index,p,parts,dir)
  const gain=index>=16?[.78,.91,1][phase]:1
  for(let j=0;j<buf.length;j+=2){
   const edge=Math.min(1,j/(R*.04),(buf.length-j)/(R*(p===parts-1?4.2:.08)))
   buf.writeInt16LE(Math.round(buf.readInt16LE(j)*gain*edge),j)
  }
  chunks.push(buf)
 }
 if(index===30){
  chunks.push(Buffer.alloc(R*4*3))
  const piano=render(scores[0],0,0,2,{vozes:()=>()=>{},camadas:n=>{
   for(let b=0;b<8;b++)melodia(n,b,'felt',b===7?.17:.21)
   n('felt',28,-7,3,.081,-.17)
  }}).subarray(0,Math.round(24.5*R)*4)
  for(let j=0;j<piano.length;j+=2)piano.writeInt16LE(Math.round(piano.readInt16LE(j)*.39*Math.min(1,(piano.length-j)/(R*6))),j)
  chunks.push(piano)
 }
 const pcm=Buffer.concat(chunks)
 if(index<17)paisagem(pcm,R,index,seconds)
 const file=t.long.split('/')[1]
 cp.execFileSync(ff,['-loglevel','error','-y','-f','s16le','-ar',String(R),'-ac','2','-i','pipe:0','-b:a','192k','-metadata','title='+t.title,'-metadata','album=Vaalara • Ensaio','escuta/'+file],{input:pcm,windowsHide:true})
 console.log(file)
}
if(process.argv.length>2)process.argv.slice(2).forEach(i=>mix(+i))
else for(let i=0;i<4;i++)cp.spawn(process.execPath,[__filename,...scores.map((_,j)=>30-j).filter(j=>j%4===i).map(String)],{stdio:'inherit',windowsHide:true}).on('exit',c=>{if(c)process.exitCode=1})
