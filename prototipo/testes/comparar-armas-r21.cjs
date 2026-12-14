'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const manifest=require('./operar-manifesto.cjs');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r21/comparacao'),slot='cindars-hope.web.v1.campanha';
const write=(name,data)=>fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(data,null,2)+'\n');
const sha=raw=>createHash('sha256').update(raw).digest('hex');
function observe(targetId){
  const q=window.duel21={targetId,events:[],actions:[]},seen=new WeakSet(),tick=Aventura.tick,act=Aventura.act,arrive=Aventura.arrive;
  q.read=function(s){
    const a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f?.enemies.find(o=>o.id===targetId);
    const distance=e?Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048):null;
    return {clock:a.clock,level:s.level,world:a.world,run:a.run,floor:a.floor,scene:s.scene,day:s.day,gold:s.gold,xp:s.xp,hp:s.hp,energy:s.energy,mana:s.mana,
      x:s.x,y:s.y,weapon:a.right,armor:a.worn,integrity:a.durability[a.right],arrows:s.bag.item_ammo_arrow_wood||0,potions:s.bag.item_consumable_potion_hp_small||0,
      spell:a.spell,skills:[...a.slots],selected:a.target,dead:a.dead,target:e?.id,foe:e?.type,foeHP:e?.hp,max:e?.maxHp,foeX:e?.x,foeY:e?.y,distance,
      sight:e&&s.scene==='cave'?Aventura.sight(s,s,e):false,grace:Math.max(0,(a.grace||0)-a.clock),ready:(a.cooldowns.weapon||0)<=a.clock,
      spark:(a.cooldowns.skill_magic_fire_spark||0)<=a.clock,nova:(a.cooldowns.spell_ice_nova||0)<=a.clock,spellReady:(a.cooldowns[a.spell]||0)<=a.clock};
  };
  q.sample=(s)=>{
    if(!q.initial||q.end)return;
    for(const ev of Aventura.effects(s)){
      if(seen.has(ev))continue;seen.add(ev);
      if(ev.actor==='player'||ev.target===targetId||ev.target==='player')
        q.events.push({t:s.adv.clock-q.initial.clock,kind:ev.kind,art:ev.art,actor:ev.actor,target:ev.target,amount:ev.amount,critical:ev.critical});
    }
    const now=q.read(s);if(!now.foeHP||now.dead||now.clock-q.initial.clock>=45)q.end=now;
  };
  Aventura.arrive=function(s,...args){
    const res=arrive.call(this,s,...args);if(s.scene==='cave'){q.initial=q.read(s);q.s=s;}return res;
  };
  Aventura.tick=function(s,dt){q.s=s;const res=tick(s,dt);q.sample(s);return res;};
  Aventura.act=function(s,id,...args){
    if(!q.initial||q.end)return act.call(this,s,id,...args);
    const before=q.read(s),result=act.call(this,s,id,...args),after=q.read(s);
    q.firstCommand??=before;
    q.actions.push({id,t:before.clock-q.initial.clock,result,mana:before.mana-after.mana,vigor:before.energy-after.energy,arrows:before.arrows-after.arrows,
      integrity:before.integrity-after.integrity,target:after.selected});
    q.sample(s);return result;
  };
  q.point=()=>{
    const s=q.s,a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies.find(o=>o.id===targetId),cv=document.querySelector('#world');
    const m=cv.getContext('2d').getTransform(),b=cv.getBoundingClientRect();
    return {x:b.left+(e.x*1536*m.a+m.e)/cv.width*b.width,y:b.top+(e.y*1024*m.d+m.f)/cv.height*b.height-4};
  };
}
module.exports=async function({load,evaluate,click,label,press,c,until,sleep,capture,errors}){
  fs.mkdirSync(dir,{recursive:true});
  const opts=()=>evaluate("[...document.querySelectorAll('#panelBody button')].filter(b=>!b.disabled&&!b.classList.contains('blocked')).map(b=>b.firstChild?.textContent.trim())");
  const close=async()=>{for(let i=0;i<4&&await evaluate("!document.querySelector('#shade').hidden");i++)await press('Escape','Escape');};
  const map=async(name)=>{await close();await press('m','KeyM');await label(name);};
  const equip=async(pattern)=>{await close();await press('i','KeyI');if((await opts()).includes('Equipamento e reparo'))await label('Equipamento e reparo');
    const names=await opts(),name=names.find(n=>pattern.test(n));if(!name)throw Error('Peça ausente '+pattern+' '+names.join('|'));await label(name);await close();return name;};
  const start=async(raw)=>{await load();await evaluate('localStorage.setItem('+JSON.stringify(slot)+','+JSON.stringify(raw)+')');await load();
    await evaluate('('+observe.toString()+')("115-46-e46")');await click('#start');await until('!!duel21.s');};
  const base=path.join(dir,'preparo-comum.json');
  if(!fs.existsSync(base)){
    const raw=fs.readFileSync(path.join(dir,'../escorpiao/origem.json'),'utf8');
    await start(raw);await map('Fazenda');await map('Caixa de remessas');await until('!!document.querySelector("#manifest-item")',600);
    const choices=await evaluate(manifest.choices),stocks=await evaluate("Object.entries(duel21.s.bag).filter(([id,n])=>id.startsWith('item_material_')&&n>0).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))");
    const cargo=stocks.find(v=>choices.includes(v.name));assert.ok(cargo);await manifest.send({evaluate,label},cargo.name,cargo.n);
    await equip(/^Retirar .*escudo|^Retirar .*shield/i);
    await click('#settings');await label('Salvar agora');
    const saved=await evaluate('localStorage.getItem('+JSON.stringify(slot)+')');fs.writeFileSync(base,saved);
    const s=JSON.parse(saved);assert.equal(s.scene,'farm');assert.equal(s.adv.worn.shield,undefined);assert.equal(s.bag.item_consumable_potion_hp_small,12);
    write('preparacao',{source:'../escorpiao/origem.json',sourceSha:sha(raw),commonSha:sha(saved),cargo,shield:s.bag.item_shield_bromecian_kite});
  }
  const common=fs.readFileSync(base,'utf8'),weapons={espada:['weapon_sword_steel',/Principal · Espada de aço/i],arco:['weapon_bow_meteoric',/Principal · .*Arco.*mete[oó]r/i],magia:['weapon_staff_meteoric',/Principal · .*Cajado.*mete[oó]r/i]};
  const limit=Number(process.env.PROTO_COMPARAR_R21)||3;
  const waitForGuard=process.env.PROTO_COMPARAR_SEM_GRACA==='1';
  weapons.gelo=weapons.magia;
  if(process.env.PROTO_GRIMORIO_ORGANICO==='1'){
    for(const spell of ['arcane_projectile','spell_ice_spike']){
      await start(common);await equip(weapons.magia[1]);
      await press('k','KeyK');
      await evaluate(`(()=>{const box=document.querySelector('#prepared-spell');if(![...box.options].some(o=>o.value===${JSON.stringify(spell)}))throw Error('Magia ausente');box.value=${JSON.stringify(spell)};box.dispatchEvent(new Event('change',{bubbles:true}));})()`);
      await close();assert.equal(await evaluate('duel21.s.adv.spell'),spell);
      await map('Caverna');await until('!!duel21.initial && document.querySelector("#place").textContent.includes("46")');await sleep(120);
      await evaluate(`(()=>{
        const q=duel21,act=Aventura.act,tick=Aventura.tick;
        q.foes=()=>q.s.adv.visited['115-46'].enemies.map(e=>({id:e.id,hp:e.hp}));
        q.frame=()=>{const s=q.s,ev=Aventura.effects(s).findLast(e=>e.kind==='magic'&&e.art===s.adv.spell);
          return {state:q.read(s),foes:q.foes(),cast:ev&&{reach:ev.reachPx,radius:ev.radiusPx,actor:ev.actor,target:ev.target,contacts:ev.contacts,origin:[ev.x,ev.y],end:[ev.tx,ev.ty],travel:Math.hypot((ev.tx-ev.x)*3072,(ev.ty-ev.y)*2048)}};};
        Aventura.act=function(s,id,...args){if(id!=='av:magic')return act.call(this,s,id,...args);
          q.beforeCast=q.frame();const result=act.call(this,s,id,...args);q.afterCast=q.frame();
          if(!s.adv.pendingSpell)q.release=q.frame();return result;};
        Aventura.tick=function(s,dt){const pending=s.adv.pendingSpell,result=tick(s,dt);
          if(pending&&!s.adv.pendingSpell&&!q.release)q.release=q.frame();return result;};
      })()`);
      // Select through the canvas and cancel auto-walk in the same frame.
      await evaluate(`(()=>{const p=duel21.point(),cv=document.querySelector('#world');
        cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,clientX:p.x,clientY:p.y,button:0,pointerType:'mouse'}));
        for(const type of ['keydown','keyup'])cv.dispatchEvent(new KeyboardEvent(type,{key:'a',code:'KeyA',bubbles:true,cancelable:true}));
      })()`);
      await press('f','KeyF');
      await until('!!duel21.release');
      await capture('pos-correcoes/campanha-45-r21/comparacao/alcance-'+spell);await sleep(300);
      const row=await evaluate('({initial:duel21.initial,before:duel21.beforeCast,afterInput:duel21.afterCast,release:duel21.release,finish:duel21.frame(),events:duel21.events,actions:duel21.actions})');
      assert.equal(row.before.state.selected,'115-46-e46');assert.equal(row.initial.foeHP,114);assert.deepEqual(errors,[]);
      assert.equal(row.release.state.distance,row.initial.distance);
      write('alcance-'+spell,{sha:sha(common),spell,...row});
      console.log(spell,row.before.state.distance,row.release.state.distance,row.release.state.foeHP,row.release.cast);
    }
    return;
  }
  for(let i=1;i<=limit;i++)for(const [kind,[weapon,pattern]] of Object.entries(weapons)){
    const name=(waitForGuard?'sem-graca-':'')+kind+'-'+i;if(fs.existsSync(path.join(dir,name+'.json')))continue;
    await start(common);if(await evaluate('duel21.s.adv.right')!==weapon)await equip(pattern);
    assert.equal(await evaluate('duel21.s.adv.right'),weapon);
    if(kind==='gelo'){
      await press('k','KeyK');
      await evaluate('(()=>{const select=document.querySelector("#prepared-spell");if(!Array.from(select.options).some(o=>o.value==="spell_ice_spike"))throw Error("Espinho ausente do grimório");select.value="spell_ice_spike";select.dispatchEvent(new Event("change",{bubbles:true}));})()');
      assert.equal(await evaluate('duel21.s.adv.spell'),'spell_ice_spike');await close();
    }
    await map('Caverna');await until('!!duel21.initial');
    const init=await evaluate('duel21.initial');assert.equal(init.foeHP,114);assert.equal(init.floor,46);
    // O toque fixa o alvo e inicia a aproximação, ou o primeiro golpe se a arma já alcança.
    await until('document.querySelector("#place").textContent.includes("46")');await sleep(110);
    if(waitForGuard)await until('duel21.s.adv.clock>=duel21.s.adv.grace');
    const point=await evaluate('duel21.point()');
    await c('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});
    await c('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});
    if(kind==='magia'||kind==='gelo'){await press('a','KeyA');}
    let snapshot;
    for(let j=0;j<600;j++){
      const done=await evaluate('!!duel21.end');if(done)break;
      snapshot=await evaluate('duel21.read(duel21.s)');
      if(snapshot.selected!==init.target)throw Error('Toque marcou '+snapshot.selected+' em vez de '+init.target+' no '+name+' '+JSON.stringify(point));
      if(kind==='gelo'){
        if(snapshot.spark&&snapshot.distance<=224)await press('4','Digit4');
        else if(snapshot.spellReady&&snapshot.sight&&snapshot.mana>=20)await press('f','KeyF');
      }else if(kind==='magia'){
        if(snapshot.spark&&snapshot.distance<=224)await press('4','Digit4');
        else if(snapshot.nova&&snapshot.distance<=96)await press('f','KeyF');
      }else if(snapshot.ready&&await evaluate('Aventura.weaponTargetInReach(duel21.s,duel21.targetId)'))await press('x','KeyX');
      await sleep(100);
    }
    const result=await evaluate('({initial:duel21.initial,firstCommand:duel21.firstCommand,end:duel21.end,actions:duel21.actions,events:duel21.events})');
    assert.ok(result.end,'Tentativa excedeu o tempo');assert.equal(result.initial.scene,'cave');assert.deepEqual(errors,[]);
    write(name,{sha:sha(common),kind,repeat:i,...result});if(i===1)await capture('pos-correcoes/campanha-45-r21/comparacao/'+name);
    console.log(name,result.end.hp,result.end.foeHP,+(result.end.clock-init.clock).toFixed(2),result.actions.length);
  }
};
