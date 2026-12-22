'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),S=require('../dimensoes-sociais'),H=require('../historias-vaalara');
require('../aventura');
const pip='npc_pip',tib='npc_tibbet',lio='npc_liora',cor='npc_corvus',prefix='v:residents:say:story_';
function meet(s,id){
  s.hour=RotinasCidade.night(id)?21:12;s.scene='town';s.house=null;
  const place=RotinasCidade.plan(s,id).place;
  if(place.startsWith('House_'))V.act(s,'v:enter:'+place);
  else s.scene=place;
  s.village.chosen=id;s.village.node=null;
}
function start(id){
  const s=E.novo(),v=s.village;
  v.quests.mq_act1_00.done=true;
  if(id==='npc_nymiriano'){
    s.day=86;v.quests.mq_act3_05_fragment_of_life={done:true};
  }else for(let i=1;i<=3;i++)v.chainLog[(id===tib?'trust_npc_tibbet_':'sq_'+id.slice(4)+'_')+i]={done:true};
  v.friend[id]=150;meet(s,id);return s;
}
const shelves=new WeakMap();
function shelf(raw){
  return {getItem:()=>raw,setItem:(_,x)=>raw=x};
}
function load(mem){
  const copy=E.carregar('teste',mem);assert.ok(copy);shelves.set(copy,mem);return copy;
}
function reload(s){
  const mem=shelves.get(s)||shelf();
  assert.ok(E.salvar(s,'teste',mem));return load(mem);
}
const options=s=>V.actions(s,'residents').map(a=>a.id).filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length));
function play(s,key,answer){
  assert.ok(options(s).includes(key),key+' / '+options(s));
  const prompt=V.act(s,prefix+key);
  assert.equal(V.info(s,'residents')[1],prompt);
  assert.ok(options(s).includes(key+'_'+answer),answer+' / '+options(s));
  const result=V.act(s,prefix+key+'_'+answer);
  assert.equal(V.info(s,'residents')[1],result);
  assert.equal(s.village.stories[key].answer,answer);
  assert.deepEqual(options(s),[]);
}
function tomorrow(s,id=lio){s.day++;meet(s,id);}
for(const [key,a] of [['hand','slow'],['bag','keep']])test('Pip lembra '+key+' após carregar',()=>{
  let s=start(pip);play(s,'letters',key);s=reload(s);tomorrow(s,pip);play(s,key,a);
  tomorrow(s,pip);play(s,'home',key==='hand'?'farm':'table');tomorrow(s,pip);play(s,key==='hand'?'farm':'table','read');assert.equal(s.village.romance[pip],undefined);
  s=start(pip);s.village.flags.pip_morto=true;assert.deepEqual(options(s),[]);
});
test('Tibbet decide quem recebe a correção',()=>{
  let s=start(tib);s.village.flags.tibbet_traido=true;play(s,'gate','ask');
  tomorrow(s,tib);assert.deepEqual(options(s),[]);meet(s,cor);play(s,'retract','own');
  s=reload(s);tomorrow(s,tib);play(s,'open','enter');
  assert.equal(S.snapshot(s.village,tib).resentment,48);assert.ok(s.village.flags.tibbet_traido);
});
test('Tibbet pode pedir silêncio ou compartilhar as flores sem traição',()=>{
  let s=start(tib);play(s,'rose','together');
  s=start(tib);s.village.flags.tibbet_traido=true;play(s,'gate','wait');tomorrow(s,cor);
  assert.deepEqual(options(s),[]);meet(s,tib);play(s,'space','stay');
});
test('Liora escolhe namoro, compromisso, votos e memória na crise',()=>{
  let s=start(lio);play(s,'song','beat');tomorrow(s);play(s,'invitation','later');
  tomorrow(s);play(s,'resume','yes');s=reload(s);assert.equal(s.village.romance[lio].stage,1);
  tomorrow(s);play(s,'date','yes');tomorrow(s);play(s,'promise','yes');tomorrow(s);play(s,'vows','kitchen');
  s=reload(s);assert.match(H.anniversary({...s,day:s.day+112},lio),/panela/);tomorrow(s);play(s,'morning','quiet');tomorrow(s);s.village.quests.mq_act4_02_the_jailer={done:true};
  V.act(s,prefix+'fever');assert.deepEqual(options(s),['fever_beat','fever_kitchen','fever_back']);
  V.act(s,prefix+'fever_kitchen');assert.equal(reload(s).village.stories.fever.answer,'kitchen');
});
for(const atDate of [false,true])test('recusa persiste sem perder a música '+atDate,()=>{
  let s=start(lio);play(s,'song','mime');tomorrow(s);play(s,'invitation',atDate?'yes':'friend');
  if(atDate){tomorrow(s);play(s,'date','friend');}
  s=reload(s);tomorrow(s);play(s,'friends','play');tomorrow(s);
  assert.deepEqual(options(s),[]);assert.equal(s.village.romance[lio],undefined);
  assert.ok(!V.actions(s,'residents').some(a=>a.id.endsWith(':confess')));
  s.village.quests.mq_act4_02_the_jailer={done:true};play(s,'fever','mime');
});
test('ausência, limite, vínculo anterior e registro inválido',()=>{
  const s=start(lio),v=s.village;play(s,'song','mime');tomorrow(s);
  v.romance.npc_sylveth={stage:2};v.romance.npc_yael={stage:3};assert.deepEqual(options(s),[]);
  v.romance[lio]={stage:3,talk:0,gift:0,day:1};delete v.romance.npc_yael;
  assert.deepEqual(options(s),['vows']);v.quests.mq_act3_05_fragment_of_life={done:true};v.flags.liora_morta=true;
  assert.deepEqual(options(s),[]);
  assert.ok(!H.valid({letters:{day:2,answer:'hand'}},1));assert.ok(!H.valid({song:{day:1,answer:'vows'}},1));
});

