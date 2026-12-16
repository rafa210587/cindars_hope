const estacoes=require('./estacoes.cjs')
const fs=require('fs'),cp=require('child_process'),path=require('path')
process.chdir(__dirname)
const ff=path.resolve('../Library/revisao-codecs/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe')
const scores=[]
for(let city=0;city<2;city++)for(let s=0;s<4;s++){
 const season=['Primavera','Verão','Outono','Inverno'][s]
 scores.push([city?'Cidade':'Fazenda',(city?'A feira dos sinos':'Orvalho na varanda')+' · '+season,
 (city?'town':'farm')+s,estacoes.tempos[city*4+s],city?3:4,city?67:62,'M',city?'03514034':'03523440',city?'02454210':'02452140',['flute','reed','wood','bell'][s]])
}
// grupo, título, chave, bpm, pulsos, tônica MIDI, modo, baixos, frase, timbre
for(const [name,id,...p] of [
['Gotas de cobre','stone_cavern',68,4,62,'d','00530360','04156210','wood'],
['Jardim sem sol','forest',89,3,64,'d','03056340','25407542','flute'],
['Lago suspenso','ice',72,5,60,'L','01250410','74231046','bell'],
['Fornalha viva','fire',106,4,57,'p','01051061','01045231','reed'],
['O nome na pedra','ruins',78,3,62,'h','05341054','64210467','harp'],
['Abaixo do eco','abyss',59,4,59,'p','00561010','41062510','choir'],
['Pulso partido','core',98,5,60,'h','04015314','06104321','wood'],
['O último limiar','final',76,4,62,'m','03562054','02452160','choir']
])scores.push(['Caverna',name,'biome_'+id,...p])
scores.push(['Noite','Algo entre as cercas','night',114,4,62,'p','00105014','02104160','harp'])
for(const [id,title,...p] of [
['enemy_meteor_ooze_king','Coroa em queda',136,4,60,'d','03650341','07420542','wood'],
['enemy_cave_mite_queen','Mil patas',162,3,64,'p','01036101','01047121','harp'],
['enemy_fungal_patriarch','Valsa dos esporos',128,3,57,'h','05341254','24675420','reed'],
['enemy_rimelock_colossus','O peso do inverno',110,4,59,'m','05036541','74015210','bell'],
['enemy_cindershard_wyrm','Rastro de brasa',158,4,62,'p','01603051','01457140','brass'],
['enemy_gravedelver_artificer_lord','Engrenagens de osso',148,5,60,'h','04105414','04264130','wood'],
['enemy_abyssal_gatekeeper','Tributo ao abismo',122,5,58,'p','00160651','51040161','choir'],
['enemy_void_herald','A boca do vazio',144,4,61,'m','05621054','62017421','reed'],
['enemy_draconic_guardian','Escamas de bronze',152,3,55,'d','06350364','04765424','brass'],
['enemy_draconic_elder','Céu ancestral',132,4,60,'h','03541654','76424670','choir'],
['boss_vel_karaum','O arco de Vel-Karaum',154,5,59,'p','01043651','04015741','brass'],
['boss_archivist_of_silence','Páginas arrancadas',126,4,64,'h','05403154','64071246','bell'],
['boss_cindrathel','Lembrança quebrada',150,3,62,'m','03526434','02451260','flute'],
['boss_ithryndor','A aurora soterrada',160,4,62,'h','03560354','02457467','brass']
])scores.push(['Chefes',title,id,...p])
const R=32000,TAU=Math.PI*2,sin=Math.sin,exp=Math.exp
const modes={M:[0,2,4,5,7,9,11],L:[0,2,4,6,7,9,11],m:[0,2,3,5,7,8,10],d:[0,2,3,5,7,9,10],p:[0,1,3,5,7,8,10],h:[0,2,3,5,7,8,11]}
let seed=721
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const catalog=[],clips=[],comparison=[]
function render([group,title,id,bpm,B,key,mode,roots,hook,voice],index){
 const boss=index>=17,night=index===16,cave=index>=8&&!boss&&!night,city=index>=4&&index<8,home=index<8,s=index%4
 const beat=60/bpm,N=Math.round(16*B*beat*R),a=new Float32Array(N),b=new Float32Array(N)
 if(home&&s>=2)mode='m'
 function pitch(d){return key+12*Math.floor(d/7)+modes[mode][(d%7+7)%7]}
 function note(kind,start,d,dur,vol,pan=0,shift=0){
 const freq=440*2**((pitch(d)+shift-69)/12),w=TAU*freq,at=Math.round(start*beat*R),len=dur*beat
 const [attack,decay,tail]=({felt:[.009,1.8,.86],bow:[.17,.33,.31],bell:[.004,1.6,1],wood:[.003,6,.18],harp:[.004,3.6,.5],bass:[.009,1.4,.12],choir:[.26,.16,.45],flute:[.058,.42,.12],reed:[.038,.7,.1],brass:[.025,.65,.12],drum:[.002,10,.16],snare:[.001,21,.08],hat:[.001,48,.04]})[kind]
 let prev=0
 for(let i=0;i<(len+tail)*R;i++){
 let t=i/R,x=w*t,v=0
 switch(kind){
 case 'felt':v=.65*sin(x)+.35*sin(1.002*x)+.29*sin(2.001*x)*exp(-1.4*t)+.14*sin(3.004*x)*exp(-3*t);break
 case 'bow':x+=.046*sin(29*t);v=sin(x)+.37*sin(2*x)+.24*sin(3*x)+.15*sin(4*x);break
 case 'bell':v=sin(x)+.4*sin(2.007*x)+.25*sin(4.18*x)*exp(-3*t);break
 case 'wood':v=sin(x)+.45*sin(3.01*x)*exp(-14*t)+.21*sin(5*x);break
 case 'harp':v=sin(x)+.42*sin(2*x)+.32*sin(3*x)*exp(-5*t)+.13*sin(4*x);break
 case 'bass':v=sin(x)+.38*sin(2*x)+.18*sin(3*x);break
 case 'choir':v=.55*(sin(.995*x)+sin(1.005*x))+.34*sin(2*x)+.19*sin(3.007*x);break
 case 'flute':x+=.038*sin(32*t);v=sin(x)+.17*sin(2*x)+.08*sin(3*x);break
 case 'reed':x+=.027*sin(35*t);v=sin(x)+.45*sin(3*x)+.18*sin(5*x)+.12*sin(2*x);break
 case 'brass':v=sin(x)+.64*sin(2*x)+.43*sin(3*x)+.27*sin(4*x)+.16*sin(5*x);break
 case 'drum':v=sin(335*t+15*(1-exp(-42*t)))+.3*sin(670*t);break
 default:let r=rand()-.5;v=kind==='hat'?r-prev:r+.36*sin(1200*t);prev=r
 }
 v*=vol*Math.min(1,t/attack)*exp(-decay*t)*Math.min(1,(len+tail-t)/tail)**2
 const j=(at+i)%N;a[j]+=v*(1-pan);b[j]+=v*(1+pan)
 }
 }
 if(home)estacoes.tocar(note,index,0,2)
 else for(let bar=0;bar<16;bar++){
 const i=bar%8,T=bar*B,r=+roots[i],second=bar>=8,off=r>3?r-7:r
 const play=(k,t,d,l,v,p)=>note(k,T+t,d,l,v,p)
 const chord=[off,off+2,off+4,off+6]
 const hush=id==='boss_archivist_of_silence'&&i===3
 if(hush){play('bell',0,6,2,.23);continue}
 for(let j=0;j<3;j++)play('choir',0,chord[j]-7,B-.1,cave?.107:home?.053:.073,(j-1)*.4)
 play('bass',0,off-14,B*.77,boss?.39:.26)
 if(cave){
 const count=[2,5,3,8,3,1,7,2][iC(index)]
 for(let j=0;j<count;j++)play(index===10?'bell':index===11?'wood':'harp',j*B/count,chord[(j*3+bar)%4]-7,1.4,.12,j%2?.48:-.48)
 if(i!==3&&i!==7){
 play(voice,i%2?B*.25:0,+hook[i],B*.61,.222,.14)
 if(i%2===0||second)play(voice,B*.67,+hook[(i+1)%8]-(second?2:0),B*.29,.163,-.23)
 }
 if([11,14].includes(index))for(let j=0;j<B;j+=1.5)play('drum',j,0,.33,.23)
 }else{
 const pattern=['10010010','101011','100101','10001010','10110101','1010010110','1001010010','10100110','110101','10010011','1011010010','10001001','101101','11010111'][index-17]||'10010000'
 for(let j=0;j<B*2;j++){
 const accent=pattern[j]==='1'
 if(accent)play('drum',j/2,0,.3,night?.31:.48)
 if(j===Math.floor(B/2)*2&&!night)play('snare',j/2,0,.2,.27,.17)
 if(j%2&&!night)play('hat',j/2,0,.09,.105,-.34)
 const z=(j+(index%3)*bar)%4
 if(!night||j%3===0)play(night?'wood':index%2?'harp':'reed',j/2,accent?off-7:chord[z]-7,.32,accent?.19:.104,-.24)
 if(accent&&j)play('bass',j/2,off-14,.36,.23)
 }
 let h=+hook[i],next=+hook[(i+1)%8]
 play(voice,0,h,B*.43,.245,.12)
 if(!night||i%2)play(voice,B*.5,next,B*.38,.216,.12)
 if(second||i%2===0)play(voice,B-.5,+hook[(i+3)%8],.41,.18,.12)
 if(second&&!night)play('brass',0,h-7,B*.72,.125,-.21)
 }
 }
 function iC(n){return n-8}
 for(const [delay,g] of home&&s===3?[[.067,.17],[.113,.12],[.187,.105],[.319,.09],[.49,.07],[.793,.06]]:[[.041,.13],[.073,.12],[beat*.75,cave?.32:home?[.14,.08,.15,.28][s]:.17],[beat*1.5,.09]]){
 const k=Math.round(delay*R),l=a.slice(),r=b.slice()
 for(let j=0;j<N;j++){a[j]+=g*r[(j+N-k)%N];b[j]+=g*l[(j+N-k)%N]}
 }
 let sum=0
 for(let j=0;j<N;j++)sum+=a[j]**2+b[j]**2
 const gain=(boss?.177:night?.155:home?[.128,.144,.117,.057][s]:.132)/Math.sqrt(sum/(2*N)),pcm=Buffer.alloc(N*4)
 for(let j=0;j<N;j++)for(let c=0;c<2;c++)pcm.writeInt16LE(Math.round(29600*Math.tanh((c?b:a)[j]*gain)),4*j+2*c)
 if(home&&s===3){
  const excerpt=()=>{
   const sample=Buffer.from(pcm.subarray(0,4*R*16))
   for(let j=0;j<sample.length;j+=2){
    sample.writeInt16LE(Math.round(sample.readInt16LE(j)*Math.min(1,j/(R*.12),(sample.length-j)/(R*2))),j)
   }
   comparison.push(sample)
  }
  excerpt()
  require('./vento.cjs')(pcm,R,city)
  excerpt()
 }
 const file=String(index+1).padStart(2,'0')+'-'+id+'.ogg'
 encode(pcm,['-c:a','libvorbis','-q:a','5','-metadata','title='+title,file])
 catalog.push({group,title,id,bpm,file,seconds:N/R})
 if([0,3,5,8,10,16,20,30].includes(index)){
 const clip=pcm.subarray(0,4*Math.round(R*B*beat*(boss?6:city?5:3)))
 for(let j=0;j<clip.length;j+=2)clip.writeInt16LE(clip.readInt16LE(j)*Math.min(1,j/(R*.22),(clip.length-j)/(R*2.6)),j)
 clips.push(clip)
 }
 console.log(file)
}
function encode(input,args){
 cp.execFileSync(ff,['-loglevel','error','-y','-f','s16le','-ar',String(R),'-ac','2','-i','pipe:0',...args],{input,windowsHide:true})
}
if(process.env.WINTER_ONLY){
 for(const i of [3,7])render(scores[i],i)
 encode(Buffer.concat(comparison),['-b:a','192k','Inverno-Comparacao.mp3'])
 process.exit(0)
}
if(process.env.SEASONS_ONLY){
 scores.slice(0,8).forEach(render)
 const old=JSON.parse(fs.readFileSync('faixas.js','utf8').split('=')[1])
 catalog.push(...old.slice(8))
}else scores.forEach(render)
if(!process.env.SEASONS_ONLY)encode(Buffer.concat(clips),['-b:a','192k','Previa.mp3'])
fs.writeFileSync('faixas.js','const faixas='+JSON.stringify(catalog,null,2))
