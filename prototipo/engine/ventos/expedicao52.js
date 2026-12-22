'use strict';
(()=>{
 const ok=(v,msg)=>{if(!v)throw Error('Expedição · '+msg)};
 const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
 const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_.-]{1,120}$/.test(v)&&!(v in Object.prototype)&&v!=='prototype';
 const ponto=v=>v&&[v.x,v.y].every(x=>Number.isFinite(x)&&x>=0&&x<=1);
 function abrir(v,limite){
   if(!v?.codec)return v;
   if(v.codec==='floor-lz-1'){
     ok(obj(v.floors)&&Object.keys(v.floors).length<=limite&&Object.keys(v.floors).every(k=>/^\d+-\d+$/.test(k)),'índice de andar inválido.');
     const estado=globalThis.AndaresCompactos||(typeof require==='function'&&require('../../andares-compactos'));
     ok(estado?.abrirAndares,'leitor de andares indisponível.');
     return estado.abrirAndares(v,texto=>{
       const f=JSON.parse(texto);
       (typeof module==='undefined'?FormatoVaalara:require('../formato')).seguro(f);
       return f;
     });
   }
   ok(v.codec==='floor-tokens-1'&&obj(v.floors)&&Object.keys(v.floors).length<=limite,'arquivo compactado incompatível.');
   const saida={};let total=0;
   for(const [k,d] of Object.entries(v.floors)){
     ok(/^\d+-\d+$/.test(k)&&obj(d)&&Array.isArray(d.dictionary)&&typeof d.packed==='string'&&d.dictionary.length<=50000,'índice de andar inválido.');
     for(const t of d.dictionary)ok(typeof t==='string'&&t.length<=65536&&typeof JSON.parse(t)==='string','token inválido.');
     total+=d.packed.length;
     const texto=d.packed.replace(/~([0-9a-z]+);/g,(_,s)=>{
       const t=d.dictionary[parseInt(s,36)];
       ok(typeof t==='string'&&(total+=t.length)<=24*1024*1024,'dicionário corrompido ou acima do limite.');return t;
     });
     const f=JSON.parse(texto);
     (typeof module==='undefined'?FormatoVaalara:require('../formato')).seguro(f);
     saida[k]=f;
   }
   return saida;
 }
 function adaptar(p,f,local){
   const mine=f?.terrain?.mine,rows=mine?.rows,w=rows?.[0]?.length,h=rows?.length;
   ok(Array.isArray(rows)&&int(w,5,192)&&int(h,5,128)&&rows.every(t=>typeof t==='string'&&t.length===w&&/^[.#]+$/.test(t)),'terreno inválido.');
   const piso=rows.join(''),livres=[];
   for(let i=0;i<piso.length;i++)if(piso[i]==='.')livres.push(i);
   ok(livres.length>1&&Array.isArray(f.enemies)&&f.enemies.length<=512&&Array.isArray(f.nodes)&&f.nodes.length<=512,'conteúdo fora do limite.');
   function celula(v){
     ok(ponto(v),'posição inválida.');
     const x=Math.min(w-1,Math.floor(v.x*w)),y=Math.min(h-1,Math.floor(v.y*h));
     if(piso[x+y*w]==='.')return x+y*w;
     const d=i=>(i%w-x)**2+(Math.floor(i/w)-y)**2;
     return livres.reduce((a,b)=>d(a)<=d(b)?a:b);
   }
   const chaves=new Set();
   function entidade(o){
     ok(id(o?.id)&&id(o.type)&&!chaves.has(o.id),'identificador inválido ou repetido.');chaves.add(o.id);
     return {id:o.id,tipo:o.type,i:celula(o),x:o.x,y:o.y};
   }
   const inimigos=f.enemies.map(e=>{
     ok(Number.isFinite(e.hp)&&e.hp>=0&&e.hp<=1e9&&typeof e.dead==='boolean'&&typeof e.boss==='boolean','vida ou estado de criatura inválido.');
     ok(p.vida50?.inimigos.some(a=>a.id===e.type),'criatura ausente no catálogo · '+e.type);
     return {...entidade(e),hp:e.dead?0:e.hp,chefe:e.boss,selado:!!e.sealed};
   });
   const recursos=f.nodes.map(o=>{
     ok(int(o.remaining,0,99999),'quantidade de minério inválida.');
     const item='item_material_'+/^resnode_ore_(.+)_b\d+$/.exec(o.type)?.[1]+'_ore';
     return {...entidade(o),quantidade:o.remaining,item:p.vida50?.itens.some(t=>t.id===o.type)?o.type:p.vida50?.itens.some(t=>t.id===item)?item:p.profundezas50.recurso};
   });
   const ponta=(j,fallback)=>{
     const par=mine.rail?.at?.(j);
     if(!Array.isArray(par)||!Number.isFinite(mine.cell)||mine.cell<=0)return fallback;
     return celula({x:par[0]/(mine.cell*w),y:par[1]/(mine.cell*h)});
   };
   const entrada=ponta(0,livres[0]),saida=ponta(-1,livres.at(-1));
   return {w,h,piso,entrada,saida,pos:local?celula(local):entrada,chefe:inimigos.some(e=>e.chefe),inimigos,recursos,original:structuredClone(f)};
 }
 function aplicar(p,s,v){
   const a=v.adv;if(!a?.visited)return;
   const r=s.profundezas50;
   if(!Object.keys(a.visited).length)return;
   ok(r&&obj(a.visited)&&int(a.run,1,2147483647)&&int(a.world,0,4294967295),'semente ou expedição inválida.');
   const limite=p.profundezas50.niveis,visitados=abrir(a.visited,limite);
   ok(Object.keys(visitados).length<=limite&&int(a.floor,1,limite),'quantidade de andares inválida.');
   const portal=p.profundezas50.portal;
   const dentro=p.mapas.find(m=>m.id===v.scene)?.objetos.some(o=>o.id===portal);
   const visitas={};let max=0;
   for(const [k,f] of Object.entries(visitados)){
     ok(int(f?.depth,1,limite)&&k===a.run+'-'+f.depth,'andar de outra expedição.');
     visitas[f.depth]=adaptar(p,f,dentro&&f.depth===a.floor?v:null);
     max=Math.max(max,f.depth);
   }
   if(dentro)ok(visitas[a.floor],'andar atual ausente.');
   r.visitas=visitas;r.nivel=dentro?a.floor:0;r.maximo=max;
   r.mundo=a.world;r.incursao=a.run;r.semente=((a.world^Math.imul(a.run,2654435761))>>>0)%2147483646+1;
   r.vida=Math.min(p.profundezas50.vitalidade,v.hp);
   r.abates=Object.values(visitas).reduce((n,q)=>n+q.inimigos.filter(e=>!e.hp).length,0);
   r.chefes=Object.values(visitas).reduce((n,q)=>n+q.inimigos.filter(e=>e.chefe&&!e.hp).length,0);
   r.concluida=!!visitas[limite]?.chefe&&!visitas[limite].inimigos.some(e=>e.chefe&&e.hp);
 }
 const api={abrir,adaptar,aplicar};
 if(typeof module==='undefined')globalThis.Expedicao52=api;else module.exports=api;
})();