const jobs=require('../escolhas-oficios');
const paths=[
  ['ford','vaalara_wanderer_01','zrix','trust_npc_vaalara_wanderer_01_1',null,'trust_npc_vaalara_wanderer_01_2','edition'],
  ['bloom','sylveth','tibbet','sq_sylveth_2','sylveth_ajuda_tibbet','sylveth_competicao_tibbet','rent'],
  ['measure','nimble','orlan','sq_nimble_2','nimble_contou_pip','nimble_serra_inverno','expert'],
  ['beam','dagna','brumdar','sq_dagna_3','escora_bento','dagna_escora_dagna','ledger'],
  ['loaves','mella','renko','trust_npc_mella_2','mella_sabe_renko','mella_fregues_anonimo','tickets'],
  ['post','sael','maelor','trust_npc_sael_2','cartas_maelor','sael_cartas_adiadas','freight'],
  ['reflection','maelor','zrix','sq_maelor_1','luas_contadas','maelor_tres_luas','guide'],
  ['margin','thalindra','maelor','sq_thalindra_1','peixe_iria','thalindra_pagina_reservada','print'],
  ['atlas','zrix','thalindra','sq_zrix_1','estrada_apagada','zrix_mapa_respeitado','auction'],
  ['markers','nymiriano','zrix','trust_npc_nymiriano_1',null,'trust_npc_nymiriano_2','toll'],
  ['receipt','mara','yael','sq_mara_1','mara_botas','mara_confiou_padre','trace'],
  ['coat','yael','mirela','sq_yael_1','yael_caderneta','yael_caderneta_respeitada','storage'],
  ['ribbon','mirela','savra','sq_mirela_1','mirela_nome_bordado','manga_pip','brand'],
  ['hours','savra','mara','sq_savra_1','savra_horarios','savra_ervas_entregues','priority'],
  ['tables','gruta','orlan','sq_gruta_1','gruta_historia_cantada','peixe_alianca','premium'],
  ['supper','orlan','gruta','sq_orlan_1','orlan_iria','orlan_sopa_esquecida','voucher'],
  ['knock','hund','gurd','sq_hund_1','hund_cano','hund_batidas_contadas','relief'],
  ['brace','gurd','hund','sq_gurd_1','gurd_licao_pedras','gurd_pedras_entregues','invoice'],
  ['vigil','corvus','velorin','sq_corvus_1','corvus_lugar_guardado','corvus_vela_janela','token'],
  ['minutes','velorin','tovin','trust_npc_velorin_1','ata_velorin','velorin_cadeira_fogo','access'],
  ['notice','tovin','alaric','sq_tovin_1','lacre_falso','tovin_lacre_arquivado','rush'],
  ['patrol','alaric','velorin','sq_alaric_2','cera_preta','alaric_investigacao_dispensada','broker'],
  ['batch','renko','mella','sq_renko_1','pote_renko','renko_pote_ignorado','fee'],
  ['tide','ozzra','sael','sq_ozzra_1','cristal_ozzra','ozzra_origem_preservada','rights'],
  ['stamp','brumdar','dagna','sq_brumdar_3','credito_aprendiz','brumdar_credito_adiado','claim','service_unlock_brumdar_tempering'],
  ['tracks','eiran','savra','sq_eiran_3','filhote_ficou','filhote_solto','sell','service_unlock_eiran_animal_boarding'],
  ['leather','hess','mirela','trust_npc_hess_2','hess_correia_curta','hess_correia_longa','show'],
  ['carbon','tovin','mara','sq_tovin_3','tovin_linhas_riscadas','tovin_denuncia_camara','leverage','service_unlock_tovin_farm_charters']
];
for(const [key,name,other,quest,flag,alt,profit,service] of paths){
  const owner='npc_'+name,peer='npc_'+other;
  function prepare(f){
    const s=start(owner),v=s.village;
    v.chainLog[quest]={done:true};
    if(!flag){
      if(f)v.chainLog[f]={done:true};
    }else v.flags[f]=true;
    if(key==='ford')v.chainLog.sq_zrix_1={done:true};
    if(key==='patrol'||key==='beam')v.quests.mq_act1_05_fragmento_da_agua={done:true};
    if(service)v.flags[service]=true;
    return s;
  }
  test(name+' · '+key+' · pré-requisitos, escolha anterior e privacidade',()=>{
    const a=prepare(flag),b=prepare(alt);
    delete a.village.chainLog[quest];assert.deepEqual(options(a),[]);
    a.village.chainLog[quest]={done:true};
    if(flag){
      delete a.village.flags[flag];assert.deepEqual(options(a),[]);
      a.village.flags[flag]=true;
    }else if(key==='markers'){
      delete a.village.quests.mq_act3_05_fragment_of_life;
      assert.equal(jobs.next(a,owner),undefined);
      assert.ok(!RotinasCidade.plan(a,owner).place);
      a.village.stories={markers:{day:85,answer:'touch'}};
      assert.equal(jobs.next(a,peer),undefined);
      delete a.village.stories;
      a.village.quests.mq_act3_05_fragment_of_life={done:true};
    }
    assert.notEqual(V.act(a,prefix+key),V.act(b,prefix+key));
    V.act(a,prefix+key+'_back');assert.equal(a.village.stories?.[key],undefined);
    assert.deepEqual(options(a),[key]);meet(a,peer);assert.deepEqual(options(a),[]);
  });
  for(const path of Object.keys(jobs.scenes[key][3])){
    const follow=key+'_'+path;
    test(name+' · '+follow+' · desfechos após recarga',()=>{
      const outcomes=Object.keys(jobs.scenes[follow][3]);
      assert.ok(outcomes.length,follow);
      const errors=[];
      for(const f of [flag,alt]){
        const s=prepare(f);
        const gold=s.gold,quests=JSON.stringify(s.village.quests),before=S.snapshot(s.village,peer);
        play(s,key,path);
        assert.equal(s.gold>gold,path===profit);
        assert.deepEqual(S.snapshot(s.village,peer),before);
        meet(s,peer);assert.deepEqual(options(s),[]);
        // Só a primeira conversa é comum. Cada final lê e grava em sua própria cópia.
        const checkpoint=shelf();
        assert.ok(E.salvar(s,'teste',checkpoint));
        for(const outcome of outcomes){
          try{
            verify(load(shelf(checkpoint.getItem())),outcome,f,quests,before);
          }catch(error){
            error.message=follow+' / '+outcome+' ('+f+') — '+error.message;
            errors.push(error);
          }
        }
      }
      if(errors.length)throw new AggregateError(errors,errors.map(e=>e.message).join('\n'));

      function verify(s,outcome,f,quests,before){
        tomorrow(s,peer);play(s,follow,outcome);
        const paid=s.gold;
        V.act(s,prefix+follow+'_'+outcome);assert.equal(s.gold,paid);
        assert.notDeepEqual(S.snapshot(s.village,peer),before);
        meet(s,owner);assert.deepEqual(options(s),[]);
        s=reload(s);tomorrow(s,owner);const end=key+'_return';
        assert.deepEqual(options(s),[end]);const line=V.act(s,prefix+end);
        assert.equal(line,jobs.scenes[end][3][path+'_'+outcome][1][0]);
        assert.equal(V.info(s,'residents')[1],line);
        s=reload(s);tomorrow(s,owner);assert.deepEqual(options(s),[]);
        assert.equal(s.gold,paid);if(!flag)assert.equal(!!s.village.chainLog[alt]?.done,!!f);
        else assert.equal(s.village.flags[f],true);
        assert.equal(JSON.stringify(s.village.quests),quests);
        if(service)assert.equal(s.village.flags[service],true);
        if(key==='markers'){
          const expected=path==='touch'?153:outcome==='board'?151:147;
          assert.equal(s.village.friend[owner],expected);
        }else if(key==='ford'){
          assert.equal(s.village.friend[owner],path==='date'?153:outcome==='share'?150:146);
        }else if(path===profit)assert.ok(S.snapshot(s.village,owner).resentment>0);
      }
    });
  }
}
test('Câmara · carta e Água são exigidas mesmo com os pedidos concluídos',()=>{
  for(const [key,name,,quest,flag] of paths.filter(([k])=>['vigil','minutes','notice','patrol'].includes(k))){
    const s=start('npc_'+name),v=s.village;
    v.chainLog[quest]={done:true};v.flags[flag]=true;
    v.quests.mq_act1_00.done=false;
    assert.deepEqual(options(s),[]);
    v.quests.mq_act1_00.done=true;
    if(key==='patrol'){
      assert.deepEqual(options(s),[]);
      v.quests.mq_act1_05_fragmento_da_agua={done:true};
    }
    assert.deepEqual(options(s),[key]);
  }
});

