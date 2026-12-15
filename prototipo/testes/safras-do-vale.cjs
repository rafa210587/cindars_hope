'use strict';
const assert=require('node:assert/strict');
const {campanha,registrar}=require('./safras-progressivas.cjs');
function go(s,x,y){s.x=x/1500;s.y=y/1000;}
function south(s,work){
 const origin=[s.x,s.y];go(s,688,752);assert.ok(ValeSul.cross(s));
 work();go(s,496,12);assert.ok(ValeSul.cross(s));[s.x,s.y]=origin;
}
function ship(s,act,id){
 const n=s.bag[id];if(!n)return;
 const q=Aldeia.shipmentQuote(s,id,n);assert.ok(q);
 act('shipping:put:'+id+':'+n+':'+q.token);assert.ok(!s.bag[id]);
}
function stock(s,act,wood,stone){
 for(const [key,n] of [['wood',wood],['stone',stone]]){
   while((s.bag['item_material_'+key]||0)<n&&s.energy>=4&&s.village.resourceUses<10){
     if(!Aldeia.actions(s,'forest').some(a=>a.id==='v:forest:'+key&&!a.disabled))break;
     const prev=s.energy;act('forest:'+key);assert.ok(s.energy<prev);
   }
 }
}
function build(s,row,act,id){
 const q=ProjetosRurais.quote(s,id,1);if(!q||s.village.construction)return;
 stock(s,act,q.wood,q.stone);
 if(s.gold>=q.cost+65&&!ProjetosRurais.quote(s,id,1).disabled){
   act('projects:upgrade:'+id+':1','construcoes');
   assert.equal(s.village.construction.id,id);row.eventos.push('Construção '+id);
 }
}
function v8(){
 const runs=[campanha('controle')];
 for(const dias of [28,112]){
   let planted=false,pears=0,honey=0;
   const run=campanha('pomar e abelhas '+dias,{dias,aposCampo(s,row,act){
     const v=s.village;
     if(!planted&&s.gold>=245&&s.energy>=3)south(s,()=>{
       go(s,80,522);const m=act('land:sapling:80:492:pear','sementes');
       assert.ok(v.fruitTrees['south-80-492'],m);planted=true;row.eventos.push('Pereira');
     });
     if(!planted)return;
     build(s,row,act,'apiary#1');
     south(s,()=>{
       if(v.fruitTrees['south-80-492'].fruit&&s.energy){
         go(s,80,522);act('land:harvest:80:492');pears+=s.bag.item_fruit_pear||0;
         ship(s,act,'item_fruit_pear');
       }
       if(v.stationJobs['apiary#1:0']){
         go(s,80,300);act('orchard:honey:apiary#1');honey+=s.bag.item_artisan_honey||0;ship(s,act,'item_artisan_honey');
       }
     });
   }});
   assert.ok(pears>0&&honey>0);Object.assign(run.resumo,{pears,honey});runs.push(run);
 }
 return runs;
}
function butter(dias,process){
 let batches=0,installed=0,idle=0,margin=0;
 const run=campanha((process?'manteiga ':'leite cru ')+dias,{rota:'barn',dias,aposCampo(s,row,act){
   const v=s.village;
   if(!process||!v.homesBuilt.includes('barn'))return;
   if(!v.homesBuilt.includes('shed'))return build(s,row,act,'shed');
   south(s,()=>{
     const door=ValeSul.lots(v).find(l=>l.id==='shed').door;go(s,door.x,door.y);
     if(!installed){
       if(s.gold<285)return;
       act('industry:install:butter','maquinas');assert.equal(v.machines[0],'butter');installed=s.day;
     }
     const j=v.stationJobs['shed:0'];
     if(j&&j.ready<=s.day){
       act('industry:take:shed:0');assert.ok(!v.stationJobs['shed:0']);
       const input=Object.keys(IndustriaRural.recipes[j.recipe].inputs)[0];
       margin+=AldeiaDados.items[j.output].value-AldeiaDados.items[input].value;
       ship(s,act,j.output);batches++;
     }
     if(s.day===dias)return;
     const next=Aldeia.actions(s,'industry').find(a=>a.id.startsWith('v:industry:start:shed:0:butter')&&!a.disabled);
     if(!next){idle++;return;}
     act(next.id.slice(2));assert.ok(v.stationJobs['shed:0']);
   });
 }});
 if(process&&dias===112)assert.ok(batches>0);
 Object.assign(run.resumo,{instalacao:installed||null,lotes:batches,margemBruta:margin,diasOciosos:idle});
 return run;
}
function pond(dias,process){
 const fish='item_fish_common';
 let catches=0,seconds=0,six=0,start=0,batches=0,hungry=0,fed=0;
 const run=campanha((process?'viveiro ':'pesca crua ')+dias,{dias,aposCampo(s,row,act){
   const v=s.village,p=v.pond;
   if(!six&&s.energy>=2){
     const prev=[s.x,s.y];s.x=.663;s.y=.646;
     const clock=Date.now,t=clock();
     act('water:cast');const lure=v.lure;assert.ok(lure);
     // Avançar apenas o relógio da espera, preservando a janela e o resultado do sorteio.
     seconds+=(lure.bite+200-t)/1000;
     try{Date.now=()=>lure.bite+200;assert.match(act('water:reel'),/Pescou/);}
     finally{Date.now=clock;}
     catches++;[s.x,s.y]=prev;
     if(lure.fish!==fish)ship(s,act,lure.fish);
     if(s.bag[fish]===6){
       six=s.day;
       if(!process)ship(s,act,fish);
     }
   }
   if(!process||!six)return;
   if(!v.homesBuilt.includes('pond'))return build(s,row,act,'pond');
   if(!p.feed&&!s.bag.item_animal_feed&&s.gold>=ReservaFeno.prices[5])act('animals:feedbag','racao');
   south(s,()=>{
     const door=ValeSul.lots(v).find(l=>l.id==='pond').door;go(s,door.x,door.y);
     if(!p.count){act('pond:stock:'+fish+':6');assert.equal(p.count,6);start=s.day;}
     const j=v.stationJobs['pond:0'];
     if(j){
       act('pond:collect');assert.equal(s.bag[j.output],3);ship(s,act,j.output);batches++;
     }
     if(!p.feed&&s.bag.item_animal_feed)act('pond:feed:7');
     if(p.feed)fed++;else hungry++;
   });
 }});
 if(process&&dias===112)assert.ok(batches>0);
 Object.assign(run.resumo,{lancamentos:catches,segundosEsperaSimulada:+seconds.toFixed(2),seisPeixes:six,inicio:start||null,
   lotes:batches,diasSemRacao:hungry,noitesAlimentadas:fed,capitalEmPeixes:start?60:0});
 return run;
}
function paired(route,dias,process){
 // Mesma sequência pseudoaleatória ao criar cada mundo. Nunca altera ouro ou inventário.
 const original=Math.random,seed=20261214;
 let state=seed;
 try{
   Math.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
   const run=route(dias,process);run.resumo.semente=seed;return run;
 }finally{Math.random=original;}
}
function v9(){
 const runs=[campanha('controle')];
 for(const id of ['mill','compostBin']){
   let produced=0;
   const run=campanha(id,{aposCampo(s,row,act){
     build(s,row,act,id);const v=s.village;if(!v.homesBuilt.includes(id))return;
     south(s,()=>{
       const door=ValeSul.lots(v).find(l=>l.id===id).door;go(s,door.x,door.y);
       const key=id+':0',job=v.stationJobs[key];
       if(job&&job.ready<=s.day){
         act('industry:take:'+key);assert.ok(!v.stationJobs[key]);produced++;
         if(id==='mill')ship(s,act,job.output);
       }
       const cmd='industry:start:'+key+':'+(id==='mill'?'flour':'compost');
       const a=Aldeia.actions(s,'industry').find(a=>a.id==='v:'+cmd);
       if(a&&!a.disabled)act(cmd);
     });
   }});
   assert.ok(produced);run.resumo.lotes=produced;runs.push(run);
 }
 for(const dias of [28,112])for(const route of [butter,pond]){
   const raw=paired(route,dias,false),processed=paired(route,dias,true);
   if(route===pond)assert.equal(raw.resumo.seisPeixes,processed.resumo.seisPeixes);
   const first=processed.diario.find((r,i)=>r.fechamento>raw.diario[i].fechamento);
   Object.assign(processed.resumo,{diferenca:processed.resumo.ouro-raw.resumo.ouro,primeiraVantagem:first?.dia||null});
   runs.push(raw,processed);
 }
 return runs;
}
function v10(){
 const runs=[campanha('controle')];
 for(const r of [15,19]){
   let day=0;
   const run=campanha('caminho e poste · linha '+r,{aposCampo(s,row,act){
     if(day||s.gold<130)return;
     stock(s,act,2,0);
     if(!(s.bag.item_material_wood>=2))return;
     const wood=s.bag.item_material_wood;
     south(s,()=>{
       const {x,y}=ValeSul.point(2,r);go(s,x,y);
       for(let i=1;i<10;i++)act('decor:length');
       const before=s.gold;
       assert.match(act('decor:place:path','paisagismo'),/10/);
       for(let i=0;i<10;i++)act('decor:→');
       const message=act('decor:place:lamp','paisagismo');
       assert.equal(before-s.gold,65,message);
       assert.equal(wood-(s.bag.item_material_wood||0),2);
     });
     day=s.day;row.eventos.push('Dez pisos de terra batida e um poste');
   }});
   assert.ok(day);assert.equal(run.gastos.paisagismo,65);
   Object.assign(run.resumo,{instalacao:day,madeira:2,caminho:10,poste:1,diferenca:run.resumo.ouro-runs[0].resumo.ouro});
   runs.push(run);
 }
 assert.equal(runs[1].resumo.ouro,runs[2].resumo.ouro);
 for(const dias of [28,112]){
   let start=null,ready=null;
   const free=dias===28?runs[0]:campanha('controle '+dias,{dias});
   if(dias!==28)runs.push(free);
   const run=campanha('mirante '+dias,{dias,aposCampo(s,row,act){
     if(start)return;
     stock(s,act,30,0);
     if(s.gold<1865||!(s.bag.item_material_wood>=30))return;
     south(s,()=>{
       act('decor:terrace','construcoes');assert.equal(s.village.construction.id,'southTerrace');
       start=s.day;row.eventos.push('Demarcação do mirante');
     });
   },observar(s,row){
     if(!ready&&s.village.homesBuilt.includes('southTerrace'))ready=s.day;
   }});
   if(dias===112){assert.ok(start);assert.equal(ready,start+3);}
   Object.assign(run.resumo,{inicio:start,entrega:ready,diferenca:run.resumo.ouro-free.resumo.ouro});
   runs.push(run);
 }
 return runs;
}
function v11(){
 const runs=[];
 for(const dias of [28,112,224]){
   const kitchen=campanha('cozinha '+dias,{dias,opcoes:{projetos:['kitchen']}});
   const extra={};
   const run=campanha('casa '+dias,{dias,opcoes:{projetos:['kitchen','pantry']},aposCampo(s,row,act){
     const v=s.village;
     if(v.construction||!v.homesBuilt.includes('pantry'))return;
     const next=['houseSuite','houseVeranda'].find(k=>!v.homesBuilt.includes(k));
     if(!next)return;
     const q=CasaAmpliada.quote(s,next);
     stock(s,act,q.logs,0);
     if(s.gold<q.cost+65||CasaAmpliada.quote(s,next).disabled)return;
     const before=s.gold,message=act('home:build:'+next,'construcoes');
     assert.equal(before-s.gold,q.cost,message);assert.equal(v.construction.ready,q.ready);
     extra[next]={inicio:s.day,entrega:q.ready};
     row.eventos.push('Obra '+q.name);
   },observar(s,row,restored){
     for(const [id,{entrega}] of Object.entries(extra))if(s.day>=entrega){
       assert.ok(s.village.homesBuilt.includes(id));
       if(restored)assert.ok(restored.village.homesBuilt.includes(id));
     }
   }});
   Object.assign(run.obras,extra);
   if(dias>=112)assert.ok(run.obras.houseVeranda?.entrega<=dias);
   Object.assign(run.resumo,{diferenca:run.resumo.ouro-kitchen.resumo.ouro,obras:Object.keys(run.obras).length});
   runs.push(kitchen,run);
 }
 return runs;
}
function orders(dias,enabled){
 let paid=0,delivered=0;
 const weeks=new Set();
 const run=campanha((enabled?'contratos ':'venda direta ')+dias,{dias,aposCampo(s,row,act){
   if(!enabled)return;
   const f=s.village.fair,week=Math.floor((s.day-1)/7);
   if(weeks.has(week))return;
   const order=f.offers.find(k=>['renko','pip','inn'].includes(k.id));
   if(!order)return;
   if(!f.chosen)act('ruralOrders:accept:'+order.id);
   if(f.chosen!==order.id||!(s.bag[order.item]>=order.qty))return;
   const cmd='ruralOrders:deliver:'+order.id+':'+order.item;
   const offer=Aldeia.actions(s,'ruralOrders').find(a=>a.id==='v:'+cmd);
   if(!offer||offer.disabled)return;
   const n=s.bag[order.item],balance=s.gold;
   act(cmd);act('ruralOrders:confirm');
   assert.ok(f.locked);assert.equal(s.gold,balance);
   assert.equal(s.bag[order.item]||0,n-order.qty);
   weeks.add(week);delivered++;
   row.contrato={cliente:order.id,item:order.item,quantidade:order.qty};
 },observar(s,row){
   const amount=s.village.fair.receipt||0;
   if(!row.contrato){assert.equal(amount,0);return;}
   assert.ok(amount>0&&amount<=row.remessa);
   row.contrato.pagamento=amount;row.remessaSemContrato=row.remessa-amount;paid+=amount;
 }});
 if(enabled){assert.equal(run.diario[3].contrato.pagamento,82);assert.equal(run.diario[3].contrato.cliente,'renko');}
 Object.assign(run.resumo,{contratos:delivered,recebido:paid});
 return run;
}
function v12(){
 const runs=[];
 for(const dias of [28,112]){
   const direct=paired(orders,dias,false),contracts=paired(orders,dias,true);
   const bonus=contracts.resumo.ouro-direct.resumo.ouro;
   assert.ok(bonus>0&&bonus<=60*dias/7);
   contracts.resumo.diferenca=bonus;
   runs.push(direct,contracts);
 }
 return runs;
}
function lunar(dias,orchids,limit=false){
 let lens=0,flowers=0,first=0;
 const bought={};
 const command=(s,id)=>Aldeia.actions(s,'lunar').find(a=>a.id==='v:lunar:'+id);
 function escolherEstufa(s,p,row,act){
   if(!lens||s.day<=lens)return null;
   // A rota dorme cedo. A flor do pico noturno só pode ser vendida na manhã seguinte.
   if(limit&&AgriculturaLunar.nextBloom(s.day,0,true)>=dias)return null;
   const week=Math.ceil(s.day/7),n=bought[week]||0;
   if(s.bag.item_seed_lunar_orchid)return 'lunar_orchid';
   if(n>=4||s.gold<101)return null;
   const cmd=command(s,'seed');
   if(!cmd||cmd.disabled)return null;
   const before=s.gold,message=act('lunar:seed','sementes');
   assert.equal(before-s.gold,36,message);assert.ok(s.bag.item_seed_lunar_orchid);
   bought[week]=n+1;return 'lunar_orchid';
 }
 const run=campanha((limit?'orquídeas sem sobra ':orchids?'orquídeas ':'estufa usual ')+dias,{dias,rota:'greenhouse',
   opcoes:orchids?{escolherEstufa}:{},antes(s,row,act){
     if(!orchids||lens||!s.village.homesBuilt.includes('greenhouse')||s.gold<305)return;
     const cmd=command(s,'buy');if(!cmd||cmd.disabled)return;
     const before=s.gold,message=act('lunar:buy','ferramentas');
     assert.equal(before-s.gold,240,message);lens=s.day;row.eventos.push('Encomenda da lente');
   },aposCampo(s,row){
     const count=row.colheita.item_crop_lunar_orchid||0;
     if(count&&!first)first=s.day;
     flowers+=count;
   }});
 if(orchids&&dias===112)assert.ok(lens&&flowers,'Sem colheita lunar até o dia 112');
 Object.assign(run.resumo,{pedido:lens||null,semanas:bought,sementesLunares:Object.values(bought).reduce((a,b)=>a+b,0),
   primeiraFlor:first||null,flores:flowers});
 return run;
}
function v13(){
 const runs=[];
 for(const dias of [28,112]){
   const ordinary=paired(lunar,dias,false),orchids=paired(lunar,dias,true);
   orchids.resumo.diferenca=orchids.resumo.ouro-ordinary.resumo.ouro;
   runs.push(ordinary,orchids);
   if(dias===112){
     const limited=paired((n,on)=>lunar(n,on,true),dias,true);
     assert.equal(limited.resumo.flores,orchids.resumo.flores);
     assert.ok(limited.resumo.sementesLunares<orchids.resumo.sementesLunares);
     limited.resumo.diferenca=limited.resumo.ouro-ordinary.resumo.ouro;
     runs.push(limited);
   }
 }
 return runs;
}
const routes={8:v8,9:v9,10:v10,11:v11,12:v12,13:v13};
if(require.main===module){const n=Number(process.argv[2]);registrar(n,routes[n]());}
module.exports={build,ship,south,go,stock};
