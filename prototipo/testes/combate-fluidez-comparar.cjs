'use strict';
// node prototipo/testes/combate-fluidez-comparar.cjs [refino|reteste]
// O reteste é apenas uma prévia técnica em Library. A exportação final usa refino.
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const nome=process.argv[2]||'refino';
if(!['refino','reteste'].includes(nome))throw Error('Use refino ou reteste.');
const root=path.resolve(__dirname,'../../Library/FilmeVaalara'),dir=path.join(root,'combos-'+nome);
const out=nome==='reteste'?path.join(root,'comparacao-previa.mp4'):path.resolve(__dirname,'../evidencia/combate-fluidez-comparacao.mp4');
const bin=path.join(root,'../revisao-codecs/imageio_ffmpeg/binaries');
const ff=process.env.FFMPEG||(fs.existsSync(bin)?path.join(bin,fs.readdirSync(bin).find(f=>f.endsWith('.exe'))):'ffmpeg');
const nomes={15:'Soldados orcs',25:'Arqueiros de espinhos',30:'Colosso Trava-Gelo',60:'Artífice de Gravedelver'};
const fps=30;
function ler(id){
  const pasta=path.join(root,'combos-'+id),take=require(pasta+'/take.json'),data=require(pasta+'/fluidez.json');
  const cenas=take.events.filter(e=>e[1]==='scene');
  if(take.errors.length)console.warn(id,take.errors);
  const lutas=data.results.map((r,i)=>{
    if(cenas[i]?.[2]!==r.n||!nomes[r.n])throw Error('Cena desconhecida em '+id);
    const rows=data.frames.filter(row=>row[1]===r.n);
    const cena=cenas[i][0];
    const primeiroQuadro=take.frames.find(f=>f[1]>=take.epoch+rows[0][0]);
    const start=Math.max(rows[0][0]+35,primeiroQuadro[1]-take.epoch);
    const end=Math.min(cenas[i+1]?.[0]??Infinity,rows.at(-1)[0],take.frames.at(-1)[1]-take.epoch);
    return {...r,rows,cena,start,end};
  });
  return {pasta,lutas,frames:take.frames,epoch:take.epoch,cursor:0};
}
const lados=[ler('partida'),ler(nome)];
if(lados.some(l=>l.lutas.length!==4))throw Error('Esperados quatro encontros.');
let ass=`[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 736
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Titulo,Georgia,34,&H00CEEBFF,&H00000000,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1
Style: Dado,Segoe UI,29,&H00EEE8D7,&H00000000,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,4,0,0,0,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
`;
function tempo(frame){
  const t=Math.round(frame*100/fps);
  return '0:'+String(Math.floor(t/6000)).padStart(2,'0')+':'+String(Math.floor(t/100)%60).padStart(2,'0')+'.'+String(t%100).padStart(2,'0');
}
function texto(a,b,x,y,s,cor,style='Dado'){
  ass+='Dialogue: 0,'+tempo(a)+','+tempo(b)+','+style+',,0,0,0,,{\\pos('+x+','+y+')'+(cor?'\\c&H'+cor+'&':'')+'}'+s+'\n';
}
const arquivos=[],som=[];
for(let i=0;i<4;i++){
  const [antes,depois]=lados.map(l=>l.lutas[i]);
  if(antes.n!==depois.n||antes.weapon!==depois.weapon||antes.level!==depois.level)throw Error('Confrontos incompatíveis');
  // Mesmo deslocamento desde a abertura da cena, já com a sala visível nos dois lados.
  const espera=Math.max(antes.start-antes.cena,depois.start-depois.cena);
  for(const luta of [antes,depois])luta.start=luta.cena+espera;
  // Usa só o intervalo comum para manter os dois lados correndo no mesmo ritmo.
  const qtd=Math.floor(Math.min(antes.end-antes.start,depois.end-depois.start)*fps/1000);
  if(qtd<fps)throw Error('Encontro curto demais');
  const a=arquivos.length/2,b=a+qtd;
  console.log('Andar',antes.n,'início',tempo(a),'duração',tempo(qtd));
  texto(a,b,34,34,'ANTES','83C7F5');
  texto(a,b,1720,34,nome==='reteste'?'RETESTE':'DEPOIS','C3EE97');
  texto(a,b,960,34,'Andar '+antes.n+'    ·    '+nomes[antes.n],null,'Titulo');
  texto(a,b,35,702,(antes.weapon.includes('bow')?'Arco':'Espada')+'    ·    Nv. '+antes.level);
  texto(a,b,1605,702,'1×    ·    Áudio à direita');
  const dur=qtd/fps;
  som.push('[1:a]atrim=start='+depois.start/1000+':duration='+dur+',asetpts=PTS-STARTPTS,apad,atrim=duration='+dur+',afade=t=in:d=0.025,afade=t=out:st='+(dur-.06)+':d=0.06[a'+i+']');
  const row=[0,0];
  for(let k=0;k<qtd;k++)for(const [j,lado] of lados.entries()){
    const luta=lado.lutas[i],ms=luta.start+k*1000/fps;
    while(lado.frames[lado.cursor+1]?.[1]<=lado.epoch+ms)lado.cursor++;
    arquivos.push(path.join(lado.pasta,lado.frames[lado.cursor][0]));
    if(k%3===0){
      while(luta.rows[row[j]+1]?.[0]<=ms)row[j]++;
      const [,,,pv,vigor]=luta.rows[row[j]];
      const x=j?1040:548;
      texto(a+k,Math.min(b,a+k+3),x,702,'Vida   '+pv,'A5A7FF');
      texto(a+k,Math.min(b,a+k+3),x+170,702,'Vigor   '+vigor,'A4E2B2');
    }
  }
}
fs.writeFileSync(path.join(dir,'comparacao.ass'),ass);
// Um único pipe com JPEGs alternados evita arquivos intermediários e preserva os tempos de captura.
const filtros=['[0:v]crop=704:440:288:146,split=2[l][r]',
  "[l]select='not(mod(n,2))',setpts=N/(30*TB)[esq]",
  "[r]select='mod(n,2)',setpts=N/(30*TB)[dir]",
  '[esq][dir]hstack=shortest=1,scale=1920:600:flags=lanczos,pad=1920:736:0:68:0x101D1D,drawbox=x=958:y=68:w=4:h=600:color=0x101D1D:t=fill,ass=comparacao.ass[v]',
  ...som,'[a0][a1][a2][a3]concat=n=4:v=0:a=1[a]'];
const proc=spawn(ff,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','pipe:0','-i','som.webm',
  '-filter_complex',filtros.join(';'),'-map','[v]','-map','[a]','-r','30','-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',out],
  {cwd:dir,windowsHide:true,stdio:['pipe','ignore','inherit']});
proc.on('close',code=>{if(code!==0)process.exitCode=1;else console.log(out,tempo(arquivos.length/2));});
proc.stdin.on('error',e=>{if(e.code!=='EPIPE')throw e;});
let p=0;
function enviar(){
  while(p<arquivos.length)if(!proc.stdin.write(fs.readFileSync(arquivos[p++])))return proc.stdin.once('drain',enviar);
  proc.stdin.end();
}
enviar();
