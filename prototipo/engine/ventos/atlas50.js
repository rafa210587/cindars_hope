'use strict';
(()=>{
 const teto=6*1024*1024;
 const criar=()=>({paginas:{},recortes:[]});
 const ok=(cond,msg)=>{if(!cond)throw Error('Atlas · '+msg)};
 const chave=v=>typeof v==='string'&&/^[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,99}$/.test(v)&&!(v in Object.prototype)&&v!=='prototype';
 const faixa=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
 const objeto=a=>a&&typeof a==='object'&&!Array.isArray(a);
 function imagem(url){
   ok(typeof url==='string'&&url.length<=teto*4/3+32,'página acima de 6 MiB.');
   const m=/^data:image\/(png|webp);base64,/.exec(url);ok(m,'use PNG ou WebP incorporado.');
   const dados=url.slice(m[0].length);
   ok(dados.length%4===0&&/^[A-Za-z0-9+/]+={0,2}$/.test(dados),'base64 inválido.');
   const bytes=dados.length*3/4-(dados.endsWith('==')?2:dados.endsWith('=')?1:0);
   const b=Uint8Array.from(atob(dados.slice(0,48)),c=>c.charCodeAt(0)),v=new DataView(b.buffer);
   const texto=(i,n)=>String.fromCharCode(...b.subarray(i,i+n));
   let w=0,h=0;
   if(m[1]==='png'&&b.length>=24&&v.getUint32(0)===0x89504e47&&v.getUint32(4)===0x0d0a1a0a&&texto(12,4)==='IHDR'){
     w=v.getUint32(16);h=v.getUint32(20);
   }else if(m[1]==='webp'&&b.length>=30&&texto(0,4)==='RIFF'&&texto(8,4)==='WEBP'){
     const tipo=texto(12,4);
     if(tipo==='VP8X'){w=1+(v.getUint32(24,true)&0xffffff);h=1+(v.getUint32(26,true)>>>8)}
     if(tipo==='VP8L'&&b[20]===47){const a=v.getUint32(21,true);w=1+(a&16383);h=1+((a>>>14)&16383)}
     if(tipo==='VP8 '&&b[23]===157&&b[24]===1&&b[25]===42){w=v.getUint16(26,true)&16383;h=v.getUint16(28,true)&16383}
   }
   ok(w&&h&&w<=8192&&h<=8192&&w*h<=16777216,'cabeçalho ou tamanho de imagem inválido.');
   return {w,h,bytes};
 }
 function ler(tsv){
   return tsv.trim().split(/\r?\n/).filter(l=>l.trim()).map((l,i)=>{
     const col=l.split('\t').map(x=>x.trim());
     ok([10,11].includes(col.length)&&col.every(Boolean),'esperados 10 campos por linha e ordem Y opcional · linha '+(i+1));
     return [...col.slice(0,2),...col.slice(2).map(Number)];
   });
 }
 function validar(p){
   const d=p.atlas50;if(d===undefined)return;
   ok(objeto(d)&&objeto(d.paginas)&&Object.keys(d.paginas).length<=128&&Array.isArray(d.recortes)&&d.recortes.length<=8192,'máximo de 128 páginas e 8192 recortes.');
   const tamanhos=new Map();let total=0,pixels=0;
   for(const [k,url] of Object.entries(d.paginas)){
     ok(chave(k),'nome de página inválido.');
     const info=imagem(url);total+=info.bytes;pixels+=info.w*info.h;
     ok(total<=teto,'páginas acima de 6 MiB. Ative compactação para PNG ou divida o conjunto.');
     ok(pixels<=80*1024*1024,'conjunto acima de 80 megapixels.');
     tamanhos.set(k,info);
   }
   const destinos=new Set(p.mapas.flatMap(m=>['@'+m.id,...m.objetos.map(o=>o.id)]));
   for(const [i,r] of d.recortes.entries()){
     const erro=' na linha '+(i+1);
     ok(Array.isArray(r)&&[10,11].includes(r.length),'colunas inválidas'+erro);
     const [id,k,x,y,w,h,dx,dy,l,a,z]=r,q=tamanhos.get(k);
     ok(destinos.has(id),'peça ou mapa ausente'+erro+' · '+id);
     ok(q,'página ausente'+erro+' · '+k);
     ok(faixa(x,0,q.w)&&faixa(y,0,q.h)&&faixa(w,.01,q.w-x+1e-7)&&faixa(h,.01,q.h-y+1e-7),'recorte fora da página'+erro);
     ok(faixa(dx,-65536,65536)&&faixa(dy,-65536,65536)&&faixa(l,.01,8192)&&faixa(a,.01,8192),'posição ou tamanho inválido'+erro);
     if(r.length===11)ok(id.startsWith('@')&&faixa(z,-65536,65536),'ordem Y só se aplica à decoração de mapa'+erro);
   }
 }
 const memoria=new WeakMap();
 function indice(d){
   let v=memoria.get(d);
   if(v&&v.recortes===d.recortes&&v.paginas===d.paginas)return v;
   const grupos=new Map();
   for(const r of d.recortes){
     if(!grupos.has(r[0]))grupos.set(r[0],[]);
     grupos.get(r[0]).push(r);
   }
   v={grupos,paginas:d.paginas,recortes:d.recortes,cache:new Map(),adornos:new Map()};memoria.set(d,v);
   return v;
 }
 function carregar(v,k){
   if(typeof Image==='undefined')return null;
   let img=v.cache.get(k);
   if(!img){
     const url=v.paginas[k];if(!url)return null;
     imagem(url);img=new Image();img.src=url;v.cache.set(k,img);
   }
   return img.complete&&img.naturalWidth?img:null;
 }
 function pintar(g,v,rs,x,y){
   const imagens=rs.map(r=>carregar(v,r[1]));if(imagens.some(img=>!img))return false;
   g.save();g.imageSmoothingEnabled=false;
   try{
     for(const [i,r] of rs.entries())g.drawImage(imagens[i],r[2],r[3],r[4],r[5],x+r[6],y+r[7],r[8],r[9]);
   }finally{g.restore()}
   return true;
 }
 function desenhar(ctx,p,id,x,y){
   if(!p.atlas50)return false;
   const v=indice(p.atlas50),rs=v.grupos.get(id);
   return rs?pintar(ctx,v,rs,x,y):false;
 }
 function altura(p,id){
   const rs=p.atlas50&&indice(p.atlas50).grupos.get(id);
   return rs?.reduce((a,r)=>Math.max(a,-r[7]),0)||0;
 }
 function extras(p,m){
   if(!p.atlas50)return [];
   const v=indice(p.atlas50),k='@'+m.id;
   if(!v.adornos.has(k))v.adornos.set(k,(v.grupos.get(k)||[]).map(r=>({
     x:r[6]+r[8]/2,y:r[10]??r[7]+r[9],desenhar:ctx=>pintar(ctx,v,[r],0,0)
   })));
   return v.adornos.get(k);
 }
 function arquivo(f,tipo){
   return new Promise((resolve,reject)=>{
     const a=new FileReader();a.onload=()=>resolve(a.result);a.onerror=()=>reject(Error('Falha na leitura de '+f.name));
     a.readAsDataURL(f.slice(0,f.size,'image/'+tipo));
   });
 }
 async function importar(f,compactar){
   const m=/^(.+)\.(png|webp)$/i.exec(f.name);
   ok(m&&chave(m[1]),'nome inválido · '+f.name);
   ok(f.size&&f.size<=teto,'página acima de 6 MiB · '+f.name);
   const tipo=m[2].toLowerCase(),url=await arquivo(f,tipo),info=imagem(url);
   const img=new Image();img.src=url;await img.decode();
   ok(img.naturalWidth===info.w&&img.naturalHeight===info.h,'tamanho incompatível · '+f.name);
   if(compactar&&tipo==='png'){
     const c=document.createElement('canvas');c.width=info.w;c.height=info.h;
     c.getContext('2d').drawImage(img,0,0);
     const outra=c.toDataURL('image/webp',.96);c.width=c.height=1;
     if(outra.startsWith('data:image/webp;')&&outra.length<url.length)return [m[1],outra];
   }
   return [m[1],url];
 }
 function recortar(a,b,w,h){
   const eixo=(i,n)=>{
     const min=Math.min(n-1,Math.max(0,Math.floor(Math.min(a[i],b[i]))));
     return [min,Math.max(1,Math.min(n,Math.ceil(Math.max(a[i],b[i])))-min)];
   };
   const [x,l]=eixo(0,w),[y,t]=eixo(1,h);return [x,y,l,t];
 }
 function posicionar(r,[x,y],[cx,cy]){
   const copia=r.slice();
   copia[6]=Math.round(x-cx-r[8]/2);copia[7]=Math.round(y-cy-r[9]);
   if(copia.length===11)copia[10]+=copia[7]-r[7];
   return copia;
 }
 function camadas(d,i,r){
   const recortes=d.recortes.slice();
   ok(Number.isInteger(i)&&i>=-1&&i<recortes.length,'camada inexistente.');
   if(i===-1){ok(r,'escolha uma camada.');recortes.push(r)}
   else if(r)recortes[i]=r;
   else recortes.splice(i,1);
   return {...d,recortes};
 }
 const ultimaPagina=new WeakMap();
 function visual({p,el,btn,raiz:F,mapa,mudar,aviso},sel){
   const m=mapa(),d=p.atlas50,V=VistaRotas,alvoMapa='@'+m.id;
   const destinos=new Map([[alvoMapa,[0,0]],...m.objetos.map(o=>[o.id,Paisagem.pos(m,o.i)])]);
   const palco=document.getElementById('palco'),base=document.getElementById('mapa');
   el(palco,'style','#palco + #mapa{display:none}');
   el(palco,'p','Clique na cena para posicionar o pé da arte ou arraste para mover. Aplique a camada para confirmar.');
   const cena=el(palco,'canvas','');cena.id='cena-atlas50';cena.width=base.width;cena.height=base.height;
   const g=cena.getContext('2d');
   const escolher=(titulo,id)=>{
     const a=el(el(F,'label',titulo),'select','');a.id=id;return a;
   };
   const linha=escolher('Camada em '+m.nome,'camada-atlas50');
   linha.add(new Option('Nova camada','-1'));
   for(const [i,r] of d.recortes.entries())if(destinos.has(r[0]))linha.add(new Option((i+1)+' · '+r[0]+' · '+r[1],i));
   const alvo=escolher('Ancorar em','alvo-atlas50');
   alvo.add(new Option('Decoração livre do mapa',alvoMapa));
   for(const o of m.objetos)alvo.add(new Option((o.nome||o.tipo)+' · '+o.id,o.id));
   el(F,'p','Arraste sobre a página para recortar. Uma camada em uma peça acompanha seus movimentos e substitui o desenho padrão.');
   const folha=el(F,'canvas','');folha.id='folha-atlas50';folha.style.background='#243e4e';
   const ctx=folha.getContext('2d'),img=new Image();
   const grade=el(F,'div','');grade.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:0 8px';
   const campos=['Origem X','Origem Y','Largura','Altura','Deslocamento X','Deslocamento Y','Largura final','Altura final'].map((nome,i)=>{
     const campo=el(el(grade,'label',nome),'input','');campo.type='number';campo.step='any';campo.id='valor-atlas50-'+i;
     campo.onchange=()=>{
       const novo=r.slice();novo[i+2]=campo.valueAsNumber;
       try{validar({...p,atlas50:camadas(d,+linha.value,novo)});exibir(novo)}
       catch(e){aviso(e.message,true);campo.value=r[i+2]}
     };
     return campo;
   });
   let r,previa,cam,origem,escala;
   function exibir(novo){
     r=novo;campos.forEach((a,i)=>a.value=r[i+2]);
     previa={...p,atlas50:camadas(d,+linha.value,r)};
     pintarFolha();
   }
   function pintarFolha(){
     if(!img.complete||!img.naturalWidth||!r)return;
     ctx.clearRect(0,0,folha.width,folha.height);
     ctx.drawImage(img,0,0,folha.width,folha.height);
     ctx.strokeStyle='#ffcc60';ctx.lineWidth=Math.max(1,folha.width/180);
     ctx.strokeRect(r[2]*escala,r[3]*escala,r[4]*escala,r[5]*escala);
   }
   function pagina(ativa){
     origem=null;
     const k=sel.value,{w,h}=imagem(d.paginas[k]);
     ultimaPagina.set(p,k);
     escala=Math.min(1,1800/Math.max(w,h));
     folha.width=Math.ceil(w*escala);folha.height=Math.ceil(h*escala);
     img.onload=pintarFolha;img.src=d.paginas[k];
     const l=Math.min(64,w),a=Math.min(64,h);
     const [x,y]=alvo.value===alvoMapa?Paisagem.pos(m,Math.floor(m.h/2)*m.w+Math.floor(m.w/2)):[0,0];
     exibir(ativa||[alvo.value,k,0,0,l,a,x-l/2,y-a,l,a]);
     if(!ativa)previa=null;
   }
   function ponto(c,e){
     const a=c.getBoundingClientRect();return [(e.clientX-a.left)/a.width,(e.clientY-a.top)/a.height];
   }
   function pixel(e){return ponto(folha,e).map((v,i)=>v*(i?img.naturalHeight:img.naturalWidth))}
   folha.onpointerdown=e=>{
     if(!e.isPrimary||!img.naturalWidth||!img.complete)return;
     folha.setPointerCapture(e.pointerId);origem=pixel(e);
   };
   folha.onpointermove=e=>{
     if(!origem||!e.isPrimary)return;
     const [x,y,l,a]=recortar(origem,pixel(e),img.naturalWidth,img.naturalHeight);
     exibir([...r.slice(0,2),x,y,l,a,r[6]+(r[8]-l)/2,r[7]+r[9]-a,l,a,...r.slice(10)]);
   };
   folha.onpointerup=e=>{folha.onpointermove(e);origem=null};
   folha.onlostpointercapture=()=>origem=null;
   function mover(e){
     if(!cam||!e.isPrimary)return;
     const [x,y]=ponto(cena,e);
     exibir(posicionar(r,[(x*cena.width-cam.x)/cam.k,(y*cena.height-cam.y)/cam.k],destinos.get(alvo.value)));
   }
   cena.onpointerdown=e=>{cena.setPointerCapture(e.pointerId);mover(e)};
   cena.onpointermove=e=>{if(cena.hasPointerCapture(e.pointerId))mover(e)};
   alvo.onchange=()=>{
     const [x,y]=alvo.value===alvoMapa?destinos.get(r[0]):[0,0];
     exibir([alvo.value,...r.slice(1,6),x-r[8]/2,y-r[9],r[8],r[9]]);
   };
   function aplicar(novo){
     const atlas50=camadas(d,+linha.value,novo);
     try{validar({...p,atlas50});mudar(()=>p.atlas50=atlas50)}catch(e){aviso(e.message,true)}
   }
   const salvar=btn(F,'Aplicar camada',()=>aplicar(r));salvar.id='gravar-atlas50';salvar.className='primario';
   const remover=btn(F,'Excluir camada',()=>aplicar(null));remover.id='remover-atlas50';
   if(Object.hasOwn(d.paginas,ultimaPagina.get(p)))sel.value=ultimaPagina.get(p);
   linha.onchange=()=>{
     const atual=d.recortes[+linha.value];remover.disabled=!atual;
     alvo.value=atual?.[0]||alvoMapa;
     if(atual)sel.value=atual[1];
     pagina(atual);
   };
   sel.onchange=()=>pagina();linha.onchange();
   return t=>{
     if(!previa){
       cam=V.camera(m,cena.width,cena.height,1,null);
       g.drawImage(base,0,0);return;
     }
     V.aplicar(previa);
     try{
       cam=V.camera(m,cena.width,cena.height,1,null);
       Paisagem.ceu(g,cena.width,cena.height,t,m);
       V.desenhar(g,m,cam,t,{foco:alvo.value,elenco:p.elenco,medidas:p.medidas});
       const [x,y]=destinos.get(alvo.value);
       g.lineWidth=2;g.strokeStyle='#ffe38c';
       g.strokeRect(cam.x+(x+r[6])*cam.k,cam.y+(y+r[7])*cam.k,r[8]*cam.k,r[9]*cam.k);
     }finally{V.aplicar(p)}
   };
 }
 function editar(api){
   const {p,raiz:F,el,btn,mudar,aviso}=api;let tick;
   const d=p.atlas50||criar(),ids=Object.keys(d.paginas);
   el(F,'h2','Atlas e fachadas');
   el(F,'p','Importe páginas PNG ou WebP. Use o nome sem extensão na grade. Reimportar o mesmo nome substitui a página. Limite total de 6 MiB antes da codificação em texto.');
   const compactar=el(el(F,'label','Compactar PNG para WebP'),'input','');compactar.type='checkbox';compactar.id='compactar50';
   const input=el(F,'input','');input.type='file';input.multiple=true;input.accept='.png,.webp';input.id='paginas50';
   el(F,'span','Páginas carregadas · ');const info=el(F,'output',String(ids.length));info.id='paginas-prontas50';
   input.onchange=async()=>{
     const arquivos=Array.from(input.files);input.value='';if(!arquivos.length)return;
     input.disabled=compactar.disabled=true;
     try{
       ok(arquivos.length<=128,'até 128 páginas por lote.');
       const paginas={...d.paginas},vistos=new Set();let total=0;
       for(const f of arquivos){
         const [id,url]=await importar(f,compactar.checked);if(!F.contains(input))return;
         ok(!vistos.has(id),'arquivo repetido · '+id);
         vistos.add(id);paginas[id]=url;total+=imagem(url).bytes;
         ok(total<=teto,'o lote ultrapassa 6 MiB.');
         info.textContent='Importando '+vistos.size+' / '+arquivos.length;
       }
       const atlas50={...d,paginas};validar({...p,atlas50});
       mudar(()=>p.atlas50=atlas50);
     }catch(e){if(F.contains(input)){info.textContent=String(ids.length);aviso(e.message,true)}}
     finally{input.disabled=compactar.disabled=false}
   };
   if(ids.length){
     const sel=el(F,'select','');sel.id='pagina-atlas50';
     for(const k of ids){const q=imagem(d.paginas[k]);sel.add(new Option(k+' · '+q.w+' × '+q.h,k))}
     tick=visual(api,sel);
     btn(F,'Excluir página sem recortes',()=>mudar(()=>{
       const paginas={...d.paginas};delete paginas[sel.value];const atlas50={...d,paginas};validar({...p,atlas50});p.atlas50=atlas50;
     }));
   }
   el(F,'h3','Camadas na ordem de desenho');
   el(F,'p','Cole colunas separadas por tabulação. Peça, página, X, Y, largura, altura, deslocamento X, deslocamento Y, largura final, altura final. A origem da peça fica no centro da sua base. A última camada fica na frente.');
   el(F,'p','Para decoração, use @ seguido do código do mapa. Os deslocamentos passam a indicar o canto superior esquerdo em coordenadas do mundo. Uma 11ª coluna pode definir a posição Y para ordenação.');
   const grade=el(F,'textarea','');grade.id='recortes50';grade.rows=9;grade.wrap='off';grade.value=d.recortes.map(r=>r.join('\t')).join('\n');
   grade.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();grade.setRangeText('\t',grade.selectionStart,grade.selectionEnd,'end')}};
   btn(F,'Aplicar grade',()=>{
     try{
       const atlas50={...d,recortes:ler(grade.value)};validar({...p,atlas50});
       mudar(()=>p.atlas50=atlas50);
     }catch(e){aviso(e.message,true)}
   }).id='aplicar-recortes50';
   el(F,'span','Recortes ativos · ');el(F,'output',String(d.recortes.length)).id='recortes-prontos50';
   return tick;
 }
 const api={pagina:(p,k)=>p.atlas50&&carregar(indice(p.atlas50),k),criar,ler,validar,editar,desenhar,extras,altura,imagem,camadas,posicionar,recortar};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Atlas50=api;
})();
