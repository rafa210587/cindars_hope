'use strict';
const assert=require('node:assert/strict');
const {story}=require('../../aldeia-dados');

// Sempre verificar o estado recarregado. Um final selecionado sozinho não fecha o diário.
module.exports=function conclusao(s,fim){
  assert.ok(s?.adv&&s.village,'Save inválido');
  const a=s.adv, v=s.village;
  assert.equal(a.ending,fim);
  assert.equal(a.floor,101);
  // Uma derrota descarta snapshots da incursão anterior. O histórico de
  // travessias sobrevive, e a entrada inicial por arrive só cria o snapshot.
  const visitados=new Set(Object.values(a.visited).map(f=>f.depth));
  for(const [andar,n] of Object.entries(a.visits||{}))if(n>0)visitados.add(Number(andar));
  for(let i=1;i<=101;i++)assert.ok(visitados.has(i),'Andar ausente '+i);
  for(const k of ['water','memory','life','hope'])assert.ok(a.fragments.includes(k),'Fragmento ausente '+k);
  const guardioes=['boss_vel_karaum','boss_cindrathel','boss_archivist_of_silence'];
  for(const k of guardioes)assert.ok(a.kills[k]>0,'Guardião pendente '+k);
  for(const q of story)assert.ok(v.quests[q.id]?.done,'Missão pendente '+q.name);
  const setor=v.quests.mq_act3_02_thrall_mercy,servos=setor.freed||0;
  assert.ok(setor.crossed&&v.continuity?.helpers===servos,'Travessia ou contrapeso ausente');
  assert.ok(v.continuity.voices&&v.continuity.hope,'Chamado incompleto');
  assert.ok(v.friend.npc_dagna>0&&v.friend.npc_corvus>0,'Afinidades ausentes');
  return {andares:visitados.size,guardioes,servos,veredito:v.quests.mq_act3_03_the_quiet_priest.verdict,
    entregas:story.map(q=>({nome:q.name,dia:v.quests[q.id].finishedDay}))};
};
