'use strict';
// PROTO_COMBOS_VAALARA=1 node prototipo/testes/navegador.cjs
module.exports=async function({c,evaluate,until,assert,errors,press,click,label,sleep,fs,path,out,viewport,record}){
  const demo=process.env.PROTO_COMBOS_VAALARA==='treino';
  await evaluate(`(()=>{
    const s=Estado.novo();Aventura.preview(s,'nodes','ranged_capstone_eagle_focus');
    const a=s.adv;s.scene='cave';a.floor=1;a.heading='right';s.energy=100;
    a.right='weapon_sword_iron';a.left=null;a.durability[a.right]=100;
    const f=a.visited[a.run+'-1'];f.enemies=[];f.trap=false;
    if(${demo}){
      s.village.party=[];
      const d=Grimorio.catalog.M05;
      a.ranks[d.storage]=1;a.slots=[d.action,null,null,null];
      f.enemies.push({id:'treino',type:'enemy_cave_bat',x:s.x+36/3072,y:s.y,
        hp:5000,maxHp:5000,phase:1,distracted:999,next:999});
      a.target='treino';
    }
    if(!Estado.salvar(s,'teste'))throw Error('save de controle');
    const dispatch=Estado.dispatch;
    window.ataques=[];
    Estado.dispatch=(s,id)=>{
      const msg=dispatch(s,id);
      window.estadoCombo=s;
      if(id==='av:light'||id==='av:heavy'){
        const golpe=Aventura.effects(s).findLast(e=>e.kind==='light'||e.kind==='heavy');
        ataques.push(golpe);
      }
      return msg;
    };
    window.restante=()=>estadoCombo.adv.cooldowns.weapon-estadoCombo.adv.clock;
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('!comboHud.hidden&&comboHud.dataset.step==="0"');
  assert.equal(await evaluate('comboHud.querySelector("span").textContent'),'Corte de retorno');
  await sleep(400);
  if(demo){
    const hp=()=>evaluate('estadoCombo.adv.visited[estadoCombo.adv.run+"-1"].enemies[0].hp');
    const health=[5000];
    await record('combos-treino',async()=>{
      await sleep(300);
      for(const key of 'XXQ'){
        await press(key.toLowerCase(),'Key'+key);
        await until('restante()<=0');
        health.push(await hp());
      }
      // Cancelar antes de aplicar queimadura para separar o dano periódico do corte.
      await press('q','KeyQ');await sleep(115);await press(' ','Space');
      await sleep(800);health.push(await hp());
      await press('1','Digit1');
      await until('Aventura.effects(estadoCombo).some(e=>e.kind==="grimPulse"&&e.code==="M05")');
      health.push(await hp());
      await sleep(750);
    },Infinity,{x:406,y:248,width:484,height:292});
    console.log('PV do alvo em XXQ, cancelamento e Bola de Fogo',health);
    assert.ok(health.slice(1,4).every((value,i)=>value<health[i]));
    assert.equal(health[3],health[4]);assert.ok(health[5]<health[4]);
    assert.ok(await evaluate('ataques.at(-1).cancelled'));
    assert.deepEqual(errors,[]);
    return;
  }
  const shot=async name=>{
    const shot=await c('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(out,'combos-'+name+'.png'),Buffer.from(shot.data,'base64'));
  };
  await press('x','KeyX');
  await until('comboHud.dataset.step==="1"&&restante()<=0');
  await press('x','KeyX');
  await until('comboHud.dataset.step==="2"');
  await sleep(65);await shot('segundo');
  await until('restante()<=0');
  await press('q','KeyQ');
  await until('ataques.length===3&&comboHud.dataset.step==="0"');
  assert.deepEqual(await evaluate('ataques.map(e=>e.comboStep)'),[1,2,3]);
  assert.equal(await evaluate('ataques.at(-1).finisher'),true);
  await sleep(250);await shot('final');
  await until('restante()<=0');
  await press('x','KeyX');await press(' ','Space');
  assert.ok(await evaluate('ataques[3].cancelled&&ataques[3].done&&comboHud.dataset.step==="0"'));
  await until('restante()<=0');
  await press('x','KeyX');
  await until('restante()<=.145');
  assert.ok(await evaluate('restante()>0'));
  await press('q','KeyQ');
  await until('ataques.length===6');
  assert.equal(await evaluate('ataques.at(-1).kind'),'heavy');
  await until('restante()<=0');
  await press('x','KeyX');await until('restante()<=.145');
  assert.ok(await evaluate('restante()>0'));
  await press('q','KeyQ');await press('i','KeyI');
  await until('document.querySelector("#shade").dataset.panel==="inventory"');
  await press('Escape','Escape');
  await sleep(420);
  assert.equal(await evaluate('ataques.length'),7);
  await press('g','KeyG');
  assert.ok(await evaluate('estadoCombo.adv.cooldowns.breathe>estadoCombo.adv.clock'));
  assert.ok(await evaluate('!toast.hidden&&toast.getBoundingClientRect().bottom<document.querySelector(".cinto").getBoundingClientRect().top'));
  await viewport(412,850);await sleep(300);
  await shot('compacto');
  assert.ok(await evaluate('comboHud.getBoundingClientRect().right<=innerWidth&&comboHud.scrollWidth<=comboHud.clientWidth'));
  assert.ok(await evaluate('document.querySelector(".vitals").getBoundingClientRect().right<document.querySelector(".cinto").getBoundingClientRect().left'));
  assert.deepEqual(errors,[]);
  console.log('PASS espada XXQ, recuo cancela golpe, fila de pesado e menu, HUD em 1280×800 e 412×850');
};
