'use strict';
// Os pontos de apoio e a ordem de oclusão são independentes da posição do canto da imagem.
(()=>{
 const atlas=()=>typeof module==='undefined'?Atlas50:require('./atlas50');
 const ok=(b,m)=>{if(!b)throw Error('Peças · '+m)};
 const objeto=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const faixa=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
 const imagens=new WeakMap(),indices=new WeakMap();
 function validar(p){
   if(p.pecas53===undefined)return;
   ok(objeto(p.pecas53),'coleção inválida.');
   let bytes=0,pixels=0;
   for(const [id,d] of Object.entries(p.pecas53)){
     ok(p.mapas.some(m=>m.id===id)&&!(id in Object.prototype),'mapa ausente.');
     ok(objeto(d)&&Array.isArray(d.fotos)&&Array.isArray(d.linhas)&&d.fotos.length<=4096&&d.linhas.length<=8192,'máximo de 4096 figuras e 8192 peças por mapa.');
     for(const f of d.fotos){
       const q=atlas().imagem(f);
       bytes+=q.bytes;pixels+=q.w*q.h;
       ok(bytes<=12*1024*1024&&pixels<=32*1024*1024,'limite total de 12 MiB ou 32 megapixels.');
     }
     for(const [i,o] of d.linhas.entries()){
       ok(objeto(o)&&typeof o.nome==='string'&&o.nome.trim()&&o.nome.length<=100&&Number.isInteger(o.foto)&&faixa(o.foto,0,d.fotos.length-1),'nome ou figura inválida na peça '+(i+1));
       ok(['x','y','z','dx','dy'].every(k=>faixa(o[k],-65536,65536))&&faixa(o.escala,.01,32),'posição ou escala inválida na peça '+(i+1));
     }
   }
 }
 function extras(p,m){
   const d=p.pecas53?.[m.id];
   if(!d)return [];
   const salvo=indices.get(d);
   if(salvo?.linhas===d.linhas&&salvo.id===m.id)return salvo.lista;
   const lista=d.linhas.map((o,i)=>({...o,i,mapa:m.id}));
   indices.set(d,{linhas:d.linhas,id:m.id,lista});return lista;
 }
 function figura(d,k){
   let cache=imagens.get(d);
   if(!cache){cache=[];imagens.set(d,cache)}
   const src=d.fotos[k];
   if(cache[k]?.src===src)return cache[k].imagem;
   const imagem=new Image();imagem.src=src;
   cache[k]={src,imagem};return imagem;
 }
 function desenhar(ctx,p,o,t){
   const img=figura(p.pecas53[o.mapa],o.foto);
   if(!img.complete||!img.naturalWidth)return false;
   const k=o.escala;
   ctx.drawImage(img,o.x+o.dx*k,o.y+o.dy*k,img.naturalWidth*k,img.naturalHeight*k);
   return true;
 }
 function mover(o,x,y){
   const z=o.z<0?o.z:o.z+y-o.y;
   return {...o,x,y,z};
 }
 let atual=0;
 function editar({p,mapa,raiz,el,btn,mudar,aviso}){
   const m=mapa(),id=m.id,d=p.pecas53?.[id]||{fotos:[],linhas:[]};
   const aplicar=novo=>mudar(()=>{
     const dados={...p.pecas53,[id]:novo};
     validar({...p,pecas53:dados});p.pecas53=dados;
   });
   el(raiz,'h2','Peças do mapa · '+m.nome);
   el(raiz,'p','As figuras ficam sobre o terreno. Selecione uma peça no quadro e arraste para movê-la. A cruz marca o apoio. A profundidade controla a passagem de personagens pela frente ou por trás. Use valores negativos para o chão.');
   const total=el(raiz,'output',d.linhas.length+' peças · '+d.fotos.length+' figuras');total.id='total-pecas53';
   const cv=el(raiz,'canvas','');cv.id='quadro-pecas53';cv.width=1500;cv.height=1000;
   cv.style.cssText='display:block;width:100%;background:#637848;image-rendering:pixelated;touch-action:none;cursor:grab';
   const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
   const select=el(raiz,'select','');select.id='selecao-pecas53';
   for(const [i,o] of d.linhas.entries())select.add(new Option((i+1)+' · '+o.nome,i));
   atual=Math.max(0,Math.min(atual,d.linhas.length-1));
   const campos={},rotulos={nome:'Nome',x:'Apoio X',y:'Apoio Y',z:'Profundidade',dx:'Deslocamento X',dy:'Deslocamento Y',escala:'Escala'};
   const f=el(raiz,'div','');f.className='pares';
   for(const [k,label] of Object.entries(rotulos)){
     const c=campos[k]=el(el(f,'label',label),'input','');c.type=k==='nome'?'text':'number';if(k!=='nome')c.step='any';c.id=k+'-pecas53';
   }
   const lista=extras(p,m).map(o=>({...o})).sort((a,b)=>a.z-b.z);
   function mostrar(o){
     for(const k in campos)campos[k].value=o[k];
   }
   function ler(){
     const o={...d.linhas[atual]};
     for(const k in campos)o[k]=k==='nome'?campos[k].value:campos[k].valueAsNumber;
     return o;
   }
   function pintar(){
     g.clearRect(0,0,cv.width,cv.height);
     for(const o of lista)desenhar(g,p,o,0);
     const o=d.linhas[atual];if(!o)return;
     const img=figura(d,o.foto),k=o.escala;
     g.strokeStyle='#fff1a0';g.lineWidth=3;g.strokeRect(o.x+o.dx*k,o.y+o.dy*k,img.naturalWidth*k,img.naturalHeight*k);
     g.fillStyle='#ff3157';g.fillRect(o.x-10,o.y-2,20,4);g.fillRect(o.x-2,o.y-10,4,20);
   }
   function escolher(i){
     atual=i;select.value=String(i);mostrar(d.linhas[i]);pintar();
   }
   let pendente=false;
   for(const o of lista){
     const img=figura(d,o.foto);
     if(!img.complete&&!img.onload)img.onload=()=>{
       img.onload=null;
       if(!pendente){pendente=true;requestAnimationFrame(()=>{pendente=false;if(cv.isConnected)pintar()})}
     };
   }
   if(lista.length){
     escolher(atual);select.onchange=()=>escolher(+select.value);
     const gravar=o=>aplicar({...d,linhas:d.linhas.map((l,i)=>i===atual?o:l)});
     btn(raiz,'Aplicar peça',()=>gravar(ler())).id='gravar-pecas53';
     btn(raiz,'Duplicar',()=>{
       const o=ler();atual=d.linhas.length;
       aplicar({...d,linhas:[...d.linhas,mover(o,o.x+16,o.y+16)]});
     }).id='duplicar-pecas53';
     btn(raiz,'Remover peça',()=>{
       const linhas=d.linhas.filter((l,i)=>i!==atual);
       const indices=[...new Set(linhas.map(l=>l.foto))],ordem=new Map(indices.map((n,i)=>[n,i]));
       aplicar({fotos:indices.map(i=>d.fotos[i]),linhas:linhas.map(l=>({...l,foto:ordem.get(l.foto)}))});
     }).id='remover-pecas53';
     function ponto(e){
       const r=cv.getBoundingClientRect();return [Math.round((e.clientX-r.x)*cv.width/r.width),Math.round((e.clientY-r.y)*cv.height/r.height)];
     }
     let arrasto;
     cv.onpointerdown=e=>{
       const [x,y]=ponto(e);
       const o=lista.findLast(o=>{
         const img=figura(d,o.foto),a=(x-o.x)/o.escala-o.dx,b=(y-o.y)/o.escala-o.dy;
         return a>=0&&b>=0&&a<img.naturalWidth&&b<img.naturalHeight;
       });
       if(!o)return;
       escolher(o.i);cv.setPointerCapture(e.pointerId);arrasto={o,x,y};
     };
     cv.onpointermove=e=>{
       if(!arrasto)return;
       const [x,y]=ponto(e),{o}=arrasto;
       const v=mover(d.linhas[o.i],d.linhas[o.i].x+x-arrasto.x,d.linhas[o.i].y+y-arrasto.y);
       Object.assign(o,v);mostrar(v);pintar();
     };
     cv.onpointerup=()=>{if(arrasto){arrasto=null;gravar(ler())}};
     cv.onpointercancel=()=>{if(arrasto){Object.assign(arrasto.o,d.linhas[atual]);arrasto=null;escolher(atual)}};
   }else{select.hidden=f.hidden=true}
   const input=el(el(raiz,'label','Adicionar figura PNG ou WebP'),'input','');
   input.type='file';input.accept='.png,.webp';input.id='nova-pecas53';
   input.onchange=async()=>{
     const file=input.files[0];if(!file)return;
     try{
       if(file.size>6*1024*1024)throw Error('A figura excede 6 MiB.');
       const url=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(Error('Falha de leitura'));r.readAsDataURL(file)});
       if(!input.isConnected)return;
       const {w,h}=atlas().imagem(url),o={nome:file.name.slice(0,100),foto:d.fotos.length,x:750,y:500,z:500,dx:-w/2,dy:-h,escala:1};
       atual=d.linhas.length;aplicar({fotos:[...d.fotos,url],linhas:[...d.linhas,o]});
     }catch(e){aviso(e.message,true)}
   };
   const painel=el(raiz,'details','');el(painel,'summary','Coleção de figuras e posições');
   const dados=el(painel,'textarea','');dados.rows=3;dados.wrap='off';dados.id='dados-pecas53';
   btn(painel,'Copiar coleção para o campo',()=>{dados.value=JSON.stringify(d)});
   btn(painel,'Substituir coleção',()=>{
     try{
       const novo=JSON.parse(dados.value);FormatoVaalara.seguro(novo);atual=0;aplicar(novo);
     }catch(e){aviso(e.message,true)}
   }).id='aplicar-pecas53';
 }
 const api={validar,desenhar,extras,editar,mover};
 if(typeof module==='undefined')globalThis.Pecas53=api;else module.exports=api;
})();
