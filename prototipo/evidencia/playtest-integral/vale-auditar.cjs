/* Execute de qualquer diretório com Node; os ensaios são isolados e não alteram saves. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),A=require(root+'/aldeia.js'),AV=require(root+'/aventura.js'),D=require(root+'/aldeia-dados.js'),AD=require(root+'/aventura-dados.js'),E=require(root+'/estado.js'),R=require(root+'/rotinas-cidade.js');
require(root+'/mochila.js');
const fresh=()=>E.novo(), act=(s,cmd)=>E.dispatch(s,'v:'+cmd),quote=(s,area,id)=>A.actions(s,area).find(o=>o.id==='v:'+id);
function csv(file,head,arr){const cell=v=>'"'+(v==null?'':typeof v==='object'?JSON.stringify(v):String(v)).replaceAll('"','""')+'"';fs.writeFileSync(path.join(__dirname,file+'.csv'),'\ufeff'+[head,...arr].map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n');}
function meet(s,id,hour){s.hour=hour??(R.night(id)?21:10);const loc=R.plan(s,id)?.place;s.scene=loc?.startsWith('House_')?'interior':loc||'town';s.house=s.scene==='interior'?loc:null;s.village.chosen=id;s.village.node=null;return loc;}
const facts={};
// Mesma campanha, sem recursos injetados: preparação, construção e remessa.
const journal=[],s=fresh();function run(cmd){const feedback=act(s,cmd);journal.push({dia:s.day,hora:s.hour,cmd,feedback,ouro:s.gold,vigor:s.energy});}
run('quests:accept:quest_first_supplies_for_cindar');run('forest:tree');run('forest:stone');run('quests:deliver:quest_first_supplies_for_cindar');run('forest:tree');run('buildings:coop');
for(let i=0;i<4;i++){run('plots:till');run('plots:seed:item_seed_wheat');if(!i)run('plots:fert');run('plots:water');run('plots:next');}
for(let i=0;i<3;i++){run('bed:sleep');if(!i){run('animals:buy:animal_chicken');}run('animals:feed:animal_chicken');run('animals:collect:animal_chicken');run('water:fill');
  for(let j=0;j<s.village.plots.length;j++){const p=s.village.plots[s.village.index];if(p.seed){if(p.age>=A.cropDays(p.seed))run('plots:harvest');else if(!p.watered)run('plots:water');}run('plots:next');}}
for(const [id,n] of Object.entries({...s.bag}).filter(([id])=>id.startsWith('item_crop_')||id==='item_animal_egg'))for(let i=0;i<n;i++)run('shipping:put:'+id);
run('bed:sleep');facts.campanha={dia:s.day,ouro:s.gold,obra:s.village.homesBuilt,rebanho:s.village.herd,recibo:s.village.lastReceipt};fs.writeFileSync(path.join(__dirname,'fazenda-percurso.json'),JSON.stringify(journal,null,2));
// Quatro estações × doze culturas, ciclos dos animais, receitas e produção (fixtures).
const crops=[];for(const id of Object.keys(D.items).filter(k=>k.startsWith('item_seed_'))){for(const day of [1,29,57,85]){
  const s=fresh();s.day=day;s.bag[id]=1;act(s,'plots:till');act(s,'plots:seed:'+id);const plant=s.village.plots[0].seed,output=id.replace('seed','crop');let ticks=0;
  while(ticks<12&&s.village.plots[0].age<A.cropDays(id)){act(s,'water:fill');act(s,'plots:water');act(s,'bed:sleep');ticks++;}
  const got=act(s,'plots:harvest'),units=s.bag[output]||0;for(let i=0;i<units;i++)act(s,'shipping:put:'+output);act(s,'bed:sleep');
  crops.push([id,day,plant===id,ticks,output,units,s.village.lastReceipt,D.items[id].value,s.village.lastReceipt-D.items[id].value,got]);}}
csv('fazenda-culturas',['semente','dia_inicial','plantou','amanheceres','colheita','qtd','receita_remessa','preco_base_semente_catalogo','receita_menos_semente','mensagem'],crops);
const animals=[];for(const [id,a] of Object.entries(D.animals)){const s=fresh();s.gold=1000;s.village.homesBuilt=['barn','coop'];const old=s.gold;act(s,'animals:buy:'+id);const cost=old-s.gold;act(s,'animals:feed:'+id);act(s,'bed:sleep');act(s,'animals:collect:'+id);const n=s.bag[a.product]||0,dup=quote(s,'animals','animals:buy:'+id);
  for(let i=0;i<a.neglect;i++)act(s,'bed:sleep');animals.push([id,a.name,cost,a.product,n,a.interval,a.neglect,!!dup,!s.village.herd[id],Object.keys(D.recipes).filter(k=>D.recipes[k].ingredients[a.product]).join(' / ')]);}
csv('fazenda-animais',['id','nome','custo_pago','produto','primeira_coleta','intervalo','limite_abandono','permite_segundo','sumiu_ao_limite','receitas_que_usam'],animals);
const recipes=[];for(const [id,r] of Object.entries(D.recipes)){const s=fresh(),area=A.preview(s,'recipes',id),cmd=area+':make:'+id,pre=quote(s,area,cmd);const msg=act(s,cmd),job=s.village.jobs.find(j=>j.id===id);
  let waitBlocked,after,qty;if(job){const collect=area+':collect:'+job.key;waitBlocked=!!quote(s,area,collect)?.disabled;const before=s.bag[job.output]||0;job.ready=0;after=act(s,collect);qty=(s.bag[r.output]||0)-before;}
  recipes.push([id,r.name,r.station,r.tier,r.ingredients,r.duration,r.unlock,pre?.disabled,msg,waitBlocked,after,qty,r.qty,r.output]);}
csv('fazenda-receitas',['id','nome','estacao','tier','ingredientes','segundos','desbloqueio','recusa_com_fixture','aceitacao','recusou_recolha_precoce','recolha_apos_relogio_fixture','qtd_recebida','qtd_catalogo','produto'],recipes);
const npcs=[];for(const [id,p] of Object.entries(D.people)){const s=fresh(),places=new Set(),intents=new Set();for(let hr=0;hr<24;hr++){s.hour=hr;const plan=R.plan(s,id);if(plan?.place)places.add(plan.place);if(plan?.intent)intents.add(plan.intent);}
  const loc=meet(s,id);const probe=quote(s,'residents','residents:talk');const results={};if(probe&&!probe.disabled){act(s,'residents:talk');results.fala=s.village.friend[id];const fav=D.preferences[id]?.[0]?.[0]||'item_crop_wheat';s.bag[fav]=1;const g=A.actions(s,'residents').find(a=>a.id.startsWith('v:residents:gift')&&a.label.includes(A.label(fav)));if(g){results.presente=act(s,g.id.slice(2));results.segundo_recusado=!!A.actions(s,'residents').find(a=>a.id.startsWith('v:residents:gift'))?.disabled;}}
  npcs.push([id,p.name,[...places],D.birthdays[id],D.romanceable.includes(id),Object.keys(D.dialogues[id]||{}).length,D.contextLines[id]?.length||0,D.chains.filter(q=>q.npc===id).map(q=>q.id),D.preferences[id]?.[0]||[],[...intents],loc||'sem perfil',results, p.shop]);}
for(const id of D.romanceable.filter(id=>!D.people[id]))npcs.push([id,'Sem registro de residente',[],null,true,0,0,[],[],[],'Sem entrada normal',{erro:'ID do romance ausente em moradores e agenda'},null]);
csv('moradores-relacoes',['id','nome','locais_em_24h_dia1','aniversario','romance','nos_dialogo','falas_contexto','pedidos','presentes_amados','intencoes_dia1','local_conversa_testado','resultado_execucao','loja'],npcs);
const shops=[];for(const [id,shop] of Object.entries(D.shops)){const s=fresh();s.gold=10000;const area=A.preview(s,'shops',id);const cmds=A.actions(s,area).filter(a=>a.id.startsWith('v:market:buy:'));const first=cmds.find(c=>!c.disabled);let price,gain,paid,msg;if(first){const key=first.id.split(':').at(-1),old=s.bag[key]||0,bank=s.gold;price=parseInt(first.detail,10);msg=act(s,first.id.slice(2));gain=(s.bag[key]||0)-old;paid=bank-s.gold;}shops.push([id,shop.npc,shop.name,shop.buy,shop.sell,Object.keys(shop.stock).length,cmds.length,first?.id,price,paid,gain,msg]);}
csv('vale-lojas',['id','responsavel','nome','compra_base','venda_base','itens_estoque','ofertas_na_fixture','primeira_compra','preco','pago','qtd','resposta'],shops);
const alias={grape:'item_crop_brigandini_grape',premium_feed:'item_animal_feed',festival_feast:'item_festival_cake',fiber:'item_material_fiber',wood:'item_material_wood',stone:'item_material_stone'};
const chains=[];for(const q of D.chains){const s=fresh();s.adv.chapter=5;s.village.friend[q.npc]=150;for(const prior of D.chains.filter(k=>k.npc===q.npc&&k.step<q.step))s.village.chainLog[prior.id]={done:true};meet(s,q.npc);const offer=quote(s,'residents','residents:request:'+q.id);act(s,'residents:request:'+q.id);const st=s.village.chainLog[q.id];let mode='';if(st)switch(q.kind){
case 'Defeat':{
  s.adv.kills.enemy_cave_bat=q.qty;mode='mortes de morcego comum';
  if(q.target.startsWith('boss_')){const k=Object.keys(AD.enemies).find(e=>e.includes(q.target.slice(5)));s.adv.kills[k]=q.qty;mode='contador do chefe específico';}break;}
case 'Reach':s.adv.visited.audit={depth:100};for(let i=0;i<q.qty;i++)act(s,'quests:explore:'+q.id);mode='menu do diário após alcançar profundidade';break;
case 'Craft':s.bag.item_material_wood=q.qty;for(let i=0;i<q.qty;i++)act(s,'workshop:request:'+q.id);mode='opção de pedido, um pedaço de madeira/unidade';break;
case 'Collect':case 'Deliver':{const area=q.kind==='Collect'?'forest':'services',action=quote(s,area,area+':objective:'+q.id);if(action){for(let i=0;i<q.qty;i++)act(s,area+':objective:'+q.id);mode='objeto gerado por botão Buscar';}else {const k=alias[q.target]||Object.keys(D.items).find(i=>i.endsWith('_'+q.target))||'item_quest_'+q.target;s.bag[k]=q.qty;mode='entregou estoque preparado · '+k;}break;}
case 'Talk':{const who=Object.keys(D.people).find(id=>q.target===id||q.target.startsWith(id+'_'))||q.npc;meet(s,who);
  for(let i=0;i<q.qty;i++)act(s,'residents:talk');mode='repetiu cumprimento · '+who+' às '+s.hour+'h';break;}
case 'Plant':case 'Harvest':{const id=q.target==='any'?'item_seed_wheat':'item_seed_'+q.target;s.bag[id]=q.qty;
  for(let i=0;i<q.qty;i++){act(s,'plots:till');act(s,'plots:seed:'+id);if(q.kind==='Harvest'){while(s.village.plots[0].age<A.cropDays(id)){act(s,'water:fill');act(s,'plots:water');act(s,'bed:sleep');}act(s,'plots:harvest');}}
  mode='plantio e colheita por ações de domínio';break;}
default:mode='evento '+q.kind;break;} meet(s,q.npc);
  const delivery=quote(s,'residents','residents:deliver:'+q.id),old=s.gold;if(delivery&&!delivery.disabled)act(s,delivery.id.slice(2));
  chains.push([q.id,q.npc,q.step,q.level,q.friend,q.act,q.kind,q.target,q.qty,q.gold,q.xp,offer?.disabled||'',!!st,mode,delivery?.detail||'',!!s.village.chainLog[q.id]?.done,s.gold-old]);}
csv('moradores-pedidos',['id','npc','etapa','nivel_recomendado','nivel_amizade','ato_previo','tipo','alvo','quantidade','ouro_base','xp_base','motivo_recusa','aceito_com_precondicoes','prova','progresso_exibido','entregue_nesta_sonda','ouro_pago'],chains);
const story=[];for(const q of D.story){const s=fresh();for(const prior of D.story.slice(0,D.story.indexOf(q)))s.village.quests[prior.id]={done:true};act(s,'quests:story:'+q.id);if(q.cost)Object.assign(s.bag,q.cost);if(q.depth)s.adv.visited.audit={depth:q.depth};if(q.kills)s.adv.kills.enemy_cave_bat=q.kills;
  if(q.talk){if(D.people[q.talk]){meet(s,q.talk);act(s,'residents:talk');}else act(s,'quests:audience:'+q.id);}
  const old=s.gold,result=act(s,'quests:finish:'+q.id);
  story.push([q.id,q.name,q.desc,q.cost,q.talk,q.depth,q.kills,!!s.village.quests[q.id]?.done,s.gold-old,s.adv.fragments.length,result]);}
csv('vale-campanha',['id','nome','promessa_no_diario','custo_real','conversa','profundidade','mortes_genericas_testadas','concluida','ouro_pago','fragmentos_na_fonte_apos_concluir','resultado'],story);
const romance=fresh();A.preset(romance,'v-romance');act(romance,'residents:confess');const stages=[];
for(let j=0;j<2;j++){for(let i=0;i<3;i++)act(romance,'residents:talk');act(romance,'residents:gift');stages.push({...romance.village.romance.npc_sylveth,dia:romance.day});act(romance,'bed:sleep');romance.hour=10;}facts.romance=stages;
facts.alvos_genericos=chains.filter(c=>c[13]==='mortes de morcego comum'&&c[15]).map(c=>c[0]);facts.entregues=chains.filter(c=>c[15]).length;
const x=fresh();act(x,'water:fill');const before=x.energy;for(let i=0;i<9;i++)act(x,'water:fill');facts.agua={unidades:x.bag.item_material_water,vigorGasto:before-x.energy};
fs.writeFileSync(path.join(__dirname,'vale-sondas.json'),JSON.stringify(facts,null,2));console.log(facts);
