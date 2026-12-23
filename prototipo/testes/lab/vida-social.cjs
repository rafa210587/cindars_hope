'use strict';
// Trechos do diário e da rede com ações reais. O ponto inicial prepara pedidos anteriores.
require('./agente.cjs');
const assert=require('node:assert/strict'),C=require('../../cenas-moradores'),R=require('../../relacoes-moradores');
const issues=[];
function check(value,message){if(!value)issues.push(message);}
function meet(s,id){
  const v=s.village;s.hour=RotinasCidade.night(id)?21:11;
  const p=RotinasCidade.plan(s,id);
  s.scene=p.place.startsWith('House_')?'interior':p.place;s.house=s.scene==='interior'?p.place:null;
  v.chosen=id;v.node=null;
}
function reload(s){
  let raw;const storage={getItem:()=>raw??null,setItem:(_,value)=>raw=value};
  s=structuredClone(s);Mochila.sync(s);
  assert.ok(Estado.salvar(s,'teste',storage));return Estado.carregar('teste',storage);
}
function start(id){
  const s=Estado.novo(),v=s.village;
  s.day=86;s.intro=-1;s.adv.chapter=4;s.adv.fragments=['water','memory','life'];
  v.quests.mq_act1_00.done=true;v.quests.mq_act3_05_fragment_of_life={done:true};
  for(const who of Object.keys(RotinasCidade.profiles))v.friend[who]=40;
  if(id){
    const q=AldeiaDados.chains.find(x=>x.id===id);
    for(const prev of AldeiaDados.chains.filter(x=>x.npc===q.npc&&x.step<q.step))v.chainLog[prev.id]={done:true};
    v.chainLog[id]={done:false,n:1,kills:{}};meet(s,q.npc);
  }
  return s;
}
function act(s,id){
  const row=Aldeia.actions(s,id.split(':')[1]).find(x=>x.id===id);
  assert.ok(row&&!row.disabled,id+' '+row?.disabled);
  return Estado.dispatch(s,id);
}
// O que a tela exibe também precisa acompanhar o histórico da conversa.
{
  let s=start();
  function visit(){
    s.day++;s.village.daily={};meet(s,'npc_savra');
    act(s,'v:residents:talk');
    return Aldeia.info(s,'residents')[1];
  }
  s.village.rescue={wheel:true,tide:true};
  const update=visit();
  assert.match(update,/cabeceira/);
  s=reload(s);
  assert.notEqual(visit(),update);
  assert.match(VidaMoradores.progress(s),/isolar o ramal/);
}
{
  const id='npc_vaalara_wanderer_01';
  let s=start();
  s.village.friend[id]=0;
  const greetings=[];
  for(let i=0;i<3;i++){
    s.day++;s.village.daily={};meet(s,id);
    act(s,'v:residents:talk');
    greetings.push(Aldeia.info(s,'residents')[1]);
    act(s,'v:residents:say:wanderer_role');
    assert.match(Aldeia.info(s,'residents')[1],/peregrino/);
    s=reload(s);
  }
  assert.equal(new Set(greetings).size,3);
}
function decide(s,id,i){return act(s,'v:residents:scene:'+id+':'+C.get(id).choices[i].id);}
{
  const s=start('sq_mara_3'),v=s.village;
  Object.assign(v.continuity,{rescue:'next',mother:'next',book:'sealed'});
  const msg=decide(s,'sq_mara_3',0);
  check(v.friend.npc_corvus===40&&!/Corvus passa|começa a procurar/.test(msg),'Mara reabre a busca e Corvus reage sob guarda');
}
{
  const s=start('sq_gruta_1'),v=s.village;
  v.flags.liora_morta=true;s.bag.item_crop_brigandini_grape=5;
  const msg=decide(s,'sq_gruta_1',0);
  check(!msg.includes('Liora canta')&&v.friend.npc_liora===40,'Liora canta após a perda');
}
{
  const s=start('sq_gruta_1'),v=s.village;
  s.bag.item_crop_brigandini_grape=5;
  const before=v.friend.npc_thalindra;decide(s,'sq_gruta_1',0);
  check(v.friend.npc_thalindra===before-1,'Vínculo secreto altera amizade em público');
}
{
  const s=start('sq_gruta_2'),v=s.village;
  v.flags.pip_morto=true;
  // O pedido já tem o objetivo cumprido.
  s.bag.item_fish_mirrorfin=1;
  const row=Aldeia.actions(s,'residents').find(x=>x.id.endsWith('sq_gruta_2:perdoar'));
  assert.ok(row&&!row.disabled);{
    const msg=decide(s,'sq_gruta_2',1);
    check(v.friend.npc_pip===40&&!msg.includes('Pip'),'Eco indireto de alguém ausente');
  }
}
console.log('Pendências',issues);assert.deepEqual(issues,[]);

