'use strict';
(()=>{
 const MB=1024*1024,limite=2*MB,tipos={jpg:'jpeg',jpeg:'jpeg',webp:'webp',png:'png'};
 const sentido={normal:'Original',invertido:'Invertido'};
 const objeto=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(x)&&!(x in Object.prototype)&&x!=='prototype';
 const criar=()=>({retratos:{},mundo:{}});
 const ok=(cond,t)=>{if(!cond)throw Error('Imagens · '+t)};
 function nome(f){
   const m=/^([\w-]+)\.(png|webp|jpe?g)$/i.exec(f);
   ok(m&&id(m[1]),'use ID.png, ID.webp ou ID.jpg.');
   return {id:m[1],tipo:tipos[m[2].toLowerCase()]};
 }
 function tamanho(b,tipo){
   const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
   const ascii=(i,n)=>String.fromCharCode(...b.subarray(i,i+n));
   if(tipo==='png'&&b.length>=24&&v.getUint32(0)===0x89504e47&&v.getUint32(4)===0x0d0a1a0a&&ascii(12,4)==='IHDR')return [v.getUint32(16),v.getUint32(20)];
   if(tipo==='webp'&&b.length>=30&&ascii(0,4)==='RIFF'&&ascii(8,4)==='WEBP'){
     const chunk=ascii(12,4);
     if(chunk==='VP8X')return [1+(v.getUint32(24,true)&0xffffff),1+(v.getUint32(26,true)>>>8)];
     if(chunk==='VP8L'&&b[20]===47){const wh=v.getUint32(21,true);return [1+(wh&16383),1+((wh>>>14)&16383)]}
     if(chunk==='VP8 '&&b[23]===157&&b[24]===1&&b[25]===42)return [v.getUint16(26,true)&16383,v.getUint16(28,true)&16383];
   }
   if(tipo==='jpeg'&&b[0]===255&&b[1]===216){
     for(let i=2;i+8<b.length&&b[i]===255;){
       if(b[i+1]===255){i++;continue}
       if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(b[i+1]))return [v.getUint16(i+7),v.getUint16(i+5)];
       const n=v.getUint16(i+2);if(n<2)break;i+=n+2;
     }
   }
   throw Error('Cabeçalho de imagem incompatível.');
 }
 function dimensoes(url){
   ok(typeof url==='string'&&url.length<=Math.ceil(limite/3)*4+28,'máximo de 2 MiB por imagem.');
   const m=/^data:image\/(png|jpeg|webp);base64,/.exec(url);
   ok(m,'use apenas imagens PNG, JPEG ou WebP incorporadas.');
   const dados=url.slice(m[0].length);
   ok(dados.length*3/4-(dados.endsWith('==')?2:dados.endsWith('=')?1:0)<=limite,'máximo de 2 MiB por imagem.');
   ok(dados.length%4===0&&/^[A-Za-z0-9+/]+={0,2}$/.test(dados),'base64 inválido.');
   const cab=atob(dados.slice(0,m[1]==='jpeg'?131072:48)),bytes=Uint8Array.from(cab,x=>x.charCodeAt(0));
   const [w,h]=tamanho(bytes,m[1]);
   ok(w&&h&&w<=4096&&h<=4096&&w*h<=8388608,'dimensões máximas de 4096 por lado e 8 megapixels.');
   return [w,h];
 }
 function validar(p){
   const d=p.imagens50;if(d===undefined)return;
   ok(objeto(d)&&objeto(d.retratos)&&objeto(d.mundo)&&Object.keys(d.retratos).length<=512&&Object.keys(d.mundo).length<=512,'use até 512 retratos e 512 peças.');
   let total=0;
   function validarUma(k,url){
     ok(id(k),'código inválido.');
     total+=url?.length||0;ok(total<=26*MB,'imagens incorporadas acima de 26 MiB.');
     return dimensoes(url);
   }
   for(const [k,url] of Object.entries(d.retratos))validarUma(k,url);
   for(const [k,a] of Object.entries(d.mundo)){
     ok(objeto(a)&&['peca','folha','criatura'].includes(a.layout)&&Number.isInteger(a.altura)&&a.altura>=4&&a.altura<=600&&[a.perfil,a.costas].every(x=>Object.hasOwn(sentido,x)),'confira altura e orientação da peça.');
     const [w,h]=validarUma(k,a.url);
     if(a.layout==='criatura')ok(w%16===0&&h%(w/16)===0&&h>=w/16,'criatura precisa de 16 colunas de quadros quadrados.');
     if(a.layout==='folha')ok(w===h&&w%5===0,'a folha de '+k+' requer 5 colunas e 5 linhas quadradas.');
   }
 }
 function retrato(p,k){
   const url=id(k)&&p.imagens50?.retratos?.[k];
   if(!url)return null;
   try{dimensoes(url);return url}catch{return null}
 }
 const direcoes=['right','downright','down','downleft','left','upleft','up','upright'];
 function pose(a,t,dir,mov){
   const i=direcoes.indexOf(dir),j=i<0?2:i;
   const linha=[2,1,0,1,2,4,3,4][j],base=[false,true,false,false,true,false,false,true][j];
   const inverter=linha===2?a.perfil==='invertido':linha===4&&a.costas==='invertido';
   return {linha,coluna:mov?Math.floor(t*8)%5:0,flip:base!==inverter};
 }
 const cache=new WeakMap();
 function mundo(ctx,p,k,x,y,t=0,dir='down',mov=false,escala){
   const a=id(k)&&p.imagens50?.mundo?.[k];if(!a||typeof Image==='undefined')return false;
   const salvo=cache.get(a);let img=salvo?.img;
   if(!img||salvo.url!==a.url){
     try{dimensoes(a.url)}catch{return false}
     img=new Image();img.src=a.url;cache.set(a,{img,url:a.url});
   }
   if(!img.complete||!img.naturalWidth)return false;
   const h=escala||a.altura,w=h*img.naturalWidth/img.naturalHeight;
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(x),Math.round(y));
   if(a.layout==='criatura'){
     const c=img.naturalWidth/16,col=Math.floor(t*12)%16;
     if(dir==='left')ctx.scale(-1,1);
     ctx.drawImage(img,col*c,0,c,c,-h/2,-h*.78,h,h);
   }else if(a.layout==='folha'){
     const {linha,coluna,flip}=pose(a,t,dir,mov),c=img.naturalWidth/5;
     if(flip)ctx.scale(-1,1);
     ctx.drawImage(img,coluna*c,linha*c,c,c,-h/2,-h*94/96,h,h);
   }else ctx.drawImage(img,-w/2,-h,w,h);
   ctx.restore();return true;
 }
 function ler(f){
   return new Promise((res,rej)=>{
     const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(Error('Falha na leitura de '+f.name));r.readAsDataURL(f);
   });
 }
 async function lerImagem(f,layout,tipo){
   ok(f.size>0&&f.size<=limite,'máximo de 2 MiB por arquivo · '+f.name);
   const url=await ler(f.slice(0,f.size,'image/'+tipo));
   const [w,h]=dimensoes(url);
   const img=new Image();img.src=url;await img.decode();
   ok(img.naturalWidth===w&&img.naturalHeight===h,'orientação ou cabeçalho incompatível · '+f.name);
   if(layout!=='folha'||tipo==='webp')return url;
   const c=document.createElement('canvas');c.width=w;c.height=h;
   c.getContext('2d').drawImage(img,0,0);
   const codificada=c.toDataURL('image/webp',.96);
   return codificada.length<url.length&&codificada.startsWith('data:image/webp;')?codificada:url;
 }
 let escolhido='',ocupado=false;
 function editar({p,raiz:F,el,btn,campo,mudar,render,aviso}){
   const d=p.imagens50||criar();
   el(F,'h2','Imagens incorporadas');
   el(F,'p','Retratos também aceitam o nome único do ator entre sublinhados. Nomeie cada arquivo pelo código da peça ou do personagem. Use player para o protagonista. Repetir um código substitui a imagem desse grupo. Aceita PNG, WebP e JPEG até 2 MiB por imagem.');
   const info=el(F,'output','');info.id='imagens-prontas50';
   const retratos=Object.keys(d.retratos),ids=Object.keys(d.mundo),folhas=ids.filter(k=>d.mundo[k].layout==='folha');
   info.textContent=String(retratos.length+ids.length);
   Object.assign(info.dataset,{retratos:retratos.length,folhas:folhas.length,pecas:ids.filter(k=>d.mundo[k].layout==='peca').length,criaturas:ids.filter(k=>d.mundo[k].layout==='criatura').length});
   el(F,'span',' imagens no projeto');
   function entrada(t,idInput,layout){
     const f=el(el(F,'label',t),'input','');f.type='file';f.multiple=true;f.accept='.webp,.jpg,.jpeg,.png';f.id=idInput;
     f.onchange=async()=>{
       const arquivos=Array.from(f.files);f.value='';
       if(!arquivos.length||ocupado)return;
       ocupado=true;
       try{
         ok(arquivos.length<=512,'máximo de 512 arquivos por lote.');
         const novo={retratos:{...d.retratos},mundo:{...d.mundo}},vistos=new Set();
         let bruto=0;
         for(const arq of arquivos){
           let {id:k,tipo}=nome(arq.name);
           if(layout==='retrato'&&!Object.hasOwn(p.elenco,k)){
             const partes=k.toLowerCase().split('_');
             const opcoes=Object.keys(p.elenco).filter(id=>partes.includes(id.replace(/^npc_/,'').toLowerCase()));
             ok(opcoes.length===1,'identifique o personagem com um nome único · '+arq.name);
             k=opcoes[0];
           }
           ok(!vistos.has(k),'código repetido · '+k);vistos.add(k);
           const url=await lerImagem(arq,layout,tipo);
           bruto+=url.length;ok(bruto<=26*MB,'lote acima de 26 MiB.');
           if(layout==='retrato')novo.retratos[k]=url;
           else novo.mundo[k]={altura:layout==='folha'?62:layout==='criatura'?29:90,perfil:'normal',costas:'normal',...novo.mundo[k],layout,url};
           info.textContent='Importando '+vistos.size+' / '+arquivos.length;
           if(!F.contains(f))return;
         }
         validar({imagens50:novo});
         ok(new Blob([JSON.stringify({...p,imagens50:novo},null,2)]).size<=64*MB,'o projeto completo supera os 64 MiB permitidos ao abrir.');
         if(layout!=='retrato')escolhido=[...vistos][0];
         mudar(()=>p.imagens50=novo);
       }catch(e){
         if(F.contains(f)){info.textContent=String(retratos.length+ids.length);aviso(e.message,true)}
       }finally{ocupado=false}
     };
   }
   entrada('Retratos de diálogo','retratos50','retrato');
   entrada('Folhas de caminhada · 5 × 5','folhas50','folha');
   entrada('Criaturas · 16 quadros por linha','criaturas52','criatura');
   entrada('Peças estáticas','pecas50','peca');
   el(F,'p','As folhas usam as linhas frente, diagonal frontal, perfil, costas e diagonal traseira. A primeira coluna é o repouso. Folhas PNG ou JPEG podem ser compactadas para WebP. A arte de mundo é independente do retrato.');
   function selecionar(t,k,lista,valor,fn){
     const a=el(el(F,'label',t),'select','');a.id=k;
     for(const codigo of lista)a.add(new Option(codigo,codigo));
     a.value=valor;a.onchange=()=>fn(a.value);return a;
   }
   if(retratos.length){
     const r=selecionar('Retrato','retrato-id50',retratos,retratos[0],v=>img.src=d.retratos[v]);
     const img=el(F,'img','');img.alt='Retrato selecionado';img.src=d.retratos[r.value];img.style.cssText='display:block;max-width:140px;max-height:150px;image-rendering:pixelated';
     btn(F,'Remover retrato',()=>mudar(()=>delete d.retratos[r.value]));
   }
   if(!ids.length)return;
   if(!ids.includes(escolhido))escolhido=ids[0];
   selecionar('Arte no mapa','arte-id50',ids,escolhido,k=>{escolhido=k;render()});
   const a=d.mundo[escolhido];campo(F,'Altura na câmera',a,'altura');
   if(a.layout==='folha'){
     campo(F,'Perfil',a,'perfil',sentido);campo(F,'Diagonal traseira',a,'costas',sentido);
   }
   btn(F,'Remover arte do mapa',()=>mudar(()=>delete d.mundo[escolhido]));
   const cv=el(F,'canvas','');cv.width=384;cv.height=200;cv.style.width='100%';
   const g=cv.getContext('2d');
   return t=>{
     g.fillStyle='#143045';g.fillRect(0,0,384,200);
     const zoom=Math.min(1,88/a.altura);g.save();g.scale(zoom,zoom);
     if(a.layout==='folha')direcoes.forEach((dir,i)=>mundo(g,p,escolhido,(48+96*(i%4))/zoom,(94+Math.floor(i/4)*100)/zoom,t,dir,true));
     else mundo(g,p,escolhido,192/zoom,160/zoom,t);
     g.restore();
   };
 }
 const api={validar,editar,retrato,mundo,criar,pose,nome,dimensoes};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Imagens50=api;
})();

