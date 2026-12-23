'use strict';
// Na raiz, após --grade-campo e --revisao30, use node prototipo/testes/dupla/panorama30.cjs
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {kits}=require('../../grimorio');
const base='prototipo/evidencia/elenco-campo/',stage='Library/Revisao30/';
const capture=JSON.parse(fs.readFileSync(base+'captura.json'));
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
const dirs=['right','upright','up','upleft','left','downleft','down','downright'];
const labels=['L','NE','N','NO','O','SO','S','SE'];
const text=(s,x,y,size,color='ffecd0')=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+s.replace(/'/g,'’')+"':fontsize="+size+":fontcolor=0x"+color+":x="+x+"-tw/2:y="+y;
assert.equal(kits.size,30);
for(const [mode,title] of Object.entries({andar:'Marcha',oficio:'Ofícios por fase',light:'Ataque leve',heavy:'Ataque pesado',skill:'Técnica da IA'})){
 if(process.argv.length>2&&!process.argv.includes(mode))continue;
 const civil=['andar','oficio'].includes(mode);
 const inputs=[],filters=[],positions=[],tags=[text(title,600,9,23)],rows=[];
 for(const [id,kit] of kits){
   const i=positions.length,x=i%6*200,y=Math.floor(i/6)*234;
   const src=civil?base+id+'-'+mode+'-':stage+id+'/'+mode;
   assert.equal(capture[id].frames,384);assert(capture[id].margin>20);
   if(!civil){
     const logs=JSON.parse(fs.readFileSync(src+'.json'));
     assert.equal(logs.length,8);
     logs.forEach((r,d)=>{
       assert.equal(r.dir,dirs[d]);assert.equal(r.actor,id);assert.equal(r.intent,mode);
       assert.equal(r.enemy,'enemy_kobold_scout');assert.equal(r.id,kit.weapon);
       const at=mode==='skill'?r.at:r.damageMs,f=r.frames.find(a=>a.ms===at);
       assert(f.foe&&f.rig===id&&f.dir===r.dir,id+' '+r.dir);
       if(mode==='skill')assert(kit.ids.includes(r.chosen)&&r.steps>0);
       else {
         assert(f.hp<r.hp&&f.id===kit.weapon);
         if(/^weapon_(hammer|sword)_/.test(r.id))assert(f.contact,id+' '+r.dir);
       }
       rows.push([id,labels[d],r.id,r.chosen||'',at,f.contact??''].join(','));
     });
   }
   inputs.push('-threads','1','-framerate','25/36','-i',src+'%d.png');
   filters.push('['+i+':v]untile='+(civil?'12x2,crop=200:208:12:8':'8x3')+',settb=3/50,setpts=N,pad=200:234:0:0:color=0x112328[v'+i+']');
   positions.push(x+'_'+y);tags.push(text(kit.name,x+100,y+255,15,'bfdfd5'));
 }
 labels.forEach((s,d)=>tags.push(text(s,42,9,23,'ffcc75')+":enable='between(n,"+(24*d)+","+(24*d+23)+")'"));
 filters.push(positions.map((_,i)=>'[v'+i+']').join('')+'xstack=inputs=30:layout='+positions.join('|')+',pad=1200:1212:0:42:color=0x112328,'+tags.join(','));
 const dest=base+'grupo-'+mode;
 execFileSync(ff,['-v','error','-xerror','-y',...inputs,'-filter_complex_threads','2','-filter_complex',filters.join(';'),'-frames:v','192','-r','50/3','-c:v','libx264','-threads','4','-preset','veryfast','-pix_fmt','yuv420p','-crf','14','-movflags','+faststart',dest+'.tmp.mp4'],{stdio:'inherit'});
 fs.renameSync(dest+'.tmp.mp4',dest+'.mp4');
 if(rows.length)fs.writeFileSync(dest+'.csv','npc,rumo,arma,tecnica,evento_ms,contato\n'+rows.join('\n')+'\n');
 console.log(mode,rows.length||capture.npc_gurd.frames*15);
}
