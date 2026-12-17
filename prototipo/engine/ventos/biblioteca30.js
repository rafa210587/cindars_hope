'use strict';
(()=>{
 const categorias={peca:'Peça, desenho e movimento',mundo:'Ilha e ambiente',arte:'Sprites e esqueletos',telas:'Interface e som',logica:'Sistemas e regras',projeto:'Aventura completa'};
 const conjuntos={arte:['artes30','poses20','elenco','medidas'],telas:['telas30','painel20'],logica:['blocos30','regras20','voo20','precos']};
 const copiar=structuredClone;
 const objeto=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const idValido=k=>typeof k==='string'&&/^[a-zA-Z][a-zA-Z0-9_-]{0,69}$/.test(k)&&!(k in Object.prototype)&&k!=='prototype';
 const nome=v=>typeof v==='string'&&v.trim()&&v.length<=90&&!/[<>]/.test(v);
 const vazio=()=>({modelos:[],vinculos:{}});
 function conferir(v){
   if(!objeto(v)||v.versao!==1||v.tipo!=='componente30'||!Object.hasOwn(categorias,v.categoria)||!nome(v.nome)||!objeto(v.dados)||!idValido(v.id)||!Number.isSafeInteger(v.revisao)||v.revisao<1)throw Error('Componente incompatível.');
 }
 function validar(p){
   const b=p.biblioteca30;
   if(!objeto(b)||!Array.isArray(b.modelos)||b.modelos.length>160||!objeto(b.vinculos))throw Error('Biblioteca inválida.');
   const ids=new Set();
   for(const v of b.modelos){conferir(v);if(ids.has(v.id))throw Error('Modelo duplicado.');ids.add(v.id)}
   for(const [id,v] of Object.entries(b.vinculos))if(!idValido(id)||!ids.has(v))throw Error('Vínculo sem modelo.');
 }
 const pegar=(p,id)=>p.mapas.flatMap(m=>m.objetos).find(o=>o.id===id);
 function capturar(p,cat,id,m){
   let d={};
   if(cat==='peca'){
     const rig=p.artes30?.rigs[id];
     d={id,peca:pegar(p,id),estilo:p.mundo20?.pecas[id],casa:p.casas30?.[id],visual:p.elenco?.[id],medidas:p.medidas?.[id],poses:p.poses20?.[id],rig,
       sprites:p.artes30?.sprites.filter(s=>rig?.ossos.some(b=>b.arte===s.id||Object.values(b.vistas||{}).some(v=>v.arte===s.id)))||[]};
     if(!d.peca&&id!=='player')throw Error('Escolha uma peça existente.');
   }else if(cat==='mundo'){
     d={mapa:m,ambiente:p.mundo20?.ambientes[m.id],fisica:p.fisica30?.[m.id],pecas:m.objetos.map(o=>capturar(p,'peca',o.id,m))};
   }else if(cat==='projeto'){
     const {biblioteca30,...v}=p;d=v;
   }else for(const k of conjuntos[cat])if(p[k])d[k]=p[k];
   if(!Object.keys(d).length)throw Error('Crie o conteúdo antes de guardar.');
   return JSON.parse(JSON.stringify(d));
 }
 function vestir(p,id,d){
   const a=pegar(p,id);
   if(!a&&id!=='player')throw Error('Destino não encontrado.');
   if(a&&d.peca){
     if(a.tipo!==d.peca.tipo)throw Error('Escolha uma peça do tipo '+d.peca.tipo+'.');
     const i=a.i;Object.assign(a,copiar(d.peca),{id,i});
   }
   if(d.estilo){p.mundo20??={ambientes:{},pecas:{}};p.mundo20.pecas[id]=copiar(d.estilo)}
   for(const [k,chave] of Object.entries({casa:'casas30',visual:'elenco',medidas:'medidas',poses:'poses20'})){
     if(d[k]){p[chave]??={};p[chave][id]=copiar(d[k])}
   }
   if(d.rig){
     p.artes30??=Artes30.criar();
     const r=copiar(d.rig),troca=new Map();
     for(const s of d.sprites){
       const lista=p.artes30.sprites;
       const mesmo=lista.find(v=>JSON.stringify({...v,id:s.id})===JSON.stringify(s));
       if(mesmo){troca.set(s.id,mesmo.id);continue}
       let i=1;while(lista.some(v=>v.id==='s'+i))i++;
       const novo='s'+i;troca.set(s.id,novo);lista.push({...copiar(s),id:novo});
     }
     for(const b of r.ossos)if(b.arte)b.arte=troca.get(b.arte);
     for(const b of r.ossos)for(const v of Object.values(b.vistas||{}))if(v.arte)v.arte=troca.get(v.arte);
     p.artes30.rigs[id]=r;
   }
 }
 function aplicar(p,v,id,m){
   conferir(v);
   const d=copiar(v.dados);
   if(v.categoria==='peca')vestir(p,id,d);
   else if(v.categoria==='mundo'){
     const destino=p.mapas.indexOf(m);
     if(destino<0)throw Error('Escolha um mapa.');
     p.mapas[destino]={...d.mapa,id:m.id};
     if(d.ambiente){p.mundo20??={ambientes:{},pecas:{}};p.mundo20.ambientes[m.id]=d.ambiente}
     if(d.fisica){p.fisica30??={};p.fisica30[m.id]=d.fisica}
     for(const o of d.pecas)vestir(p,o.id,o);
   }else if(v.categoria==='projeto'){
     const b=p.biblioteca30;
     globalThis.Rotas.validar(d);
     for(const k of Object.keys(p))delete p[k];
     Object.assign(p,d,{biblioteca30:b});b.vinculos={};
   }else for(const k of conjuntos[v.categoria])if(d[k])p[k]=d[k];
 }
 function gravar(b,cat,t,d){
   let n=1;while(b.modelos.some(v=>v.id==='modelo'+n))n++;
   const v={tipo:'componente30',versao:1,id:'modelo'+n,categoria:cat,nome:t,revisao:1,dados:copiar(d)};
   conferir(v);b.modelos.push(v);return v;
 }
 function atualizar(p,v,d){
   v.dados=d;v.revisao++;
   if(v.categoria==='peca')for(const [k,modelo] of Object.entries(p.biblioteca30.vinculos))if(modelo===v.id)vestir(p,k,d);
 }
 let cat='peca',id='player',atual='';
 function editar({raiz:F,p,el,btn,mudar,mapa,render,aviso}){
   const b=p.biblioteca30||vazio();
   const lista={player:p.protagonista,...Object.fromEntries(p.mapas.flatMap(m=>m.objetos.map(o=>[o.id,o.nome])))};
   if(!lista[id])id='player';
   function selecao(t,l,v,k,fn){
     const s=el(el(F,'label',t),'select','');s.id=k;
     for(const [i,n] of Object.entries(l))s.add(new Option(n+' · '+i,i));s.value=v;s.onchange=()=>{fn(s.value);render()};
   }
   el(F,'h2','Biblioteca');
   selecao('Criar a partir de',categorias,cat,'categoria30',v=>cat=v);
   selecao('Peça de origem ou destino',lista,id,'origem30',v=>id=v);
   const n=el(el(F,'label','Nome da criação'),'input','');n.id='nome-modelo30';n.value=cat==='peca'?lista[id]:categorias[cat];
   const guardar=(c,t,d)=>{p.biblioteca30=b;atual=gravar(b,c,t,d).id};
   btn(F,'Guardar modelo',()=>mudar(()=>guardar(cat,n.value,capturar(p,cat,id,mapa())))).id='guardar30';
   const file=el(F,'input','');file.type='file';file.accept='.json';file.id='importar30';file.style.display='none';
   btn(F,'Importar componente',()=>file.click());
   file.onchange=async()=>{
     try{
       const f=file.files[0];if(!f)return;if(f.size>2**24)throw Error('Máximo de 16 MiB.');
       const v=JSON.parse(await f.text());FormatoVaalara.seguro(v);conferir(v);
       if(F.contains(file))mudar(()=>guardar(v.categoria,v.nome,v.dados));
     }catch(e){aviso(e.message,true)}finally{file.value=''}
   };
   const v=b.modelos.find(x=>x.id===atual)||b.modelos[0];if(!v)return;
   selecao('Acervo',Object.fromEntries(b.modelos.map(x=>[x.id,x.nome+' · v'+x.revisao])),v.id,'modelo30',x=>atual=x);
   el(F,'p',categorias[v.categoria]+'. Aplicar substitui a seleção. Sistemas usam IDs de peças correspondentes. Desfaça com ↶.');
   function usar(ligar){
     mudar(()=>{
       aplicar(p,v,id,mapa());
       if(v.categoria==='peca'){if(ligar)b.vinculos[id]=v.id;else delete b.vinculos[id]}
       FormatoVaalara.seguro(p);MotorRotas.validar(p,true);
     });
   }
   btn(F,'Aplicar cópia',()=>usar(false)).id='copiar30';
   if(v.categoria==='peca'){
     btn(F,'Vincular instância',()=>usar(true)).id='vincular30';
     const ligadas=Object.keys(b.vinculos).filter(k=>b.vinculos[k]===v.id);
     el(F,'p','Instâncias vinculadas · '+(ligadas.join(', ')||'nenhuma'));
     if(b.vinculos[id])btn(F,'Desvincular',()=>mudar(()=>delete b.vinculos[id]));
   }
   btn(F,'Criar variante',()=>mudar(()=>guardar(v.categoria,n.value+' · variante',v.dados))).id='variante30';
   btn(F,'Atualizar com a seleção',()=>mudar(()=>atualizar(p,v,capturar(p,v.categoria,id,mapa())))).id='atualizar30';
   btn(F,'Exportar componente',()=>{
     const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(v)],{type:'application/json'}));
     a.download=v.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
   }).id='exportar30';
   btn(F,'Remover modelo',()=>mudar(()=>{b.modelos.splice(b.modelos.indexOf(v),1);for(const k in b.vinculos)if(b.vinculos[k]===v.id)delete b.vinculos[k]}));
 }
 const api={editar,validar,conferir,capturar,aplicar,gravar,atualizar,vazio};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Biblioteca30=api;
})();
