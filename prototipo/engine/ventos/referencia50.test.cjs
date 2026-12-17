'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const V=require('./vida50'),P=require('./profundezas50'),C=require('./coleta50'),R=require('./referencia50.cjs');
function catalogos(){
 const a=V.criar();
 for(const [k,t] of Object.entries(R.catalogos()))a[k]=V.linhas(k,R.col(t));
 const objetos=R.cidade().pecas.map(([id])=>({id})).concat(['pinheiro','pedreira','trilha','entrada','carta','curral','lago','poco','lua','bancada','canteiro','npc_vaelrion','npc_nymirian'].map(id=>({id})));
 return {vida50:a,mapas:[{id:'ensaio',objetos}],profundezas50:{...P.padrao('entrada'),niveis:101,semente:219,ataque:9999,vitalidade:99999}};
}
test('Referência · as 69 tarefas têm alvos, fontes e personagens nas tabelas de autoria',()=>{
 const p=catalogos(),a=p.vida50;V.validar(p,true);P.validar(p);
 assert.equal(a.tarefas.length,69);
 for(const t of a.tarefas){
   const d=a.desafios.filter(x=>x.tarefa===t.id);
   assert.ok(d.length,t.id);
   const {origem}=d[0];
   if(t.tipo==='Defeat')for(const id of origem.split(','))assert.ok(a.inimigos.some(i=>i.id===id),id);
   if(['Collect','Deliver'].includes(t.tipo)){
     assert.ok(a.itens.some(i=>i.id===origem),t.id);
     assert.ok([...a.estoque,...a.recursos,...a.peixes].some(i=>i.item===origem)||a.cultivos.some(i=>i.fruto===origem)||a.festas.some(i=>i.prato===origem),t.id);
   }
 }
 assert.ok(!a.recursos.some(r=>a.peixes.some(i=>i.item===r.item)||a.cultivos.some(i=>i.fruto===r.item)||a.festas.some(i=>i.prato===r.item)));
});
test('Referência · execução isolada de 69 pedidos por ações de Vida e Profundezas, sem navegação',()=>{
 // A prova isola os catálogos. O relógio é controlado e o ataque elevado reduz o tempo do ensaio.
 const p=catalogos(),a=p.vida50,s={dia:1,moedas:2,mapa:'ensaio',passos50:0};
 V.iniciar(p,s);P.iniciar(p,s);
 
 const objetos=p.mapas[0].objetos;
 const nome=id=>a.itens.find(x=>x.id===id)?.nome||id;
 const acao=(objeto,t,inicio=8)=>{
   s.passos50=((inicio+16)%24)*12;
   const op=V.opcoesVida(p,s,objetos.find(o=>o.id===objeto)).l;
   const indice=op.findIndex(x=>x.rotulo.startsWith(t));
   assert.ok(indice>=0,objeto+' · '+t+' · dia '+s.dia);
   return V.agir(p,s,{tipo:'vida50',objeto,indice});
 };
 const passar=()=>acao('carta','Descansar');
 const caverna=(acao,i)=>P.agir(p,s,{tipo:'profundezas50',objeto:'entrada',acao,i});
 const inimigos=new Set(a.desafios.filter(x=>a.tarefas.find(t=>t.id===x.tarefa).tipo==='Defeat').flatMap(x=>x.origem.split(',')));
 caverna('entrar');
 for(let n=1;n<=40;n++){
   const q=s.profundezas50.visitas[n];
   for(const e of q.inimigos)if(inimigos.has(e.tipo)||q.chefe&&e===q.inimigos[0])while(e.hp>0)caverna('atacar',e.i);
   if(n<40)caverna('descer');
 }
 caverna('sair');
 cumprir({a,s,acao,passar,nome});
});
function cumprir({a,s,acao,passar,nome}){
 const v=s.vida50,bolsa=v.bolsa;
 function buscar(id,n){
   const fonte=a.recursos.find(x=>x.item===id);assert.ok(fonte,id);
   while((bolsa[id]||0)<n){
     const {objeto,minimo,maximo}=fonte;
     while(v.rebrota?.[[objeto,id,minimo,maximo].join('/')]>s.dia)passar();
     acao(objeto,'Extrair '+nome(id)+' ×');
   }
 }
 function plantar(id,colher=true){
   buscar(id,1);const c=a.cultivos.find(x=>x.id===id);acao('canteiro','Plantar '+c.nome);
   if(colher){for(let n=0;n<c.dias;n++)passar();acao('canteiro','Colher '+nome(c.fruto))}
 }
 for(const t of a.tarefas){
   const d=a.desafios.filter(x=>x.tarefa===t.id),{origem,objeto,inicio}=d[0];

   if(t.tipo==='Plant')plantar(origem);
   if(t.tipo==='Harvest'){
     const id=a.cultivos.find(c=>c.fruto==='item_crop_alihana_tear').id;
     for(let n=0;n<t.quantidade;n++)plantar(id);
   }
   if(t.tipo==='Craft'){
     buscar(origem,t.quantidade);
     for(let n=0;n<t.quantidade;n++)acao(objeto,'Preparar · '+nome(t.alvo));
   }
   if(t.tipo==='Reach'||t.tipo==='Talk'){

     for(let n=0;n<t.quantidade;n++){
       if(t.tipo==='Talk'&&origem==='dia'&&n)passar();
       acao(origem==='pessoa'?d[n].objeto:objeto,(t.tipo==='Talk'?'Conversar sobre':'Investigar')+' · '+nome(t.alvo),inicio,d[0].fim);
     }
   }
   if(['Collect','Deliver'].includes(t.tipo)){
     const cultura=a.cultivos.find(c=>c.fruto===origem),festa=a.festas.find(f=>f.prato===origem);
     if(cultura)for(let n=0;n<t.quantidade;n++)plantar(cultura.id);
     else if(festa){
       while((s.dia-1)%112+1!==festa.dia)passar();
       acao('carta','Participar · '+festa.nome);
     }else if(a.peixes.some(i=>i.item===origem)){
       for(let n=0;n<200&&!bolsa[origem];n++)acao('poco','Pescar');
     }else if(a.recursos.some(i=>i.item===origem))buscar(origem,t.quantidade);
     else{
       const loja=a.estoque.find(x=>x.item===origem);
       for(let n=0;n<t.quantidade;n++)acao(a.lojas.find(l=>l.id===loja.loja).npc,'Comprar '+nome(origem),8,18);
     }
   }
   while((v.vinculo[t.npc]||0)<t.amizade){acao(t.npc,'Cumprimentar');passar()}
   assert.ok(C.progresso(a,s,v,t)>=t.quantidade,t.id);
   acao(t.npc,t.tipo+' · '+nome(t.alvo)+' ×');
   assert.ok(v.concluidas.includes(t.id),t.id);
 }

 assert.deepEqual(v.concluidas,a.tarefas.map(t=>t.id));
 return buscar;
}
// Uso opcional com CINDAR50_JSON apontando para o projeto efetivamente baixado pelo editor.
if(process.env.CINDAR50_JSON)test('Entrega · trajetos reais e 69 missões do projeto exportado',async()=>{
 const M=require('./motor'),p=JSON.parse(require('node:fs').readFileSync(process.env.CINDAR50_JSON,'utf8')),a=p.vida50,s=M.iniciar(p),v=s.vida50;
 const nome=id=>a.itens.find(x=>x.id===id)?.nome||id;
 const mDe=id=>p.mapas.find(m=>m.objetos.some(x=>x.id===id));
 const obj=id=>(p.rotinas50?require('./rotinas50').adaptar(p,s,mDe(id)):mDe(id)).objetos.find(x=>x.id===id);
 const log=[];
 function fazer(cmd){
   assert.ok(log.length<100000);log.push(cmd);
   return M.agir(p,s,cmd);
 }
 function caminhar(id){
   for(let j=0;j<32;j++){
   const rota=M.caminho(p,s,obj(id).i);if(!rota?.length&&rota)return;assert.ok(rota,'Sem rota para '+id+' em '+s.mapa);
   for(const i of rota)fazer({tipo:'passo',i});
   }
   throw Error('Patrulha distante · '+id);
 }
 function ir(id){
   const alvo=mDe(id).id;
   const fila=[[s.mapa,[]]],visitados=new Set();
   for(const [mapa,rota] of fila){
     if(visitados.has(mapa))continue;
     visitados.add(mapa);
     if(mapa===alvo){
       for(const objeto of rota){caminhar(objeto);fazer({tipo:'acao',objeto,id:'atravessar50'})}
       caminhar(id);return;
     }
     for(const par of p.regioes50){
       const ponto=par.find(x=>mDe(x).id===mapa);
       if(ponto)fila.push([mDe(par.find(x=>x!==ponto)).id,[...rota,ponto]]);
     }
   }
   throw Error('Região inacessível · '+id);
 }
 function esperar(inicio,fim){
   const m=p.mapas.find(m=>m.id===s.mapa),a=s.pos;
   const b=[a+1,a-1,a+m.w,a-m.w].find(i=>!m.objetos.some(o=>o.i===i)&&M.caminho(p,s,i)?.length===1);
   for(let j=0;j<160;j++){
     const hora=(8+Math.floor(s.passos50/12))%24;
     if(inicio<=fim?hora>=inicio&&hora<fim:hora>=inicio||hora<fim)return;
     assert.ok(Number.isInteger(b));
     fazer({tipo:'passo',i:b});fazer({tipo:'passo',i:a});
   }
   throw Error('Não alcançou o horário.');
 }
 const acao=(objeto,t,inicio=0,fim=24)=>{
   ir(objeto);esperar(inicio,fim);ir(objeto);
   const op=V.opcoesVida(p,s,obj(objeto)).l;
   const indice=op.findIndex(x=>x.rotulo.startsWith(t));
   assert.ok(indice>=0,objeto+' · '+t+' · dia '+s.dia);
   return fazer({tipo:'vida50',objeto,indice});
 };
 const passar=()=>acao('carta','Descansar');
 const caverna=(acao,i)=>fazer({tipo:'profundezas50',objeto:'entrada',acao,...(i===undefined?{}:{i})});
 const alvos=a.tarefas.filter(t=>t.tipo==='Defeat');
 ir('entrada');caverna('entrar');
 for(let n=1;n<=40;n++){
   const r=s.profundezas50,q=r.visitas[n];
   for(const e of q.inimigos){
     if(!(q.chefe&&e===q.inimigos[0]&&n<40)&&!alvos.some(t=>C.progresso(a,s,v,t)<t.quantidade&&a.desafios.some(d=>d.tarefa===t.id&&d.origem.split(',').includes(e.tipo))))continue;
     const inimigo=a.inimigos.find(i=>i.id===e.tipo);
     const dano=(Math.ceil(e.hp/Math.max(1,p.profundezas50.ataque-inimigo.defesa))-1)*inimigo.dano;
     if(dano>=r.vida){
       caverna('sair');caverna('entrar');
       for(let j=1;j<n;j++)caverna('descer');
     }
     assert.ok(dano<r.vida,'Andar '+n+' requer '+dano+' de vida, restam '+r.vida);
     while(e.hp>0)caverna('atacar',e.i);
   }
   if(n<40)caverna('descer');
 }
 caverna('sair');
 const buscar=cumprir({a,s,acao,passar,nome});
 assert.deepEqual(M.retomar(p,JSON.parse(JSON.stringify(log))),s);
 console.log(log.length+' comandos, '+s.dia+' dias, '+s.profundezas50.abates+' abates, '+s.vida50.concluidas.length+' tarefas e replay idêntico.');
 ir('entrada');caverna('entrar');
 const r=s.profundezas50;
 for(let n=1;n<=101;n++){
   const q=r.visitas[n];
   if(q.chefe&&q.inimigos[0].hp>0){
     const e=q.inimigos[0],inimigo=a.inimigos.find(i=>i.id===e.tipo);
     const dano=(Math.ceil(e.hp/Math.max(1,p.profundezas50.ataque-inimigo.defesa))-1)*inimigo.dano;
     if(dano>=r.vida){
       caverna('sair');caverna('entrar');for(let j=1;j<n;j++)caverna('descer');
     }
     assert.ok(dano<r.vida,'Andar '+n+' requer '+dano+' de vida, restam '+r.vida);
     while(e.hp>0)caverna('atacar',e.i);
   }
   if(n<101)caverna('descer');
 }
 assert.ok(r.concluida);caverna('sair');
 for(const q of a.historia){
   for(const par of q.custos.split(',').filter(Boolean)){const [id,n]=par.split(':');buscar(id,+n)}
   acao(q.npc||'carta','Missão · '+q.nome);
 }
 assert.equal(v.etapa,21);
 ir('npc_corvus');
 if(process.env.GRAVACAO50){
   const partida=require('./rotas').partida(p,new Map());partida.iniciar();
   for(const c of log)partida.agir(structuredClone(c));
   assert.deepEqual(partida.atual,s);
   const pacote=await partida.exportar();
   require('node:fs').writeFileSync(process.env.GRAVACAO50,JSON.stringify(pacote));
 }
 const fim=V.opcoesVida(p,s,obj('npc_corvus')).l;
 for(const x of a.finais){
   const indice=fim.findIndex(b=>b.rotulo===x.titulo);assert.ok(indice>=0);
   const cmd={tipo:'vida50',objeto:'npc_corvus',indice};
   const copia=structuredClone(s);M.agir(p,copia,cmd);
   assert.equal(copia.final,x.titulo);
   assert.deepEqual(M.retomar(p,JSON.parse(JSON.stringify([...log,cmd]))),copia);
 }
 console.log(log.length+1+' comandos por final · '+r.maximo+' andares · '+r.chefes+' guardiões · '+v.etapa+' capítulos · '+a.finais.length+' finais com replay.');
});

