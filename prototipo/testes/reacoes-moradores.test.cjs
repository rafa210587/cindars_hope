'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),A=require('../aventura'),D=require('../aldeia-dados');
const Q=require('../reacoes-moradores'),F=require('../reacoes-falas'),R=require('../rotinas-cidade');
const B=require('../aniversarios-esquecidos'),network=require('../relacoes-moradores');
function game(day=1){
  const s=E.novo();s.day=s.village.lastDay=day;s.hour=11;s.village.visitor=null;s.village.weather='Sol';return s;
}
function meet(s,id){
  const place=R.plan(s,id).place;
  s.house=place.startsWith('House_')?place:null;s.scene=s.house?'interior':place;
  s.village.chosen=id;s.village.node=null;
}
function talk(s,id){
  meet(s,id);
  const opt=V.actions(s,'residents').find(o=>o.id==='v:residents:talk');
  assert.ok(opt&&!opt.disabled,id);
  return V.act(s,opt.id);
}
function reload(s){
  let raw;const mem={getItem:()=>raw,setItem:(_,str)=>raw=str};
  assert.ok(E.salvar(s,'teste',mem));const result=E.carregar('teste',mem);assert.ok(result);return result;
}
test('todos os 28 reagem com fala própria e vínculo dirigido conhecido, sem aresta secreta',()=>{
  const ids=Object.keys(D.birthdays).sort();
  assert.deepEqual(Object.keys(B).sort(),ids);
  assert.deepEqual(F.gifts.map(([a])=>'npc_'+a).sort(),ids);
  for(const [who,target,pt,en] of F.gifts){
    const a='npc_'+who,b='npc_'+target;
    assert.ok(network.sente(a,b).some(r=>r[2]!=='segredo'));
    assert.ok(pt&&en&&pt!==en&&B[a][0]&&B[a][1]);
    const s=game();Q.gift(s,b);assert.equal(Q.talk(s,a),undefined);
    s.village.friend[a]=1;Q.gift(s,b);assert.equal(Q.talk(s,a),pt);
  }
  for(const [id,pt,en] of Object.values(F.lines))assert.ok(D.people['npc_'+id]&&pt&&en&&pt!==en);
});
test('primeiro retorno real gera fila na manhã seguinte, conversa e recarga não repetem',()=>{
  const s=game();s.adv.dead=true;
  A.act(s,'av:respawn');assert.equal(s.village.remarks.fila,1);
  assert.doesNotMatch(talk(s,'npc_pip'),/tinha fila/);
  V.advanceHours(s,24);const copy=reload(s);
  meet(copy,'npc_pip');V.info(copy,'residents');V.actions(copy,'residents');
  assert.equal(copy.village.remarks.fila,1);
  assert.match(talk(copy,'npc_pip'),/tinha fila/);
  assert.match(V.info(copy,'residents')[1],/tinha fila/);
  copy.village.quests.mq_act1_05_fragmento_da_agua={done:true};
  assert.doesNotMatch(talk(copy,'npc_pip'),/tinha fila/);
  copy.adv.dead=true;A.act(copy,'av:respawn');assert.ok(!copy.village.remarks.fila);
  copy.village.quests.mq_act1_00={done:true};
  assert.match(talk(copy,'npc_corvus'),/avise/);
});
test('na fase tardia é Maelor quem pergunta pelo pulso e a perda de Liora é respeitada',()=>{
  const s=game(),v=s.village;v.quests.mq_act3_05_fragment_of_life={done:true};
  s.adv.dead=true;A.act(s,'av:respawn');assert.ok(!v.remarks.aviso);
  s.hour=21;assert.match(talk(s,'npc_maelor'),/pulso/);
  Q.choice(s,['thalindra_contou_liora']);v.friend.npc_hess=10;Q.gift(s,'npc_liora');
  v.flags.liora_morta=true;
  assert.equal(Q.talk(s,'npc_liora'),undefined);assert.equal(Q.talk(s,'npc_hess'),undefined);
});
test('aniversário esquecido só entre próximos, sem multa e com três maneiras de lembrar',()=>{
  for(const mode of ['miss','talk','gift','visit','low']){
    const s=game(3),v=s.village;v.friend.npc_pip=mode==='low'?59:60;
    if(mode==='talk')talk(s,'npc_pip');
    if(mode==='gift')v.daily.giftnpc_pip=true;
    if(mode==='visit'){meet(s,'npc_pip');V.act(s,'v:residents:moment:aniversario_npc_pip');}
    const before=v.friend.npc_pip;
    V.advanceHours(s,24);
    assert.equal(v.friend.npc_pip,before);
    assert.equal(talk(s,'npc_pip')===B.npc_pip[0],mode==='miss',mode);
    assert.notEqual(talk(s,'npc_pip'),B.npc_pip[0]);
  }
});
test('um presente de verdade gera um comentário e o encontro entre os dois pesa no desempate',()=>{
  const s=game(2),v=s.village;
  v.friend.npc_alaric=v.friend.npc_sylveth=2;v.encounters={sementes:1};
  meet(s,'npc_pip');s.bag.item_fish_common=1;
  const action=V.actions(s,'residents').find(o=>o.id.includes(':gift')&&o.detail.startsWith('Amizade +3'));
  assert.ok(action);V.act(s,action.id);
  assert.deepEqual(Object.keys(v.remarks),['lembranca_sylveth']);
  assert.match(talk(s,'npc_sylveth'),/mochila/);
});
test('venda com excesso no armazém gera um ponto por dia e comentário de Gruta',()=>{
  const s=game(2),v=s.village;
  V.preset(s,'v-mercado');v.marketTab='sell';s.bag.item_crop_carrot=10;
  const sell=()=>V.act(s,'v:market:sell:item_crop_carrot');
  sell();assert.ok(!v.remarks);
  require('../demanda-rural').record(v,1,'item_crop_carrot',48);
  const start=v.friend.npc_renko||0;sell();sell();
  assert.equal(v.friend.npc_renko,start+1);assert.match(talk(s,'npc_gruta'),/cantar/);
});
test('a missão de misericórdia separa libertação e abates, com limites de amizade',()=>{
  const s=game(),v=s.village;
  s.adv.kills.enemy_blackstone_thrall=3;
  Q.thrall(s,false);assert.ok(!v.remarks);
  const q=v.quests.mq_act3_02_thrall_mercy={freed:1};
  Q.thrall(s,true);q.freed=2;Q.thrall(s,true);
  assert.equal(v.friend.npc_tibbet,1);assert.equal(v.friend.npc_savra,1);
  Q.thrall(s,false);Q.thrall(s,false);
  assert.equal(v.friend.npc_tibbet,0);assert.equal(v.friend.npc_yael,0);
  assert.ok(v.remarks.velas&&v.remarks.mortos);
});
test('confidências só chegam aos envolvidos e os IDs gravados são validados',()=>{
  const s=game();Q.choice(s,['tibbet_traido']);
  assert.deepEqual(Object.keys(s.village.remarks),['confianca','ouvido']);
  assert.equal(Q.talk(reload(s),'npc_tibbet'),F.lines.confianca[1]);
  for(const bad of [{inventada:1},{fila:2},{fila:-1},{fila:[]},[]])assert.equal(Q.valid(bad,1),false);
  Q.choice(s,['vigilia_tibbet']);assert.equal(s.village.friend.npc_orlan,1);
  assert.equal(Q.talk(s,'npc_orlan'),F.lines.mesa[1]);
});
