'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),S=require('../dimensoes-sociais'),D=require('../aldeia-dados');
require('../aventura');
function meet(s,id){
  const place=RotinasCidade.plan(s,id).place;
  s.scene='town';s.house=null;
  if(place.startsWith('House_'))V.act(s,'v:enter:'+place);
  else s.scene=place;
  s.village.chosen=id;
}
function reload(s){
  let raw;
  const mem={getItem:()=>raw,setItem:(_,x)=>raw=x};
  assert.ok(E.salvar(s,'teste',mem));const copy=E.carregar('teste',mem);assert.ok(copy);return copy;
}
test('28 vozes, três fases, onze rotas e pesos canônicos',()=>{
  assert.deepEqual(Object.keys(S.profiles).sort(),Object.keys(D.birthdays).sort());
  assert.equal(Object.keys(S.profiles).filter(S.candidate).length,11);
  for(const [id,p] of Object.entries(S.profiles)){
    assert.equal(!!p.attraction,D.romanceable.includes(id),id);
    for(const [key,n] of Object.entries(RelacoesMoradores.valores[id]||{}))assert.equal(p.values[key],n,id);
    assert.equal(p.trust.length,3);
    for(const pair of [p.principle,...p.trust,p.respect,p.hurt,p.repair,...(p.attraction?[p.attraction]:[])]){
      assert.equal(pair.length,2,id);assert.ok(pair.every(line=>line.trim()),id);
    }
  }
});
test('partida anterior preserva amizade, distingue confiança e só revela a fala da fase',()=>{
  const s=E.novo(),v=s.village,id='npc_pip';
  v.friend[id]=200;
  assert.equal(S.snapshot(v,id).trust,0);
  for(let i=1;i<=2;i++)v.chainLog['sq_pip_'+i]={done:true};
  const lines=S.profiles[id].trust;
  assert.equal(S.voice(v,id,1),lines[0]);
  v.quests.mq_act1_05_fragmento_da_agua={done:true};
  assert.equal(S.voice(v,id,1),lines[1]);
  v.quests.mq_act3_04_warden_of_silence={done:true};
  assert.equal(S.voice(v,id,1),lines[2]);
  assert.equal(v.social,undefined);
  S.act(v,id,'visit');assert.equal(S.snapshot(v,id).trust,27);assert.equal(v.friend[id],200);
});
test('Gruta reage por Pip, sem espalhar segredo ou envolver quem não conhece o jogador',()=>{
  const s=E.novo(),v=s.village;
  v.friend.npc_gruta=1;
  S.choice(s,'npc_pip',{friend:{npc_pip:3},tags:['guardar_segredo']});
  assert.equal(v.social.npc_gruta,undefined);
  S.choice(s,'npc_pip',{friend:{npc_pip:3},tags:['coragem']});
  assert.ok(v.social.npc_gruta.respect>0);
  assert.equal(v.social.npc_sylveth,undefined);
  assert.equal(v.social.npc_pip.respect,4);
  assert.match(S.feedback(v.social.npc_pip),/Respeito [+]4/);
  assert.match(S.feedback(v.social.npc_gruta),/próximo/);
});
test('desculpas têm intervalo após recarga e preservam as consequências',()=>{
  const s=E.novo(),v=s.village,id='npc_pip';
  s.day=3;s.hour=11;meet(s,id);
  S.choice(s,id,{friend:{npc_pip:0},tags:['expor_segredo'],attitude:{npc_pip:'disdain'}});
  v.flags.pip_ficha_lida=true;v.attitude={npc_pip:'disdain'};
  assert.equal(V.act(s,'v:residents:bond'),S.profiles[id].hurt[0]);
  assert.equal(V.act(s,'v:residents:repair'),S.profiles[id].repair[0]);
  assert.equal(V.info(s,'residents')[1],S.profiles[id].repair[0]);
  const copy=reload(s);
  V.act(copy,'v:residents:repair');assert.equal(copy.village.social[id].resentment,8);
  copy.day+=7;meet(copy,id);V.act(copy,'v:residents:repair');
  assert.equal(copy.village.social[id].resentment,0);assert.ok(copy.village.flags.pip_ficha_lida);
  assert.equal(copy.village.attitude[id],undefined);
});
test('atração exige reciprocidade, conversa diária conta só uma vez e presentes não compram atração',()=>{
  const s=E.novo(),v=s.village,id='npc_sylveth';
  V.preset(s,'v-romance');assert.equal(S.snapshot(v,id).attraction,undefined);
  V.act(s,'v:residents:confess');assert.equal(S.snapshot(v,id).attraction,10);
  V.act(s,'v:residents:talk');V.act(s,'v:residents:talk');V.act(s,'v:residents:gift');
  assert.equal(S.snapshot(v,id).attraction,12);
  assert.deepEqual(reload(s).village.social,v.social);
  S.act(v,id,'harm');assert.ok(S.block(v,id));
});
test('Maelor exige registro e fase tardia, perdas interrompem as falas',()=>{
  const s=E.novo(),v=s.village,id='npc_maelor';
  for(let i=1;i<=3;i++)v.chainLog['sq_maelor_'+i]={done:true};
  assert.ok(S.block(v,id));v.quests.mq_act3_05_fragment_of_life={done:true};assert.equal(S.block(v,id),'');
  delete v.chainLog.sq_maelor_3;assert.ok(S.block(v,id));
  v.flags.liora_morta=true;S.act(v,'npc_liora','request');
  assert.equal(S.voice(v,'npc_liora',1),null);assert.ok(S.block(v,'npc_liora'));
});
test('limites e rejeição de registros inválidos',()=>{
  const s=E.novo(),v=s.village,id='npc_tibbet';v.flags.tibbet_traido=true;
  assert.equal(S.snapshot(v,id).resentment,60);
  for(let i=0;i<50;i++)S.act(v,id,'invite');
  const r=v.social[id];assert.equal(r.trust,100);assert.equal(r.respect,100);assert.equal(r.resentment,60);
  for(const bad of [{trust:-1},{respect:101},{attraction:1},{repairDay:2},{resentment:0.1},{other:1}]){
    assert.ok(!S.valid({social:{[id]:{...r,...bad}}},1));
  }
  assert.ok(!S.valid({social:{npc_x:r}},1));
});