test('Câmara · Velorin ouve dois assuntos sem perder a ata e Tovin mantém seu aviso',()=>{
  const elder='npc_velorin',guard='npc_alaric',clerk='npc_tovin';
  let s=start(cor);
  const v=s.village;
  v.quests.mq_act1_05_fragmento_da_agua={done:true};
  for(const [key,,,quest,flag] of paths.filter(([k])=>['vigil','minutes','notice','patrol'].includes(k))){
    v.chainLog[quest]={done:true};v.flags[flag]=true;
  }
  play(s,'vigil','bowl');
  meet(s,guard);play(s,'patrol','broker');
  const prior=S.snapshot(v,guard);
  s=reload(s);tomorrow(s,elder);play(s,'vigil_bowl','pots');
  tomorrow(s,elder);play(s,'patrol_broker','clerk');
  tomorrow(s,guard);V.act(s,prefix+'patrol_return');
  const after=S.snapshot(s.village,guard);
  assert.ok(after.respect>prior.respect&&after.resentment>0&&after.resentment<prior.resentment);
  meet(s,elder);play(s,'minutes','both');
  tomorrow(s,clerk);play(s,'minutes_both','hinge');
  s=reload(s);tomorrow(s,clerk);play(s,'notice','check');
  tomorrow(s,guard);play(s,'notice_check','pair');
  tomorrow(s,clerk);assert.deepEqual(options(s),['notice_return']);
  meet(s,elder);assert.deepEqual(options(s),['minutes_return']);
  meet(s,cor);assert.deepEqual(options(s),['vigil_return']);
});

