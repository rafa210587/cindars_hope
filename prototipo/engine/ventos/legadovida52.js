'use strict';
(()=>{
 const ok=(b,t)=>{if(!b)throw Error('Vida web v2 · '+t)};
 const registro=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
 const num=(v,k,max=9999999)=>{ok(Number.isSafeInteger(v)&&v>=0&&v<=max,'quantidade inválida em '+k);return v};
 const flag=(v,k)=>{ok(typeof v==='boolean','indicador inválido em '+k);return v};
 function extrair(p,v){
   const a=p.vida50,d={},g=v.village;
   for(const k of ['energy','hunger'])if(v[k]!==undefined)d[k]=num(v[k],k);
   if(g===undefined)return d;
   ok(registro(g),'vila inválida');
   const seguro=typeof module==='undefined'?FormatoVaalara:require('../formato');
   seguro.seguro(g);
   ok(JSON.stringify(g).length<=1500000,'vila acima do limite');
   const ids=new Set(a.itens.map(x=>x.id)),social=new Set(a.pessoas.map(x=>x.npc)),avisos=[];
   const falta=(k)=>{if(!avisos.includes(k))avisos.push(k)};
   const verificar=(campo,fn)=>{
     if(g[campo]===undefined)return;
     ok(registro(g[campo]),campo+' inválido');
     for(const [k,x] of Object.entries(g[campo])){
       ok(!(k in Object.prototype)&&k!=='prototype'&&k.length<=200,'chave inválida');fn(x,k);
     }
   };
   for(const c of ['chest','shipment'])verificar(c,(n,k)=>{num(n,k);if(!ids.has(k))falta(c)});
   verificar('stock',(n,k)=>{num(n,k);if(!a.estoque.some(x=>x.loja+'/'+x.item===k))falta('lojas')});
   verificar('friend',(n,k)=>{num(n,k);if(!social.has(k))falta('amizades')});
   verificar('daily',(n,k)=>{if(k.startsWith('talk')||k.startsWith('gift'))flag(n,k)});
   verificar('romance',(x,k)=>{ok(registro(x)&&num(x.stage,k,3)>0,'romance');if(!social.has(k))falta('romances')});
   for(const c of ['quests','chainLog'])verificar(c,(x,k)=>{
     ok(registro(x),'missão inválida');flag(x.done,k);
     if(x.n!==undefined)num(x.n,k);
     if(!a.historia.some(h=>h.id===k)&&!a.tarefas.some(t=>t.id===k))falta('missões');
   });
   verificar('herd',(x,k)=>{
     ok(registro(x),'animal inválido');num(x.stock??0,k);num(x.fed??0,k);num(x.days??0,k);num(x.growing??0,k);
     if(!a.animais.some(t=>t.id===k.split('#')[0]))falta('animais');
   });
   if(g.plots!==undefined){
     ok(Array.isArray(g.plots)&&g.plots.length<=2000,'canteiros inválidos');
     for(const [i,b] of g.plots.entries()){
       ok(registro(b)&&(b.seed===null||typeof b.seed==='string'),'canteiro '+i);
       num(b.age,i);flag(b.watered,i);flag(b.tilled,i);flag(b.fert,i);
       if(b.seed&&!a.cultivos.some(t=>t.id===b.seed))falta('plantas');
     }
   }
   d.village=structuredClone(g);d.avisosVida52=avisos;
   return d;
 }
 function aplicar(p,s,dados){
   const {village:g,energy,hunger,avisosVida52}=extrair(p,dados),a=p.vida50,v=s.vida50;
   if(energy!==undefined)v.energia=energy;
   if(hunger!==undefined)v.fome=hunger;
   if(!g)return;
   v.alertas52=avisosVida52;v.dia52=s.dia;v.romances52={};v.presentes52={};
   for(const {npc:k} of a.pessoas){
     if(g.friend?.[k]!=null)v.vinculo[k]=g.friend[k];
     if(g.daily?.['talk'+k])v.visitas[k]=s.dia;
     if(g.daily?.['gift'+k])v.presentes52[k]=s.dia;
     if(g.romance?.[k]){v.romances52[k]=g.romance[k].stage;v.par??=k}
   }
   v.capitulos52=a.historia.filter(h=>g.quests?.[h.id]?.done).map(h=>h.id);
   while(v.etapa<a.historia.length&&v.capitulos52.includes(a.historia[v.etapa].id))v.etapa++;
   for(const t of a.tarefas){
     const x=g.chainLog?.[t.id]??g.quests?.[t.id];if(!x)continue;
     if(x.done){v.concluidas.push(t.id);continue}
     if(!x.n)continue;
     const r=a.desafios.find(r=>r.tarefa===t.id);
     const k=r&&['Talk','Reach','Craft'].includes(t.tipo)?'Desafio/'+t.id:t.tipo+'/'+(r?.origem||t.alvo);
     v.feito[k]=Math.max(v.feito[k]||0,Math.min(x.n,t.quantidade));
   }
   for(const x of a.estoque){
     const k=x.loja+'/'+x.item;
     if(g.stock?.[k]!=null&&x.quantidade>=0)v.estoque[k]=Math.max(0,x.quantidade-g.stock[k]);
   }
   v.bau52={...g.chest};v.envio52={...g.shipment};
   v.canteiros52=(g.plots||[]).map(b=>({...b,ultimoDia:s.dia}));
   v.rebanho52=Object.fromEntries(Object.entries(g.herd||{}).map(([k,x])=>[k,{...x,stock:x.stock??0,ultimoDia:s.dia}]));
 }
 const api={extrair,aplicar};
 if(typeof module==='undefined')globalThis.LegadoVida52=api;else module.exports=api;
})();
