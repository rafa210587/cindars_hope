'use strict';
module.exports=async({load,evaluate,click,label,until,sleep,assert,errors,capture,c,viewport})=>{
  await viewport(1280,760);
  await load();
  await evaluate(`(()=>{
    const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
    const a=s.adv;
    a.grace=1000;s.hp=42;
    const codes=['M06','S06','C03','E1','S16','M01','N1','C08'];
    codes.forEach((id,i)=>{
      const d=Grimorio.catalog[id];a.ranks[d.storage]=1;
      Aventura.act(s,'av:equipSkill:'+i+':'+d.action);
    });
    s.quick=['item_consumable_potion_hp_small','item_consumable_potion_mp_medium','item_consumable_potion_stamina_draught',null,null,null];
    for(const id of s.quick)if(id)s.bag[id]=3;
    Mochila.sync(s,true);Estado.salvar(s,'teste');
    const resume=Estado.carregar;
    Estado.carregar=(...args)=>{const v=resume(...args);if(args[0]==='teste')window.demo=v;return v};
    window.execucoes=[];
    const dispatch=Estado.dispatch;
    Estado.dispatch=(s,id)=>{execucoes.push({id,t:performance.now()});return dispatch(s,id)};
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('window.demo&&!document.querySelector(".ro-bar").hidden');
  await sleep(450);
  const key=(key,down)=>c('Input.dispatchKeyEvent',{key,code:key==='Tab'?'Tab':'AltLeft',type:down?'keyDown':'keyUp'});
  const point=async(x,y)=>{
    const r=await evaluate('document.querySelector(".ro-wheel").getBoundingClientRect().toJSON()');
    await c('Input.dispatchMouseEvent',{type:'mouseMoved',x:r.x+r.width*(.5+x*.36),y:r.y+r.height*(.5+y*.36)});
  };
  const clock=()=>evaluate('demo.adv.clock');
  const before=await clock();
  await key('Tab',true);await point(0,-1);
  await sleep(400);await capture('roda-habilidades');
  assert.ok((await clock())-before>.25);
  const release=await evaluate('performance.now()');
  await key('Tab',false);
  const action=await evaluate('execucoes.at(-1)');
  assert.equal(action.id,'av:slot:0');
  console.log('Soltura até despacho (ms)',action.t-release,'relógio em combate (s)',(await clock())-before);
  await until('document.querySelector(".ro-bar .ro-cell.ro-cooling")');
  await sleep(300);await capture('roda-recarga');
  await key('Tab',true);await point(0,1);await point(0,0);await key('Tab',false);
  assert.equal(await evaluate('execucoes.filter(e=>e.id.startsWith("av:slot")).length'),1);
  await key('Tab',true);await point(0,1);await key('Tab',false);
  assert.equal(await evaluate('execucoes.at(-1).id'),'av:slot:4');
  await key('Alt',true);await point(0,-1);await capture('roda-itens');await key('Alt',false);
  assert.equal(await evaluate('execucoes.at(-1).id'),'pack:food:item_consumable_potion_hp_small');
  await until('demo.bag.item_consumable_potion_hp_small===2');
  await viewport(390,844);await sleep(300);await key('Tab',true);await point(1,0);await capture('roda-390');
  await point(0,0);await key('Tab',false);
  await until('!document.querySelector(".ro-bar .ro-cell").classList.contains("ro-cooling")');
  // Uma criatura chega a atacar durante a escolha. Não basta o relógio andar.
  await evaluate(`(()=>{
    const a=demo.adv,f=a.visited[a.run+'-'+a.floor];
    const e=f.enemies.find(e=>e.hp>0&&!e.sealed);
    Object.assign(e,{x:demo.x+28/PisoCaverna.width,y:demo.y,next:0});
    a.grace=0;a.barrier=0;a.grimWard=null;demo.hp=100;
  })()`);
  await key('Tab',true);
  await until('RodasCombate.ativa()&&demo.hp<100');
  console.log('Vida sob ataque com roda aberta',await evaluate('demo.hp'));
  await key('Tab',false);
  assert.deepEqual(errors,[]);
};
