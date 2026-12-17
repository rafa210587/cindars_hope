'use strict';
// Inicia no exterior de cada endereço em perfil descartável. Depois da carga,
// movimento, ações e transições passam pelo controlador de jogo sem reposicionar o herói.
module.exports=async function({c,load,viewport,evaluate,press,click,label,until,capture,fs,path,out,assert,errors,walk}){
  const dir=process.env.PROTO_RELATORIO_CASAS==='1'?'revisao-casas':'interiores-jogo',folder=path.join(out,dir);
  fs.mkdirSync(folder,{recursive:true});
  const all=['Fazenda',...await evaluate('Object.keys(InterioresMundo)')];
  const selected=process.env.PROTO_ENDERECOS?.split(',')||all;
  assert.equal(all.length,25);
  for(const id of selected)assert.ok(all.includes(id),id);
  await viewport(1280,800);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let engine;Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
      engine=value;
      const mount=value.mount;
      value.mount=(cv,api)=>{
        const ctl=mount(cv,api);
        window.here=api.state;
        window.uses=[];
        const use=PecasInteriores.use;
        PecasInteriores.use=piece=>{
          const s=api.state();
          const near=Mundo.interiorSpots(s).find(p=>p.furniture===piece?.name);
          window.uses.push({name:piece?.name,px:near?Math.round(Math.hypot((s.x-near.x)*1536,(s.y-near.y)*1024)):null});
          return use(piece);
        };
        window.go=ctl.walkTo;
        window.panel=()=>document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel;
        return ctl;
      };
    }});`});
  const failed=[];
  for(const id of selected){
    const farm=id==='Fazenda',report={id,interactions:[],failures:[]};
    try{
      await load();
      assert.ok(await evaluate('!!window.InterioresJogo'),'render modular ausente');
      const start=await evaluate(`(()=>{
        const house=${JSON.stringify(id)},farm=house==='Fazenda',s=Estado.novo();
        const p=farm?FazendaVisual.entries.farmhouse:Mundo.places.town.find(p=>p.area==='door:'+house);
        Object.assign(s,{scene:farm?'farm':'town',x:p.x,y:p.y,hour:12,intro:-1,tutorial:false});
        Aldeia.init(s);
        // Com tempo seco Sael trabalha no cais. Na chuva atende no interior.
        if(house==='House_Fishery')s.village.weather='Chuva';
        if(farm)s.village.homesBuilt.push('kitchen','pantry');
        Estado.salvar(s,'teste');return [p.x,p.y];
      })()`);
      await click('#secondary');await label('Retomar a última cópia de teste');
      // A barra exibe o estado da ferramenta. A prova de abertura é a
      // transição após E, abaixo, sem depender de uma legenda específica.
      await until("!panel()&&here()?.scene==="+JSON.stringify(farm?'farm':'town'),55);
      const loaded=await evaluate('[here().x,here().y]');
      assert.ok(Math.hypot((loaded[0]-start[0])*1536,(loaded[1]-start[1])*1024)<16,'longe da porta inicial');
      // O cursor ainda está na rua, sem a projeção inversa da planta.
      await c('Input.dispatchMouseEvent',{type:'mouseMoved',x:640,y:399,pointerType:'mouse'});
      await press('e','KeyE');
      if(!farm){
        await until('here().village.door==='+JSON.stringify(id),20);
        // Uma única interação abre a folha. Só a caminhada atravessa.
        assert.equal(await evaluate("here().scene"),'town');
        await walk('w',260);
      }
      await until(farm?"FazendaVisual.room(here())==='farmhouse'&&here().y<=.29":"here().scene==='interior'&&here().house==="+JSON.stringify(id),45);
      report.entered=true;
      const y=await evaluate('here().y');
      await walk('w',270);
      report.walkPx=Math.round((y-await evaluate('here().y'))*1024);
      assert.ok(report.walkPx>5,'sem deslocamento pelo teclado');
      await capture(dir+'/'+id,'png');
      const points=await evaluate(farm?`FazendaVisual.spots(here(),[]).filter(p=>!p.leaving&&!p.area.startsWith('homeDoor:')).map(p=>({route:p.area,panel:({pantry:'chest',kitchen:'workshop'})[p.area]||p.area}))`:
        `Mundo.interiorSpots(here()).filter(p=>p.action||p.area==='interior').map(p=>({route:p.furniture?'furniture:'+p.furniture:p.area,panel:p.counter||p.action==='shop_sael'?'market':p.area,counter:p.counter}))`);
      if(!farm)assert.deepEqual(points.filter(p=>p.route.startsWith('furniture:')).map(p=>p.route.slice(10)).sort(),
        await evaluate("Object.keys(ProgramaInteriores[here().house].actions||{}).sort()"));
      for(const p of points){
        try{
          await evaluate('window.uses.length=0');
          assert.ok(await evaluate('go('+JSON.stringify(p.route)+')'),'sem rota');
          await until('!!panel()',112);
          const result=await evaluate("({panel:panel(),counter:here().village.activeCounter,title:document.querySelector('#panelTitle').textContent,content:document.querySelector('#panelBody').innerText.length})");
          assert.equal(result.panel,p.panel);
          if(p.counter)assert.equal(result.counter,p.counter);
          if(p.route==='farmLetter')assert.ok(await evaluate('here().village.flags.letter_read'));
          assert.ok(result.content>0,'painel vazio');
          const use=await evaluate('window.uses.at(-1)');
          if(p.route.startsWith('furniture:')){
            assert.equal(use?.name,p.route.slice(10),'ação sem reação da própria peça');
            assert.ok(use.px!=null&&use.px<58,'fora de alcance '+use.px);
            if(process.env.PROTO_RELATORIO_CASAS==='1')await capture(dir+'/'+id+'-'+use.name);
          }
          report.interactions.push({route:p.route,panel:p.panel,title:result.title,use});
        }catch(e){report.failures.push(p.route+' '+e.message);}
        for(let i=0;i<4&&await evaluate('!!panel()');i++)await click('#close');
      }
      assert.ok(await evaluate(farm?"go('farmhouse')":"go('leave')"),'sem rota de saída');
      await until(farm?"!FazendaVisual.room(here())&&here().y>=.32&&!here().village.farmHouseDoor":"here().scene==='town'",160);
      const back=await evaluate('[here().x,here().y]');
      report.returnPx=Math.round(Math.hypot((back[0]-start[0])*1536,(back[1]-start[1])*1024));
      assert.ok(report.returnPx<16,'saída em outro endereço');
      report.exited=true;
    }catch(e){report.failures.push(e.message);}
    fs.writeFileSync(path.join(folder,id+'.json'),JSON.stringify(report,null,2));
    console.log(id,report.walkPx,report.interactions.length,report.exited,report.failures.join('; '));
    if(report.failures.length)failed.push(id);
  }
  assert.deepEqual(failed,[]);
  assert.deepEqual(errors,[]);
};
