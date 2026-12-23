const fs=require('fs'),assert=require('assert/strict'),{spawn}=require('child_process'),{pipeline}=require('stream/promises');
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
const root='Library/TrioFeras/',out='prototipo/evidencia/trio-feras/';
fs.mkdirSync(out,{recursive:true});
const names=['Campeão orc corrompido','Wyvern de pedra negra','Golem de espelho'],files=['campeao','wyvern','golem'];
const dirs=['Leste','Sudeste','Sul','Sudoeste','Oeste','Noroeste','Norte','Nordeste'];
const ids=['enemy_corrupted_orc_champion','enemy_blackstone_wyvern','enemy_mirror_golem'];
async function film(i){
 const log=[],src=[[],[]],filters=[];
 function title(text,x,y,size,tint='f8e9ce',condition='1'){
   filters.push("drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+text+"':x="+x+":y="+y+":fontsize="+size+":fontcolor=0x"+tint+":enable='"+condition+"'");
 }
 title('ANTERIOR',28,17,19,'c8d1d5');title('ATUAL',775,17,19,'ffcf79');title(names[i],24,545,21);
 for(let d=0;d<8;d++){
   const base=['passo8','cels'].map(v=>root+v+'/'+i+'/'+d+'/');
   const [a,b]=base.map(f=>JSON.parse(fs.readFileSync(f+'poses.json')));
   assert.equal(a.length,b.length);
   const start=src[0].length,end=start+a.length-2;
   title(dirs[d], '865-text_w',544,23,'ffce78','between(n,'+start+','+end+')');
   const actions=new Set(),contacts=new Set();
   for(let n=1;n<a.length;n++){
     const [row,k,dir,face,id,rig]=b[n];
     assert.equal(b[n][7],9);assert.equal(b[n][6],true);assert.equal(rig,ids[i]);assert.equal(a[n][5],rig);assert.equal(a[n][7],8);
     if(i===1&&n>=135&&n<175){
       assert.equal(row,5);assert.equal(id,'action_cindershard_wyrm_special');
       assert.deepEqual(a[n].slice(0,5),b[n].slice(0,5));
       if(n<165)assert.ok(k>=8&&k<=10);
     }else if(n>=a.length-48){
       const j=(n-(a.length-48))%24;
       assert.equal(row,j<9?(n>=a.length-24?3:2):0);
       assert.equal(a[n][0],row);
     }else{
       assert.equal(a[n][0],row);
       if(row===1)assert.deepEqual(a[n].slice(2,5),b[n].slice(2,5));
       else if(row)assert.deepEqual(a[n].slice(0,5),b[n].slice(0,5));
     }
     if(row){
       assert.equal(dir,['right','downRight','down','downRight','right','upRight','up','upRight'][d]);
       assert.equal(face,d>=3&&d<=5?-1:1);
     }
     if(row>=4&&k===8)contacts.add(id);
     if(row>=4&&!actions.has(id)){
       actions.add(id);
       log.push({dir:dirs[d],id,frame:start+n-1});
     }
     for(let j=0;j<2;j++)src[j].push(base[j]+n+'.png');
   }
   assert.equal(contacts.size,i===1?3:2);
   const repeats=(seq,sub)=>seq.slice(2,73).reduce((s,p,j)=>s+Number(p[1]===seq[j+1][1]&&(!sub||p[8]===seq[j+1][8])),0);
   const before=repeats(a,true),after=repeats(b,false);
   assert.equal(new Set(b.slice(1,73).map(p=>p[1])).size,16);
   for(let j=2;j<=72;j++)assert.ok((16+b[j][1]-b[j-1][1])%16<=1,'Salto de pose '+[i,d,j]);
   console.log('marcha',i,dirs[d],before,after);
 }
 const length=src[0].length/8;
 let at=0;
 for(const [j,end] of (i===1?[72,105,180,length-48,length-24,length]:[72,i?126:120,length-48,length-24,length]).entries()){
   const labels=['Marcha',i===0?'Lâmina negra':i===1?'Mordida':'Golpe de punho',i===0?'Corrupção':i===1?'Sopro de fogo':'Reflexo',...i===1?['Ferrão farpado']:[],'Impacto','Impacto exposto'];
   title(labels[j],'448-text_w/2',16,19,'c1ecdf','between(mod(n,'+length+'),'+at+','+(end-1)+')');at=end;
 }
 const input=['-f','image2pipe','-framerate','32','-vcodec','png','-i'];
 const child=spawn(ff,['-y','-loglevel','error',...input,'pipe:0',...input,'pipe:3','-filter_complex','[0:v][1:v]hstack,pad=896:584:0:50:color=0x122025,drawbox=x=446:y=50:w=4:h=480:color=0x122025:t=fill,'+filters.join(','),'-c:v','libx264','-preset','veryfast','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart',out+files[i]+'.mp4'],{stdio:['pipe','ignore','inherit','pipe'],windowsHide:true});
 const done=new Promise(ok=>child.on('close',ok));
 await Promise.all(src.map((paths,j)=>pipeline((async function*(){for(const p of paths)yield fs.readFileSync(p)})(),child.stdio[j?3:0])));
 assert.equal(await done,0);
 fs.writeFileSync(out+files[i]+'.json',JSON.stringify({length,log},null,2));
 console.log(files[i],src[0].length,log.length);
}
(async()=>{if(!process.argv.includes('--pranchas'))for(let i=0;i<3;i++)await film(i);
for(const [i,row] of [[0,4],[0,6],[1,4],[1,5],[1,6],[2,4],[2,5],[0,'mov'],[1,'mov'],[2,'mov']]){
 const files=[];
 for(const k of [6,8,10])for(let d=0;d<8;d++){
 const dir='Library/TrioFeras/cels/'+i+'/'+d+'/',a=JSON.parse(fs.readFileSync(dir+'poses.json'));
 const n=row==='mov'?(k===6?62:a.length-(k===8?46:22)):a.findIndex(v=>v[0]===row&&v[1]>=k);
 files.push(fs.readFileSync(dir+n+'.png'));
 }
 const result=require('child_process').spawnSync(ff,['-loglevel','error','-y','-f','image2pipe','-vcodec','png','-i','pipe:0','-vf',(row==='mov'?'crop=300:320:74:74,scale=180:192':'crop=232:256:108:108,scale=145:160')+':flags=neighbor,tile=8x3','-frames:v','1','prototipo/evidencia/trio-feras/'+i+'-'+row+'.png'],{input:Buffer.concat(files),windowsHide:true});if(result.status)throw Error(result.stderr)
}
})()
