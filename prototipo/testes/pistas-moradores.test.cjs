'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),H=require('../pistas-moradores');
const D=require('../aldeia-dados'),C=require('../calendario-vinculos'),S=require('../dimensoes-sociais');
require('../aventura');
const say=(s,key)=>V.act(s,'v:residents:'+key);
const hint=s=>V.actions(s,'residents').find(a=>a.id.includes(':say:hint_'));
function meet(s,id){
  s.hour=RotinasCidade.night(id)?21:11;
  const place=RotinasCidade.plan(s,id).place;
  s.scene='town';s.house=null;
  if(place.startsWith('House_'))V.act(s,'v:enter:'+place);else s.scene=place;
  s.village.chosen=id;s.village.node=null;say(s,'talk');
}
function game(who='npc_gruta'){
  const s=E.novo();s.day=3;s.village.quests.mq_act1_00={done:true};meet(s,who);return s;
}
function reload(s){
  let raw;
  const mem={getItem:()=>raw,setItem:(_,x)=>raw=x};
  assert.ok(E.salvar(s,'teste',mem));const copy=E.carregar('teste',mem);assert.ok(copy);return copy;
}
function give(s,id,item){
  meet(s,id);s.bag[item]=1;
  const offers=V.actions(s,'residents').filter(o=>o.id.includes(':gift'));
  const opt=offers.find(o=>o.id.endsWith(':'+item))||offers[0];
  assert.ok(opt&&!opt.disabled);V.act(s,opt.id);assert.ok(!s.bag[item]);
}
test('28 pares de pistas com fontes públicas, textos completos e preferências reais',()=>{
  const signs=new Map();
  for(const entry of H.catalog.values()){
    const {who,about,tag,item,kind,question,lines,ties}=entry;
    assert.ok(who!==about&&D.birthdays[who]&&D.birthdays[about]);
    assert.ok(ties.some(t=>t[2]!=='segredo'));
    assert.ok([...question,...lines].every(t=>typeof t==='string'&&t.trim()));
    if(item)assert.equal(S.tasteKey(about,item),tag,entry.id);
    if(tag!=='item_fish_common')assert.ok(C.taste(item||tag)?.length===2,entry.id);
    if(!signs.has(about))signs.set(about,new Set());
    signs.get(about).add(kind>=2);
  }
  assert.deepEqual([...signs.keys()].sort(),Object.keys(D.birthdays).sort());
  for(const [id,types] of signs)assert.equal(types.size,2,id);
});
test('Gruta conta do peixe de Pip. A pergunta não revela, não dá amizade e o presente confirma após recarga',()=>{
  const s=game(),v=s.village;
  say(s,'say:node_town');const ask=hint(s);
  assert.match(ask.label,/Pip/);assert.doesNotMatch(ask.label,/peixe/);
  assert.equal(v.tasteHints,undefined);const before={...v.friend};
  const result=V.act(s,ask.id);assert.match(result,/peixe comum/);assert.equal(V.info(s,'residents')[1],result);
  assert.deepEqual(v.friend,before);assert.equal(S.discovery(v,'npc_pip').met,false);
  const next=reload(s);
  assert.equal(H.notes(next.village,'npc_pip')[0].confirmed,false);
  say(next,'say:node_hub');say(next,'say:node_town');assert.equal(hint(next),undefined);
  give(next,'npc_pip','item_fish_common');
  const rows=H.notes(next.village,'npc_pip');
  assert.equal(rows.length,1);assert.equal(rows[0].confirmed,true);
  assert.equal(rows[0].who,'npc_gruta');assert.equal(rows[0].quote,result);
});
test('um presente da mesma categoria não confirma um item específico',()=>{
  const s=game('npc_dagna'),v=s.village;
  say(s,'say:node_town');assert.match(V.act(s,hint(s).id),/ferro/);
  give(s,'npc_brumdar','item_material_copper_ore');
  assert.equal(H.notes(v,'npc_brumdar')[0].confirmed,false);
  s.day++;v.daily={};give(s,'npc_brumdar','item_material_iron_ore');
  assert.equal(H.notes(reload(s).village,'npc_brumdar')[0].confirmed,true);
});
test('lembrança da fase em que a história foi contada e validação do registro',()=>{
  for(const phase of [0,1,2]){
    const s=game('npc_ozzra'),v=s.village;
    if(phase)v.quests.mq_act1_05_fragmento_da_agua={done:true};
    if(phase===2)v.quests.mq_act3_04_warden_of_silence={done:true};
    say(s,'say:node_town');
    const answer=V.act(s,hint(s).id),key=Object.keys(v.tasteHints)[0];
    assert.equal(answer,H.catalog.get(key).lines[phase*2]);
    v.quests.mq_act3_04_warden_of_silence={done:true};
    assert.equal(H.notes(reload(s).village,'npc_sael')[0].quote,answer);
    for(const bad of [{phase:4},{phase:-1},{phase,confirmed:true},{phase,text:'spoiler'},null])
      assert.equal(H.valid({[key]:bad},v),false);
    assert.equal(H.valid({falso:{phase}},v),false);
  }
});
test('ausência, mágoa e mudanças entre abrir e responder impedem a dica',()=>{
  const s=game(),v=s.village;say(s,'say:node_town');const ask=hint(s);
  v.flags.pip_morto=true;assert.ok(!hint(s)?.id.includes('npc_pip'));
  V.act(s,ask.id);assert.equal(v.tasteHints,undefined);
  S.act(v,'npc_gruta','harm');assert.equal(hint(s),undefined);
  const m=game('npc_mirela');m.village.quests.mq_act3_05_fragment_of_life={done:true};m.village.flags.liora_morta=true;
  say(m,'say:node_town');assert.ok(!hint(m)?.id.includes('npc_liora'));
});
test('todas as perguntas são alcançáveis no jogo e a cena de Yael exige a confissão',()=>{
  const all=new Set();
  for(const who of new Set([...H.catalog.values()].map(h=>h.who))){
    const s=game(who),v=s.village;
    if(who==='npc_yael'){
      v.node='node_town';
      for(const e of H.catalog.values())if(e.who===who&&e.about!=='npc_gurd'&&e.about!=='npc_thalindra')
        (v.tasteHints??={})[e.id]={phase:0};
      assert.equal(hint(s),undefined);delete v.tasteHints;
    }
    v.quests.mq_act3_04_warden_of_silence={done:true};
    v.chainLog.sq_yael_3={done:true};
    for(let i=0;i<12;i++){
      say(s,'say:node_town');let a=hint(s);
      if(!a){
        const personal=V.actions(s,'residents').find(o=>o.id.includes(':say:learn_'));
        if(personal){V.act(s,personal.id);say(s,'say:node_hub');continue;}
        break;
      }
      const msg=V.act(s,a.id);assert.equal(V.info(s,'residents')[1],msg);
      const key=v.daily['hint'+who];assert.ok(key);all.add(key);
      s.day++;v.daily={};meet(s,who);
    }
  }
  assert.deepEqual([...all].sort(),[...H.catalog.keys()].sort());
});