// Conversas após a escolha, com outro dia e recarga. O objetivo da etapa anterior já foi cumprido.
function ask(s,npc){
  meet(s,npc);
  act(s,'v:residents:talk');
  const find=()=>Aldeia.actions(s,'residents').find(x=>x.id.includes(':say:return_'));
  const row=find();assert.ok(row,npc);
  const answer=act(s,row.id);
  assert.equal(Aldeia.info(s,'residents')[1],answer);
  assert.ok(!find());return answer;
}
for(const n of [0,1]){
  let s=start('sq_zrix_3');
  decide(s,'sq_zrix_3',n);assert.ok(s.village.flags.service_unlock_zrix_rescue_discount);
  const v=s.village;
  assert.equal(R.movimento(v,'npc_zrix','npc_alaric'),n?-1:0);
  assert.equal(R.movimento(v,'npc_alaric','npc_zrix'),0);
  Aldeia.advanceHours(s,24);s=reload(s);
  assert.match(ask(s,'npc_zrix'),n?/ponte/:/branco/);
  const again=reload(s);assert.equal(Aldeia.info(again,'residents')[1],Aldeia.info(s,'residents')[1]);
  s=start('sq_yael_3');const before=s.village.friend.npc_mara;
  decide(s,'sq_yael_3',n);
  assert.equal(s.village.friend.npc_mara!==before,!!n);
  Aldeia.advanceHours(s,24);s=reload(s);
  assert.match(ask(s,'npc_yael'),n?/Tovin/:/Mella/);
}
{
  const s=Estado.novo();s.scene='interior';s.house='House_Archive';
  const options=()=>Aldeia.actions(s,'interior').filter(a=>a.id.includes(':record:'));
  assert.equal(options().length,1);
  assert.match(act(s,options()[0].id),/Dornécia|Vaalara/);
  assert.equal(options().length,0);
}
for(const [day,key] of [[7,'alihana'],[14,'senya'],[21,'nyx']]){
  const s=Estado.novo();s.village.continuity={passage:'alive',day:1,margin:'hand'};
  s.day=day;s.hour=19;
  assert.match(act(s,'v:shrine:record:'+key),/./);
  const saved=reload(s);assert.ok(saved.village.flags['read_'+key]);
  if(key==='nyx')assert.match(ask(saved,'npc_maelor'),/err/);
}
{
  let s=start();
  s.scene='interior';s.house='House_Archive';s.hour=12;
  Object.assign(s.village.continuity,{margin:'hand',translation:'next',response:'next',rite:'next',inscription:'next',book:'sealed'});
  const pages=new Set();
  for(let i=0;i<9;i++){
    const row=Aldeia.actions(s,'interior').find(a=>a.id.includes(':record:'));assert.ok(row);
    pages.add(row.id);const body=act(s,row.id);
    assert.ok(Aldeia.info(s,'interior').some(t=>t.includes(body)));
  }
  assert.equal(pages.size,9);
  s.house='House_Temple';
  assert.match(act(s,'v:interior:record:basin'),/casamento/);
  assert.match(act(s,'v:interior:record:names'),/linha/);
  s=reload(s);assert.ok(s.village.flags.read_nyx);
}
console.log('Retornos, sigilo, ausências, duas rotas de Yael e Zrix, três luas e 11 registros com recarga OK');

