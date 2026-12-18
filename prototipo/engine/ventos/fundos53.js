'use strict';
(()=>{
 const atlas=()=>typeof module==='undefined'?Atlas50:require('./atlas50');
 function validar(p){
   const colecao=p.profundezas50.fundos53;
   if(!colecao)return;
   let total=0;
   for(const [k,imagem] of Object.entries(colecao)){
     if(!/^[1-9]\d{0,2}$/.test(k)||+k>p.profundezas50.niveis)throw Error('Andar inválido · '+k);
     const d=atlas().imagem(imagem);total+=d.bytes;
     if(total>12*1024*1024||d.w*d.h>4194304)throw Error('Limite de 12 MiB por coleção e 4 megapixels por terreno.');
   }
 }
 const cache=new Map();
 function desenhar(ctx,p,q,n,x,y,t){
   const a=p?.profundezas50,src=a?.fundos53?.[n];
   if(!src||!q.original||a.galerias52?.[n]||!a.livro52?.[n]||q.original.layout!==a.livro52[n].layout||q.piso!==a.livro52[n].terrain.mine.rows.join(''))return false;
   let img=cache.get(src);
   if(!img){img=new Image();img.src=src;cache.set(src,img);if(cache.size>4)cache.delete(cache.keys().next().value)}
   if(!img.naturalWidth)return false;
   ctx.drawImage(img,x-t/2,y-t/2,q.w*t,q.h*t);return true;
 }
 function editar({p,raiz,el,btn,mudar,aviso},andar){
   const a=p.profundezas50;
   const files=el(el(raiz,'label','Arte por andar · andar-001.webp, andar-002.png…'),'input','');
   files.id='fundos53';files.type='file';files.accept='.png,.webp';files.multiple=true;
   el(raiz,'output',String(Object.keys(a.fundos53||{}).length)).id='total-fundos53';
   el(raiz,'p','A arte é vinculada ao terreno importado. Desenhar um novo andar ativa a visualização por células até restaurar a planta.');
   files.onchange=async()=>{
     const lote=Array.from(files.files);files.value='';files.disabled=true;
     try{
       if(lote.reduce((n,f)=>n+f.size,0)>12*1024*1024)throw Error('Lote acima de 12 MiB.');
       const dados={};
       for(const f of lote){
         const m=/^andar-(\d{1,3})\.(png|webp)$/i.exec(f.name);
         if(!m||!a.livro52?.[+m[1]]||dados[+m[1]])throw Error('Número ausente ou repetido · '+f.name);
         dados[+m[1]]=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(Error(f.name));r.readAsDataURL(f)});
       }
       if(!raiz.contains(files))return;
       mudar(()=>{a.fundos53={...a.fundos53,...dados};validar(p)});
     }catch(e){aviso(e.message,true)}finally{files.disabled=false}
   };
   if(a.fundos53)btn(raiz,'Remover arte deste andar',()=>mudar(()=>{delete a.fundos53[andar.value]}));
 }
 const api={validar,editar,desenhar};
 if(typeof module==='undefined')globalThis.Fundos53=api;else module.exports=api;
})();
