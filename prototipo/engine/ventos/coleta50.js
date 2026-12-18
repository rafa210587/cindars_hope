'use strict';
(()=>{
 const estacoes=['primavera','verao','outono','inverno'];
 const lista=v=>String(v||'').split(',').map(t=>t.trim()).filter(Boolean);
 const normalizar=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const ok=(v,t)=>{if(!v)throw Error(t)};
 const inteiro=(n,min=0,max=1000000)=>Number.isInteger(n)&&n>=min&&n<=max;
 const id=t=>typeof t==='string'&&/^[\w.-]{1,110}$/.test(t)&&!(t in Object.prototype)&&t!=='prototype';
 const hora=s=>(8+Math.floor((s.passos50||0)/12))%24;
 function horario(s,r){
   const h=hora(s);
   return r.inicio<=r.fim?h>=r.inicio&&h<r.fim:h>=r.inicio||h<r.fim;
 }
 function andares(s,r){
   if(!r.minimo)return [0];
   return Object.keys(s.profundezas50?.visitas||{}).map(Number).filter(n=>n>=r.minimo&&n<=r.maximo);
 }
 function validar(a,final=false){
   const tarefas=new Map(a.tarefas.map(t=>[t.id,t])),vistos=new Set();
   for(const tipo of ['peixes','recursos','desafios'])for(const r of a[tipo]||[]){
     const dica=tipo+' · '+(r.item||r.tarefa)+' em '+r.objeto;
     ok(id(r.objeto)&&inteiro(r.minimo)&&inteiro(r.maximo,r.minimo)&&!!r.maximo===!!r.minimo,'Confira local e andares de '+dica);
     if(tipo==='peixes'){
       ok(id(r.item)&&inteiro(r.peso,1)&&inteiro(r.noite,0,1)&&lista(r.estacoes).every(x=>estacoes.includes(normalizar(x))),'Confira peso, estação, noite e peixe em '+dica);
     }else if(tipo==='recursos'){
       ok(id(r.item)&&inteiro(r.quantidade,1)&&inteiro(r.dias,1),'Confira a quantidade e os dias de rebrota em '+dica);
     }else{
       const t=tarefas.get(r.tarefa);
       ok(id(r.tarefa)&&inteiro(r.inicio,0,23)&&inteiro(r.fim,0,24)&&r.inicio!==r.fim,'Confira a tarefa e o horário em '+dica);
       if(final)ok(t,'Tarefa desconhecida em '+dica);
       if(t?.tipo==='Defeat')ok(lista(r.origem).length&&lista(r.origem).every(id),'Indique inimigos específicos para '+dica);
       if(t?.tipo==='Talk')ok(['dia','pessoa'].includes(r.origem),'Conversa por dia ou pessoa em '+dica);
       if(t&&['Collect','Deliver','Plant','Harvest','Craft'].includes(t.tipo))ok(id(r.origem),'Indique o item para '+dica);
     }
     const chave=[tipo,r.objeto,r.tarefa||r.item,r.minimo,r.maximo,r.estacoes,r.noite].join('/');
     ok(!vistos.has(chave),'Linha duplicada em '+dica);vistos.add(chave);
   }
   for(const t of a.tarefas)ok(inteiro(t.quantidade,1)&&id(t.alvo),'Confira o alvo e a quantidade em '+t.id);
 }
 function pesca(a,s,k){
   const h=hora(s),estacao=estacoes[Math.floor((s.dia-1)/28)%4];
   return (a.peixes||[]).filter(r=>r.objeto===k&&andares(s,r).length&&(!r.noite||h<6||h>=20)&&(!r.estacoes||lista(r.estacoes).some(x=>normalizar(x)===estacao)));
 }
 function sortear(peixes,k,dia,n){
   let seed=2166136261;
   for(const c of k+'/'+dia+'/'+n)seed=Math.imul(seed^c.charCodeAt(0),16777619);
   seed=Math.imul(seed^(seed>>>16),0x7feb352d);
   seed=Math.imul(seed^(seed>>>15),0x846ca68b);
   let pos=((seed^(seed>>>16))>>>0)/4294967296*peixes.reduce((total,r)=>total+r.peso,0);
   return peixes.find(r=>(pos-=r.peso)<0);
 }
 const porTarefa=(a,t)=>a.desafios?.filter(r=>r.tarefa===t.id)||[];
 function progresso(a,s,v,t){
   const regras=porTarefa(a,t),origem=regras[0]?.origem||t.alvo;
   if(t.tipo==='Defeat'){
     const tipos=new Set(regras.length?regras.flatMap(r=>lista(r.origem)):[t.alvo]);
     let total=0;
     for(const id of tipos)if(!regras.length||regras.some(r=>!r.minimo&&lista(r.origem).includes(id)))total+=v.vitorias52?.[id]||0;
     for(const [nivel,q] of Object.entries(s.profundezas50?.visitas||{})){
       for(const e of q.inimigos||[])if(e.hp<=0&&tipos.has(e.tipo)&&(!regras.length||regras.some(r=>lista(r.origem).includes(e.tipo)&&(!r.minimo||+nivel>=r.minimo&&+nivel<=r.maximo))))total++;
     }
     return total;
   }
   if(t.tipo==='Collect'||t.tipo==='Deliver')return v.bolsa[origem]||0;
   if(regras.length&&['Talk','Reach','Craft'].includes(t.tipo))return v.feito['Desafio/'+t.id]||0;
   return v.feito[t.tipo+'/'+origem]||0;
 }
 function entregar({a,s,v,tarefa:t,pagar}){
   const atingido=progresso(a,s,v,t);
   ok(atingido>=t.quantidade,'Objetivo pendente · '+t.alvo+' · '+atingido+'/'+t.quantidade);
   if(t.tipo==='Collect'||t.tipo==='Deliver')pagar(0,[[porTarefa(a,t)[0]?.origem||t.alvo,t.quantidade]]);
 }
 function opcoes({a,s,v,k,add,receber,pagar,contar,nome}){
   const peixes=pesca(a,s,k);
   if(peixes.length)add('Pescar · '+peixes.length+' espécies',()=>{
     const chave='Pesca/'+k+'/'+s.dia,n=v.feito[chave]||0;
     const peixe=sortear(peixes,k,s.dia,n);
     receber(peixe.item,1);contar('Pesca',k+'/'+s.dia);contar('Fish',peixe.item);
     return 'Fisgou '+nome(peixe.item)+'!';
   });
   for(const r of a.recursos||[]){
     if(r.objeto!==k||!andares(s,r).length)continue;
     const chave=[k,r.item,r.minimo,r.maximo].join('/'),dia=v.rebrota?.[chave]||0;
     if(dia>s.dia)continue;
     add('Extrair '+nome(r.item)+' × '+r.quantidade,()=>{
       ok((v.rebrota?.[chave]||0)<=s.dia,'Aguarde a rebrota.');
       receber(r.item,r.quantidade);contar('Extract',r.item);
       (v.rebrota??={})[chave]=s.dia+r.dias;
       return nome(r.item)+' × '+r.quantidade+' · volta no dia '+(s.dia+r.dias);
     });
   }
   const ativas=new Map(),concluidas=new Set(v.concluidas);
   for(const t of a.tarefas)if(!concluidas.has(t.id)&&!ativas.has(t.npc))ativas.set(t.npc,t);
   for(const r of a.desafios||[]){
     if(r.objeto!==k||!horario(s,r))continue;
     const t=a.tarefas.find(x=>x.id===r.tarefa);
     if(!t||ativas.get(t.npc)!==t||!['Talk','Reach','Craft'].includes(t.tipo))continue;
     const progresso=v.feito['Desafio/'+t.id]||0;
     if(progresso>=t.quantidade)continue;
     const pisos=andares(s,r);
     if(!pisos.length)continue;
     const prefixo=t.id+'/'+k+'/';
     let marca='';
     if(t.tipo==='Reach'){
       const n=pisos.find(n=>!v.pistas?.[prefixo+n]);
       if(n===undefined)continue;
       marca=prefixo+n;
     }
     if(t.tipo==='Talk')marca=prefixo+(r.origem==='dia'?s.dia:'unico');
     if(marca&&v.pistas?.[marca])continue;
     const verbo={Talk:'Conversar sobre',Reach:'Investigar',Craft:'Preparar'}[t.tipo];
     add(verbo+' · '+nome(t.alvo)+' · '+progresso+'/'+t.quantidade+(t.tipo==='Craft'?' · 1 '+nome(r.origem):''),()=>{
       ok(!marca||!v.pistas?.[marca],'Pista já registrada.');
       if(t.tipo==='Craft')pagar(0,[[r.origem,1]]);
       if(marca)(v.pistas??={})[marca]=true;
       contar('Desafio',t.id);
       return nome(t.alvo)+' · '+v.feito['Desafio/'+t.id]+'/'+t.quantidade;
     });
   }
 }
 const api={opcoes,validar,entregar,progresso,pesca,sortear};
 if(typeof module==='undefined')globalThis.Coleta50=api;else module.exports=api;
})();