// Cobertura de autoria por morador. As escolhas e a proximidade são preparadas.
// Cada conversa ainda depende do turno real, da fase, das ações e do balão.
const covered=new Set(),network=new Set(Object.keys(RotinasCidade.profiles));
for(const [a,b] of R.lacos)assert.ok(network.has(a)&&network.has(b),a+' → '+b);
assert.equal(R.lacos.length,72);
for(const id of network){
  const s=start(),v=s.village;
  if(id!=='npc_corvus')Object.assign(v.continuity,{book:'sealed',custody:'next',mother:'next',proof:'next'});
  v.encounters={ponte:3};
  for(const key of C.ids)for(const flag of C.get(key).choices[0].flags||[])v.flags[flag]=true;
  v.visitor=null;
  if(id==='npc_corvus')delete v.flags.corvus_copia_mara;
  const text=ask(s,id);assert.ok(text.length>20,id);covered.add(id);
}
assert.equal(covered.size,30);console.log(covered.size,'moradores com retorno e 72 ligações conferidas');

// Partida de alguém que já concluiu os pedidos. Construir os dois estágios com ações diárias.
{
  const id='npc_sylveth';
  let s=start();s.village.friend[id]=150;
  for(const q of AldeiaDados.chains.filter(q=>q.npc===id))s.village.chainLog[q.id]={done:true};
  s.village.continuity.book='sealed';s.village.visitor=null;
  meet(s,id);act(s,'v:residents:confess');
  for(let i=0;i<8&&s.village.romance[id].stage<3;i++){
    s.bag.item_crop_alihana_tear=1;meet(s,id);
    act(s,'v:residents:talk');
    const gift=Aldeia.actions(s,'residents').find(r=>r.id.startsWith('v:residents:gift')&&!r.disabled);
    if(gift)act(s,gift.id);
    if(s.village.romance[id].stage===2)act(s,'v:residents:say:couple');
    s.scene='farm';s.house=null;Aldeia.advanceHours(s,24);
    s=reload(s);s.village.visitor=null;
  }
  assert.equal(s.village.romance[id].stage,3);
  meet(s,id);act(s,'v:residents:say:story_wedding_'+id);
  act(s,'v:residents:say:story_wedding_'+id+'_home');
  s=reload(s);assert.ok(FamiliaVaalara.married(s.village,id));
  console.log('Sylveth · confissão, presentes, namoro, compromisso, casamento e recarga OK');
}

// N18. Os requisitos anteriores e a coleta são preparados. Resolver a escolha
// pelo catálogo de ações, com os custos, efeitos e persistência do jogo.
function prepararPedido(id){
  const s=start(),v=s.village;
  const [,nome,passo]=id.match(/^(?:sq_|trust_npc_)(.+)_(\d+)$/);
  const npc='npc_'+nome;
  for(let i=1;i<+passo;i++)v.chainLog[id.replace(/\d+$/,i)]={done:true,n:1,kills:{}};
  v.chainLog[id]={done:false,n:1,kills:{}};
  const item=Aldeia.journal(s,id)[0].objectives[0];
  if(item.item)s.bag[item.item]=item.goal;
  v.chainLog[id].n=item.goal;
  const q=AldeiaDados.chains.find(x=>x.id===id);
  if(q?.kind==='Defeat')for(const type of Object.keys(AventuraDados.enemies))s.adv.kills[type]=item.goal;
  for(const hour of [11,21,18,0,15,9,22,1]){
    s.hour=hour;
    const p=RotinasCidade.plan(s,npc);
    if(!p?.place||p.activity==='sleep'||C.get(id).when?.(s))continue;
    s.scene=p.place.startsWith('House_')?'interior':p.place;
    s.house=s.scene==='interior'?p.place:null;v.chosen=npc;v.node=null;break;
  }
  assert.equal(v.chosen,npc,id);
  return s;
}
let escolhas=0;
const falhas=[];
for(const id of C.ids){
  const base=prepararPedido(id);
  for(const choice of C.get(id).choices){
    const s=structuredClone(base),key='v:residents:scene:'+id+':'+choice.id;
    const row=Aldeia.actions(s,'residents').find(x=>x.id===key);
    if(!row||row.disabled){falhas.push([key,row?.disabled]);continue;}
    const result=Estado.dispatch(s,key);
    assert.ok(s.village.chainLog[id].done&&result,key+' '+result);
    assert.equal(reload(s).village.chainLog[id].choice,choice.id,key);
    assert.ok(!Aldeia.actions(s,'residents').some(x=>x.id===key));
    escolhas++;
  }
}
console.log(C.ids.length,'pedidos pessoais',escolhas,'escolhas com recarga',falhas);
assert.deepEqual(falhas,[]);

