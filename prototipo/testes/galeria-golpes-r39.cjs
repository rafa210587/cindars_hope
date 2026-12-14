'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const base=path.resolve(__dirname,'..'),out=path.join(base,'evidencia/pos-correcoes/campanha-45-r39/ataques');
const scripts=['aventura-dados','itens-vaalara','magias-visuais','arcos-visuais','arqueiro-corpo','arsenal-visual','personagem-quadros','personagem-animado','poderes-visuais','combate-animado'];
const names={sword:'Espada',axe:'Machado',dagger:'Adaga',spear:'Lança',hammer:'Martelo',shovel:'Pá',staff:'Cajado',wand:'Varinha',bow:'Arco'};
// Empacota os quadros WebP nativos do próprio canvas. Sem reamostrar cores nem alterar a duração.
function chunk(id,data){const header=Buffer.alloc(8);header.write(id);header.writeUInt32LE(data.length,4);return Buffer.concat([header,data,Buffer.alloc(data.length%2)]);}
function u24(n){const b=Buffer.alloc(3);b.writeUIntLE(n,0,3);return b;}
function animation(frames,ms,w,h){
  const pieces=[Buffer.from('WEBP'),chunk('VP8X',Buffer.concat([Buffer.from([2,0,0,0]),u24(w-1),u24(h-1)])),chunk('ANIM',Buffer.alloc(6))];
  for(const [i,uri] of frames.entries()){
    const still=Buffer.from(uri.split(',')[1],'base64'),imageChunks=[];let j=12;
    while(j<still.length){const len=still.readUInt32LE(j+4),end=j+8+len+len%2;if(['VP8 ','VP8L','ALPH'].includes(still.toString('ascii',j,j+4)))imageChunks.push(still.subarray(j,end));j=end;}
    pieces.push(chunk('ANMF',Buffer.concat([Buffer.alloc(6),u24(w-1),u24(h-1),u24(i===frames.length-1?450:ms),Buffer.from([2]),...imageChunks])));
  }
  const data=Buffer.concat(pieces),header=Buffer.alloc(8);header.write('RIFF');header.writeUInt32LE(data.length,4);return Buffer.concat([header,data]);
}
async function paint(id,title){
  const magic=MagiasVisuais.spells[id],cv=document.createElement('canvas');cv.width=648;cv.height=magic?201:346;
  const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
  const tex=new Image();tex.src='/arte/personagem.png';await tex.decode();
  const weapon=magic?'weapon_staff_meteoric':id,profile=ArsenalVisual.weapon(weapon);
  const dirs=['left','right','up','down'],axes=[[-1,0],[1,0],[0,-1],[0,1]];
  const lightTime=magic?magic[4]:1000*profile.recover,heavyTime=magic?lightTime:lightTime*1.70;
  const step=36,last=Math.ceil(heavyTime/step)+3,frames=[];
  function text(v,x,y,size,color){ctx.fillStyle=color;ctx.font='600 '+size+'px system-ui';ctx.fillText(v,x,y);}
  for(let frame=0;frame<=last;frame++){
    const age=frame*step;ctx.fillStyle='#182533';ctx.fillRect(0,0,648,346);text(title,12,25,19,'#fff1d9');
    ['Esquerda','Direita','Cima','Baixo'].forEach((v,i)=>text(v,20+i*160,47,13,'#becbd0'));
    for(let row=0;row<(magic?1:2);row++){
      const y=54+row*145,ageRow=age;
      ctx.fillStyle=row?'#273b47':'#22343f';ctx.fillRect(6,y,636,138);
      text(magic?'Conjuração':row?'Pesado':'Leve',12,y+17,12,'#f5d79c');
      for(let di=0;di<4;di++){
        const x=82+di*160,foot=y+91,[ax,ay]=axes[di],dir=dirs[di],action=magic?'arcana/'+id:row?'heavy':'sword';
        ctx.save();ctx.beginPath();ctx.rect(x-76,y+18,152,120);ctx.clip();
        ctx.fillStyle='#14252d';ctx.beginPath();ctx.ellipse(x,foot+1,11,3,0,0,2*Math.PI);ctx.fill();
        const pose=PersonagemAnimado.pose({weapon,equipment:{right:weapon},dir,action,age:ageRow/1000,walking:false,distance:0,idleTime:0});
        PersonagemAnimado.draw(ctx,tex,x,foot,42,pose);
        const ev={kind:magic?'magic':row?'heavy':'light',art:id,x:x/648,y:foot/346,tx:(x+ax*56)/648,ty:(foot+ay*43)/346,
          casterDir:dir,actorHeight:42,casterHeight:42,element:AventuraDados.spells?.[id]?.element,actor:'player'};
        CombateAnimado.castArt(ctx,ev,ageRow,648,346);ctx.restore();
      }
    }
    frames.push(cv.toDataURL('image/webp',.87));
  }
  return {step,frames,width:cv.width,height:cv.height};
}
module.exports=async function({c,evaluate,until,assert,errors}){
  fs.mkdirSync(out,{recursive:true});const allowed=new Set(scripts.map(s=>s+'.js'));
  const page='<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><base href="/">'+scripts.map(s=>'<script src="/'+s+'.js"></script>').join('');
  const server=http.createServer((req,res)=>{const file=new URL(req.url,'http://localhost').pathname.slice(1);
    if(!file){res.setHeader('Content-Type','text/html');res.end(page);return;}
    if(!allowed.has(file)&&!/^arte\/[a-z0-9_-]+\.png$/.test(file)){console.error('Recurso não servido',file);res.writeHead(404).end();return;}
    const dest=path.join(base,file);if(!fs.existsSync(dest)){console.error('Recurso ausente',file);res.writeHead(404).end();return;}
    res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':'image/png');fs.createReadStream(dest).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
    await c('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});await until('document.readyState==="complete"&&!!globalThis.CombateAnimado');
    const items=await evaluate("Object.keys(AventuraDados.weapons).map(id=>({id,label:VaalaraItems.name(id,'pt'),family:ArsenalVisual.weapon(id).family})).concat(Object.keys(MagiasVisuais.spells).map(id=>({id,label:(AventuraDados.spells[id]||AventuraDados.skills[id])?.name||id,family:'magic'})))");
    const inputs=items.map(a=>'<option value="'+a.id+'">'+(names[a.family]||'Magia')+' · '+a.label+'</option>').join('');
    for(const item of items){
      const title=item.label;
      const result=await evaluate('('+paint.toString()+')('+JSON.stringify(item.id)+','+JSON.stringify(title)+')');
      const unique=new Set(result.frames);assert.ok(unique.size>=5,item.id+' sem movimento');
      fs.writeFileSync(path.join(out,item.id+'.webp'),animation(result.frames,result.step,result.width,result.height));
      item.frames=result.frames.length;item.distinct=unique.size;
    }
    const html='<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Ataques do protagonista</title><style>body{margin:1rem auto;padding:0 1rem;max-width:760px;background:#182533;color:#f5eee0;font:16px system-ui}select{padding:8px;max-width:100%;font:inherit}img{width:100%;height:auto;image-rendering:pixelated}h1{font-size:24px}</style><h1>Ataques do protagonista</h1><label for="choice">Arma ou magia</label> <select id="choice">'+inputs+'</select><p><img id="shot" alt="Ataque em quatro direções"></p><script>function show(){shot.src=choice.value+".webp"}choice.onchange=show;show()</script>';
    fs.writeFileSync(path.join(out,'galeria.html'),html);fs.writeFileSync(path.join(out,'quadros.json'),JSON.stringify(items,null,2));
    assert.deepEqual(errors,[]);console.log(items.length+' animações verificadas e exportadas');
  }finally{server.close();}
};
