'use strict';
// Rede de relações: integridade, propagação pelos laços, valores e limites.
const test=require('node:test'),assert=require('node:assert/strict');
require('../idioma-catalogo.js');
const R=require('../relacoes-moradores.js'),D=require('../aldeia-dados.js');
const E=require('../estado'),V=require('../aldeia');require('../aventura');require('../rotinas-cidade.js');

test('todo laço liga moradores reais, numa camada conhecida, com força de −3 a +3 e nota',()=>{
  for(const [de,para,camada,forca,nota] of R.lacos){
    assert.ok(D.people[de]&&D.people[para],de+'>'+para);
    assert.ok(R.camadas[camada],camada);
    assert.ok(Number.isInteger(forca)&&forca>=-3&&forca<=3&&forca!==0,de+'>'+para+' '+forca);
    assert.ok(nota.length>5);
  }
  for(const id of Object.keys(R.valores))assert.ok(D.people[id],id);
});

test('quem gosta da pessoa afetada sente junto, e o rival sente o inverso',()=>{
  // Gruta ama Pip (+3): uma escolha que dá +4 ao Pip dá +2 à Gruta.
  assert.equal(R.propagar({npc_pip:4}).npc_gruta,2);
  // Mella acha Renko avarento (−1, fraco): não propaga.
  assert.equal(R.propagar({npc_renko:4}).npc_mella,undefined);
  // Renko gosta de Mella (+3): ferir Mella esfria Renko.
  assert.equal(R.propagar({npc_mella:-4}).npc_renko,-2);
  // Mudanças pequenas não propagam.
  assert.deepEqual(R.propagar({npc_pip:2}),{});
  // Quem não conhece o jogador só sente pela família e pelo amor.
  assert.deepEqual(R.propagar({npc_pip:4},[],()=>false),{npc_gruta:2});
});

test('os valores reagem aos temas apenas em quem conhece o jogador, sem passar de ±3',()=>{
  const conhece=id=>id==='npc_mara'||id==='npc_corvus';
  const eco=R.propagar({},['verdade_publica'],conhece);
  assert.equal(eco.npc_mara,2);assert.equal(eco.npc_corvus,-2);assert.equal(eco.npc_savra,undefined);
  const forte=R.propagar({npc_tibbet:-150},['expor_segredo']);
  assert.ok(Object.values(forte).every(n=>Math.abs(n)<=3));
  assert.equal(forte.npc_tibbet,undefined,'quem já recebeu ajuste explícito não recebe eco');
});

test('na cena, a escolha reverbera pela rede e o resultado diz quem reagiu',()=>{
  const s=E.novo(),v=s.village;
  v.friend.npc_mara=60;v.friend.npc_corvus=20;v.friend.npc_tovin=5;v.friend.npc_alaric=5;v.friend.npc_savra=5;
  v.chainLog.sq_mara_1={n:1,done:true,choice:'botas'};v.chainLog.sq_mara_2={n:3,done:true,choice:'feijao'};
  s.hour=11;s.day=3;
  const place=RotinasCidade.plan(s,'npc_mara').place;
  if(place?.startsWith('House_')){s.scene='town';V.act(s,'v:enter:'+place);}else s.scene=place;
  v.chosen='npc_mara';
  const ask=V.actions(s,'residents').find(a=>a.id.endsWith('request:sq_mara_3'));
  assert.ok(ask&&!ask.disabled,ask?.disabled);V.act(s,ask.id);
  const pub=V.actions(s,'residents').find(a=>a.id.endsWith('scene:sq_mara_3:publico'));
  assert.ok(pub&&!pub.disabled,pub?.disabled);
  const msg=V.act(s,pub.id);
  assert.match(msg,/Corvus passa a cumprimentar/);
  // Savra aprova a verdade pública (+1) sem ajuste explícito.
  assert.equal(v.friend.npc_savra,6);assert.match(msg,/Savra Escama-Verde aprov/);
  assert.equal(v.flags.paradeiro_desconhecido,true);assert.equal(v.chainLog.sq_mara_3.choice,'publico');
});
