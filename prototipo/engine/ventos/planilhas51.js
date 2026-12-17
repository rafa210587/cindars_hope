'use strict';
(()=>{
 const vida=()=>typeof module==='undefined'?Vida50:require('./vida50');
 function projetar(p,m,frontal){
   if(!!m.frontal51===frontal)return;
   if(frontal)m.frontal51=true;else delete m.frontal51;
   if(!p.atlas50)return;
   p.atlas50.recortes=p.atlas50.recortes.map(r=>{
     if(r[0]!=='@'+m.id)return r;
     const x=r[6]+r[8]/2,y=r[10]??r[7]+r[9],a=r.slice();
     const u=frontal?(x/92+y/48)*64:(x/64-y/52)*46;
     const v=frontal?(y/48-x/92)*52:(x/64+y/52)*24;
     a[6]+=u-x;a[7]+=v-y;if(a.length===11)a[10]=v;
     return a;
   });
 }
 function campos(k){
   if(!Object.hasOwn(vida().tabelas,k))throw Error('Tabela desconhecida · '+k);
   return vida().tabelas[k].replaceAll('#','').split(' ');
 }
 function ler(nome,texto){
   const k=nome.replace(/\.tsv$/i,''),cs=campos(k);
   const [h,...linhas]=texto.replace(/^\uFEFF/,'').replaceAll('\r','').split('\n');
   const chaves=h.split('\t').map(x=>x.trim());
   if(chaves.length!==cs.length||cs.some(c=>!chaves.includes(c)))throw Error(nome+' · colunas esperadas '+cs.join(', '));
   const ordem=cs.map(c=>chaves.indexOf(c));
   const dados=linhas.filter(l=>l.trim()).map((l,i)=>{
     const a=l.split('\t');
     if(a.length!==cs.length)throw Error(nome+' · confira linha '+(i+2));
     return ordem.map(j=>a[j]).join('\t');
   });
   return [k,vida().linhas(k,dados.join('\n'))];
 }
 function gravar(k,linhas){
   const cs=campos(k);
   return [cs,...linhas.map(r=>cs.map(c=>String(r[c]??'')))].map(a=>a.map(v=>{
     if(/[\t\r\n]/.test(v))throw Error('Remova quebras de linha ou tabulações do campo.');
     return v;
   }).join('\t')).join('\n');
 }
 function editar({raiz:F,p,el,btn,mudar,aviso}){
   const box=el(F,'details','');F.prepend(box);el(box,'summary','Caderno de tabelas · importar e revisar');
   el(box,'p','Cada arquivo TSV representa uma tabela. A primeira linha identifica as colunas em qualquer ordem. Revise antes de substituir. Desfazer recupera o lote inteiro.');
   const select=document.getElementById('tabela50'),k=select.value;
   btn(box,'Baixar '+k+'.tsv',()=>{try{
     const a=document.createElement('a');a.download=k+'.tsv';
     const url=URL.createObjectURL(new Blob([gravar(k,p.vida50[k])],{type:'text/tab-separated-values;charset=utf-8'}));
     a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
   }catch(e){aviso(e.message,true)}});
   const f=el(box,'input','');f.type='file';f.id='caderno51';f.accept='.tsv';f.multiple=true;
   const lista=el(box,'div',''),saida=el(box,'output','');saida.id='resumo51';
   let lote=new Map();
   const aplicar=btn(box,'Aplicar tabelas selecionadas',()=>mudar(()=>{
     for(const [k,r] of lote)if(r.incluir.checked)p.vida50[k]=r.linhas;
     vida().validar(p);
   }));aplicar.disabled=true;aplicar.id='aplicar51';
   f.onchange=async()=>{
     const arquivos=Array.from(f.files);f.disabled=true;f.value='';lista.replaceChildren();aplicar.disabled=true;lote=new Map();saida.textContent='';
     try{
       if(!arquivos.length||arquivos.length>Object.keys(vida().tabelas).length||arquivos.reduce((n,a)=>n+a.size,0)>4*1024*1024)throw Error('Escolha até 4 MiB em tabelas distintas.');
       for(const arq of arquivos){
         const [k,linhas]=ler(arq.name,await arq.text());
         if(lote.has(k))throw Error('Tabela duplicada · '+k);
         const incluir=el(el(lista,'label',k+' · '+p.vida50[k].length+' → '+linhas.length),'input','');incluir.type='checkbox';incluir.checked=true;
         lote.set(k,{linhas,incluir});
         const previa=el(lista,'details','');el(previa,'summary','Amostra de '+k);const area=el(previa,'pre',gravar(k,linhas.slice(0,4)));area.style.overflow='auto';
       }
       saida.textContent=lote.size+' tabelas';aplicar.disabled=false;
     }catch(e){lista.replaceChildren();saida.textContent=e.message;aviso(e.message,true)}
     finally{f.disabled=false}
   };
 }
 const api={editar,ler,gravar,projetar};
 if(typeof module==='undefined')globalThis.Planilhas51=api;else module.exports=api;
})();
