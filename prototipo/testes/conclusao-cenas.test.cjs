'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../idioma-catalogo');
const C=require('../cenas-moradores'),D=require('../aldeia-dados'),R=require('../rotinas-cidade');
const E=require('../estado'),V=require('../aldeia'),rede=require('../relacoes-moradores');
require('../aventura');require('../idioma');require('../mochila');require('../mundo-dados');
const act=(s,id)=>V.act(s,'v:'+id);
function meet(s,id,hour=11){
  s.hour=hour;
  const place=R.plan(s,id).place;
  s.house=place?.startsWith('House_')?place:null;
  s.scene=s.house?'interior':place;s.village.chosen=id;
  s.village.room=D.homes[s.house]?.rooms[0];
}
function start(s,id){
  const q=D.chains.find(x=>x.id===id);
  const v=s.village;
  for(const x of D.chains.filter(x=>x.npc===q.npc&&x.step<q.step))v.chainLog[x.id]??={done:true};
  s.adv.chapter=5;v.friend[q.npc]=150;meet(s,q.npc);
  act(s,'residents:request:'+id);
  assert.ok(v.chainLog[id],id);
  return v.chainLog[id];
}
function choose(s,id,ready){
  const q=D.chains.find(x=>x.id===id),sc=C.get(id),c=sc.choices[0];
  meet(s,q.npc);
  const key='residents:scene:'+id+':'+c.id;
  const button=V.actions(s,'residents').find(x=>x.id==='v:'+key);
  assert.equal(!button.disabled,ready,id);
  assert.equal(V.info(s,'residents').includes(sc.text.pt),ready,id);
  const msg=act(s,key);
  assert.equal(s.village.chainLog[id].done,ready,id);
  if(!ready)return;
  assert.ok(msg.includes(c.result.pt),msg);
  const gold=s.gold;act(s,key);assert.equal(s.gold,gold);
  const v=s.village;
  assert.equal(v.chainLog[id].choice,c.id);assert.ok(v.flags[c.flags[0]]);
  if(q.service)assert.ok(v.flags[q.service]);
  if(q.item)assert.equal(s.bag[q.item],1);
}
test('80 cenas e 162 alternativas com efeito, tema, tradução e marca própria',()=>{
  const choices=C.ids.flatMap(id=>C.get(id).choices),flags=choices.flatMap(c=>c.flags);
  const themes=new Set(Object.values(rede.valores).flatMap(Object.keys));
  assert.equal(C.ids.length,80);assert.equal(choices.length,162);
  const owners=new Set(C.ids.map(id=>D.chains.find(q=>q.id===id)?.npc||id.slice(6,-2)));
  assert.equal(owners.size,28);
  for(const id of owners)assert.ok(choices.some(c=>c.attitude?.[id]),id);
  for(const c of choices){
    assert.ok(c.tags.length&&c.tags.every(t=>themes.has(t)),c.label.pt);
    assert.ok(c.flags.some(f=>flags.indexOf(f)===flags.lastIndexOf(f)),c.label.pt);
    assert.ok(Object.entries(c.friend).some(([id,d])=>D.people[id]&&Number.isInteger(d)&&(d!==0||c.attitude?.[id])),c.label.pt);
    for(const t of [c.label,c.result])assert.equal(VaalaraLocales.en[t.pt],t.en);
  }
});
test('Corvus recebe a carta, espera cinco velas e exige a investigação no templo',()=>{
  const s=E.novo();meet(s,'npc_corvus');
  assert.match(act(s,'residents:talk'),/Trouxe a carta/);
  act(s,'quests:finish:mq_act1_00');
  start(s,'sq_corvus_1');s.bag.item_material_wood=5;
  for(let i=0;i<4;i++)act(s,'workshop:request:sq_corvus_1');
  choose(s,'sq_corvus_1',false);act(s,'workshop:request:sq_corvus_1');
  choose(s,'sq_corvus_1',true);
  start(s,'sq_corvus_2');choose(s,'sq_corvus_2',true);
  start(s,'sq_corvus_3');choose(s,'sq_corvus_3',false);
  act(s,'interior:explore:sq_corvus_3');choose(s,'sq_corvus_3',true);
  let raw;const store={getItem:()=>raw,setItem:(_,value)=>raw=value};
  assert.ok(E.salvar(s,'teste',store));const copy=E.carregar('teste',store);
  assert.equal(copy.village.chainLog.sq_corvus_3.choice,'copiar');
  assert.equal(copy.village.attitude.npc_corvus,'hatred');
  assert.ok(copy.village.flags.corvus_copia_mara);
  assert.ok(!V.actions(copy,'residents').some(a=>a.id.includes('scene:sq_corvus')));
});
test('Tovin espera Yael e cinco moradores diferentes',()=>{
  const s=E.novo();start(s,'sq_tovin_2');act(s,'residents:talk');choose(s,'sq_tovin_2',false);
  meet(s,'npc_yael',23);act(s,'residents:talk');choose(s,'sq_tovin_2',true);
  const st=start(s,'sq_tovin_3');
  for(const id of ['npc_tovin','npc_tovin','npc_pip','npc_nimble','npc_corvus']){
    meet(s,id);act(s,'residents:talk');
  }
  assert.equal(st.n,4);choose(s,'sq_tovin_3',false);
  meet(s,'npc_sylveth');act(s,'residents:talk');choose(s,'sq_tovin_3',true);
});
test('Nimble só entrega o nível depois de uma mudança efetivada',()=>{
  const s=E.novo(),v=s.village;start(s,'sq_nimble_3');
  act(s,'residents:talk');choose(s,'sq_nimble_3',false);
  s.scene='farm';s.house=null;v.homesBuilt.push('coop');v.buildingLevels.coop=1;
  s.bag.item_material_wood=8;
  E.dispatch(s,'v:move:select:coop');E.dispatch(s,'v:move:confirm:coop');
  assert.equal(v.construction.move,'coop');assert.equal(v.chainLog.sq_nimble_3.n,0);
  E.dispatch(s,'v:bed:sleep');choose(s,'sq_nimble_3',true);
});
test('save anterior mantém a conversa de Nimble já cumprida e pedidos antigos encerrados',()=>{
  const s=E.novo();start(s,'sq_nimble_3');
  s.village.chainLog.sq_nimble_3={done:false,n:1,contacts:{'npc_nimble-1':true}};
  let raw;const store={getItem:()=>raw,setItem:(_,value)=>raw=value};
  assert.ok(E.salvar(s,'teste',store));
  const copy=E.carregar('teste',store);
  choose(copy,'sq_nimble_3',true);
  assert.equal(copy.village.chainLog.sq_nimble_1.choice,undefined);
  assert.ok(!V.actions(copy,'residents').some(a=>a.id.includes('scene:sq_nimble')));
});
test('inglês cobre espera, escolhas, reações e recompensa composta',()=>{
  Idioma.selecionar('en');
  try{
    assert.equal(Idioma.texto('Escolha · pedido 1/3'),'Choice · request 1/3');
    assert.equal(Idioma.texto(C.get('sq_yael_1').when({hour:18})),'Come back after midnight, before 2 am.');
    assert.equal(Idioma.texto('Pip aprovou. Mara, Yael não gostaram. Pedido entregue · +20 ouro e +8 amizade.'),'Pip approved. Mara, Yael disapproved. Request completed · +20 gold and +8 friendship.');
  }finally{Idioma.selecionar('pt-BR');}
});
