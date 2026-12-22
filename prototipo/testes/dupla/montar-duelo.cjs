'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',out='prototipo/evidencia/dupla/';
const ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
const names=['L','NE','N','NO','O','SO','S','SE'];
const dirs=['right','upright','up','upleft','left','downleft','down','downright'];
const text=(s,x,y,color='e9efe9',size=25)=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+s+"':fontsize="+size+":fontcolor=0x"+color+":x="+x+"-tw/2:y="+y;
const csv=['ator,cenario,arma,golpe,rumo,pvAntes,pvDepois,programadoMs,danoMs,primeiraSobreposicaoMs,contatoNoDano,contato40ms,distanciaCentroFioOuPontaPx,pose,rig,atlas'];
for(const [mode,name,folder] of [['livre','Protagonista','livre/'],['controle','Protagonista',''],['gurd','Gurd','npc_gurd-livre/'],['brumdar','Brumdar','npc_brumdar-livre/']]){
 const free=mode!=='controle',ally=mode==='gurd'||mode==='brumdar';
 const root='Library/hitboxes/'+folder,data=JSON.parse(fs.readFileSync(root+'duelo.json'));

 assert.equal(data.length,32);
 const args=['-y','-v','error'],filters=[];
 for(const [j,q] of data.entries()){
   const r=q.frames.find(f=>f.ms===q.damageMs),heavy=j%16>=8,axe=j<16;
   assert.equal(q.dir,dirs[j%8]);assert.equal(q.action,heavy?'heavy':'light');
   assert.equal(q.id,axe?'weapon_axe_steel':'weapon_sword_blackstone');
   assert(r&&r.hp<q.hp&&q.damageMs>=q.delay*1000-.001&&q.damageMs<q.delay*1000+10.001);
   assert(q.frames.filter(f=>f.ms<q.damageMs).every(f=>f.hp===q.hp));
   assert.equal(q.frames.filter(f=>Number.isInteger(f.i)).length,48);
   assert.equal(q.actor,ally?'npc_'+mode:'hero');
   assert.equal(q.hp,free?q.nativeHp:200);
   assert.equal(r.frame,heavy?29:13,'Contato fora do quadro da galeria');
   const painted=q.frames.filter(f=>f.frame!=null);
   assert(painted.some(f=>f.frame<r.frame)&&painted.some(f=>f.frame>r.frame),'Ciclo incompleto');
   for(const f of painted){
     assert.equal(f.rig,q.actor);
     const has=file=>f.atlas.includes(file+'.png');
     assert(mode==='brumdar'?has('sael-brumdar'):
       has('rostos')&&has('membros')&&(ally?has('gurd')||has('corpos'):has('heroi')),
       JSON.stringify({mode,j,frame:f.frame,atlas:f.atlas}));
   }
   const shown=q.frames.find(f=>Number.isInteger(f.i)&&f.ms>=q.damageMs);
   assert(r.foe&&r.dir===q.dir&&r.contact&&shown.contact,JSON.stringify({mode,j,r,shown}));
   assert(q.frames.filter(f=>f.ms>=q.damageMs).every(f=>f.hp===r.hp),'Dano duplicado');
   const first=q.frames.find(f=>f.contact),near=q.frames.some(f=>f.contact&&Math.abs(f.ms-q.damageMs)<=40);
   csv.push([name,free?'livre':'controle',q.id,q.action,q.dir,q.hp,r.hp,Math.round(q.delay*1000),q.damageMs,first?.ms,r.contact??'indisponivel',near,r.gap,r.frame,r.rig,r.atlas.join('|')].join(','));
   const x=heavy?900:300,start=(j%8+(axe?0:8))*48,end=start+47,hit=start+Math.ceil(q.damageMs/40);
   const show=(label,a=start,b=end)=>filters.push(label+":enable='between(n,"+a+","+b+")'");
   if(!heavy)show(text(name+' articulado   ·   '+(axe?'Machado':'Espadão')+'   ·   '+names[j%8],600,19,'ffcc78',28));
   show(text((heavy?'Pesado':'Leve')+'   ·   '+q.hp+' PV',x,566),start,hit-1);
   show(text((heavy?'Pesado':'Leve')+'   ·   '+r.hp+' PV   ·   dano em '+q.damageMs+' ms',x,566,'ffcc78'),hit);
   show("drawbox=x="+(x-280)+":y=551:w=560:h=4:color=0xffac52:t=fill",hit,hit+2);
 }
 for(const n of [0,8,16,24])args.push('-framerate','1','-start_number',String(n),'-i',root+'duelo-%d.png');
 const layout=[0,1,2,3].map(i=>'['+i+':v]trim=end_frame=8,untile=8x6,setpts=N/(25*TB),scale=600:480:flags=neighbor[p'+i+']');
 layout.push('[p0][p1]hstack[a]','[p2][p3]hstack[b]','[a][b]concat=n=2:v=1:a=0,pad=1200:660:0:64:color=0x111d21,'+
   text(ally?'IA do aliado   ·   pesado selecionado no simulador   ·   poder básico':free?'IA ativa   ·   vida original':'IA em aproximação   ·   200 PV   ·   contra-ataque adiado',600,615,'9cd8c6',21)+','+filters.join(',')+'[v]');
 execFileSync(ff,[...args,'-filter_complex',layout.join(';'),'-map','[v]','-r','25','-frames:v','768','-c:v','libx264','-threads','4','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',out+'duelo-rig-'+mode+'.mp4']);
}
fs.writeFileSync(out+'duelos.csv',csv.join('\n')+'\n');
