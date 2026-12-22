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
