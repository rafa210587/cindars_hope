'use strict';
// Cenas e escolhas dos pedidos de Pip, Gruta, Yael, Maelor e Tibbet: persistem e mudam a atitude.
const test=require('node:test'),assert=require('node:assert/strict');
require('../idioma-catalogo.js');
const C=require('../cenas-moradores.js');
const E=require('../estado'),V=require('../aldeia'),D=require('../aldeia-dados.js');
require('../aventura');require('../rotinas-cidade.js');
const en=globalThis.VaalaraLocales.en;

function meet(s,id,hour){
  s.hour=hour;
  const place=RotinasCidade.plan(s,id).place;
  if(place?.startsWith('House_')){s.scene='town';V.act(s,'v:enter:'+place);}else s.scene=place||'town';
  s.village.chosen=id;
}
const residents=s=>V.actions(s,'residents');

test('toda cena pertence a um pedido real e tem tradução',()=>{
  const ids=new Set(D.chains.map(q=>q.id).concat(['trust_npc_tibbet_3',...['tibbet','mella','sael','hess','velorin'].flatMap(n=>['trust_npc_'+n+'_1','trust_npc_'+n+'_2'])]));
  for(const id of C.ids){
    assert.ok(ids.has(id),id);
    const sc=C.get(id);assert.ok(en[sc.text.pt],id+' texto');
    for(const c of sc.choices){assert.ok(en[c.label.pt],id+' '+c.id);assert.ok(en[c.result.pt],id+' '+c.id+' resultado');}
  }
});

test('o pedido com objetivo termina na escolha, que fica gravada e mexe na amizade',()=>{
  const s=E.novo(),v=s.village;
  meet(s,'npc_pip',11);
  V.act(s,'v:residents:request:sq_pip_1');
  assert.ok(!residents(s).some(a=>a.id.endsWith('deliver:sq_pip_1')),'sem conclusão genérica');
  const pending=residents(s).find(a=>a.id.endsWith('scene:sq_pip_1:devolver'));
  assert.ok(pending.disabled,'espera a encomenda');
  const q=D.chains.find(q=>q.id==='sq_pip_1');
  s.bag[Object.keys(D.items).find(id=>id.endsWith('_'+q.target))||'item_quest_'+q.target]=1;
  // O balão do morador mostra a cena uma vez; os botões mostram só as escolhas.
  assert.ok(V.info(s,'residents').some(line=>/mochila rasga na costura/.test(line)));
  assert.match(residents(s).find(a=>a.id.endsWith('scene:sq_pip_1:devolver')).detail,/^Escolha · pedido 1\//);
  const before=v.friend.npc_pip||0;
  const msg=V.act(s,'v:residents:scene:sq_pip_1:devolver');
  assert.match(msg,/bolso da frente/);
  assert.equal(v.chainLog.sq_pip_1.done,true);assert.equal(v.chainLog.sq_pip_1.choice,'devolver');
  assert.equal(v.friend.npc_pip,before+8+4);
});

test('a conversa só acontece na hora da cena e conversa comum não conta',()=>{
  const s=E.novo(),v=s.village;
  meet(s,'npc_yael',23);
  V.act(s,'v:residents:request:sq_yael_1');
  const early=residents(s).find(a=>a.id.endsWith('scene:sq_yael_1:calar'));
  assert.match(early.disabled||'',/meia-noite/);
  const talk=residents(s).find(a=>a.id.endsWith(':talk'));
  if(talk&&!talk.disabled)V.act(s,talk.id);
  assert.equal(v.chainLog.sq_yael_1.done,false);
  meet(s,'npc_yael',1);
  const late=residents(s).find(a=>a.id.endsWith('scene:sq_yael_1:calar'));
  assert.ok(late&&!late.disabled,late?.disabled);
  assert.match(V.act(s,late.id),/lavar as panelas/);
  assert.equal(v.chainLog.sq_yael_1.choice,'calar');
});

test('contar o segredo de Tibbet a Corvus deixa Tibbet frio e muda a saudação dos dois',()=>{
  const s=E.novo(),v=s.village;
  v.chainLog.trust_npc_tibbet_1={n:0,done:true,choice:'duas'};v.chainLog.trust_npc_tibbet_2={n:0,done:true,choice:'ficar'};
  v.friend.npc_tibbet=70;v.friend.npc_corvus=12;
  meet(s,'npc_tibbet',11);
  const ask=residents(s).find(a=>a.id.endsWith('request:trust_npc_tibbet_3'));
  assert.ok(ask&&!ask.disabled,ask?.disabled);V.act(s,ask.id);
  const tell=residents(s).find(a=>a.id.endsWith('scene:trust_npc_tibbet_3:contar'));
  assert.ok(tell&&!tell.disabled,tell?.disabled);
  assert.match(V.act(s,tell.id),/evitar você na praça/);
  assert.equal(v.friend.npc_tibbet,0);assert.equal(v.friend.npc_corvus,15);
  assert.equal(v.flags.tibbet_traido,true);assert.equal(v.attitude.npc_tibbet,'disdain');
  assert.equal(V.feicao(s,'npc_tibbet').key,'disdain');
  meet(s,'npc_tibbet',11);
  const hello=residents(s).find(a=>a.id.endsWith(':talk'));
  assert.match(V.act(s,hello.id),/As velas estão no altar/);
});

test('escolhas, marcas e atitudes sobrevivem ao save; valores inválidos somem',()=>{
  const s=E.novo(),v=s.village;
  v.chainLog.sq_gruta_3={n:1,done:true,choice:'guardar'};v.flags.gruta_segredo_guardado=true;
  v.attitude={npc_gruta:'happiness',npc_x:'love',npc_pip:'furioso'};
  const copy=JSON.parse(JSON.stringify(s));V.init(copy);
  assert.equal(copy.village.chainLog.sq_gruta_3.choice,'guardar');
  assert.equal(copy.village.flags.gruta_segredo_guardado,true);
  assert.deepEqual(copy.village.attitude,{npc_gruta:'happiness'});
});
