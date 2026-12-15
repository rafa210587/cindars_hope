'use strict';
module.exports=async({c,viewport,load,evaluate,click,label,until,capture,fs,path,out,assert,errors,sleep})=>{
  fs.mkdirSync(path.join(out,'ruas'),{recursive:true});
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`let engine;Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){engine=value;const mount=value.mount;value.mount=(cv,api)=>{window.here=api.state;return mount(cv,api);};}});`});
  await viewport(1000,700);await load();
  await evaluate(`(()=>{const s=Estado.novo();Object.assign(s,{scene:'town',x:685/1250,y:355/833,hour:12,intro:-1,tutorial:false});Aldeia.init(s);Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('document.querySelector("#shade").hidden && !!window.here');
  if(process.env.PROTO_CAMAS==='1'){
    await evaluate(`(()=>{
      const d=CaminhoRuas.door('House_Pip');
      Object.assign(here(),{x:(d.x+34)/1536,y:(d.y+22)/1024,hour:21.8});
      window.run=PercursoNoturno.session(here(),Mundo);
      window.pip=()=>run.active.get('npc_pip');
    })()`);
    await sleep(700);await evaluate('here().hour=22');
    await until('!!pip()');
    const info=()=>evaluate('JSON.stringify([pip()?.place,pip()?.i,pip()?.steps.length,pip()?.x,pip()?.y,pip()?.angle,here().hour])');
    try{
      await until("pip()?.place==='town'&&pip().angle>.35",1100);
      await capture('ruas/pip-porta','png');
      await evaluate("Object.assign(here(),{scene:'interior',house:'House_Pip',x:.59,y:.818});true");
      await until("pip()?.place==='House_Pip'&&pip().moving");
      await capture('ruas/pip-casa','png');
      await until("pip()?.rest>.4",700);
      await sleep(900);await capture('ruas/pip-sono','png');
      await until('!pip()');
      await evaluate('here().day++;here().hour=6');
      await until('pip()?.going===false');
      await until("pip()?.place==='town'",700);
      await evaluate("const dest=CaminhoRuas.door('House_Pip');Object.assign(here(),{scene:'town',x:(dest.x+34)/1536,y:(dest.y+22)/1024});true");
      await sleep(1500);await capture('ruas/pip-volta','png');
      await until('!pip()',1100);
      assert.deepEqual(errors,[]);
      console.log('PASS Pip ida e volta');
    }catch(e){console.log(await info());throw e;}
    return;
  }
  for(const [name,x,y,hour=12] of [['kanthor',685,345],['poco',1060,650],['luz',328,468],['escada',630,246],['portao',626,782],['bezerro',1040,539],['pasto',1120,580],['patos',80,632],['alquimia',878,280],['templo',411,238],['padaria',439,282],['noite',685,345,21]]){
    await evaluate(`Object.assign(here(),{x:${x}/1250,y:${y}/833,hour:${hour}});true`);
    await sleep(450);await capture("ruas/"+name,'png');
  }
  assert.deepEqual(errors,[]);
};
