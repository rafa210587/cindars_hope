'use strict';
// Isola o roteamento do Xbox com Gamepad API simulada e uma roda instrumentada.
module.exports=async function({c,load,viewport,evaluate,until,assert,errors}){
  await viewport(1280,800);
  await evaluate(`(()=>{
    const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
    const a=s.adv;a.visited[a.run+'-'+a.floor].enemies=[];
    s.bag.item_consumable_potion_hp_small=3;s.hp=45;Mochila.sync(s,true);
    s.quick[0]='item_consumable_potion_hp_small';
    a.slots=['M06','S06','C24','S16'].map(id=>{const d=Grimorio.catalog[id];a.ranks[d.storage]=1;return d.action});
    Estado.salvarExtra('controles-v1',{bind:['a','b','x','y','rb','lb','rt','lt','view','start','ls','rs','up','down','left','right']});
    if(!Estado.salvar(s,'campanha'))throw Error('save');
  })()`);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    Object.defineProperty(window,'ControlesCampanha',{configurable:true,set(controller){
      const mount=controller.mount;
      controller.mount=api=>{
        window.padState=api.state;
        const steer=api.world.steer;
        api.world.steer=(x,y)=>{window.motion=[x,y];steer(x,y)};
        return mount(api);
      };
      Object.defineProperty(window,'ControlesCampanha',{value:controller});
    }});
  `});
  await load();
  await evaluate(`(()=>{
    window.pad={index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
    const dispatch=Estado.dispatch;
    window.trace=[];window.runs=[];
    Estado.dispatch=(s,id)=>{runs.push(id);return dispatch(s,id)};
    const wheels=window.RodasCombate;
    window.RodasCombate={...wheels,
      teclas(keys,magic){window.keys=keys;wheels.teclas(keys,magic)},
      iniciar(kind,source){trace.push(kind,source);return wheels.iniciar(kind,source)},
      vetor(x,y){window.vector=[x,y];wheels.vetor(x,y)},
      soltar(source){trace.push('release',source);wheels.soltar(source)},
      cancelar(){if(wheels.ativa())trace.push('cancel');wheels.cancelar()}
    };
  })()`);
  const frame=(btn=[],rx=0,move=0,ry=0)=>evaluate(`(()=>{
    pad.buttons.forEach((b,i)=>b.pressed=${JSON.stringify(btn)}.includes(i));
    pad.axes=[${move},0,${rx},${ry}];
    return new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))));
  })()`);
  await frame([0]);await frame();
  await until('document.querySelector("#touchDeck").classList.contains("in-cave")',25);
  assert.deepEqual(await evaluate('window.keys'),['LT+A','LT+B','LT+X','LT+Y','LT+RS','LT+LB']);
  await frame([6],1,1);
  assert.ok(await evaluate('RodasCombate.ativa()'));
  const clock=await evaluate('padState().adv.clock');
  await until('RodasCombate.ativa()&&padState().adv.clock>'+clock,20);
  assert.deepEqual(await evaluate('window.motion'),[1,0]);
  assert.deepEqual(await evaluate('window.vector'),[1,0]);
  await frame([6],0,1);
  assert.deepEqual(await evaluate('window.vector'),[0,0]);
  await frame();
  assert.ok(await evaluate('!runs.some(id=>id.startsWith("av:slot:"))'));
  await frame([6,4],0,0,-1);await frame([6],0,0,-1);await frame();
  await until('padState().bag.item_consumable_potion_hp_small===2&&padState().hp>45',20);
  await frame([6],1);await frame([6,11],1);await frame([6],1);await frame();
  await frame([6],1);await frame([6,0],1);await frame([6],1);await frame();
  assert.deepEqual(await evaluate('trace'),['skills','pad','release','pad','items','pad','release','pad','skills','pad','cancel','skills','pad','cancel']);
  assert.ok(await evaluate('runs.includes("av:slot:0")&&!runs.includes("av:magic")'));
  await frame([4]);await frame();
  assert.ok(await evaluate('runs.includes("av:magic")'));
  assert.deepEqual(errors,[]);
  console.log('PASS Xbox remapeado, rodas, centro, R3, atalho e magia');
};
