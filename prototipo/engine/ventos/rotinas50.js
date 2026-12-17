'use strict';
(()=>{
 const casas=()=>typeof module==='undefined'?Casas30:require('./casas30');
 const fisica=()=>typeof module==='undefined'?Fisica30:require('./fisica30');
 const grade=()=>typeof module==='undefined'?VaalaraGrade:require('../grade');
 const movimentos=[[0,-1],[1,0],[0,1],[-1,0]];
 const inteiro=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const exigir=(v,t)=>{if(!v)throw Error(t)};
 const perto=(m,i,j)=>Math.abs(i%m.w-j%m.w)+Math.abs(Math.floor(i/m.w)-Math.floor(j/m.w))===1;
 const vizinhos=(m,i)=>[i+1,i+m.w,i-1,i-m.w].filter(j=>inteiro(j,0,m.w*m.h-1)&&perto(m,i,j));
 function mora(p,o){
   return !p.casas30?.[o.id]&&!p.regioes50?.some(par=>par.includes(o.id))&&o.id!==p.profundezas50?.portal&&
     (o.tipo==='pessoa'||(o.tipo==='peca'&&p.vida50?.pessoas?.some(v=>v.npc===o.id)));
 }
 function roteiros(p,m){
   const a=p.rotinas50;if(!a)return [];
   return m.objetos.filter(o=>Object.hasOwn(a,o.id)).map(o=>a[o.id]);
 }
 function ocupadas(p,m){return roteiros(p,m).flatMap(r=>r.pontos)}
 // A circulação continua idêntica para os jogadores fora das células reservadas.
 function contexto(p,m){
   const livre=Array.from(m.piso,k=>!'~#'.includes(k));
   const fixas=new Set(m.objetos.map(o=>o.i));
   for(const i of [...fixas,...(p.casas30?casas().ocupadas(p,m):[]),...(p.fisica30?fisica().ocupadas(p,m):[])])livre[i]=false;
   const protegidas=new Set(Object.keys(p.fisica30?.[m.id]?.areas||{}).map(Number));
   if(p.inicio.mapa===m.id)protegidas.add(p.inicio.i);
   for(const o of m.objetos){
     if(p.casas30?.[o.id])protegidas.add(o.i+m.w);
     if(o.tipo==='porto'||p.regioes50?.some(r=>r.includes(o.id)))for(const i of vizinhos(m,o.i))protegidas.add(i);
   }
   const componentes=Array(livre.length).fill(-1);
   let id=0;
   for(let i=0;i<livre.length;i++)if(livre[i]&&componentes[i]<0){
     const {list}=grade().buscar(m.w,m.h,livre,i,null,movimentos);for(const k of list)componentes[k]=id;id++;
   }
   return {livre,protegidas,componentes};
 }
 function conferir(p,m,rotas,base){
   const livres=base.livre.slice();
   for(const r of rotas){
     for(let j=1;j<r.pontos.length;j++){
       const i=r.pontos[j];
       exigir(inteiro(i,0,livres.length-1)&&livres[i]&&!base.protegidas.has(i)&&perto(m,r.pontos[j-1],i),'A patrulha deve andar uma célula por vez, sem cruzar portas, peças, colisores ou outras rotas.');
       livres[i]=false;
     }
   }
   const vistos=new Set(),regioes=new Set();
   for(let i=0;i<livres.length;i++)if(livres[i]&&!vistos.has(i)){
     const c=base.componentes[i];
     exigir(!regioes.has(c),'A rota fecha a circulação do mapa.');regioes.add(c);
     const {list}=grade().buscar(m.w,m.h,livres,i,null,movimentos);
     for(const j of list)vistos.add(j);
   }
   for(const o of m.objetos)if(o.tipo!=='arvore'){
     const acesso=vizinhos(m,o.i).filter(i=>base.livre[i]);
     exigir(!acesso.length||acesso.some(i=>livres[i]),'Rota impede acesso a '+o.nome+'.');
   }
   for(const r of rotas){
     const acesso=vizinhos(m,r.pontos[0]).filter(i=>livres[i]);
     exigir(acesso.length&&r.pontos.every(i=>vizinhos(m,i).some(j=>livres[j]&&acesso.some(k=>base.componentes[k]===base.componentes[j]))),'Deixe um ponto para conversar ao lado de cada parada.');
   }
 }
 function validar(p){
   const a=p.rotinas50;
   exigir(a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length<=512,'Confira a lista de rotinas.');
   let encontrados=0;
   for(const m of p.mapas){
     const rotas=[];
     for(const o of m.objetos)if(Object.hasOwn(a,o.id)){
       const r=a[o.id];
       exigir(mora(p,o)&&r&&Array.isArray(r.pontos)&&inteiro(r.pontos.length,2,64)&&r.pontos[0]===o.i,'Confira o habitante e a origem da rota de '+o.nome+'.');
       exigir(inteiro(r.inicio,0,23)&&inteiro(r.fim,1,24)&&r.inicio!==r.fim&&inteiro(r.intervalo,1,120)&&inteiro(r.pausa,0,120)&&typeof r.dias==='string'&&/^[1-7]{1,7}$/.test(r.dias)&&new Set(r.dias).size===r.dias.length,'Confira horários, dias da semana e pausas de '+o.nome+'.');
       rotas.push(r);encontrados++;
     }
     if(rotas.length)conferir(p,m,rotas,contexto(p,m));
   }
   exigir(encontrados===Object.keys(a).length,'Habitante de rotina ausente.');
 }
 function iniciar(p,s){
   s.rotinas50=Object.fromEntries(Object.keys(p.rotinas50).map(id=>[id,{indice:0,espera:0,sentido:1}]));
 }
 const vistas=new WeakMap();
 function adaptar(p,s,m){
   if(!s?.rotinas50||!p.rotinas50)return m;
   const chaves=roteiros(p,m);if(!chaves.length)return m;
   const assinatura=m.objetos.map(o=>s.rotinas50[o.id]?.indice??'-').join(',');
   const anterior=vistas.get(m);
   if(anterior&&anterior.estado===s&&anterior.assinatura===assinatura)return anterior.vista;
   const vista={...m,objetos:m.objetos.map(o=>{
     const r=s.rotinas50[o.id];return r?{...o,i:p.rotinas50[o.id].pontos[r.indice]}:o;
   })};
   vistas.set(m,{estado:s,assinatura,vista});return vista;
 }
 function passo(p,s,m){
   if(!p.rotinas50||!s.rotinas50||m.id!==s.mapa)return;
   const h=(8+Math.floor((s.passos50||0)/12))%24,dia=String(1+((s.dia||1)-1)%7);
   for(const o of m.objetos){
     const t=s.rotinas50[o.id];if(!t)continue;
     const a=p.rotinas50[o.id];
     if(a.pontos.some(i=>perto(m,s.pos,i)))continue;
     if(t.espera>0){t.espera--;continue}
     const aberto=a.dias.includes(dia)&&(a.inicio<a.fim?h>=a.inicio&&h<a.fim:h>=a.inicio||h<a.fim);
     if(!aberto&&t.indice===0)continue;
     const sentido=!aberto||t.indice===a.pontos.length-1?-1:t.indice===0?1:t.sentido;
     const indice=t.indice+sentido;
     if(a.pontos[indice]===s.pos)continue;
     t.indice=indice;t.sentido=sentido;t.espera=a.intervalo-1+(indice===0||indice===a.pontos.length-1?a.pausa:0);
   }
 }
 function criar(p,o,pontos){
   const v=p.vida50?.pessoas?.find(x=>x.npc===o.id);
   return {pontos:[o.i,...pontos],inicio:v?.inicio??0,fim:v?.fim??24,dias:'1234567',intervalo:3,pausa:2};
 }
 function gerar(p,m){
   const base=contexto(p,m),rotas=roteiros(p,m),novas={};
   for(const o of m.objetos){
     if(!mora(p,o)||p.rotinas50?.[o.id])continue;
     for(const i of vizinhos(m,o.i)){
       if(!base.livre[i]||base.protegidas.has(i))continue;
       const r=criar(p,o,[i]);
       try{conferir(p,m,[...rotas,r],base)}catch{continue}
       novas[o.id]=r;rotas.push(r);break;
     }
   }
   return novas;
 }
 let alvo='';
 function editar({raiz:F,p,mapa,el,btn,campo,mudar,render}){
   const m=mapa(),lista=m.objetos.filter(o=>mora(p,o));
   el(F,'h2','Patrulhas dos moradores');
   el(F,'p','O dia começa às 8h. Cada 12 passos correspondem a uma hora. No fim do expediente o morador volta pelo mesmo caminho.');
   if(!lista.length){el(F,'p','Insira uma pessoa ou associe uma peça a um morador.');return}
   if(!lista.some(o=>o.id===alvo))alvo=lista[0].id;
   const o=lista.find(o=>o.id===alvo),r=p.rotinas50?.[alvo];
   const select=el(F,'select','');select.id='morador50';
   for(const v of lista)select.add(new Option((p.rotinas50?.[v.id]?'✓ ':'')+v.nome+' · '+v.id,v.id));
   select.value=alvo;select.onchange=()=>{alvo=select.value;render()};
   btn(F,'Gerar rotas livres na região',()=>mudar(()=>{
     const novas=gerar(p,m);
     exigir(Object.keys(novas).length,'Não há outras rotas sem bloquear a circulação.');
     p.rotinas50??={};Object.assign(p.rotinas50,novas);
     alvo=Object.keys(novas)[0];
   })).id='automaticas50';
   const coord=i=>(i%m.w+1)+','+(Math.floor(i/m.w)+1);
   el(F,'p','Origem '+coord(o.i)+'. Clique nas células vizinhas ou escreva coluna,linha a partir de 1. Separe as paradas por espaço e omita a origem.');
   const b=contexto(p,m),cv=el(F,'canvas','');cv.id='grade-rotina50';cv.width=m.w*18;cv.height=m.h*18;cv.style.cssText='display:block;width:100%;cursor:pointer';
   const g=cv.getContext('2d'),txt=el(F,'input','');txt.id='trajeto50';txt.value=r?r.pontos.slice(1).map(coord).join(' '):'';
   function ler(){
     if(!txt.value.trim())return [];
     return txt.value.trim().split(/\s+/).map(par=>{
       const [x,y]=par.split(',').map(Number);
       exigir(/^\d+,\d+$/.test(par)&&inteiro(x,1,m.w)&&inteiro(y,1,m.h),'Ponto fora da região.');
       return (y-1)*m.w+x-1;
     });
   }
   const reservadas=new Set(roteiros(p,m).filter(v=>v!==r).flatMap(v=>v.pontos));
   function pintar(){
     let pontos=[];try{pontos=ler()}catch{}
     g.fillStyle='#0d2233';g.fillRect(0,0,cv.width,cv.height);
     for(let i=0;i<b.livre.length;i++){
       const x=i%m.w*18,y=Math.floor(i/m.w)*18;
       g.fillStyle=i===o.i?'#ffdc7c':pontos.includes(i)?'#39b9ad':reservadas.has(i)?'#a477ad':b.protegidas.has(i)?'#984739':b.livre[i]?'#426c62':'#203541';
       g.fillRect(x,y,17,17);
       if(pontos.includes(i)){g.fillStyle='#fff';g.fillText(String(pontos.indexOf(i)+1),x+3,y+12)}
     }
   }
   txt.oninput=pintar;pintar();
   cv.onclick=e=>{
     const rect=cv.getBoundingClientRect(),x=Math.floor((e.clientX-rect.left)*m.w/rect.width),y=Math.floor((e.clientY-rect.top)*m.h/rect.height);
     const c=coord(y*m.w+x),atual=txt.value.trim().split(/\s+/).filter(Boolean);
     if(c===coord(o.i))atual.length=0;else if(atual.at(-1)===c)atual.pop();else atual.push(c);
     txt.value=atual.join(' ');pintar();
   };
   btn(F,'Aplicar trajeto',()=>mudar(()=>{
     const pontos=ler();p.rotinas50??={};p.rotinas50[o.id]=r?{...r,pontos:[o.i,...pontos]}:criar(p,o,pontos);
   })).id='aplicar-rotina50';
   if(!r)return;
   const l=el(F,'div','');l.className='pares';
   for(const [k,n] of Object.entries({inicio:'Início · 0–23h',fim:'Fim · 1–24h',intervalo:'Passos por movimento',pausa:'Pausa nas pontas',dias:'Dias ativos · 1 a 7'}))campo(l,n,r,k);
   btn(F,'Excluir patrulha',()=>mudar(()=>delete p.rotinas50[o.id])).id='excluir-rotina50';
 }
 const api={validar,editar,iniciar,adaptar,passo,ocupadas,gerar};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Rotinas50=api;
})();