test('diário separa descoberta de pontuação e registra só o gosto experimentado',()=>{
  const s=E.novo(),v=s.village,id='npc_pip';
  v.friend[id]=150;assert.equal(S.discovery(v,id).met,false);
  S.act(v,id,'talk');assert.ok(S.discovery(v,id).met);assert.equal(S.discovery(v,id).color,false);
  S.gift(v,id,'item_fish_common');S.gift(v,id,'item_fish_common');
  const saved=reload(s).village;
  assert.deepEqual(S.discovery(saved,id).tastes,['item_fish_common']);
  assert.equal(S.discovery(saved,id).inspiration,false);
  S.act(saved,id,'talk');S.act(saved,id,'talk');
  assert.equal(S.discovery(saved,id).color,false);assert.equal(S.discovery(saved,id).goal,false);
  S.act(saved,id,'invite');assert.equal(S.discovery(saved,id).inspiration,false);
  saved.social[id].tastes.push('segredo');assert.equal(S.valid(saved,s.day),false);
});

test('o encontro pode acontecer sem o jogador e só entra no diário ao ser visto',()=>{
  const s=E.novo(),v=s.village,q=EncontrosMoradores.scenes.find(row=>row.id==='sementes');
  v.encounters={sementes:1};s.hour=q.hour;
  const [a,b]=q.pairs[0];
  assert.equal(S.together(v,a,b),false);
  assert.equal(S.witness(s,q),true);assert.equal(S.witness(s,q),false);
  assert.equal(S.together(reload(s).village,a,b),true);
});

