'use strict';
// Falas de contexto do ENREDO: mudam com a fase da campanha e têm tradução.
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),D=require('../aldeia-dados.js');
require('../aventura');require('../rotinas-cidade.js');require('../idioma-catalogo.js');
const en=globalThis.VaalaraLocales.en;
const novos=['npc_mella','npc_sael','npc_tibbet','npc_hess','npc_velorin'];

test('os cinco moradores sem falas agora têm uma por fase e uma de festa',()=>{
  for(const id of novos){
    const rows=D.contextLines[id];assert.ok(rows,id);
    assert.equal(rows.filter(r=>r[3]).length,1,id+' festa');
    for(const needed of ['','flag_main_post_act1','flag_main_post_act2','flag_main_post_act3'])
      assert.ok(rows.some(r=>!r[3]&&r[1]===needed),id+' fase '+(needed||'inicial'));
  }
});

test('a saudação acompanha a fase da campanha',()=>{
  const s=E.novo(),q=s.village.quests;s.day=2;s.hour=11;
  // A conversa devolve a saudação do dia, como no painel de moradores.
  const greet=()=>{
    const place=RotinasCidade.plan(s,'npc_pip').place;
    if(place?.startsWith('House_')){s.scene='town';V.act(s,'v:enter:'+place);}else s.scene=place;
    s.village.chosen='npc_pip';
    const talk=V.actions(s,'residents').find(a=>a.id.endsWith(':talk'));
    assert.ok(talk&&!talk.disabled,'Pip disponível às 11h · '+place+' · '+talk?.disabled);
    return V.act(s,talk.id);
  };
  assert.match(greet(),/primeira entrega é na Sylveth/);
  q.mq_act1_05_fragmento_da_agua={done:true};
  assert.match(greet(),/se tinha fila/);
  q.mq_act2_05_fragment_of_memory={done:true};
  assert.match(greet(),/Jardim das Estátuas/);
  q.mq_act3_05_fragment_of_life={done:true};
  assert.match(greet(),/atravesso a praça sozinho/);
});

test('toda fala de contexto nova tem tradução em inglês',()=>{
  for(const id of [...novos,'npc_pip','npc_corvus','npc_liora','npc_gruta','npc_yael','npc_maelor','npc_mara'])
    for(const [text] of D.contextLines[id])
      if(/Sylveth|fila|Mella|forno|tubo|vela|Câmara|correia|Litania|lança|mentira|caldo|cortina|luas|caneca|escritura/.test(text))
        assert.ok(en[text],id+' sem tradução: '+text.slice(0,40));
});