test('o aniversário abre uma pergunta na saudação só depois de conhecer Pip. A história pode ser relida em inglês',()=>{
  const s=game(),v=s.village;
  assert.equal(hint(s),undefined);
  meet(s,'npc_pip');meet(s,'npc_gruta');
  const a=hint(s);assert.match(a.label,/Pip/);V.act(s,a.id);
  const original=globalThis.Idioma;
  try{
    globalThis.Idioma={atual:()=> 'en'};
    assert.match(H.notes(v,'npc_pip')[0].quote,/common fish/);
  } finally {
    if(original)globalThis.Idioma=original;else delete globalThis.Idioma;
  }
});
test('não repete uma dica já confirmada nem antecipa uma conversa só por conhecer a pessoa',()=>{
  const s=game();give(s,'npc_pip','item_fish_common');
  meet(s,'npc_gruta');say(s,'say:node_town');
  assert.ok(!hint(s)?.id.includes('npc_pip'));
  assert.deepEqual(H.notes(s.village,'npc_pip'),[]);
});
test('um encontro visto entre Hess e Mirela favorece o relato pessoal sem revelar o presente',()=>{
  const s=game('npc_hess'),v=s.village;
  v.encounters={correia:1};v.witnessed={correia:1};
  say(s,'say:node_town');
  assert.ok(V.actions(s,'residents').some(a=>a.id.endsWith(':learn_inspiration')));
  assert.equal(hint(s),undefined);
  say(s,'say:learn_inspiration');say(s,'say:node_hub');say(s,'say:node_town');
  assert.match(hint(s).label,/Mirela/);assert.equal(v.tasteHints,undefined);
});