const say=(s,verb)=>V.act(s,'v:residents:'+verb);
function conversation(id='npc_pip'){
  const s=E.novo();s.day=3;s.hour=11;
  meet(s,id);say(s,'talk');return s;
}
test('pergunta, resposta e anotação são a mesma descoberta, sem antecipação no menu',()=>{
  const s=conversation(),v=s.village,id='npc_pip';
  const found=()=>S.discovery(v,id);
  for(let i=0;i<10;i++)say(s,'talk');
  assert.equal(found().role,false);
  say(s,'say:learn_goal');assert.equal(found().goal,false);
  const intro=say(s,'say:node_role');
  assert.equal(S.memory(v,id,'role'),intro);
  assert.ok(V.actions(s,'residents').some(a=>a.label==='Que manchinha é essa?'));
  assert.equal(found().color,false);
  const answer=say(s,'say:learn_color');
  assert.match(answer,/Lacre/);assert.equal(V.info(s,'residents')[1],answer);
  assert.equal(S.memory(reload(s).village,id,'color'),answer);
  say(s,'say:node_hub');say(s,'say:node_service');
  assert.equal(found().goal,false);
  assert.match(say(s,'say:learn_goal'),/atalhos/);
  assert.equal(found().goal,true);assert.equal(found().principle,false);
  say(s,'say:node_hub');say(s,'say:node_advice');
  assert.match(say(s,'say:learn_principle'),/verdade/);
  assert.equal(found().principle,true);
});
test('o fato é o mesmo, a lembrança conserva a fase em que Pip contou',()=>{
  for(const phase of [0,1,2]){
    const s=conversation(),v=s.village,id='npc_pip';
    if(phase)v.quests.mq_act1_05_fragmento_da_agua={done:true};
    if(phase===2)v.quests.mq_act3_04_warden_of_silence={done:true};
    say(s,'say:node_town');
    assert.ok(!V.actions(s,'residents').some(a=>a.id.endsWith('learn_inspiration')));
    S.act(v,id,'invite');
    assert.equal(S.discovery(v,id).inspiration,false);
    const answer=say(s,'say:learn_inspiration');
    assert.equal(answer,S.topics[id].inspiration[2+2*phase]);
    v.quests.mq_act3_04_warden_of_silence={done:true};
    assert.equal(S.memory(reload(s).village,id,'inspiration'),answer);
    v.social[id].heard.inspiration=3;assert.equal(S.valid(v,s.day),false);
  }
});
test('Hess pode comentar o que aprendeu com Mirela após uma cena presenciada, nunca só pelo relógio',()=>{
  const s=conversation('npc_hess'),v=s.village;
  v.encounters={correia:1};
  const available=()=>V.actions(s,'residents').some(a=>a.id.endsWith('learn_inspiration'));
  assert.equal(available(),false);
  v.witnessed={correia:1};assert.ok(available());
  assert.equal(S.discovery(v,'npc_hess').inspiration,false);
  assert.match(say(s,'say:learn_inspiration'),/Mirela/);
});
test('mágoa, ausência e luto resguardam as perguntas pessoais',()=>{
  const s=conversation('npc_mirela'),v=s.village;
  S.act(v,'npc_mirela','invite');say(s,'say:node_town');
  const options=()=>V.actions(s,'residents').filter(a=>a.id.includes('learn_'));
  assert.ok(options().length);
  v.quests.mq_act3_05_fragment_of_life={done:true};v.flags.liora_morta=true;
  assert.ok(!options().some(a=>a.id.endsWith('learn_inspiration')));
  S.act(v,'npc_mirela','harm');assert.equal(options().length,0);
  assert.equal(S.discovery(v,'npc_mirela').inspiration,false);
});
test('todos os moradores têm perguntas bilíngues e cada lembrança é acessível em diálogo',()=>{
  assert.deepEqual(Object.keys(S.topics).sort(),Object.keys(D.birthdays).sort());
  for(const [id,topics] of Object.entries(S.topics)){
    const s=E.novo(),v=s.village;s.day=3;s.hour=['npc_maelor','npc_yael'].includes(id)?21:11;
    v.quests.mq_act1_00={done:true};v.quests.mq_act1_05_fragmento_da_agua={done:true};
    meet(s,id);say(s,'talk');
    for(const [branch,key] of [['role','color'],['service','goal'],['advice','principle'],['town','inspiration']]){
      if(key==='inspiration')S.act(v,id,'invite');
      const lines=topics[key];assert.equal(lines.length,key==='inspiration'?8:4);
      assert.ok(lines.every(t=>typeof t==='string'&&t.trim()));
      say(s,'say:node_'+branch);
      assert.equal(S.memory(v,id,key),null);
      const result=say(s,'say:learn_'+key);
      assert.equal(result,lines[key==='inspiration'?4:2],id+' '+key);
      assert.equal(V.info(s,'residents')[1],result);
      assert.equal(S.memory(v,id,key),result);
      say(s,'say:node_hub');
    }
  }
});

test('a preferência se manifesta na fala ao entregar o presente, sem antecipar os outros gostos',()=>{
  const s=conversation(),v=s.village;
  s.day=4;s.bag.item_fish_common=1;
  meet(s,'npc_pip');
  const option=V.actions(s,'residents').find(o=>o.id.includes(':gift')&&o.detail.startsWith('Amizade +3'));
  assert.equal(S.discovery(v,'npc_pip').tastes.length,0);
  V.act(s,option.id);
  assert.equal(V.info(s,'residents')[1],DescobertasPresentes.npc_pip[0]);
  assert.deepEqual(S.discovery(v,'npc_pip').tastes,['item_fish_common']);
  assert.deepEqual(Object.keys(DescobertasPresentes).sort(),Object.keys(S.topics).sort());
});