// N15–17. A publicação não revela o conteúdo de um recibo particular.
for(const publicacao of [false,true]){
  let s=prepararPedido('sq_renko_3');
  decide(s,'sq_renko_3',publicacao?0:1);s=reload(s);
  const v=s.village;
  assert.equal(R.movimento(v,'npc_tovin','npc_renko'),Number(publicacao));
  assert.equal(R.movimento(v,'npc_renko','npc_tovin'),0);
  if(publicacao)assert.match(ask(s,'npc_tovin'),/balança/);
  v.flags.relatorio_savra_mara=true;
  assert.equal(R.movimento(v,'npc_savra','npc_corvus'),0);
  Object.assign(v.continuity,{book:publicacao?'open':'sealed',custody:'next'});
  assert.equal(R.movimento(v,'npc_savra','npc_corvus'),-1);
  assert.equal(R.movimento(v,'npc_velorin','npc_corvus'),publicacao?-1:0);
  if(publicacao){
    assert.match(ask(s,'npc_velorin'),/Votamos juntos/);
  }
  assert.match(ask(s,'npc_savra'),/diagnóstico/);
}
for(const pip of [false,true]){
  const s=start(),v=s.village;
  v.rescue={resolved:85,pip,wheel:true};
  v.continuity.roll='next';
  if(!pip)v.flags.pip_morto=true;
  assert.equal(R.movimento(v,'npc_pip','npc_hund'),Number(pip));
  assert.match(ask(s,'npc_gruta'),pip?/lavar/:/segunda/);
  if(pip)assert.match(ask(s,'npc_pip'),/Hund/);
  else assert.ok(EncontrosMoradores.absent(v,'npc_pip'));
}
console.log('Quatro vínculos, recibo privado, livro público e sob sigilo, colher e roda OK');

for(const [id,morto,i,incorreta] of [
  ['sq_gruta_3','pip',1,'gruta_contou_pip'],
  ['sq_mirela_3','pip',0,'pip_leu_nomes'],
  ['sq_thalindra_3','liora',0,'thalindra_contou_liora']
]){
  const s=prepararPedido(id),v=s.village;
  v.flags[morto==='pip'?'pip_morto':'liora_morta']=true;
  const antes=v.friend['npc_'+morto];
  decide(s,id,i);
  const salvo=reload(s).village;
  assert.equal(salvo.chainLog[id].choice,C.get(id).choices[i].id);
  assert.equal(salvo.friend['npc_'+morto],antes);
  assert.ok(!salvo.flags[incorreta],incorreta);
  if(id==='sq_gruta_3'){
    assert.ok(salvo.flags.gruta_leu_carta);
    assert.equal(R.movimento(salvo,'npc_pip','npc_gruta'),0);
  }else{
    Aldeia.advanceHours(s,24);
    const mira=id==='sq_mirela_3';
    assert.match(ask(reload(s),mira?'npc_mirela':'npc_thalindra'),mira?/avesso/:/cópia/);
  }
}
console.log('Três escolhas de luto sem atribuir atos a ausentes OK');
