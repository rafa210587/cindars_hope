'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),D=require('../aldeia-dados');
const C=require('../cotidiano'),B=require('../virada-brasa'),social=require('../dimensoes-sociais'),links=require('../relacoes-moradores');
require('../aventura');
const water='mq_act1_05_fragmento_da_agua',silver='mq_act2_01_records_of_silver';
const line=(s,id)=>B.seasonal(s,id,social,links)?.[0];
const pick=(s,id)=>C.pick(s,id,true,D,false,social);
function start(d){
  const s=E.novo(),v=s.village;
  s.hour=11;s.day=v.lastDay=d;v.quests.mq_act1_00.done=true;
  return s;
}
test('a estação independe da Água e não traz moradores de atos posteriores',()=>{
  const s=start(21);
  assert.deepEqual(Object.keys(B.seasons).sort(),Object.keys(C.rows).filter(id=>id!=='npc_nymiriano').sort());
  for(const [id,pairs] of Object.entries(B.seasons)){
    assert.ok(pairs.every(pair=>pair.length===2&&pair.every(Boolean)));
    for(const [day,n] of [[21,-1],[22,0],[28,0],[29,1],[35,1],[36,-1],[141,-1]]){
      s.day=day;
      assert.equal(line(s,id),pairs[n]?.[0],id);
    }
    assert.doesNotMatch(pairs.flat().join(' '),/Fonte|Vaelrion|Nymirian|fragmento|traição|cento e um/i);
  }
  s.day=29;s.village.flags.pip_morto=true;assert.equal(line(s,'npc_pip'),undefined);
});
test('o eco exige conversa com a pessoa certa, laço e presença',()=>{
  for(const [id,[peer,echo]] of Object.entries(B.echoes)){
    const s=start(29),v=s.village;v.friend[peer]=3;
    assert.notEqual(line(s,id),echo);s.day=23;
    assert.equal(C.pick(s,peer,false,D,false,social),B.seasons[peer][0][0]);
    assert.equal(v.smallTalk,undefined);pick(s,peer);s.day=29;
    assert.equal(line(s,id),echo,id);
    if(peer==='npc_pip'){v.flags.pip_morto=true;assert.notEqual(line(s,id),echo);}
  }
});
test('escolhas concluídas mudam a rota de Pip, sem revelar pedidos em aberto',()=>{
  const s=start(29),v=s.village;
  v.chainLog.sq_pip_1={choice:'ler'};
  assert.equal(line(s,'npc_pip'),B.seasons.npc_pip[1][0]);
  v.chainLog.sq_pip_1.done=true;assert.match(line(s,'npc_pip'),/por dentro/);
  v.chainLog.sq_pip_1.choice='devolver';assert.match(line(s,'npc_pip'),/pra baixo/);
  v.flags.tibbet_traido=true;assert.match(line(s,'npc_tibbet'),/guardadas/);
});
test('o fragmento na mochila não desperta a Fonte. O padre recorda cada escolha das velas',()=>{
  for(const [choice,pattern] of [['esperar',/prato/],['acender',/janela/],[null,/sino/]]){
    const s=start(32),v=s.village;
    v.quests[water]={done:false,spoken:true};
    if(choice)v.chainLog.sq_corvus_1={done:true,choice};
    s.adv.carried.push('water');
    assert.equal(C.milestone(s,'npc_corvus'),undefined);
    assert.match(B.advice(s,'npc_corvus')[0],/integre/);
    s.adv.carried=[];s.adv.fragments.push('water');
    assert.match(C.milestone(s,'npc_corvus'),pattern);
    assert.equal(C.milestone(s,'npc_thalindra'),undefined);
    v.quests[water].done=true;v.quests[silver]={done:false};
    assert.match(C.milestone(s,'npc_corvus'),pattern);
    assert.match(C.milestone(s,'npc_thalindra'),/gelo/);
    s.bag.item_material_silver_ore=1;
    assert.match(C.milestone(s,'npc_thalindra'),/amostra sobre/);
    v.quests[silver].done=true;assert.equal(C.milestone(s,'npc_thalindra'),undefined);
  }
});
test('no templo a primeira fala após a integração sobrevive à recarga e cede à conversa seguinte',()=>{
  let s=start(32),raw;const store={getItem:()=>raw,setItem:(_,x)=>raw=x};
  s.scene='town';V.act(s,'v:enter:House_Temple');s.village.chosen='npc_corvus';
  s.village.quests[water]={done:false,spoken:true};
  V.act(s,'v:residents:talk');
  s.adv.fragments.push('water');
  const preview=V.info(s,'residents')[1];assert.match(preview,/trouxe a Água/);
  assert.equal(V.act(s,'v:residents:talk'),preview);
  assert.equal(V.info(s,'residents')[1],preview);
  assert.ok(E.salvar(s,'teste',store));s=E.carregar('teste',store);
  assert.equal(V.info(s,'residents')[1],preview);
  assert.notEqual(V.act(s,'v:residents:talk'),preview);
  assert.equal(s.village.friend.npc_corvus,1);
});
test('a espera e os rumores respeitam progresso, calendário e conhecimento do jogador',()=>{
  const s=start(24),v=s.village;
  v.quests[water]={done:false};s.adv.deepestXpFloor=18;
  assert.equal(B.advice(s,'npc_dagna'),undefined);s.adv.deepestXpFloor++;
  assert.match(B.advice(s,'npc_dagna')[0],/Volta em Brasa/);
  s.day=29;assert.equal(B.advice(s,'npc_dagna'),undefined);
  v.quests[water]={done:true,finishedDay:29};s.adv.fragments.push('water');
  for(s.day=29;s.day<=49;s.day++){
    assert.doesNotMatch(pick(s,'npc_thalindra'),/cento e um|aguardava você/);
    assert.doesNotMatch(pick(s,'npc_sael'),/peixe da aliança/);
  }
});
test('retomar as velas pela resposta registra a conversa uma vez e mostra a cena antes de decidir',()=>{
  for(const explicit of [false,true]){
    const s=start(32),v=s.village;
    s.scene='town';s.adv.fragments.push('water');s.adv.chapter=5;
    v.friend.npc_corvus=150;v.quests[water]={done:false,spoken:false};
    V.act(s,'v:enter:House_Temple');v.chosen='npc_corvus';
    V.act(s,'v:residents:request:sq_corvus_1');s.bag.item_material_wood=5;
    for(let i=0;i<5;i++)V.act(s,'v:workshop:request:sq_corvus_1');
    const options=()=>V.actions(s,'residents').filter(x=>x.id.includes(':scene:sq_corvus_1:'));
    assert.equal(options().length,0);
    assert.match(V.info(s,'residents')[1],/trouxe a Água/);
    assert.equal(v.quests[water].spoken,false);
    if(explicit)V.act(s,'v:residents:talk');
    assert.match(V.act(s,'v:residents:say:resume'),/quatro velas/);
    assert.equal(v.quests[water].spoken,true);
    assert.equal(v.friend.npc_corvus,151);
    assert.equal(options().length,2);
    assert.match(V.info(s,'residents')[1],/quatro velas/);
    assert.equal(v.chainLog.sq_corvus_1.done,false);
  }
});
