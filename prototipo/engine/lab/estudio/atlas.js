(()=>{
'use strict';
const [M,T]=typeof module==='undefined'?[Mundo,Mapas]:[require('./mundo'),require('./mapas')];
const direcoes={
 cama:['cama-direcoes',[[155,58,320,498],[700,89,471,407],[147,701,330,473],[697,705,470,416]],59],
 cadeira:['sala-direcoes',[[120,22,182,313],[463,19,185,317],[826,24,191,311],[1163,23,184,313]],46],
 armario:['sala-direcoes',[[92,360,239,420],[480,361,136,421],[786,360,245,419],[1197,362,133,420]],67],
 mesa:['sala-direcoes',[[19,826,386,235],[450,808,201,263],[721,826,382,235],[1176,808,200,264]],43],
 lampada:['decoracao-direcoes',[[122,20,190,342],[464,19,166,344],[800,20,197,343],[1163,20,171,343]],51],
 caixa:['bau-direcoes',[[97,57,510,470],[775,57,358,470],[97,663,510,470],[767,663,358,470]],39]
};
const nomes={solo:'Terreno',marca:'Acabamento',pecas:'Objetos',todos:'Todas as camadas'};
function retangulo(m,a,b){
 if(![a,b].every(i=>Number.isInteger(i)&&i>=0&&i<m.piso.length))throw Error('Selecione duas casas do mapa.');
 const x=Math.min(a%m.w,b%m.w),y=Math.floor(Math.min(a,b)/m.w);
 const w=1+Math.abs(a%m.w-b%m.w),h=1+Math.abs(Math.floor(a/m.w)-Math.floor(b/m.w));
 return {x,y,w,h,indices:Array.from({length:w*h},(_,i)=>(y+Math.floor(i/w))*m.w+x+i%w)};
}
function copiar(m,a,b,camada){
 const r=retangulo(m,a,b),celulas=r.indices.map(i=>{
   const o=m.objetos.find(v=>v.i===i);
   if(o&&['porta','npc'].includes(o.tipo)&&['pecas','todos'].includes(camada))throw Error('Use Mover para personagens e passagens únicas.');
   return {piso:m.piso[i],marca:m.marca?.[i]||'.',o:o?structuredClone(o):null};
 });
 return {w:r.w,h:r.h,celulas,camada};
}
function colar(p,k,i,c){
 return T.alterar(p,r=>{
   const m=M.area(r,k),x=i%m.w,y=Math.floor(i/m.w);
   if(!c||i<0||x+c.w>m.w||y+c.h>m.h)throw Error('A seleção não cabe no destino.');
   const piso=[...m.piso],marca=[...(m.marca||'.'.repeat(m.piso.length))];
   let seq=1;
   const ids=new Set(r.mapas.flatMap(m=>[m.id,...m.objetos.map(o=>o.id)]));
   c.celulas.forEach((cel,n)=>{
     const j=i+n%c.w+Math.floor(n/c.w)*m.w;
     if(['todos','solo'].includes(c.camada))piso[j]=cel.piso;
     if(['todos','marca'].includes(c.camada))marca[j]=cel.marca;
     if(cel.o&&['todos','pecas'].includes(c.camada)){
       while(ids.has('copia'+seq))seq++;
       m.objetos.push({...cel.o,id:'copia'+seq++,i:j});
     }
   });
   m.piso=piso.join('');m.marca=marca.join('');
 });
}
function pintar(p,k,i,f){
 if(f.tipo==='girar')return T.alterar(p,r=>{
   const o=M.area(r,k).objetos.find(o=>o.i===i);
   if(!o||!direcoes[o.tipo]||o.arte)throw Error('Escolha cama, cadeira, armário, mesa, baú ou luminária com arte padrão.');
   o.giro=((o.giro||0)+1)%4;
 });
 if(f.tipo==='marca')return T.alterar(p,r=>{
   const m=M.area(r,k),v=[...(m.marca||'.'.repeat(m.piso.length))];v[i]=f.valor;m.marca=v.join('');
 });
 return T.pintar(p,k,i,f);
}
function andares(p,k,i,total,semente){
 if(!Number.isInteger(total)||total<1||total>100)throw Error('Use de 1 a 100 andares.');
 let r=structuredClone(p),anterior=M.area(r,k),seq=1;
 const usados=new Set(r.mapas.flatMap(m=>[m.id,...m.objetos.flatMap(o=>[o.id,o.ref])]));
 function chave(){while(usados.has('sub'+seq))seq++;return 'sub'+seq++;}
 const raiz=chave();
 for(let n=1;n<=total;n++){
   let seed=2166136261;
   for(const c of semente+'/'+n)seed=Math.imul(seed^c.charCodeAt(0),16777619);
   const rand=t=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*t/4294967296);};
   const w=13+rand(4)*2,h=13+rand(3)*2;
   const m={id:chave(),nome:'Galeria · '+n,w,h,tema:'pedra',piso:'',objetos:[],nivel:n,raiz,semente,luz:55};
   const piso=Array(w*h).fill('~'),locais=[];
   for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
     const j=y*w+x;
     if(y%2===1||x%2===1)piso[j]='.';
     else locais.push(j);
   }
   const via=chave();
   const inserir=(mapa,j,tipo,ref,extra={})=>mapa.objetos.push({tipo,ref,i:j,id:chave(),arte:'',b:null,...extra});
   inserir(anterior,i,'porta',via,{escada:anterior.tema==='sala'||n>1});
   inserir(m,w+1,'porta',via,{escada:true});
   const chefe=n===total||n%5===0;
   const inimigos=r.aventura.inimigos;
   for(let q=0;q<locais.length;q++){
     const j=locais[q];
     if(q>=10&&rand(3)===0)continue;
     piso[j]='.';
   }
   const alvos=locais.filter(j=>piso[j]==='.');
   for(let j=alvos.length-1;j>0;j--){const b=rand(j+1);[alvos[j],alvos[b]]=[alvos[b],alvos[j]];}
   for(let j=0;j<4;j++)inserir(m,alvos.pop(),'recurso',j===3?'madeira':'minerio');
   if(inimigos.length)for(let j=0;j<4;j++){
     const boss=chefe&&j===0;
     inserir(m,alvos.pop(),'inimigo',inimigos[boss?inimigos.length-1:rand(Math.min(2,inimigos.length))].id,{chefe:boss});
   }
   m.piso=piso.join('');r.mapas.push(m);anterior=m;i=(h-2)*w+w-2;
 }
 return M.validar(r,false);
}
const api={retangulo,copiar,colar,pintar,andares,direcoes,nomes};
if(typeof module!=='undefined')module.exports=api;else globalThis.Atlas=api;
})();
