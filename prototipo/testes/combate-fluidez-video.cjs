'use strict';
// Monta os quadros do compositor pelo timestamp original. Não acelerar intervalos sem ataque.
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const G=require('../grimorio');
const take=process.argv[2]||'partida';
const raw=['expedicao','galerias','poderes','escolas'].includes(take);
if(!/^[a-z0-9-]+$/.test(take))throw Error('rodada inválida');
const dir=path.resolve(__dirname,'../../Library/FilmeVaalara/combos-'+take);
const out=path.resolve(__dirname,'../evidencia/combate-fluidez-'+take+'.mp4');
const {frames,events,epoch,errors}=require(dir+'/take.json'),data=require(dir+'/fluidez.json');
const bin=path.resolve(__dirname,'../../Library/revisao-codecs/imageio_ffmpeg/binaries');
const ff=process.env.FFMPEG||(fs.existsSync(bin)?path.join(bin,fs.readdirSync(bin).find(f=>f.endsWith('.exe'))):'ffmpeg');
const scenes=events.filter(e=>e[1]==='scene'),start=data.frames[0][0]+35;
const end=Math.min(frames.at(-1)[1]-epoch,data.frames.at(-1)[0]);
const names={15:'Soldados orcs',25:'Arqueiros de espinhos',30:'Colosso Trava-Gelo',60:'Artífice de Gravedelver'};
let sub=`[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: ${['restantes','impactos','finais'].includes(take)?782:720}
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Title,Georgia,28,&H00CEEBFF,&H00000000,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,4,0,0,0,1
Style: Label,Segoe UI,22,&H00CFDACE,&H00000000,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,4,0,0,0,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
`;
function time(ms){const t=Math.max(0,Math.round((ms-start)/10));return '0:'+String(Math.floor(t/6000)).padStart(2,'0')+':'+String(Math.floor(t/100)%60).padStart(2,'0')+'.'+String(t%100).padStart(2,'0');}
function line(from,to,x,txt,style='Label'){
 sub+='Dialogue: 0,'+time(from)+','+time(to)+','+style+',,0,0,0,,{\\pos('+x+',30)}'+txt+'\n';
}
const review=take==='restantes'||take==='impactos'||take==='finais';
if(review){
 const groups=['Corpo a corpo','Arco','Magia','Sobrevivência','Ofício'];
 for(const [i,[ms,name]] of data.frames.slice(0,-1).entries()){
  const d=Object.values(G.actions).find(d=>d.name===name);
  const until=data.frames[i+1][0];
  line(ms,until,34,String(i+1).padStart(2,'0')+' / '+(data.frames.length-1)+'    ·    '+groups[d.k]);
  line(ms,until,440,name,'Title');
  line(ms,until,1070,take==='finais'?'Patente  '+'I'.repeat(data.frames[i][3]):d.id);
 }
}
for(const [i,r] of data.results.entries()){
 if(raw)continue;
 const n=r.n,from=scenes[i][0],to=scenes[i+1]?.[0]||end;
 const rows=data.frames.filter(v=>v[1]===n),keys=[];
 if(take==='avanco'){
  const endBoss=rows.find(row=>row[6]===0)?.[0]??to;
  line(from,to,26,'ANDAR  '+String(n).padStart(2,'0'));
  line(from,endBoss,168,n===10?'Rainha dos ácaros  ·  '+r.boss+' PV':n===11?'Chegada ao 11º andar':'Rumo ao guardião','Title');
  if(endBoss<to)line(endBoss,to,168,'Vitória  ·  Saída liberada','Title');
  line(from,to,588,'Espada de aço   ·   Nv. '+r.level);
  line(from,to,865,'População   +70%');
  let count=-1;
  const changes=rows.filter(row=>{if(row[5]===count)return false;count=row[5];return true;});
  changes.forEach((row,j)=>line(row[0],changes[j+1]?.[0]??to,1095,'Abates   '+row[5]));
  continue;
 }
 for(const row of rows)for(const [kind,art,step,,,perfect] of row[7]){
  const text=kind==='dodge'?'Esquiva':perfect?'Esquiva perfeita':kind==='grim'?G.actions[art]?.name:
    kind==='heavy'?(step===3?'X   X   Q    /    Finalização':'Q    /    Pesado'):kind==='light'?(step===2?'X   X    /    Segundo golpe':'X    /    Leve'):null;
  if(text)keys.push([row[0],text]);
 }
 for(const [t,k] of r.cmds)if(k==='G')keys.push([rows.find(x=>x[2]>=t)?.[0]||to,'G    /    Recuperar fôlego']);
 keys.sort((a,b)=>a[0]-b[0]);
 line(from,to,25,'{\\c&H83C7F5&}0'+(i+1)+'   /   0'+data.results.length);
 line(from,to,141,names[n],'Title');
 line(from,to,535,(r.weapon.includes('bow')?'Arco':'Espada')+' de aço    ·    Nv. '+r.level);
 keys.forEach(([t,k],j)=>line(t,Math.min(to,t+1200,keys[j+1]?.[0]??to),900,'{\\c&HCEEFA5&}'+k));
 console.log(n,((Math.max(start,from)-start)/1000).toFixed(2),keys.length);
}
fs.writeFileSync(dir+'/faixa.ass',sub);
const fps=30,secs=(end-start)/1000;
const proc=spawn(ff,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-ss',(start/1000).toFixed(3),'-i','som.webm','-t',secs.toFixed(3),'-vf',raw?'null':review?'crop=544:306:426:167,scale=1280:720:flags=neighbor,pad=1280:782:0:62:color=0x182126,ass=faixa.ass':'drawbox=x=0:y=0:w=iw:h=61:color=0x101D1D:t=fill,drawbox=x=0:y=59:w=iw:h=2:color=0x735737:t=fill,ass=faixa.ass','-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-af','apad,afade=t=out:st='+(secs-.3)+':d=0.3','-c:a','aac','-b:a','160k','-movflags','+faststart',out],{cwd:dir,windowsHide:true,stdio:['pipe','ignore','inherit']});
proc.on('exit',code=>{console.log('MP4',code,secs,'s',errors);process.exitCode=code||0;});
let i=0,j=0;
function feed(){
 while(i<Math.round(secs*fps)){
  const t=epoch+start+1000*i++/fps;
  while(j+1<frames.length&&frames[j+1][1]<=t)j++;
  if(!proc.stdin.write(fs.readFileSync(dir+'/'+frames[j][0])))return proc.stdin.once('drain',feed);
 }
 proc.stdin.end();
}
feed();