test('Moradores · lembranças cruzadas só mencionam respostas já conhecidas pelo interlocutor',()=>{
  for(const [scene,prior,answer,word] of [
    ['ford_date','atlas_return','edge_note','Peregrino'],
    ['ford_edition','atlas_return','auction_bid','dono'],
    ['measure_check','tables_bench','turn','tinta'],
    ['beam_plate','stamp_return','mark_share','giz'],
    ['loaves_half','batch_return','quiet_late','botão'],
    ['post_ask','margin_blank','breath','vírgula'],
    ['reflection_shade','atlas_return','edge_note','aviso'],
    ['atlas_edge','margin_return','blank_variants','cantiga'],
    ['margin_blank','reflection_return','shade_bell','guizo'],
    ['markers_touch','reflection_shade','cut','fresta'],
    ['receipt_stub','coat_return','cuff_match','botão'],
    ['coat_storage','ribbon_return','brand_credit','amarela'],
    ['ribbon_knot','hours_return','copy_onsite','Mara'],
    ['hours_copy','receipt_return','stub_both','Onze'],
    ['hours','ribbon_brand','replace','fitas'],
    ['supper_extra','tables_return','bench_hall','panela'],
    ['tables_bench','supper_return','extra_share','cebola'],
    ['brace_lift','knock_return','listen_clamp','cano'],
    ['knock_listen','brace_return','lift_watch','degrau'],
    ['patrol_broker','vigil_bowl','sign','caldo'],
    ['patrol_fact','minutes_return','both_read','Tovin'],
    ['minutes_both','notice_return','check_pair','Hund'],
    ['notice_rush','patrol_return','broker_clerk','vinte']
  ]){
    assert.equal(jobs.scenes[scene][0],jobs.scenes[prior][0]);
    const v={flags:{},stories:{}};
    assert.ok(!jobs.prompt(v,scene)[0].includes(word));
    v.stories[prior]={answer,day:1};
    const lines=jobs.prompt(v,scene);
    assert.ok(lines[0].includes(word)&&lines[1].length);
    v.stories[prior].answer=Object.keys(jobs.scenes[prior][3]).find(a=>a!==answer);
    assert.ok(!jobs.prompt(v,scene)[0].includes(word));
  }
});

