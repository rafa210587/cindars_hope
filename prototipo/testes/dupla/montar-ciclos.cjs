'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {kits,catalog}=require('../../grimorio');
const final30=process.argv.includes('--revisao30');
const atlas=process.argv.includes('--atlas27'),current=final30||atlas||process.argv.includes('--porte');
if(final30)assert(!atlas&&!process.argv.includes('--porte'),'Escolha uma única versão para os ciclos');
if(process.argv.includes('--publicar')){
 assert(current,'Publicação requer --porte');
 assert(!process.argv.some(x=>x==='--pranchas'||x==='--parcial'||x.startsWith('--lote=')),'Publicação requer montagem completa');
}
const root=final30?'Library/CiclosFinais30/':atlas?'Library/CiclosAtlas27/':current?'Library/CiclosPorte/':'Library/Ciclos30/',out=final30?root+'videos/':atlas?'Library/CiclosAtlas27/videos/':current?'Library/CiclosPorte/videos/':'Library/Ciclos30/videos/';
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
fs.mkdirSync(out,{recursive:true});
const dirs=['right','upright','up','upleft','left','downleft','down','downright'],labels=['L','NE','N','NO','O','SO','S','SE'];
const text=(label,x,y,size,color='fff1de')=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+label.replace(/'/g,'’').replace(/:/g,' -')+"':fontsize="+size+":fontcolor=0x"+color+":x="+x+"-tw/2:y="+y;
const batch=process.argv.find(x=>x.startsWith('--lote='))?.split('=')[1];
function processClips(){
 const manifest={},lines=['npc,id,rumo,ativacao_ms,ultimo_pulso_ms,fim_ms,pulsos,pv_final,quadros,aliado_antes,aliado_depois,heroi_antes,heroi_depois,alvo_antes,alvo_depois,tronco_antes,tronco_depois'],peaks=[];
 let movies=0,frames=0,pulses=0;
 for(const [key,kit] of kits){
   if(atlas&&['npc_gurd','npc_brumdar','npc_sael'].includes(key))continue;
   if(batch!=null&&[...kits.keys()].indexOf(key)%6!==Number(batch))continue;
   const ids=kit.ids.filter(id=>catalog[id].fx);
   assert.equal(ids.length,12);
   const folder=root+key+'/';
   if(!fs.existsSync(folder))continue;
   const files=new Set(fs.readdirSync(folder));
   const list=manifest[key]=[];
   for(const id of ids){
     const paths=dirs.map((_,i)=>id+'-'+i);
     if(!paths.every(p=>files.has(p+'.json')))continue;
     const extra='Library/Complemento30/'+key+'/';
     const sources=paths.map((p,i)=>{
       if(current)return folder+p;
       const needed=(i===6&&/staff|wand|bow/.test(kit.weapon))||['N6','M10','O18','O20','O23','S01','S15','S13','S06','S11','S10','S16','M06','C03','C23','O01','O10','O16'].includes(id);
       if(needed)assert(fs.existsSync(extra+p+'.json'),extra+p);
       return (needed?extra:folder)+p;
     });
     const logs=sources.map(p=>JSON.parse(fs.readFileSync(p+'.json')));
     const dest=out+key+'-'+id+'.mp4';
     const encode=!process.argv.includes('--pranchas')&&((current&&fs.existsSync(dest)&&sources.some(p=>fs.statSync(p+'.json').mtimeMs>fs.statSync(dest).mtimeMs))||process.argv.includes('--refazer')||!fs.existsSync(dest)||(sources.some(p=>p.startsWith(extra))&&(!fs.existsSync(root+key+'/'+id+'.feito')||sources.some(p=>fs.statSync(p+'.json').mtimeMs>fs.statSync(root+key+'/'+id+'.feito').mtimeMs))));
     let n=0,raw=0,top=-1,focus=0;
     const spans=[],input=[],starts=[],overlay=[],cuts=[];
     for(const [i,l] of logs.entries()){
       const rows=l.rows;
       if(final30&&process.argv.includes('--publicar')){
         const previous=['npc_gurd','npc_brumdar','npc_sael'].includes(key)?'CiclosPorte':'CiclosAtlas27';
         const old=JSON.parse(fs.readFileSync('Library/'+previous+'/'+key+'/'+paths[i]+'.json'));
         for(const k of ['at','last','ms','expires','pulses'])assert.equal(l[k],old[k],sources[i]+' '+k);
         assert.deepEqual(rows.map(r=>r.slice(0,3)),old.rows.map(r=>r.slice(0,3)),sources[i]);
       }
       assert(l.dir===dirs[i]&&l.ally===key&&l.skill===id&&l.enemy==='enemy_kobold_scout'&&l.pulses===l.expected&&l.pulses>0&&l.ms>=l.last+1400&&l.ms===rows.at(-1)[0]&&(!l.expires||l.ms>=l.expires));
       assert(rows.every((r,j)=>r[0]===(l.tail!=null&&j>l.tail/100?l.tail+(j-l.tail/100)*500:100*j)&&(!j||r[1]>=rows[j-1][1]))&&rows.at(-1)[1]===l.expected);
       const sums=Array(8).fill(0);
       for(const [j,r] of rows.entries()){
         const scores=r.slice(4);
         scores.forEach((v,k)=>sums[k]+=v);
         const gain=scores[0]-scores[1]+scores[2]-scores[3]+scores[4]-scores[5];
         if(gain>top){focus=n+j;top=gain}
       }
       for(const [region,col] of ['aliado','heroi','alvo','tronco'].map((name,j)=>[name,4+j*2])){
         const worst=rows.reduce((a,b)=>b[col+1]>a[col+1]?b:a);
         peaks.push({key,id,dir:i,region,ms:worst[0],before:worst[col],after:worst[col+1]});
       }
       pulses+=l.pulses;
       lines.push([key,id,labels[i],l.at,l.last,l.ms,l.pulses,rows.at(-1)[2],rows.length,...sums].join(','));
       starts.push(n);
       cuts.push([l.at,l.last,l.pulses,l.tail??null,l.ms]);
       spans.push('between(n,'+raw+','+(raw+rows.length-1)+')');
       const sheets=Math.ceil(rows.length/32);
       if(encode)for(let j=0;j<sheets;j++)input.push(fs.readFileSync(sources[i]+'-'+j+'.png'));
       const when=":enable='between(n,"+n+","+(n+rows.length-1)+")'";
       overlay.push(text(labels[i]+'   /   '+l.pulses+(l.pulses===1?' pulso':' pulsos')+'    ·    '+(l.ms/1000).toFixed(1).replace('.',',')+' s',420,465,19,'ffcf89')+when);
       if(l.tail!=null)overlay.push(text('5×',770,464,19,'9ae2cb')+":enable='between(n,"+(n+l.tail/100)+","+(n+rows.length-1)+")'");
       n+=rows.length;raw+=32*sheets;
     }
     if(encode){
       const title=kit.name+'   /   '+catalog[id].name+'   ·   '+id;
       const filters=['untile=4x8',"select='"+spans.join('+')+"'",'settb=1/10','setpts=N','scale=800:384:flags=neighbor','pad=840:500:20:72:color=0x122025',
         text(title,420,6,22),text(final30?'Efeito anterior':atlas?'Sprite anterior':'Antes',220,38,20),text(final30?'Efeito atual':atlas?'Sprite atual':'Depois',620,38,20,'9ae2cb'),...overlay];
       const tmp=dest+'.tmp.mp4';
       execFileSync(ff,['-v','error','-y','-threads','2','-f','image2pipe','-framerate','10/32','-c:v','png','-i','pipe:0','-filter_threads','1','-vf',filters.join(','),'-threads','2','-r','10','-c:v','libx264','-preset',atlas?'ultrafast':'veryfast','-g','10','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',tmp],{input:Buffer.concat(input)});
       fs.renameSync(tmp,dest);
       fs.writeFileSync(root+key+'/'+id+'.feito',String(n));
     }
     list.push({id,name:catalog[id].name,starts,cuts,frames:n,focus});
     movies++;frames+=n;
   }
 }
 console.log({movies,frames,pulses});
 if(batch!=null)return true;
 fs.writeFileSync(root+'picos.json',JSON.stringify(peaks));
 if(!atlas&&current&&(movies===360||process.argv.includes('--pranchas'))){
   const review={};
   for(const {key,id,dir,region,after,ms} of peaks){
     if(!['aliado','tronco'].includes(region))continue;
     const picks=review[key]??=[];
     if(picks[dir]&&picks[dir].after>=after)continue;
     const log=JSON.parse(fs.readFileSync(root+key+'/'+id+'-'+dir+'.json'));
     const frame=log.rows.findIndex(r=>r[0]===ms);
     assert(frame>=0);
     picks[dir]={id,region,after,ms,frame,sheet:Math.floor(frame/32)};
   }
   fs.writeFileSync(root+'selecionados.json',JSON.stringify(review,null,2));
 }
 if(process.argv.includes('--pranchas'))return true;
 if(movies===(atlas?324:360)){
   assert.equal(lines.length,1+movies*8);
   fs.writeFileSync(out+'videos.js','globalThis.ciclosFilmados='+JSON.stringify(manifest)+';\n');
   fs.writeFileSync(out+'ciclos.csv',lines.join('\n')+'\n');
   if(process.argv.includes('--publicar')){
     const target=final30?'prototipo/evidencia/ciclos-finais30/':atlas?'prototipo/evidencia/atlas27/ciclos/':'prototipo/evidencia/ciclos-elenco/';
     fs.mkdirSync(target,{recursive:true});
     const clips=Object.entries(manifest).flatMap(([key,items])=>items.map(item=>key+'-'+item.id+'.mp4'));
     assert.equal(new Set(clips).size,movies);
     for(const file of clips)assert(fs.statSync(out+file).size>0,file);
     for(const file of [...clips,'ciclos.csv','videos.js'])fs.copyFileSync(out+file,target+file);
   }
   return true;
 }
 if(!process.argv.includes('--acompanhar')&&!process.argv.includes('--parcial'))throw Error('Captura incompleta');
 return false;
}
let previous=-1;
function check(){
 const count=fs.readdirSync(root).filter(k=>k.startsWith('npc_')).reduce((n,k)=>n+fs.readdirSync(root+k).filter(f=>f.endsWith('.json')).length,0);
 if(count!==previous){
   previous=count;
   if(processClips())return;
 }
 if(process.argv.includes('--acompanhar'))setTimeout(check,20000);
}
check();
