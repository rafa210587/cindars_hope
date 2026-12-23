// Antes/depois do golpe. node montar.cjs <pasta com captura/> <saída sem extensão>
const fs=require('fs'),assert=require('assert/strict'),{spawnSync}=require('child_process');
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
const [,,cand,out,list='0,5']=process.argv,names=['Leste','Sudeste','Sul','Sudoeste','Oeste','Noroeste','Norte','Nordeste'];
const A=[],B=[],tags=[],keys=[];
for(const d of list.split(',').map(Number)){
  const a='Library/TrioFeras/controle/0/'+d+'/',b=cand+'/captura/0/'+d+'/';
  const pa=JSON.parse(fs.readFileSync(a+'poses.json')),pb=JSON.parse(fs.readFileSync(b+'poses.json'));
  assert.deepEqual(pa,pb,'Poses ou tempos divergentes');
  let other=0,walk=0,step=0,hit=[];
  pa.forEach((p,n)=>{const same=fs.readFileSync(a+n+'.png').equals(fs.readFileSync(b+n+'.png'));
    if(p[0]===4)hit.push([n,p[1],same]);else if(p[0]===1){walk++;if(!same)step++}else if(!same)other++;});
  assert.equal(other,0,'Mudou fora do golpe');
  console.log('marcha: quadros alterados',step,'/',walk);const cells=new Map();for(const [n,k,same] of hit){const c=cells.get(k)||[n,0];if(!same)c[1]++;cells.set(k,c)}
  console.log(names[d],'golpe',hit[0][0],hit.at(-1)[0],'células',[...cells].map(([k,c])=>(k+1)+(c[1]?'*':'')).join(' '));
  assert.equal(cells.size,16,'Célula não exibida');
  for(const k of [0,8,15])assert.equal(cells.get(k)[1],0,'Âncora mudou na câmera '+(k+1));
  for(const [speed,s,e,what] of [[1,1,72,'marcha'],[.25,20,52,'marcha'],...[1,1,.25].map(v=>[v,hit[0][0]-8,hit.at(-1)[0]+8,'golpe'])]){const start=A.length;
    for(let n=s;n<=e;n++)for(let r=0;r<1/speed;r++){A.push(a+n+'.png');B.push(b+n+'.png')}
    tags.push([names[d]+'  '+what+'  '+String(speed).replace('.',',')+'x',start,A.length-1]);}
  keys.push([a,b,[...cells].sort((x,y)=>x[0]-y[0]).map(([,c])=>c[0])]);
}
const crop='crop=240:216:104:142,scale=600:540:flags=neighbor';
const text=(t,x,y,c,en='1')=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+t+"':x="+x+":y="+y+":fontsize=22:fontcolor="+c+":enable='"+en+"'";
fs.writeFileSync(out+'-a.txt',A.map(f=>"file '"+process.cwd().replaceAll('\\','/')+'/'+f+"'\nduration 0.03125").join('\n'));
fs.writeFileSync(out+'-b.txt',B.map(f=>"file '"+(require('path').resolve(f)).replaceAll('\\','/')+"'\nduration 0.03125").join('\n'));
const run=a=>{const r=spawnSync(ff,['-y','-loglevel','error',...a],{windowsHide:true});if(r.status)throw Error(r.stderr)};
const inp=f=>['-r','32','-f','concat','-safe','0','-i',f];
run([...inp(out+'-a.txt'),...inp(out+'-b.txt'),'-filter_complex','[0:v]'+crop+'[a];[1:v]'+crop+'[b];[a][b]hstack,pad=1200:590:0:50:0x122025,'+[text('ANTES  v9',20,12,'0xc8d1d5'),text('CANDIDATO',620,12,'0xffcf79'),...tags.map(t=>text(t[0],'1180-text_w',12,'0xc1ecdf','between(n,'+t[1]+','+t[2]+')'))].join(','),'-r','32','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',out+'.mp4']);
keys.forEach(([a,b,ns],i)=>{const inputs=[a,b].flatMap(p=>ns.flatMap(n=>['-i',p+n+'.png']));
  const c=ns.concat(ns).map((_,j)=>'['+j+']crop=130:130:'+(+list.split(',')[i]===5?184:130)+':'+(+list.split(',')[i]===5?212:180)+',scale=260:260:flags=neighbor[v'+j+']').join(';');
  const row=(o)=>[0,8].map(q=>ns.slice(q,q+8).map((_,j)=>'[v'+(o*16+q+j)+']').join('')+'hstack=8[r'+o+q+']').join(';');
  run([...inputs,'-filter_complex',c+';'+row(0)+';'+row(1)+';[r00][r10][r08][r18]vstack=4','-frames:v','1',out+'-'+list.split(',')[i]+'.png']);});
fs.rmSync(out+'-a.txt');fs.rmSync(out+'-b.txt');
console.log('OK',A.length/32+'s');

