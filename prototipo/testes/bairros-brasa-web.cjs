'use strict';
module.exports=async({c,load,viewport,evaluate:e,click,until,sleep,assert,errors,press,orders,memory,vida,family,presence})=>{
  await viewport(900,610);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let engine;
    Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
      engine=value;const mount=value.mount;
      value.mount=(cv,api)=>{window.partida=api.state;window.testOpen=api.open;return window.testWorld=mount(cv,api)};
    }});`});
  await load();await click('#start');await until('!!window.partida && !!partida()');
  await sleep(500);await press('Escape','Escape');await until('shade.hidden');
  if(process.argv.includes('--rotina')){
    await viewport(412,780);
    await e(`(()=>{
      const s=partida(),v=s.village;
      Object.assign(s,{intro:-1,tutorial:false,day:30,hour:11,scene:'farm'});
      v.lastDay=s.day;v.index=0;
      Object.assign(v.plots[0],{tilled:true,seed:'item_seed_crystal_berry',age:2,watered:false});
      testOpen('plots');
    })()`);
    await until('shade.innerText.includes("remova para replantar")');
    assert.ok(await e('!shade.innerText.includes("Solo seco")'));
    assert.ok(await e('shade.innerText.includes("Remover planta dormente")'));
    await press('Escape','Escape');await until('shade.hidden');
    await e(`(()=>{
      const s=partida(),v=s.village;
      s.day=v.lastDay=28;s.adv.floor=19;
      v.continuity={deed:'next',day:1,passage:'alive',margin:'hand',echo:'next',gate:'wait',verse:'next'};
      const id=RitmoCampanha.stages[0][4];
      for(const q of AldeiaDados.story){
        if(q.id===id){v.quests[q.id]={};break;}
        v.quests[q.id]={done:true,finishedDay:1};
      }
      v.trackedQuest=id;testOpen('quests');
    })()`);
    await until('shade.innerText.includes("Prepare a picareta")');
    assert.ok(await e('document.querySelector("#panelBody").scrollWidth<=document.querySelector("#panelBody").clientWidth+1'));
    await e('Array.from(document.querySelectorAll("#quest-detail button")).find(b=>b.textContent==="Calendário").click()');
    await until('document.querySelector("#panelTitle").textContent.includes("Calendário")');
    assert.deepEqual(errors,[]);
    console.log('Dormência, orientação do andar 20 e calendário OK');
    return;
  }
  if(presence){
    await viewport(730,510);
    await e(`(()=>{
      const s=partida(),v=s.village;
      Object.assign(s,{scene:'farm',day:103,hour:7,x:1006/1500,y:.286,intro:-1,tutorial:false});
      Object.assign(v,{lastDay:103,weather:'Sol',visitor:null,treeSeed:17});
      v.quests.mq_act1_00.done=true;
      v.friend.npc_savra=150;v.romance.npc_savra={stage:3,talk:0,gift:0,day:10};
      v.stories={wedding_npc_savra:{answer:'home',day:15},habit_npc_savra:{answer:'a',day:16},
        album_npc_savra:{answer:'habit',day:17},plan1_npc_savra:{answer:'yes',day:18},welcome1_npc_savra:{answer:'rock',day:25},
        play1_npc_savra:{answer:'draw',day:54},plan2_npc_savra:{answer:'yes',day:90},welcome2_npc_savra:{answer:'sing',day:97}};
      FazendaVisual.openHouse(s,true);
    })()`);
    const shot=async name=>{
      await sleep(1400);
      require('node:fs').writeFileSync('Library/presenca-'+name+'.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
    };
    await shot('casa');assert.deepEqual(errors,[]);
    assert.ok(await e("testWorld.walkTo('npc:npc_savra')"));
    await until('!shade.hidden && shade.dataset.panel==="residents"');
    assert.match(await e('panelBody.innerText'),/Savra/);
    await press('Escape','Escape');await until('shade.hidden');
    assert.ok(await e("testWorld.walkTo('family1')"));
    await until('!document.getElementById("toast").hidden && document.getElementById("toast").innerText.includes("chuva")');
    assert.ok(await e("testWorld.walkTo('farmhouse')"));
    await until('!FazendaVisual.room(partida())');
    await e("partida().hour=8");
    await e("partida().day=partida().village.lastDay=131");
    await sleep(4100);await shot('quintal');
    assert.ok(await e("testWorld.walkTo('farmhouse')"));
    await until('FazendaVisual.room(partida())==="farmhouse"');
    await e("partida().hour=21");
    await shot('noite');
    await e('partida().hour=22');
    await shot('repouso');
    assert.equal(await e("RotinasCidade.plan(partida(),'npc_savra').activity"),'sleep');
    assert.ok(await e("testWorld.walkTo('familyRest')"));
    await until('document.getElementById("toast").innerText.includes("livro de Savra")');
    await e('partida().hour=23');
    await sleep(350);
    await e("Aldeia.advanceHours(partida(),1)");
    await sleep(350);
    await e("Aldeia.advanceHours(partida(),6)");
    await sleep(3800);
    await shot('acordar');
    assert.equal(await e("RotinasCidade.plan(partida(),'npc_savra').family"),'cabin');
    assert.deepEqual(errors,[]);
    console.log('Casa, conversa, criança, porta e quintal OK');return;
  }
  if(family){
    await viewport(412,780);
    await e(`(()=>{
      const s=partida(),v=s.village,id='npc_savra';
      Object.assign(s,{scene:'town',day:35,hour:12,intro:-1,tutorial:false});
      Object.assign(v,{lastDay:35,weather:'Sol',visitor:null,treeSeed:17});
      v.quests.mq_act1_00.done=true;
      v.friend[id]=150;v.romance[id]={stage:3,talk:0,gift:0,day:20};
      v.stories={wedding_npc_savra:{answer:'home',day:30}};
      const place=RotinasCidade.plan(s,id).place;
      if(place.startsWith('House_'))Aldeia.act(s,'v:enter:'+place);
      v.chosen=id;v.node=null;
    })()`);
    await sleep(1000);
    assert.ok(await e("testWorld.walkTo('npc:npc_savra')"));
    await until('!shade.hidden && shade.dataset.panel==="residents"');
    const choose=async word=>assert.ok(await e(`(()=>{const b=[...document.querySelectorAll('#panelBody button')].find(b=>b.textContent.includes('${word}'));if(!b||b.disabled)return false;b.click();return true;})()`),word+' '+await e('panelBody.innerText.slice(0,340)'));
    await choose('Um momento a dois');await sleep(350);
    assert.match(await e('panelBody.innerText'),/barraca/);
    require('node:fs').writeFileSync('Library/familia-savra.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await choose('Afastar a mesa');
    assert.equal(await e('partida().village.stories.habit_npc_savra.answer'),'a');
    assert.deepEqual(errors,[]);console.log('Família · Savra OK');return;
  }
  if(vida){
    await viewport(412,780);
    await e(`(()=>{
      const s=partida(),v=s.village;
      Object.assign(s,{scene:'town',day:113,hour:12,intro:-1,tutorial:false});
      Object.assign(v,{lastDay:113,weather:'Sol',visitor:null,trackedQuest:VidaMoradores.crisis,rescue:{partner:'npc_liora'}});
      v.romance.npc_liora={stage:2,talk:0,gift:0,day:60};
      s.adv.fragments=['water','memory','life'];s.adv.deepestXpFloor=95;
      for(const q of AldeiaDados.story){
        if(q.id===VidaMoradores.crisis){
          v.quests[q.id]={done:false,spoken:true,kills:0};
          Object.assign(s.bag,q.cost);break;
        }
        v.quests[q.id]={done:true,finishedDay:q.id===VidaMoradores.life?85:1};
      }
      testOpen('quests');
    })()`);
    const choose=async word=>assert.ok(await e(`(()=>{const b=[...shade.querySelectorAll('button')].find(b=>b.textContent.includes('${word}')&&!b.disabled);if(!b)return false;b.click();return true})()`),word+' '+await e('shade.innerText.slice(-280)'));
    await until('shade.innerText.includes("carimbos de Nela")');
    await e('partida().village.rescue={wheel:true,tide:true}');
    await choose('Parar de acompanhar');
    await until('shade.innerText.includes("válvula pronta para isolar o ramal")');
    await choose('Isolar o ramal de Pip');
    assert.ok(await e('partida().village.rescue.plan==="ready" && !partida().village.rescue.resolved'));
    await choose('Voltar ao preparo');
    await e('partida().village.rescue={partner:"npc_liora"}');
    await choose('Acompanhar');
    await choose('Rever os riscos');
    await until('shade.innerText.includes("Pip e Liora")');
    await e('shade.querySelector("strong.quest-description").scrollIntoView({block:"center"})');
    await sleep(300);
    require('node:fs').writeFileSync('Library/vida-risco.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await choose('Voltar ao preparo');
    assert.ok(await e('!partida().village.rescue.plan && !partida().village.flags.pip_morto'));
    await choose('Rever os riscos');await choose('Confirmar descarga');
    assert.ok(await e('partida().village.flags.pip_morto && partida().village.flags.liora_morta'));
    assert.deepEqual(errors,[]);
    console.log('Vida · revisão, retorno e confirmação OK');
    return;
  }
  if(memory){
    const [key,npc,house,hour,request,choice,title,phrase,button,file]={
      templo:['lem_banco','corvus','Temple',8,'sq_corvus_1','esperar','O banco junto à porta',/quinta vela/,'Sugira voto','templo'],
      arquivo:['lem_pausa','thalindra','Archive',18,'sq_thalindra_1','calar','Uma linha em branco',/peixe/,'Marque uma pausa','arquivo'],
      forja:['lem_fole','brumdar','Blacksmith',8,'sq_brumdar_1','forja','Duas batidas',/segurou o fole/,'Ponha o nome','forja']
    }[memory];
    await viewport(412,780);
    await e(`(()=>{
      const s=partida(),v=s.village;
      Object.assign(s,{scene:'town',day:65,hour:6,intro:-1,tutorial:false});
      Object.assign(v,{lastDay:65,weather:'Sol',visitor:null});
      s.adv.fragments=['water','memory'];
      v.quests.mq_act2_05_fragment_of_memory={done:true};
      if('${key}'==='lem_pausa'){
        s.adv.fragments.push('life');v.quests.mq_act3_05_fragment_of_life={done:true};
      }
      v.chainLog['${request}']={done:true,choice:'${choice}'};
      for(v.treeSeed=1;v.treeSeed<500;v.treeSeed++)
        if(EncontrosMoradores.schedule(s,RotinasCidade)?.id==='${key}')break;
      Aldeia.advanceHours(s,${hour-6});
      Aldeia.act(s,'v:enter:House_${house}');
    })()`);
    const walk=async()=>{
      await sleep(1000);
      assert.ok(await e(`testWorld.walkTo('npc:npc_${npc}')`));
      await until('!shade.hidden && shade.dataset.panel==="residents"');
    };
    const choose=async word=>{
      assert.ok(await e(`(()=>{const b=[...document.querySelectorAll('#panelBody button')].find(b=>b.textContent.includes('${word}'));if(!b||b.disabled)return false;b.click();return true;})()`),word+' '+await e('panelBody.innerText.slice(0,300)'));
    };
    await walk();
    await until(`partida().village.witnessed?.${key}===65`);
    await press('Escape','Escape');await until('shade.hidden');
    await e(`Aldeia.advanceHours(partida(),${36-hour})`);
    await walk();
    await choose(title);await sleep(300);
    assert.match(await e('panelBody.innerText'),phrase);
    require('node:fs').writeFileSync('Library/memoria-'+file+'.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await choose(button);
    assert.equal(await e(`partida().village.memoryReplies.${key}.path`),'share');
    assert.deepEqual(errors,[]);return;
  }
  if(orders){
    await viewport(412,780);
    await e(`(()=>{
      const s=partida(),v=s.village;
      Object.assign(s,{scene:'town',day:33,hour:12,intro:-1,tutorial:false});
      Object.assign(v,{lastDay:33,weather:'Sol',visitor:null,treeSeed:17});
      s.adv.fragments=['water'];s.bag.item_material_wood=4;s.bag.item_material_water=2;
      Aldeia.act(s,'v:enter:House_Residential_2');
      v.chosen='npc_renko';v.node=null;
    })()`);
    await sleep(1000);
    assert.ok(await e("testWorld.walkTo('npc:npc_renko')"));
    await until('!shade.hidden && shade.dataset.panel==="residents"');
    const choose=async word=>{
      const ok=await e(`(()=>{const b=[...document.querySelectorAll('#panelBody button')].find(b=>b.textContent.includes('${word}'));if(!b||b.disabled)return false;b.click();return true;})()`);
      assert.ok(ok,word+' '+await e('panelBody.innerText.slice(0,460)'));
    };
    await choose('Uma carroça');await choose('Assumir pedido');
    await sleep(450);assert.ok(await e("!shade.hidden"));
    require('node:fs').writeFileSync('Library/agua-escolhas.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await choose('Dividir');await sleep(250);
    assert.equal(await e('partida().village.waterOrders.agua_carroca.answer'),'split');
    await press('Escape','Escape');await until('shade.hidden');
    await e(`(()=>{
      const s=partida(),v=s.village;
      v.quests.mq_act2_05_fragment_of_memory={done:true};
      v.quests.mq_act3_01_blackstone_ledger={done:true};
      s.day=v.lastDay=74;s.hour=6;s.scene='town';s.house=null;
      Aldeia.advanceHours(s,2);
      s.day=v.lastDay=75;s.hour=12;
      Aldeia.act(s,'v:enter:House_Residential_2');
      v.chosen='npc_renko';v.node=null;
    })()`);
    await sleep(1000);
    assert.ok(await e("testWorld.walkTo('npc:npc_renko')"));
    await until('!shade.hidden && shade.dataset.panel==="residents"');
    await choose('Rever a distribuição');await sleep(350);
    require('node:fs').writeFileSync('Library/agua-acordo.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await choose('Forno da Mella');
    assert.deepEqual(await e('Object.values(partida().village.waterOrders).map(r=>[r.answer,r.pact])'),[['split','local']]);
    assert.deepEqual(errors,[]);return;
  }
  for(const [name,x,y,hour,day=30,wet=true] of [['mercado',.262,.49,11],['Bakery',0,0,12],['Inn',0,0,19],['Temple',0,0,18],['semeio',.17,.46,8,24,false],['seca',.17,.46,8,30,false],['fazenda',.17,.45,8],['norte',.17,.36,8],['bancas',.23,.37,11]]){
    const state=await e(`(()=>{
      const s=partida(),v=s.village;
      Object.assign(s,{scene:'town',house:null,x:${x},y:${y},intro:-1,tutorial:false,day:${day},hour:${hour}});
      Object.assign(v,{lastDay:s.day,weather:'Sol',visitor:null,encounters:{},witnessed:{},treeSeed:2});
      s.adv.fragments=${wet}?['water']:[];s.adv.carried=${wet}?[]:['water'];
      if(!s.x)Aldeia.act(s,'v:enter:House_${name}');
      if(['semeio','seca','fazenda','norte'].includes('${name}'))s.scene='farm';
      return [s.scene,s.house,s.x,s.y,Mundo.collision(s.house?'interior:'+s.house:s.scene,s.x,s.y)];
    })()`);
    console.log(name,state);assert.ok(state[4],name);
    if(!x)assert.equal(state[1],'House_'+name);
    await sleep(name==='mercado'?2700:1350);
    if(name==='mercado'||name==='fazenda'){
      await e(`(()=>{
        const cv=document.createElement('canvas');cv.width=1500;cv.height=1000;
        Mundo.${name==='mercado'?'townMap':'farmMap'}(cv,partida());
        const crop=document.createElement('canvas');crop.width=400;crop.height=300;
        crop.getContext('2d').drawImage(cv,${name==='mercado'?'-320,-400':'-190,-365'});
        crop.id='map-preview';crop.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:black';
        document.body.append(crop);
      })()`);
      require('node:fs').writeFileSync('Library/bairros-mapa-'+name+'.png',Buffer.from((await c('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:400,height:300,scale:1}})).data,'base64'));
      await e("document.getElementById('map-preview').remove()");
    }
    require('node:fs').writeFileSync('Library/bairros-'+name+'.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
  }
  assert.deepEqual(errors,[]);
};
