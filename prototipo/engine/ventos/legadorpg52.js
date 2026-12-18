'use strict';
(()=>{
 const exigir=(b,msg)=>{if(!b)throw Error('Arsenal · '+msg)};
 const codigo=k=>typeof k==='string'&&/^[\w.-]{1,100}$/.test(k)&&!(k in Object.prototype)&&k!=='prototype';
 const nome=n=>typeof n==='string'&&n.trim()&&n.length<=120&&!/[<>\t\r\n]/.test(n);
 const numero=(n,max=9999)=>Number.isFinite(n)&&n>=0&&n<=max;
 const natural=(n,max)=>Number.isInteger(n)&&numero(n,max);
 function validar(a){
   for(const k of ['armas','talentos']){
     const lista=a?.[k],ids=new Set();
     exigir(Array.isArray(lista)&&lista.length<=256,k);
     for(const r of lista){
       exigir(Array.isArray(r)&&codigo(r[0])&&!ids.has(r[0])&&nome(r[1]),'código repetido ou nome inválido em '+k);
       ids.add(r[0]);
       if(k==='armas')exigir(r.length===7&&natural(r[2])&&natural(r[3])&&r[3]>0&&numero(r[4],100)&&r[4]>0&&numero(r[5],120)&&natural(r[6],1),r[0]);
       else exigir(r.length===5&&(r[2]===''||codigo(r[2]))&&natural(r[3],100)&&r[3]>0&&natural(r[4]),r[0]);
     }
   }
   return a;
 }
 function ler(armas,talentos){
   const linhas=(t,n)=>t.replaceAll('\r','').split('\n').filter(x=>x.trim()).map(l=>l.split('\t').map((x,i)=>i<n?x.trim():x.trim()?Number(x):NaN));
   return validar({armas:linhas(armas,2),talentos:linhas(talentos,3)});
 }
 function editar(r,F,el,btn,mudar){
   const d=el(F,'details','');el(d,'summary','Arsenal e talentos web');
   const campo=(k,t)=>{
     const x=el(el(d,'label',t),'textarea','');x.id=k+'52';x.rows=5;x.wrap='off';
     x.value=(r.arsenal52?.[k]||[]).map(l=>l.join('\t')).join('\n');return x;
   };
   el(d,'p','Cole tabelas sem cabeçalho, com colunas separadas por tabulação. Os códigos identificam armas e talentos nas partidas importadas.');
   const a=campo('armas','Armas · código, nome, dano, resistência, alcance, recarga em segundos, duas mãos (0 ou 1)');
   const t=campo('talentos','Talentos · código, nome, habilidade (vazio se passivo), graus, dano por grau adicional');
   btn(d,'Aplicar arsenal e talentos',()=>mudar(()=>{r.arsenal52=ler(a.value,t.value)})).id='gravar52';
 }
 function extrair(p,v){
   const a=p.rpg50?.arsenal52,b=v?.adv;
   if(!a||!b)return {};
   const r={maximo:{},uso:{},direita:b.right??null,esquerda:b.left??null,graus:{},livro:[],atalhos:[],magia:b.spell??null,pontos:b.points??0};
   exigir(natural(r.pontos,99999),'pontos inválidos');
   const pares=obj=>{
     exigir(obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length<=256,'lista inválida');
     return Object.entries(obj);
   };
   for(const [k,n] of pares(b.durability??{})){
     const t=a.armas.find(l=>l[0]===k);
     const cap=b.weaponMax?.[k]??t?.[3];
     exigir(t&&numero(cap)&&cap>0&&numero(n,cap),'arma ou durabilidade inválida · '+k);
     r.uso[k]=n;r.maximo[k]=cap;
   }
   for(const k of [r.direita,r.esquerda])exigir(k===null||codigo(k)&&Object.hasOwn(r.uso,k),'arma equipada sem registro');
   if(r.esquerda)exigir(r.direita!==r.esquerda&&!a.armas.some(t=>t[6]&&[r.direita,r.esquerda].includes(t[0])),'conflito entre as mãos');
   for(const [k,n] of pares(b.ranks??{})){
     const t=a.talentos.find(l=>l[0]===k);
     exigir(t&&natural(n,t[3]),'talento ou grau inválido · '+k);
     r.graus[k]=n;
   }
   const lista=(v,n,livre)=>{exigir(Array.isArray(v)&&v.length<=n&&v.every(x=>codigo(x)||livre&&x===null),'grimório ou atalhos inválidos');return v.slice()};
   r.livro=lista(b.grimoire??[],256,false);r.atalhos=lista(b.slots??[],4,true);
   exigir(r.magia===null||codigo(r.magia),'magia inválida');
   return {rpg52:r};
 }
 function aplicar(p,s,v){
   const {rpg52}=extrair(p,v);
   if(!rpg52)return;
   s.rpg50.heranca=rpg52;s.rpg50.pontos=rpg52.pontos;
 }
 function arma(r,z,lado='direita'){
   const b=z.heranca,k=b?.[lado];
   if(k&&b.uso[k]>0)return r.arsenal52.armas.find(a=>a[0]===k);
 }
 function grau(r,z,h){
   const b=z.heranca;if(!b)return 0;
   const t=r.arsenal52.talentos.find(x=>x[2]===h.id);
   return t?b.graus[t[0]]||0:0;
 }
 function bonus(r,z,h){
   const n=grau(r,z,h);if(n<=1)return 0;
   return (n-1)*r.arsenal52.talentos.find(x=>x[2]===h.id)[4];
 }
 function conhece(r,z,h){return !z.heranca||z.heranca.livro.includes(h.id)||grau(r,z,h)>0}
 function gerir(r,z,k,i,pagar){
   const b=z.heranca,t=r.arsenal52?.armas[i-1];
   exigir(b&&t&&Object.hasOwn(b.uso,t[0]),'arma ausente');
   const id=t[0];
   if(k==='restaurar52'){
     exigir(b.uso[id]<b.maximo[id],'sem desgaste');pagar(r.reparo);b.uso[id]=b.maximo[id];return 'Reparou '+t[1];
   }
   if(k==='guardar52'){
     exigir([b.direita,b.esquerda].includes(id),'arma não equipada');
     if(b.direita===id)b.direita=null;if(b.esquerda===id)b.esquerda=null;
     return 'Guardou '+t[1];
   }
   exigir(b.uso[id]>0,'repare a arma');
   if(k==='direita52'){
     if(t[6]||b.esquerda===id)b.esquerda=null;
     z.arma=0;b.direita=id;
   }else{
     exigir(!t[6]&&!arma(r,z)?.[6]&&id!==b.direita,'mão indisponível');
     b.esquerda=id;
   }
   return 'Equipou '+t[1];
 }
 const api={validar,ler,editar,extrair,aplicar,arma,bonus,conhece,gerir};
 if(typeof module==='undefined')globalThis.LegadoRpg52=api;else module.exports=api;
})();