test('Da banca ao cartório · quatro pedidos simultâneos e lembrança das fitas após carregar',()=>{
  const mara='npc_mara',yael='npc_yael',mirela='npc_mirela',savra='npc_savra';
  let s=start(mara);
  s.village.quests.mq_act1_00.done=false;
  for(const [key,name,,quest,,alt] of paths.filter(([k])=>['receipt','coat','ribbon','hours'].includes(k))){
    s.village.chainLog[quest]={done:true};s.village.flags[alt]=true;
    meet(s,'npc_'+name);assert.deepEqual(options(s),[],key);
  }
  s.village.quests.mq_act1_00.done=true;
  meet(s,mara);play(s,'receipt','stub');
  tomorrow(s,yael);play(s,'receipt_stub','both');
  tomorrow(s,yael);play(s,'coat','cuff');
  tomorrow(s,mirela);play(s,'coat_cuff','match');
  tomorrow(s,mirela);play(s,'ribbon','brand');
  tomorrow(s,savra);play(s,'ribbon_brand','replace');
  s=reload(s);tomorrow(s,savra);
  assert.match(V.act(s,prefix+'hours'),/fitas/);
  V.act(s,prefix+'hours_back');play(s,'hours','copy');
  tomorrow(s,mara);V.act(s,prefix+'receipt_return');
  tomorrow(s,mara);assert.match(V.act(s,prefix+'hours_copy'),/Onze minutos/);
  V.act(s,prefix+'hours_copy_back');play(s,'hours_copy','onsite');
  s=reload(s);
  for(const [id,key] of [[yael,'coat'],[mirela,'ribbon'],[savra,'hours']]){
    tomorrow(s,id);assert.deepEqual(options(s),[key+'_return']);
  }
});

test('Peregrino aguarda o mapa ou a conversa na ponte e Dagna aguarda a Água',()=>{
  const id='npc_vaalara_wanderer_01',s=start(id),v=s.village;
  v.chainLog.trust_npc_vaalara_wanderer_01_1={done:true};
  assert.deepEqual(options(s),[]);
  v.encounters={ponte:s.day};
  assert.deepEqual(options(s),['ford']);
  const d=start('npc_dagna');
  d.village.flags.escora_bento=true;
  assert.deepEqual(options(d),[]);
  d.village.quests.mq_act1_05_fragmento_da_agua={done:true};
  assert.deepEqual(options(d),['beam']);
});
test('Tibbet termina a história do portão sem bloquear a exposição',()=>{
  for(const betrayed of [true,false]){
    let s=start(tib);
    if(betrayed){
      s.village.flags.tibbet_traido=true;play(s,'gate','wait');
      tomorrow(s,tib);play(s,'space','stay');
    }else play(s,'rose','together');
    tomorrow(s,'npc_sylveth');
    s.village.chainLog.sq_sylveth_2={done:true};s.village.flags.sylveth_ajuda_tibbet=true;
    play(s,'bloom','pair');s=reload(s);tomorrow(s,tib);
    const prompt=V.act(s,prefix+'bloom_pair');
    assert.equal(prompt.includes('aquela muda'),!betrayed);
    V.act(s,prefix+'bloom_pair_back');play(s,'bloom_pair','turn');
  }
});
test('Mella só identifica o freguês após a revelação na padaria',()=>{
  for(const path of ['quiet','fee'])for(const flag of [null,'mella_fregues_anonimo','mella_sabe_renko']){
    let s=start('npc_renko');
    s.village.flags.pote_renko=true;
    if(flag)s.village.flags[flag]=true;
    play(s,'batch',path);
    s=reload(s);tomorrow(s,'npc_mella');
    const line=V.act(s,prefix+'batch_'+path);
    assert.equal(line,V.info(s,'residents')[1]);
    assert.equal(/Renko|miserável/i.test(line),flag==='mella_sabe_renko');
  }
});

test('ofícios · registros incompatíveis e tradução',()=>{
  const first={stamp:{day:1,answer:'claim'}},second={day:2,answer:'stand'};
  assert.equal(H.valid({stamp_claim:second},2),false);
  assert.equal(H.valid({...first,stamp_claim:{...second,day:1}},2),false);
  assert.equal(H.valid({...first,stamp_claim:second,stamp_return:{day:3,answer:'claim_credit'}},3),false);
  for(const [,title,prompt,answers] of Object.values(jobs.scenes)){
    for(const pair of [title,prompt,...Object.values(answers).flat()])assert.ok(pair.length===2&&pair.every(t=>t.trim()));
  }
});
