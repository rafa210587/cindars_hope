'use strict';
module.exports=async function({load,viewport,evaluate,press,click,label,until,capture,stored,sleep,c,assert,errors,fs,path,out}){
  const read=()=>stored('teste');
  let server;
  const gestures=process.env.PROTO_GESTOS_VALE==='1';
  const video=gestures||process.env.PROTO_GRAVAR_TERRENO==='1';
  if(video)({server,load}=await require('./origem-fazenda.cjs')(c,until));
  async function startClip(){
    if(!video)return;
    await evaluate(`(()=>{
      const stream=document.querySelector('#world').captureStream(24);
      const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:3600000});
      const parts=[];
      recorder.ondataavailable=e=>parts.push(e.data);
      const stopped=new Promise(resolve=>recorder.onstop=resolve);
      window.finishClip=async()=>{
        recorder.stop();await stopped;stream.getTracks().forEach(t=>t.stop());
        const file=new Blob(parts,{type:'video/webm'});
        const el=document.createElement('video'),url=URL.createObjectURL(file);
        await new Promise((ok,fail)=>{el.onloadeddata=ok;el.onerror=fail;el.src=url});
        URL.revokeObjectURL(url);
        if(!el.videoWidth)throw Error('Vídeo inválido');
        return new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(file)});
      };
      recorder.start();
    })()`);
  }
  async function endClip(name){
    if(video)fs.writeFileSync(path.join(out,'terreno-'+name+'.webm'),Buffer.from(await evaluate('finishClip()'),'base64'));
  }
  try{
  await viewport(1152,760);
  async function scene(x,y,setup=''){
    await load();
    await evaluate(`(()=>{
      const s=Estado.novo(),v=s.village;
      Object.assign(s,{x:${x}/1500,y:${y}/1000,intro:-1,tutorial:false});
      ${setup}
      if(!Estado.salvar(s,'teste'))throw Error('Save inválido');
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until(setup.includes('v.anexo=')||setup.includes('CasaAmpliada.')?'document.querySelector("#shade").hidden':
      'document.querySelector("#shade").hidden && document.querySelector(".rural:not([hidden])")!==null');
    await sleep(630);
  }
  async function select(tool){
    if(await evaluate('document.querySelector(".rural-box").hidden'))await press('t','KeyT');
    await click('[data-tool="'+tool+'"]');await sleep(80);
  }
  async function use(tool,shot){
    await select(tool);console.log(tool,await evaluate('document.querySelector(".rural-tip span").textContent'));
    await press('e','KeyE');if(shot){await sleep(130);await capture('terreno-'+shot);}
    await sleep(920);
  }
  if(gestures){
    async function sample(name,delays){
      const data=await evaluate(`new Promise(done=>{
        const cv=document.createElement('canvas'),world=document.querySelector('#world'),g=cv.getContext('2d');
        const times=${JSON.stringify(delays)},begin=performance.now();
        cv.width=960;cv.height=480;
        let i=0;
        function frame(now){
          if(now-begin>=times[i]){
            const w=world.width*.30,h=w*.75;
            g.drawImage(world,(world.width-w)/2,(world.height-h)/2,w,h,i%3*320,Math.floor(i/3)*240,320,240);
            i++;
          }
          if(i<times.length)requestAnimationFrame(frame);
          else done(cv.toDataURL('image/png').split(',')[1]);
        }
        requestAnimationFrame(frame);
      })`);
      fs.writeFileSync(path.join(out,'terreno-'+name+'.png'),Buffer.from(data,'base64'));
    }
    await scene(428,440);await select('axe');
    await evaluate(`(()=>{const draw=FazendaComponentes.atores;
      FazendaComponentes.atores=(cam,...args)=>{window.camTest=cam;return draw(cam,...args);};
    })()`);
    await startClip();await sleep(330);
    const trunk=await evaluate(`(()=>{const cam=camTest,c=document.querySelector('#world'),r=c.getBoundingClientRect();
      return {x:r.left+(451*1.024-cam.left)*cam.scale*r.width/c.width,y:r.top+(440*1.024-cam.top)*cam.scale*r.height/c.height}})()`);
    for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...trunk,button:'left',clickCount:1});
    await sample('toras',[160,395,690,881,1100,1740]);await sleep(300);
    await endClip('toras');assert.equal((await read()).bag.item_material_wood,4);
    await scene(1050,360);
    await evaluate(`(()=>{
      const draw=FazendaComponentes.atores;
      FazendaComponentes.atores=(cam,...args)=>{
        window.camTest=cam;
        const actors=draw(cam,...args);window.intact=actors.some(a=>a.componentId==='vaso-agua');return actors;
      };
    })()`);
    await until('window.intact');
    const point=await evaluate(`(()=>{const cam=camTest,c=document.querySelector('#world'),r=c.getBoundingClientRect();
      return {x:r.left+(1098*1.024-cam.left)*cam.scale*r.width/c.width,y:r.top+(319*1.024-cam.top)*cam.scale*r.height/c.height}})()`);
    await startClip();await sleep(300);
    for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1});
    await until('!intact');await sample('vaso',[0,65,165,295,445,850]);await sleep(210);await endClip('vaso');
    assert.deepEqual(errors,[]);return;
  }
  if(process.env.PROTO_ESTUFA_AMPLA){
    const setup=`v.homesBuilt.push('greenhouse');v.buildingLevels.greenhouse=3;v.water=0;
      for(let slot=0;slot<32;slot++)v.plots.push({zone:'greenhouse',slot,tilled:true,watered:slot%3===0,
        age:4+slot%4,seed:['item_seed_wheat','item_seed_carrot','item_seed_sunbell','item_seed_brigandini_grape'][slot%4],fert:false});`;
    await scene(1159,318,setup);await press('e','KeyE');await sleep(450);
    assert.equal((await read()).village.inGreenhouse,true);
    await startClip();await capture('estufa-ampla-entrada');if(video)await sleep(1700);await endClip('estufa-entrada');
    await scene(612,627,setup+'v.inGreenhouse=true;');
    await press('e','KeyE');await sleep(200);await capture('estufa-reservatorio');
    await label('Encher o regador');await sleep(1410);await capture('estufa-agua');
    assert.ok((await read()).village.water>0);
    await sleep(1300);await press('e','KeyE');await sleep(180);
    const amount=(await read()).bag.item_material_water||0;
    await label('Encher o cantil');await sleep(1430);await capture('estufa-cantil');
    assert.equal((await read()).bag.item_material_water,amount+1);
    for(const [x,i] of [[535,1],[965,2]]){
      await scene(x,478,setup+'v.inGreenhouse=true;');await press('e','KeyE');await sleep(450);
      assert.equal((await read()).village.glassRoom,i);
      await capture(i===1?'estufa-ampla-oeste':'estufa-ampla-leste');
    }
    await press('e','KeyE');await sleep(380);assert.equal((await read()).village.inGreenhouse,false);
    await scene(1159,290,setup);
    await viewport(412,844);await sleep(560);await capture('estufa-retorno-legado');
    await press('e','KeyE');await sleep(370);assert.equal((await read()).village.inGreenhouse,false);
    assert.deepEqual(errors,[]);console.log('PASS · estufa, alas, reservatório e retorno');return;
  }
  if(process.env.PROTO_LIVRO_SAFRAS){
    await c('Page.navigate',{url:'http://127.0.0.1:8785/evidencia/safras.html'});
    await until('!!document.querySelector("#days tr")');
    let count=0;
    for(let i=0;i<9;i++){
      await evaluate('document.querySelectorAll("nav button")['+i+'].click()');
      const list=JSON.parse(fs.readFileSync(path.join(out,'safras-progressivas','v'+(i+5)+'.json'),'utf8')).rotas;
      await until('document.querySelector("#route").options[0]?.textContent.startsWith('+JSON.stringify(list[0].resumo.nome+' · ')+') && document.querySelector("#route").options.length==='+list.length);
      for(let j=0;j<list.length;j++){
        const [n,money]=await evaluate('(()=>{const sel=document.querySelector("#route");sel.selectedIndex='+j+';sel.onchange();return [document.querySelectorAll("#days tr").length,document.querySelector("#figures strong").textContent]})()');
        assert.equal(n,list[j].resumo.dias);assert.equal(money,list[j].resumo.ouro.toLocaleString('pt-BR'));count++;
      }
    }
    await sleep(350);await capture('livro-safras');await viewport(412,780);await sleep(200);await capture('livro-safras-celular');
    assert.deepEqual(errors,[]);console.log('PASS · livro de safras · '+count+' rotas');return;
  }
  if(process.env.PROTO_VALE_SUL||process.env.PROTO_IMPLANTACAO_FAZENDA)return await require('./vale-sul-navegador.cjs')({scene,press,sleep,capture,label,read,assert,errors,startClip,endClip,c});
  if(process.env.PROTO_V12_VISUAL){
    await scene(1168,404,`s.day=7;v.lastDay=7;v.fair.decor=['crest','tile','scarecrow'];
      v.fair.entry={day:7,items:['item_crop_wheat_gold']};
      Procedencia.give(s,'bag','item_crop_wheat',Procedencia.plain('earned',6));s.bag.item_crop_wheat=6;`);
    await capture('v12-placar');await press('e','KeyE');await sleep(300);
    await label('Encomendas e livro de safras');await sleep(500);
    await capture('v12-encomenda');
    assert.ok(await evaluate(`[...document.querySelectorAll('#shade img')].some(i=>i.src.includes('renko_')&&i.naturalWidth>0)`));
    await label('Aceitar · Renko · 82 ouro');await sleep(180);
    await label('Separar · Trigo');await sleep(180);await capture('v12-confirmar');
    await label('Lacrar · 82 ouro');await sleep(220);assert.equal((await read()).village.fair.locked.total,82);
    assert.deepEqual(errors,[]);console.log('PASS · banca, retrato, livro e lacre');return;
  }
  if(process.env.PROTO_V13_VISUAL){
    const lunar=`s.day=v.lastDay=7;s.hour=16;v.weather='Sol';
      v.homesBuilt.push('greenhouse');v.buildingLevels.greenhouse=1;
      v.lunar.lens={area:'greenhouse',room:0};v.lunar.harvestCount=4;v.lunar.moth={bond:1,pet:0};
      for(let slot=0;slot<8;slot++)v.plots.push({zone:'greenhouse',slot,seed:AgriculturaLunar.seed,
        age:[1,4,6,6,2,3,4,5][slot],bloom:0,tilled:true,watered:slot!==1,fert:false});`;
    await scene(750,445,lunar+'v.inGreenhouse=true;');await capture('v13-botoes');
    await scene(750,445,lunar+'v.inGreenhouse=true;s.hour=19;AgriculturaLunar.check(s);');
    assert.equal((await read()).village.plots.filter(p=>p.bloom).length,2);
    await startClip();await capture('v13-floracao');if(video)await sleep(3000);await endClip('v13-mariposa');
    await scene(277,338,`s.day=v.lastDay=35;s.hour=19;v.farmArea='south';v.weather='Sol';
      v.lunar.lens={area:'south',x:240,y:348};v.lunar.harvestCount=4;v.lunar.moth={bond:2,pet:35};
      for(const x of [176,208,272,304])v.plots.push({zone:'free',x,y:372,area:'south',seed:AgriculturaLunar.seed,
        age:6,bloom:35,tilled:true,watered:true,fert:false});`);
    await capture('v13-sul');assert.deepEqual(errors,[]);console.log('PASS · V13 orquídeas, pico e lente no sul');return;
  }
  if(process.env.PROTO_CASA_FAZENDA){
    const home=`for(const id of ['kitchen','pantry','wine',...Object.keys(CasaAmpliada.projects)]){
      v.homesBuilt.push(id);v.buildingLevels[id]=1;
    }CasaAmpliada.dawn(s);`;
    await scene(996,348,home);await capture('v11-fachada');
    await scene(1077,198,home+`FazendaVisual.openHouse(s,true);s.hunger=55;s.bag.item_consumable_food_bread=1;Mochila.sync(s);`);
    await press('e','KeyE');await sleep(240);await startClip();
    await evaluate(`[...document.querySelectorAll('#panelBody button')].find(b=>b.textContent.startsWith('Servir ')).click()`);
    await sleep(270);await capture('v11-jantar');
    assert.equal((await read()).village.daily.meal,'item_consumable_food_bread');
    if(video)await sleep(2200);await endClip('v11-jantar');
    await scene(957,199,home+'FazendaVisual.openHouse(s,true);');
    await press('e','KeyE');await sleep(420);assert.equal((await read()).village.home.roomId,'hall');
    await capture('v11-hall');
    await scene(0,0,home+`v.home.bedId='houseSuite';CasaAmpliada.enter(s,'houseSuite',64,96);`);
    await startClip();await capture('v11-suite');await press('e','KeyE');await sleep(240);
    await label('Dormir até amanhã');await sleep(580);
    assert.equal((await read()).day,2);assert.equal((await read()).village.home.roomId,'houseSuite');
    await capture('v11-acordar');await endClip('v11-despertar');
    await scene(0,0,home+`s.energy=80;CasaAmpliada.enter(s,'houseSuite',240,88);`);
    await press('e','KeyE');await sleep(260);await label('Tomar banho');await sleep(260);
    assert.equal((await read()).village.home.bathDay,1);
    if(!await evaluate('document.querySelector("#shade").hidden'))await press('Escape','Escape');
    await sleep(180);await capture('v11-banho');
    for(const id of ['houseVeranda','houseCellar','houseLibrary']){
      await scene(0,0,home+`v.fair.awards={7:15,21:43,63:68,112:82};CasaAmpliada.enter(s,'${id}');`);
      await capture('v11-'+id);await press('e','KeyE');await sleep(240);
      assert.equal((await read()).village.home.roomId,'hall');
    }
    await scene(0,0,home+`CasaAmpliada.enter(s,'houseSuite',56,168);`);
    await viewport(390,844);await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
    await press('m','KeyM');await sleep(160);await label('Casa · cômodos e móveis');
    for(const name of ['Tapete','Cadeira']){
      const point=await evaluate(`(()=>{const b=[...document.querySelectorAll('#panelBody button')].find(b=>b.textContent.startsWith('${name} ·'));b.scrollIntoView({block:'center'});const p=b.getBoundingClientRect();return {x:p.left+p.width/2,y:p.top+p.height/2};})()`);
      await sleep(180);await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
      await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(330);
    }
    assert.equal((await read()).village.home.items.length,2);
    await press('Escape','Escape');await sleep(280);await capture('v11-moveis');
    assert.deepEqual(errors,[]);console.log('PASS · V11 hall, despertar, banho e retorno das salas');return;
  }
  if(process.env.PROTO_V9_VISUAL){
    // Cena de inspeção visual separada da campanha econômica.
    const valley=`v.farmArea='south';
      for(const id of ['mill','shed','pond','compostBin']){
        v.homesBuilt.push(id);v.buildingLevels[id]=1;
      }
      v.machines=['mayo','cloth','butter','mead','jam','essence'];v.waste=21;
      v.pond={species:'item_fish_amber_trout',count:6,nights:1,feed:4,lastDay:1,originLots:Procedencia.plain('earned',6)};`;
    const loaded=valley+`
      for(const [post,key] of Object.entries({'shed:0':'mayo','shed:1':'wool_cloth','shed:2':'butter','shed:3':'mead',
          'shed:4':'apple_jam','shed:5':'essence','mill:0':'feed','mill:1':'flour','compostBin:0':'compost'})){
        Object.assign(s.bag,IndustriaRural.recipes[key].inputs);
        const action=IndustriaRural.actions(s).find(a=>a.id==='v:industry:start:'+post+':'+key);
        if(!action||action.disabled)throw Error(action?.disabled||key);
        action.run();
      }`;
    await scene(260,149,loaded);
    await startClip();await capture('v9-industria');if(video)await sleep(2600);await endClip('v9-industria');
    await scene(336,180,loaded+'s.day=2;v.lastDay=2;');await capture('v9-coleta');
    await press('e','KeyE');await sleep(180);
    await label('Emulsor 1 · recolher Maionese');await sleep(190);
    assert.equal((await read()).bag.item_artisan_mayo,2);
    await scene(433,325,loaded);await capture('v9-composteira');
    await scene(904,152,valley);await capture('v9-viveiro');
    await scene(336,180,valley+'v.machines[0]=null;v.spares.mayo=1;');
    await press('e','KeyE');await sleep(180);await capture('v9-instalacao');
    assert.ok(await evaluate('document.querySelectorAll("button canvas").length>=7'));
    await viewport(390,844);await sleep(360);await capture('v9-celular');
    await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
    const pt=await evaluate('(()=>{const b=[...document.querySelectorAll("#panelBody button")].find(a=>a.textContent.includes("Instalar Emulsor")),p=b.getBoundingClientRect();return {x:p.left+p.width/2,y:p.top+p.height/2};})()');
    await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});
    await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(360);
    assert.equal((await read()).village.machines[0],'mayo');
    assert.deepEqual(errors,[]);console.log('PASS · V9 instalação, galpão, produção, coleta e peixes');return;
  }
  if(process.env.PROTO_V7_VISUAL){
    // Cópias visuais para verificar alas, espécies e nível de fachada.
    // O orçamento é medido na temporada, nunca em uma cena preparada.
    const farm=`v.homesBuilt.push('coop','barn','cheese','wine');
      for(const id of v.homesBuilt)v.buildingLevels[id]=3;
      for(const [i,id] of ['duck','rabbit','chicken','cow','sheep','goat','pig'].entries())
        v.herd['animal_'+id]={fed:s.day,stock:i===4?1:0,days:0,bond:4,growing:0,neglect:0};
      CriacaoRural.prepare(s);`;
    await scene(569,654,farm);await capture('v7-fachadas');
    await scene(546,747,farm);
    await startClip();await capture('v7-terreiro');if(video)await sleep(3400);await endClip('v7-terreiro');
    await scene(256,662,farm);
    await capture('v7-pasto');
    await press('m','KeyM');await label('Manejo e reprodução');await label('Afagar · Porco 1');
    assert.equal((await read()).village.herd.animal_pig.lastPet,1);
    await capture('v7-afago');
    for(const id of ['coop','barn']){
      await scene(0,0,farm+`s.hour=19;v.anexo='${id}';const room=AnexosFazenda.planos[v.anexo];
      Object.assign(s,AnexosFazenda.ponto(room,room.largura/2,room.profundidade-16));`);
      await capture('v7-'+id);
    }
    const greenhouse=`v.homesBuilt.push('greenhouse');v.buildingLevels.greenhouse=3;
      for(let slot=0;slot<32;slot++)v.plots.push({zone:'greenhouse',slot,tilled:true,watered:slot%3===0,
        age:slot%4,seed:slot%2?'item_seed_wheat':'item_seed_carrot',fert:false});`;
    await scene(750,648,greenhouse+'v.inGreenhouse=true;');
    for(const [i,name] of ['entrada','oeste','leste'].entries()){
      if(i){
        await press('m','KeyM');await label('Projetos · ampliações e Vale Sul');
        await label('Ala '+name);
        for(let n=0;n<2&&!await evaluate('document.querySelector("#shade").hidden');n++)await press('Escape','Escape');
      }
      const active=await read();
      assert.equal(active.village.glassRoom,i);
      assert.equal(await evaluate(`(()=>{const state=${JSON.stringify(active)};
        return state.village.plots.filter((p,j)=>p.zone==='greenhouse'&&FazendaVisual.location(j,state)).length})()`),[8,8,16][i]);
      await capture('v7-estufa-'+name);
    }
    assert.deepEqual(errors,[]);console.log('PASS · V7 fachadas, sete espécies, afago e três salas da estufa');return;
  }
  if(process.env.PROTO_V5){
    const run=require('./temporada-fazenda.cjs');
    // Os ensaios de interação partem da mesma safra sem subsídio.
    const earned=`(${run})({rota:'base',dias:28,observar(day){
      if(day.day===29)Object.assign(s,day);
    }});s.intro=-1;s.tutorial=false;
    function at(x,y){s.x=x/1500;s.y=y/1000;}
    function order(id){
      const result=Estado.dispatch(s,id);
      if(result.includes('indisponível')||result.includes('Faltam'))throw Error(id+' '+result);
    }`;
    const pair=earned+`at(608,336);order('v:tools:hoe:1:full');order('v:bed:sleep');
      order('v:tools:water:1:full');order('v:bed:sleep');at(620,282);order('v:well:fill');at(608,336);`;
    const key=type=>c('Input.dispatchKeyEvent',{key:'e',code:'KeyE',type});
    const open=async title=>{await press('m','KeyM');await label(title);await sleep(150);};
    await scene(640,312,earned+'at(640,312)');
    const gold=(await read()).gold;
    await open('Ferraria · ferramentas');await capture('v5-ferraria');
    await label('Regador · Cobre · 220 ouro');
    assert.equal((await read()).gold,gold-220);
    await scene(608,336,pair);
    const before=await read();
    assert.equal(before.village.water,10);
    await select('hoe');
    const pt=await evaluate(`(()=>{const cv=document.querySelector('#world'),r=cv.getBoundingClientRect(),
      p=cv.getContext('2d').getTransform().transformPoint({x:640*1.024,y:336*1.024});
      return {x:r.x+p.x*r.width/cv.width,y:r.y+p.y*r.height/cv.height}})()`);
    const mouse=type=>c('Input.dispatchMouseEvent',{type,...pt,button:'left',clickCount:1});
    await mouse('mousePressed');await sleep(430);await capture('v5-linha');
    await press('Escape','Escape');await mouse('mouseReleased');
    assert.equal((await read()).energy,before.energy);
    await mouse('mousePressed');await sleep(420);await mouse('mouseReleased');await sleep(950);
    assert.equal((await read()).village.plots.length,before.village.plots.length+3);
    await select('water');await mouse('mouseMoved');
    await startClip();await key('keyDown');await sleep(500);await key('keyUp');await sleep(220);await capture('v5-rega');
    await sleep(800);await endClip('v5-rega');
    assert.equal((await read()).village.water,7);
    await scene(640,312,earned+`at(640,288);order('v:irrigation:place:pump:full:640:288');
      at(640,312);order('v:irrigation:place:channel:full:640:312');
      at(608,312);order('v:irrigation:place:tank:full:608:312');
      at(672,312);order('v:land:hoe:672:336:');`);
    await open('Irrigação e reservatórios');await capture('v5-irrigacao');
    await label('Aspersor simples · 300 ouro');
    const network=await read();
    assert.equal(network.village.irrigation.pieces.length,4);
    await scene(672,312,`Object.assign(s,${JSON.stringify(network)});Estado.dispatch(s,'v:bed:sleep');s.x=600/1500;s.y=.339;`);
    assert.equal((await read()).village.plots.at(-1).watered,true);
    await capture('v5-rede');
    await viewport(412,780);await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
    await scene(608,336,pair);await select('hoe');
    const touch=async (point,duration)=>{
      await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
      await sleep(duration);
      await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(130);
    };
    await touch(await evaluate(`(()=>{const cv=document.querySelector('#world'),r=cv.getBoundingClientRect(),
      p=cv.getContext('2d').getTransform().transformPoint({x:640*1.024,y:336*1.024});
      return {x:r.x+p.x*r.width/cv.width,y:r.y+p.y*r.height/cv.height}})()`),40);
    assert.equal((await read()).energy,before.energy);
    await touch(await evaluate("(()=>{const r=document.querySelector('#interact').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()"),480);
    await capture('v5-celular');
    assert.equal((await read()).village.plots.length,before.village.plots.length+3);
    assert.deepEqual(errors,[]);console.log('PASS · V5 ferraria, gesto, cancelamento, rega, rede e toque');return;
  }
  if(process.env.PROTO_POCO){
    await scene(620,275,'v.water=2;');
    const before=(await read()).bag.item_material_water||0;
    await startClip();
    for(const [name,shot] of [['regador','regador'],['cantil','cantil']]){
      await press('e','KeyE');await sleep(180);
      if(name==='cantil')assert.ok(await evaluate("[...document.querySelectorAll('#panelBody button')].some(b=>b.classList.contains('blocked')&&b.textContent.includes('Encher o regador'))"));
      await label('Encher o '+name);
      await sleep(1370);await capture('terreno-poco-'+shot);await sleep(1200);
      assert.equal((await read()).village.water,5);
    }
    await endClip('poco');
    assert.equal((await read()).bag.item_material_water,before+1);
    await scene(620,282,'v.water=0;');await select('water');await press('e','KeyE');
    assert.equal((await read()).village.water,5);
    await scene(620,334);
    const aim=await evaluate(`(()=>{const canvas=document.querySelector('#world'),r=canvas.getBoundingClientRect(),
      p=canvas.getContext('2d').getTransform().transformPoint({x:619*1.024,y:242*1.024});
      return {x:r.x+p.x*r.width/canvas.width,y:r.y+p.y*r.height/canvas.height}})()`);
    for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...aim,button:'left',clickCount:1});
    await until("!document.querySelector('#shade').hidden && document.querySelector('#panelBody').innerText.includes('Encher o cantil')");
    assert.deepEqual(errors,[]);console.log('PASS · poço, regador, cantil, ferramenta e clique');return;
  }
  if(process.env.PROTO_SAFRA_LIVRE){
    await load();
    const simulate=require('./temporada-livre.cjs'),season=require('./temporada-fazenda.cjs');
    const result=[];
    for(const route of ['base','intensivo','pasto','racao','expansion','greenhouse','mudas','madeira']){
      const run=await evaluate(`(${simulate})(${season},'${route}',28)`);
      assert.equal(run.diario[0].abertura,100);assert.equal(run.dia,29);assert.equal(run.estacao,'Brasa');
      for(const r of run.diario)assert.equal(r.abertura+r.remessa-r.custos,r.fechamento);
      console.log(route,run.ouro,run.totais.vigor);
      result.push({...run,diario:run.diario.map(({acoes,...d})=>d)});
    }
    fs.writeFileSync(path.join(out,'safra-livre.json'),JSON.stringify(result,null,2)+'\n');
    assert.deepEqual(errors,[]);return;
  }
  if(!process.env.PROTO_SO_TOQUE){
  await scene(714,452);await capture('terreno-canal');
  await select('hoe');await capture('terreno-bloqueado');
  await press('e','KeyE');assert.equal((await read()).energy,100);
  await scene(640,313);
  await startClip();
  await use('hoe','enxada');assert.equal((await read()).village.plots.length,11);
  await use('seed','semente');assert.ok((await read()).village.plots[10].seed);
  await use('water','rega');assert.ok((await read()).village.plots[10].watered);
  await use('fert');assert.ok((await read()).village.plots[10].fert);
  await endClip('cultivo');
  await scene(450,411);await startClip();await use('axe','queda');assert.equal((await read()).bag.item_material_wood,4);
  await capture('terreno-toco');await use('shovel','pa');
  await use('sapling','plantar');assert.equal((await read()).gold,88);await capture('terreno-muda');
  await endClip('bosque');
  for(const n of [3,7]){
    await scene(450,411,`for(const cmd of ['axe:451:440','shovel:451:440','sapling:448:432'])Estado.dispatch(s,'v:land:'+cmd);
      for(let i=0;i<${n};i++)Estado.dispatch(s,'v:bed:sleep');`);
    await capture('terreno-arvore-'+n);
  }
  await scene(256,505,`v.homesBuilt.push('expansion');for(let i=0;i<2;i++)Estado.dispatch(s,'v:forest:tree');`);
  await use('fence','cerca');assert.equal((await read()).village.paddock.cells.length,1);
  await use('grass','capim');assert.equal((await read()).village.paddock.grass.length,1);
  await scene(711,455,`for(const [i,p] of v.plots.entries())Object.assign(p,{tilled:true,watered:i%3!==0,seed:i%2?'item_seed_wheat':'item_seed_carrot',age:i%5});`);
  await startClip();await capture('terreno-lavoura');
  if(video)await sleep(4600);
  await endClip('canal');
  await scene(711,455,`v.homesBuilt.push('expansion');
    for(let slot=0;slot<4;slot++)v.plots.push({...v.plots[0],slot,zone:'expansion'});
    for(const [i,p] of v.plots.entries())Object.assign(p,{tilled:true,watered:i%3!==0,seed:i%2?'item_seed_wheat':'item_seed_carrot',age:1+i%4});
    for(const x of [608,640,672,768,800])if(TerrenoLivre.soil(s,x,552))v.plots.push({...v.plots[1],zone:'free',x,y:552,age:3});`);
  await capture('terreno-expandido');
  await scene(805,392,"Object.assign(v.plots[9],{tilled:true,seed:'item_seed_wheat',age:3});");
  await use('harvest','colheita');assert.equal((await read()).bag.item_crop_wheat,2);
  }
  await viewport(412,780);await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await scene(640,313);await select('hoe');
  const pt=await evaluate('(()=>{const canvas=document.querySelector("#world"),b=canvas.getBoundingClientRect(),p=canvas.getContext("2d").getTransform().transformPoint({x:640*1.024,y:336*1.024});return {x:b.x+p.x*b.width/canvas.width,y:b.y+p.y*b.height/canvas.height}})()');
  await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});
  await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert.equal((await read()).energy,100);await capture('terreno-celular');
  console.log(pt,await evaluate('document.querySelector(".rural-tip span").textContent'));
  await click('#interact');assert.equal((await read()).village.plots.length,11);
  assert.deepEqual(errors,[]);console.log('PASS · terreno, ferramentas, árvores, pasto e toque');
  }finally{server?.close();}
};
