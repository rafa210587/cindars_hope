'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),folder='evidencia/pos-correcoes/campanha-45-r39/escala',out=path.join(root,folder);
const info=require('../aventura-dados').enemies;
const dragons=['enemy_draconic_wyrmling','enemy_sulfur_wyrmling','enemy_draconic_guardian','enemy_draconic_void_wyrm','enemy_draconic_elder','boss_ithryndor'];
const keyBosses=['enemy_cave_mite_queen','enemy_fungal_patriarch','boss_vel_karaum','boss_cindrathel','boss_archivist_of_silence','enemy_rimelock_colossus'];
const scaleName='escala-criaturas.js',hasScale=fs.existsSync(path.join(root,scaleName));
const sourceScripts=['aventura-dados.js','criaturas-fichas.js','criaturas-animadas.js','personagem-quadros.js','arte-hd/manifesto.js',...(hasScale?[scaleName]:[])];
const page='<!doctype html><meta charset=utf-8><base href="/">'+sourceScripts.map(p=>'<script src="'+p+'"></script>').join('');
const css='body{background:#172331;color:#f3eee5;margin:0;padding:20px;font:16px system-ui}h1{margin:0;font-size:28px}p{color:#c2ccd4;margin:5px 0 14px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}article{background:#263444;border-radius:8px;padding:10px;overflow:hidden}h2{font-size:18px;margin:0 0 4px}figure{margin:0;display:flex;align-items:end;gap:3px;border-bottom:1px solid #789098;padding:4px 0 0}figure img{image-rendering:pixelated}small{display:block;color:#d3dbe1;font-variant-numeric:tabular-nums}.pair{display:flex;column-gap:12px;align-items:end}.pair>div{max-width:50%}';
function sha(buffer){return crypto.createHash('sha256').update(buffer).digest('hex');}
async function readPixels(id){
  const source=id==='player'?'arte/personagem.png':'arte/criaturas/'+id+'.webp',hd=globalThis.ArteHD?.fontes?.includes(source),url=hd?'arte-hd/'+source:source;
  const img=new Image();img.src=url;await img.decode();
  function canvas(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;const c=el.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=false;return [el,c];}
  function box(c){const {width:w,height:h}=c.canvas,bytes=c.getImageData(0,0,w,h).data;let l=w,r=-1,t=h,b=-1,n=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(bytes[(j*w+i)*4+3]>=128){l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=Math.max(b,j);n++;}return {x:l,y:t,w:r-l+1,h:b-t+1,n};}
  const [el,ctx]=canvas(620,430),isHero=id==='player',clip=QuadrosPersonagem['idle/down'],ficha=isHero?null:FichasCriaturas[id],nominal=isHero?42:AventuraDados.enemies[id].boss?63:39;
  const revised=isHero?42:globalThis.EscalaCriaturas?.altura(id)??nominal;
  function draw(height){ctx.clearRect(0,0,620,430);ctx.save();ctx.translate(310,400);
    if(isHero){const [x,y,w,h,px,py]=clip.frames[0],k=height/clip.height;ctx.drawImage(img,x,y,w,h,-px*k,-py*k,w*k,h*k);}
    else CriaturasAnimadas.draw(ctx,img,id,[0,0],1,height);
    ctx.restore();const bounds=box(ctx);if(bounds.w<1||bounds.x<1||bounds.x+bounds.w>=620)throw Error('Recorte inválido '+id);
    const [crop,cc]=canvas(bounds.w,bounds.h);cc.drawImage(el,bounds.x,bounds.y,bounds.w,bounds.h,0,0,bounds.w,bounds.h);
    return {w:bounds.w,h:bounds.h,area:bounds.n,foot:bounds.y+bounds.h-400,url:crop.toDataURL()};
  }
  const before=draw(nominal),after=draw(revised);
  if(isHero)return {id,before,after,source:url};
  const [cell,cc]=canvas(80,80);cc.drawImage(img,0,0,80,80,0,0,80,80);const bounds=box(cc);
  const [crop,raw]=canvas(bounds.w,bounds.h);raw.drawImage(cell,bounds.x,bounds.y,bounds.w,bounds.h,0,0,bounds.w,bounds.h);
  const bytes=raw.getImageData(0,0,bounds.w,bounds.h).data,mask=new Uint8Array(bounds.w*bounds.h);
  for(let i=0;i<mask.length;i++)mask[i]=bytes[i*4+3]>=128?1:0;
  async function hash(data){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(x=>x.toString(16).padStart(2,'0')).join('');}
  const data=AventuraDados.enemies[id];return {id,name:data.name,size:data.size,boss:!!data.boss,family:ficha[0],sheet:[img.naturalWidth,img.naturalHeight],referenceHeight:ficha[1],source:url,asset:await hash(bytes),shape:await hash(mask),native:bounds,nominalBefore:nominal,nominalAfter:revised,before,after};
}
module.exports=async function({c,evaluate,viewport,until,capture,assert}){
  fs.mkdirSync(out,{recursive:true});
  const allowed=new Set([...sourceScripts,'arte/personagem.png',...Object.keys(info).flatMap(id=>['arte/criaturas/'+id+'.webp','arte-hd/arte/criaturas/'+id+'.webp'])]);
  const server=http.createServer((request,response)=>{const route=new URL(request.url,'http://localhost').pathname.slice(1);
    if(!route){response.setHeader('Content-Type','text/html;charset=utf-8');response.end(page);return;}
    if(!allowed.has(route)){response.writeHead(404).end();return;}
    response.setHeader('Content-Type',route.endsWith('.js')?'application/javascript':route.endsWith('.png')?'image/png':'image/webp');fs.createReadStream(path.join(root,route)).pipe(response);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
    await c('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});await until('document.readyState==="complete"&&!!globalThis.FichasCriaturas');await viewport(940,880);
    const rows=[];
    for(const id of ['player',...Object.keys(info)]){const record=await evaluate('('+readPixels.toString()+')('+JSON.stringify(id)+')');if(id!=='player'){
      const unity=info[id].sprite&&path.resolve(root,info[id].sprite);record.unity=unity&&fs.existsSync(unity)?sha(fs.readFileSync(unity)):null;
    }rows.push(record);}
    const stats=rows.map(r=>({...r,before:{...r.before,url:undefined},after:{...r.after,url:undefined}}));
    fs.writeFileSync(path.join(out,'medidas.json'),JSON.stringify(stats,null,2));
    const hero=rows[0];
    function card(r){function fig(k,title){const m=r[k],h=hero[k];return '<div><small>'+title+'</small><figure><img alt="Herói" src="'+h.url+'" width="'+h.w+'"><img alt="'+r.name+'" src="'+m.url+'" width="'+m.w+'"></figure><small>'+m.w+' × '+m.h+' px</small></div>';}return '<article><h2>'+r.name+'</h2><div class=pair>'+fig('before','Antes')+fig('after','Agora')+'</div></article>';}
    const caption='Herói e criatura no mesmo plano · repouso · largura × altura dos pixels visíveis · herói '+hero.after.h+' px.';
    function html(ids,title){return '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>'+css+'@media(max-width:660px){.grid{grid-template-columns:1fr}body{padding:9px}}</style><h1>'+title+'</h1><p>'+caption+'</p><div class=grid>'+ids.map(id=>card(rows.find(r=>r.id===id))).join('')+'</div>';}
    if(hasScale){fs.writeFileSync(path.join(out,'bestiario.html'),html(rows.slice(1).map(r=>r.id),'Proporções do bestiário'));
      for(const [file,ids,title] of [['dragoes',dragons,'Dragões e parentes'],['chefes',keyBosses,'Chefes da caverna']]){const text=html(ids,title);await evaluate('document.open();document.write('+JSON.stringify(text)+');document.close()');await until('[...document.images].every(i=>i.complete&&i.naturalWidth)');await capture('pos-correcoes/campanha-45-r39/escala/'+file);}}
    assert.equal(rows.length,Object.keys(info).length+1);console.log(rows.length-1,'espécies, herói',hero.before.w,hero.before.h,'nova escala:',hasScale);
  }finally{server.close();}
};
