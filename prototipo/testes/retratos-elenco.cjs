'use strict';
// Instrumenta somente a página isolada do runner. Usa a montagem normal dos painéis.
module.exports=async({load,viewport,evaluate,until,assert,errors,c,click})=>{
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    Object.defineProperty(window,'Mundo',{configurable:true,set(api){
      const mount=api.mount;
      api.mount=(canvas,options)=>{window.testStation=options.atStation;
        // O cenário de teste troca de morador sem mover o jogador até ele.
        if(${process.argv.includes('--historias')||process.argv.includes('--auditar-escolhas')})options.endConversation=()=>{};
        return mount(canvas,options)};
      Object.defineProperty(window,'Mundo',{value:api,configurable:true});
    }});
    Object.defineProperty(window,'ControlesCampanha',{configurable:true,set(api){
      const mount=api.mount;
      api.mount=options=>{window.testDialog=options;return mount(options)};
      Object.defineProperty(window,'ControlesCampanha',{value:api,configurable:true});
    }});
  `});
  await load();await until('!!window.testDialog');
  await evaluate('(()=>{const s=Estado.novo();s.intro=-1;return Estado.salvar(s)})()');
  await click('#start');await until('testDialog.playing()');
  const ids=await evaluate('Object.keys(RotinasCidade.profiles)');
  assert.equal(ids.length,30);
  const moods=['neutral','happiness','love','disdain','hatred'];
  const paths=await evaluate(`Promise.all(Object.keys(RotinasCidade.profiles).flatMap(id=>
    ${JSON.stringify(moods)}.map(async mood=>{
      const f=RetratosFeicoes.rosto(id,mood),img=new Image();img.src=f;
      await img.decode();return f;
    })))`);
  assert.equal(new Set(paths).size,150);
  function check(id,area,mood,late=true){
    const a=window.testDialog,s=a.state(),v=s.village;
    if(a.area())a.back();
    s.hour=8;s.scene='town';s.house=null;
    if(late)v.quests.mq_act3_05_fragment_of_life={done:true};
    if(area==='residents'){
      s.hour=RotinasCidade.night(id)?21:12;v.visitor=null;
      const place=RotinasCidade.plan(s,id).place;
      if(!place)return [id,'ausente'];
      if(place?.startsWith('House_')){s.house=place;s.scene='interior';v.room=AldeiaDados.homes[place].rooms[0]}
      else s.scene=place;
    }else{
      s.scene='farm';
      if(area==='visitors')v.visitor=id;
      else v.fountainVisit={id,phase:0,answer:-1};
    }
    v.chosen=id;v.node='node_greeting';v.daily['mood'+id]=mood;
    if(area==='fountainVisit')a.open(area);
    else window.testStation(area,'npc:'+id);
    const body=document.querySelector('#panelBody'),img=body.querySelector('.talk-face');
    if(!img||img.alt!==AldeiaDados.people[id].name)return [id,area,img?.alt||'sem retrato'];
    const rect=selector=>body.querySelector(selector).getBoundingClientRect();
    const title=rect('.talk-title h3'),face=rect('.talk-face'),line=rect('.talk-line'),x=document.querySelector('#close').getBoundingClientRect();
    const overlap=(p,q)=>Math.min(p.right,q.right)-Math.max(p.left,q.left)>1&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>1;
    if(body.querySelector('.talk-stage').dataset.mood!==mood)return [id,area,'feição incorreta'];
    if(!face.width||body.scrollWidth>body.clientWidth+1||overlap(x,title)||overlap(face,line)||overlap(title,line))return [id,area,'sobreposição ou largura'];
    return null;
  }
  if(process.argv.includes('--objetos')){
    await viewport(1280,800);
    for(const house of (process.env.PROTO_ENDERECOS?.split(',')||await evaluate('Object.keys(ObjetosMoradores.slots)'))){
      const count=await evaluate(`(()=>{
        const s=testDialog.state(),v=s.village;
        s.scene='town';s.day=120;s.hour=12;s.intro=-1;
        Aldeia.act(s,'v:enter:'+ '${house}');
        for(const id of ['mq_act1_00','mq_act1_05_fragmento_da_agua','mq_act3_05_fragment_of_life'])v.quests[id]={done:true};
        v.stories={letters:{answer:'hand',day:1},hand:{answer:'slow',day:2},rose:{answer:'alone',day:2},song:{answer:'mime',day:2}};
        for(const row of RepercussoesCidade.arcs){
          const answer=row.key==='loaves'?'half_basket':Object.keys(row.branches)[0];
          const [path,end]=answer.split('_');
          v.stories[row.key]={day:1,answer:path};
          v.stories[row.key+'_'+path]={day:2,answer:end};
          v.stories[row.key+'_return']={day:3,answer};
        }
        const g=Mundo.interiorGeo(s);
        const items=ObjetosMoradores.items(s),expected=ObjetosMoradores.slots[s.house].length;
        const y=Math.max(...g.walls.filter(w=>w.top==null).map(w=>w.y));
        return items.length===expected&&items.every(o=>g.walls.some(w=>w.top==null&&w.y===y&&w.x1+18<=o.x&&o.x<=w.x2-18))?expected:0;
      })()`);
      console.log(house,count);assert.ok(count,house);
      await new Promise(resolve=>setTimeout(resolve,900));
      const clip={x:190,y:house==='House_Inn'||house==='House_Fishery'?140:215,width:900,height:230,scale:.72};
      const strip=await c('Page.captureScreenshot',{format:'jpeg',quality:92,clip});
      require('fs').writeFileSync('Library/faixa-'+house+'.jpg',Buffer.from(strip.data,'base64'));
      const shot=await c('Page.captureScreenshot',{format:'jpeg',quality:92});
      require('fs').writeFileSync('Library/objeto-'+house+'.jpg',Buffer.from(shot.data,'base64'));
    }
    assert.deepEqual(errors,[]);return;
  }
  if(process.argv.includes('--repercussoes')){
    await viewport(390,844);
    for(const answer of ['pair_turn','rent_wait']){
      for(const active of [false,true]){
        const result=await evaluate(`(()=>{
          const a=testDialog,s=a.state(),v=s.village;
          if(a.area())a.back();
          const answer='${answer}',[first,second]=answer.split('_');
          s.scene='town';s.house=null;s.day=32;s.hour=11;
          v.weather='Sol';v.visitor=null;
          v.quests.mq_act1_00.done=true;
          v.quests.mq_act1_05_fragmento_da_agua={done:true};
          v.stories={bloom:{day:2,answer:first},['bloom_'+first]:{day:3,answer:second},bloom_return:{day:4,answer}};
          v.encounters=${active}?{['bloom_'+answer]:32}:{};
          v.witnessed={};
          testStation('residents','agenda');
          const panel=document.querySelector('#panelBody'),card=panel.querySelector('.resident-meeting');
          if(!card)return {error:panel.innerText.slice(0,100)};
          card.scrollIntoView({block:'center'});
          const text=FalasEncontros['bloom_'+answer];
          return {visible:card.offsetHeight>0&&card.scrollWidth<=card.clientWidth+1,
            matches:(${active}?text.lines.map(l=>l[1]):[text.after[0]]).every(line=>card.innerText.includes(line)),text:card.innerText};
        })()`);
        console.log(result);assert.ok(result.visible&&result.matches);
        await new Promise(resolve=>setTimeout(resolve,300));
        const shot=await c('Page.captureScreenshot',{format:'jpeg',quality:90});
        require('fs').writeFileSync('Library/rosas-'+answer+'-'+active+'.jpg',Buffer.from(shot.data,'base64'));
      }
      const market=await evaluate(`(()=>{
        const a=testDialog,s=a.state();
        a.back();s.village.shop='shop_sylveth';s.village.marketTab='buy';
        a.open('market');
        const panel=document.querySelector('#panelBody'),card=[...panel.querySelectorAll('.shop-gear-card')].find(b=>b.textContent.includes('Lote'));
        if(!card)return {error:panel.innerText.slice(0,250)};
        card.click();
        return {id:card.dataset.pairItem,ok:panel.innerText.includes('Mesa das rosas')&&panel.innerText.includes('no estoque')};
      })()`);
      console.log(market);assert.ok(market.ok);
      assert.equal(market.id,answer==='pair_turn'?'item_seed_carrot':'item_seed_wheat');
      const shot=await c('Page.captureScreenshot',{format:'jpeg',quality:90});
      require('fs').writeFileSync('Library/rosas-'+answer+'-market.jpg',Buffer.from(shot.data,'base64'));
    }
    assert.deepEqual(errors,[]);return;
  }
  if(process.argv.includes('--auditar-escolhas')){
    await viewport(390,844);
    for(const [id,step] of [['npc_zrix',2],['npc_thalindra',3]]){
      const result=await evaluate(`(()=>{
        const check=${check},id='${id}',step=${step},s=testDialog.state(),v=s.village;
        const q='sq_'+id.slice(4)+'_'+step;
        v.friend[id]=150;v.quests.mq_act1_00.done=true;
        for(let i=1;i<step;i++)v.chainLog['sq_'+id.slice(4)+'_'+i]={done:true};
        check(id,'residents','neutral',false);
        Aldeia.act(s,'v:residents:request:'+q);
        check(id,'residents','neutral',false);
        const body=document.querySelector('#panelBody');
        for(const b of body.querySelectorAll('.talk-tabs button'))if(b.innerText==='Ações')b.click();
        const labels=CenasMoradores.get(q).choices.map(c=>c.label.pt);
        const exposed=[...body.querySelectorAll('button')].filter(b=>b.offsetHeight&&labels.some(t=>b.textContent.includes(t)));
        const pending=[...body.querySelectorAll('button')].filter(b=>b.offsetHeight&&b.innerText.includes('Pedido pessoal')&&b.innerText.includes('0/1'));
        pending[0]?.scrollIntoView({block:'center'});
        return {q,accepted:!!v.chainLog[q],pending:pending.length,visible:exposed.map(b=>b.innerText),line:body.querySelector('.talk-line')?.innerText};
      })()`);
      console.log(result);assert.ok(result.accepted);assert.deepEqual(result.visible,[]);assert.equal(result.pending,1);
      await new Promise(resolve=>setTimeout(resolve,400));
      require('fs').writeFileSync('Library/pendente-'+id+'.jpg',Buffer.from((await c('Page.captureScreenshot',{format:'jpeg',quality:88})).data,'base64'));
    }
    assert.deepEqual(errors,[]);return;
  }
  if(process.argv.includes('--historias')){
    const stories=[
      ['ford','trust_npc_vaalara_wanderer_01_1',null],
      ['bloom','sq_sylveth_2','sylveth_competicao_tibbet'],
      ['measure','sq_nimble_2','nimble_serra_inverno'],
      ['beam','sq_dagna_3','dagna_escora_dagna'],
      ['loaves','trust_npc_mella_2','mella_fregues_anonimo'],
      ['post','trust_npc_sael_2','sael_cartas_adiadas'],
      ['reflection','sq_maelor_1','maelor_tres_luas'],
      ['margin','sq_thalindra_1','thalindra_pagina_reservada'],
      ['atlas','sq_zrix_1','zrix_mapa_respeitado'],
      ['markers','trust_npc_nymiriano_1',null],
      ['receipt','sq_mara_1','mara_confiou_padre'],
      ['coat','sq_yael_1','yael_caderneta_respeitada'],
      ['ribbon','sq_mirela_1','manga_pip'],
      ['hours','sq_savra_1','savra_ervas_entregues'],
      ['tables','sq_gruta_1','peixe_alianca'],
      ['supper','sq_orlan_1','orlan_sopa_esquecida'],
      ['knock','sq_hund_1','hund_batidas_contadas'],
      ['brace','sq_gurd_1','gurd_pedras_entregues'],
      ['vigil','sq_corvus_1','corvus_vela_janela'],
      ['minutes','trust_npc_velorin_1','ata_velorin'],
      ['notice','sq_tovin_1','tovin_lacre_arquivado'],
      ['patrol','sq_alaric_2','alaric_investigacao_dispensada']
    ];
    function visit(key,quest,flag,path,prior){
      const s=testDialog.state(),v=s.village;
      s.day=key==='markers'?86:32;v.stories={};v.chainLog={};v.chainLog[quest]={done:true};
      if(flag)v.flags[flag]=true;
      if(key==='ford')v.chainLog.sq_zrix_1={done:true};
      v.quests.mq_act1_00.done=true;
      v.quests.mq_act1_05_fragmento_da_agua={done:true};
      if(path)v.stories[key]={answer:path,day:s.day-1};
      if(prior){
        const [start,choice,answer,returned]=prior;
        v.stories[start]={answer:choice,day:27};
        v.stories[start+'_'+choice]={answer,day:28};
        if(returned)v.stories[start+'_return']={answer:choice+'_'+answer,day:29};
      }
      const name=path?key+'_'+path:key;
      const [id,title,,answers]=EscolhasOficios.scenes[name];
      const problem=check(id,'residents','neutral');
      if(problem)return problem;
      const body=document.querySelector('#panelBody');
      const button=[...body.querySelectorAll('button')].find(b=>b.textContent.includes(title[0]));
      if(!button)return [name,'sem entrada',body.innerText.slice(-240)];
      button.click();
      const options=[...body.querySelectorAll('.talk-reply')];
      if(!Object.values(answers).every(([label])=>options.some(b=>b.innerText.includes(label[0]))))return [name,'respostas',body.innerText.slice(-290)];
      const line=body.querySelector('.talk-line'),face=body.querySelector('.talk-face');
      if(!line||!face||[body,line,...options].some(b=>b.scrollWidth>b.clientWidth+1))return [name,'largura'];
      if(line.getBoundingClientRect().bottom>options[0].getBoundingClientRect().top+1)return [name,'sobreposição'];
      if(options.some(b=>b.getBoundingClientRect().bottom>body.getBoundingClientRect().bottom+1))return [name,'opção cortada'];
      return null;
    }
    for(const [w,h] of [[1280,800],[390,844],[320,640]]){
      await viewport(w,h);
      for(const args of stories){
        const paths=Object.keys(require('../escolhas-oficios').scenes[args[0]][3]);
        for(const path of [null,...paths]){
          const issue=await evaluate('(()=>{const check='+check+';return ('+visit+')(...'+JSON.stringify([...args,path])+')})()');
          assert.equal(issue,null,JSON.stringify(issue));
          if(!path){
            await evaluate('document.querySelector(".talk-face").decode().then(()=>true)');
            await new Promise(resolve=>setTimeout(resolve,400));
            assert.ok(await evaluate('!document.querySelector("#shade").hidden&&!!document.querySelector(".talk-line")?.offsetHeight'));
            const shot=await c('Page.captureScreenshot',{format:'jpeg',quality:87});
            require('fs').writeFileSync('Library/dialogo-'+args[0]+'-'+w+'.jpg',Buffer.from(shot.data,'base64'));
          }
        }
      }
      for(const [key,path,prior] of [
        ['ford','date',['atlas','edge','note',true]],
        ['ford','edition',['atlas','auction','bid',true]],
        ['measure','check',['tables','bench','turn',false]],
        ['beam','plate',['stamp','mark','share',true]],
        ['loaves','half',['batch','quiet','late',true]],
        ['post','ask',['margin','blank','breath',false]],
        ['reflection','shade',['atlas','edge','note',true]],
        ['atlas','edge',['margin','blank','variants',true]],
        ['margin','blank',['reflection','shade','bell',true]],
        ['markers','touch',['reflection','shade','cut',false]],
        ['receipt','stub',['coat','cuff','match',true]],
        ['coat','storage',['ribbon','brand','credit',true]],
        ['ribbon','knot',['hours','copy','onsite',true]],
        ['hours','copy',['receipt','stub','both',true]],
        ['hours',null,['ribbon','brand','replace',false]]
      ]){
        const args=stories.find(([id])=>id===key);
        const issue=await evaluate('(()=>{const check='+check+';return ('+visit+')(...'+JSON.stringify([...args,path,prior])+')})()');
        assert.equal(issue,null,JSON.stringify(issue));
      }
      console.log('Diálogos OK',w);
    }
    assert.deepEqual(errors,[]);return;
  }
  for(const [w,h] of [[1280,800],[390,844],[320,640]]){
    await viewport(w,h);
    const issues=await evaluate(`(()=>{
      const check=${check},res=Object.keys(RotinasCidade.profiles).flatMap(id=>${JSON.stringify(moods)}.map(m=>check(id,'residents',m)));
      res.push(check('npc_pip','visitors','neutral'));
      for(const id of Object.keys(FalasFonte))res.push(check(id,'fountainVisit','neutral'));
      return res.filter(Boolean)
    })()`);
    console.log(w,issues);assert.deepEqual(issues,[]);
  }
  assert.deepEqual(errors,[]);console.log('30 personagens, 150 feições e três larguras OK');
};
