'use strict';
const fs=require('node:fs'),path=require('node:path');
const root='prototipo/evidencia/pos-correcoes',output=path.join(root,'campanha-45-r18','chefes');

// Each isolated duel uses the actual cave generator, targeting, action, status and cooldown paths.
function runDuel(raw,index,family,seed,defend,limitSeconds){
  const ids=['enemy_draconic_elder','boss_vel_karaum','boss_cindrathel','boss_archivist_of_silence'];
  const s=Estado.carregar('campanha',{getItem:()=>raw}),a=s.adv,depth=index===0?100:101;
  s.scene='cave';a.floor=depth-1;a.world=seed;delete a.visited[a.run+'-'+depth];
  a.fragments=a.fragments.filter(id=>id!=='hope');a.carried=a.carried.filter(id=>id!=='hope');
  a.ending=null;a.branchDone=false;
  for(const id of ids)delete a.kills[id];
  a.gate=true;a.checkpoints.push(101);
  for(const id of ids.slice(1,index))a.kills[id]=1;
  a.right='weapon_'+family+'_meteoric';a.left=null;
  const initialIntegrity=a.weaponMax?.[a.right]||AventuraDados.weapons[a.right].durability;
  a.durability[a.right]=initialIntegrity;
  const rotation=defend==='rotacao-por-chefe';
  const routing=rotation||defend==='elder-rota';
  const caster=routing||defend==='conjurador'||defend==='conjurador-abastecido';
  if(caster){
    if(!a.ranks.magic_toxic_cloud)throw Error('O conjurador precisa do seu investimento conquistado');
    a.slots=['skill_magic_toxic_cloud'];a.spell='arcane_projectile';
    if(rotation){
      a.slots.push('skill_magic_lightning_chain','skill_magic_ice_bind','skill_magic_fire_spark');
      for(const id of a.slots){
        const node=Object.entries(AventuraDados.nodes).find(([,data])=>data.action===id);
        if(!node||!a.ranks[node[0]])throw Error('Habilidade não adquirida: '+id);
      }
    }
    s.bag={};s.pack=s.pack.map(()=>null);
    if(defend==='conjurador-abastecido'||routing)s.bag.item_consumable_potion_mp_small=2;
    Mochila.sync(s);
  }else{a.ranks={};a.slots=[];a.spell='spell_fireball';}
  a.worn={armor:'item_armor_medium_bromecian'};
  a.cooldowns={};a.barrier=0;a.guard=0;a.grace=a.clock;a.meals={};
  for(const k of ['zone','wardHits','spellBarrier','dot','confluence','fonteExposure','guard','conflict','coating','battleRhythm','fearUntil','chillUntil','kiteUntil','corruption','casting','lunarEncounter'])delete a[k];
  if(!caster)s.bag.item_ammo_arrow_wood=100;
  Aventura.act(s,index?'av:check:101':'av:down');
  if(a.floor!==depth)throw Error('Andar divergiu');
  const f=a.visited[a.run+'-'+depth],e=f.enemies.find(o=>o.type===ids[index]&&!o.sealed);
  if(!e||e.hp!==e.maxHp)throw Error('Chefe indisponível');
  for(const other of f.enemies)if(other!==e)other.sealed=true;
  f.trap=false;a.conflict=null;a.grace=a.clock;
  const w=1536*PisoCaverna.escala,h=1024*PisoCaverna.escala;
  const start=Array.from({length:32},(_,i)=>({x:e.x+Math.cos(i*Math.PI/16)*36/w,y:e.y+Math.sin(i*Math.PI/16)*36/h})).find(p=>PisoCaverna.clear(p.x,p.y,f.nodes)&&Aventura.sight(s,p,e));
  Object.assign(s,start);const limits=Aventura.limits(s);s.hp=limits.hp;s.energy=limits.energy;s.mana=limits.mana;
  const began=a.clock;e.next=began+(index>=2?2:0);a.target=e.id;
  const round=n=>+n.toFixed(2),events=[],phases=[e.phase],samples=[],dt=.05;
  let firstDamage=null,casts=0,blows=0,damageTaken=0,interrupted=0,guards=0,breaths=0,charged=0,dodges=0,potions=0;
  const navigation={nodes:f.nodes},castCounts={},vision={lost:0,recovered:0,routeSteps:0};
  let route=[],obscured=false;
  function castPower(command,id){
    const mana=s.mana;Aventura.act(s,command);
    if(s.mana<mana){casts++;castCounts[id]=(castCounts[id]||0)+1;}
  }
  const limit=Math.round(limitSeconds/dt);
  for(let tick=0;tick<limit&&!a.dead&&e.hp>0;tick++){
    const dx=(e.x-s.x)*w,dy=(e.y-s.y)*h,d=Math.hypot(dx,dy);
    const spacing=caster?145:30;
    const hidden=routing&&index===0&&!Aventura.sight(s,s,e);
    if(hidden){
      if(!obscured)vision.lost++;
      if(!obscured||!route.length||tick%20===0)route=Mundo.path(navigation,s,e,null,true);
      obscured=true;
      const next=route[0];
      if(next){
        const dist=Math.hypot((next.x-s.x)*w,(next.y-s.y)*h),part=dist?Math.min(1,110*dt/dist):1;
        PisoCaverna.move(s,s.x+(next.x-s.x)*part,s.y+(next.y-s.y)*part,f.nodes);
        if(part===1)route.shift();vision.routeSteps++;
      }
    }else if(d>spacing||caster&&d<spacing-10&&d>0){
      if(obscured){vision.recovered++;obscured=false;}
      const advance=Math.sign(d-spacing)*Math.min(Math.abs(d-spacing),110*dt);
      const to={x:s.x+dx/d*advance/w,y:s.y+dy/d*advance/h};
      if(!routing||index!==0||Aventura.sight(s,to,e))PisoCaverna.move(s,to.x,to.y,f.nodes);
    }else if(obscured){vision.recovered++;obscured=false;}
    const oldHp=e.hp,playerHp=s.hp,windup=e.pending,uses=e.uses||0;
    a.target=e.id;
    if(defend&&windup&&windup.at>=a.clock&&windup.at-a.clock<=.12&&!(a.guard>a.clock)){
      const energy=s.energy;
      if(caster&&!(a.cooldowns.dodge>a.clock)){
        a.heading=Math.abs(dx)>Math.abs(dy)?'down':'right';Aventura.act(s,'av:dodge');if(s.energy<energy)dodges++;
      }else{Aventura.act(s,'av:block');if(s.energy<energy)guards++;}
    }
    if(tick%5===0){
      if(family==='staff'){
        if(caster){
          if(s.mana<limits.mana*.45&&s.bag.item_consumable_potion_mp_small){
            const mp=s.mana;Mochila.act(s,'pack:food:item_consumable_potion_mp_small');if(s.mana>mp)potions++;
          }
          if(s.mana<limits.mana-6&&!windup){
            const mp=s.mana;Aventura.act(s,'av:breathe');if(s.mana>mp)breaths++;
          }
          if(!rotation)castPower('av:slot:0',a.slots[0]);
        }
        if(!rotation)castPower('av:magic',a.spell);
        else if(Aventura.sight(s,s,e)){
          const open=e.recoverUntil>a.clock||e.coreExposed>a.clock;
          const ice=index===0&&e.elderPhase===2;
          const prepared=ice?'spell_ice_spike':'arcane_projectile';
          if(a.spell!==prepared)Aventura.act(s,'av:spell:'+prepared);
          const useShock=index===1||index===0&&e.elderPhase===3&&f.enemies.some(o=>o!==e&&!o.sealed&&o.hp>0);
          if(useShock)castPower('av:slot:1',a.slots[1]);
          if(ice)castPower('av:slot:2',a.slots[2]);
          const saveForShock=useShock&&(index===0||!(e.recoverUntil>a.clock))&&(a.cooldowns[a.slots[1]]||0)-a.clock<=2&&s.mana<25;
          if(!saveForShock&&(index!==3||open||s.mana>limits.mana*.85)){
            if(index!==1&&!ice&&d<185)castPower('av:slot:0',a.slots[0]);
            if(!ice)castPower('av:slot:3',a.slots[3]);
            castPower('av:magic',a.spell);
          }
        }
      }
      const durability=a.durability[a.right];
      if(defend==='resposta'){
        if(s.energy<30&&!windup&&!a.charge){
          const energy=s.energy;Aventura.act(s,'av:breathe');if(s.energy>energy)breaths++;
        }
        if(a.charge){
          if(a.clock-a.charge.start>=1&&s.energy>=19&&(e.type!=='boss_archivist_of_silence'||e.recoverUntil>a.clock||e.coreExposed>a.clock)){
            Aventura.act(s,'av:release');if(a.durability[a.right]<durability)charged++;
          }
        }else if(s.energy>=19)Aventura.act(s,'av:charge');
      }else if(!caster)Aventura.act(s,'av:light');
      if(a.durability[a.right]<durability)blows++;
    }
    Aventura.tick(s,dt);
    const t=round(a.clock-began);
    if(e.hp<oldHp&&firstDamage===null)firstDamage=t;
    if((e.uses||0)>uses)events.push({release:windup?.id,phase:e.phase,t});
    if(windup&&!e.pending&&e.hp>0&&(e.uses||0)===uses)interrupted++;
    if(e.phase!==phases.at(-1))phases.push(e.phase);
    damageTaken+=Math.max(0,playerHp-s.hp);
    if(caster&&(tick+1)%600===0)samples.push({t,boss:e.hp,phase:e.phase,uses:e.uses||0,
      player:s.hp,mana:round(s.mana),distance:Math.round(Math.hypot((e.x-s.x)*w,(e.y-s.y)*h)),
      visible:Aventura.sight(s,s,e),otherLiving:f.enemies.filter(o=>o!==e&&!o.sealed&&o.hp>0).length});
  }
  return {boss:ids[index],family,seed,defend,guards,dodges,potions,level:s.level,initialLevel:JSON.parse(raw).level,maxHp:e.maxHp,limits,firstDamage,elapsed:round(a.clock-began),ttk:e.hp===0&&firstDamage!==null?round(a.clock-began-firstDamage):null,remainingHp:e.hp,dead:a.dead,damageTaken,casts,castCounts,vision,mirror:e.mirrorBuild,blows,charged,breaths,phases,actions:events,interrupted,initialIntegrity,finalIntegrity:a.durability[a.right],samples};
}
async function film({viewport,evaluate,click,label,record,until,press,sleep,assert,errors},raw){
  await viewport(768,600);
  await evaluate(`(()=>{
    const s=Estado.carregar('campanha',{getItem:()=>${JSON.stringify(raw)}});
    Aventura.preset(s,'av-101');s.intro=-1;s.tutorial=false;
    const a=s.adv,bodies=a.visited[a.run+'-101'].enemies,boss=bodies.find(e=>e.type==='boss_archivist_of_silence');
    for(const e of bodies)e.sealed=e!==boss;
    s.x=boss.x+.012;s.y=boss.y+.005;a.target=boss.id;a.right='weapon_sword_steel';a.durability[a.right]=100;
    boss.next=a.clock+2.3;a.grace=a.clock;s.hp=Aventura.limits(s).hp;s.energy=Aventura.limits(s).energy;
    Estado.salvar(s,'teste');
    const tick=Aventura.tick;Aventura.tick=(state,dt)=>{window.r18live=state;
      const v=tick(state,dt);window.r18boss=state.adv.visited[state.adv.run+'-101']?.enemies.find(e=>e.type==='boss_archivist_of_silence');return v;};
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('!!window.r18boss');
  const result=await evaluate('({hp:r18boss.hp,previous:r18boss.uses||0})');
  await record('pos-correcoes/campanha-45-r18/chefes/litania-em-combate',async()=>{
    await until("r18boss.pending?.id==='litany'");
    await until('r18boss.pending && r18boss.pending.at-r18live.adv.clock<.75');
    await press('Shift','ShiftLeft');
    await until('(r18boss.uses||0)>'+result.previous);await sleep(600);
    await press('q','KeyQ');await sleep(1850);
  },Infinity);
  Object.assign(result,await evaluate('({after:r18boss.hp,actions:r18boss.uses,phase:r18boss.phase,player:r18live.hp})'));
  assert.ok(result.actions>result.previous&&result.after<result.hp);assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(output,'litania-em-combate.json'),JSON.stringify(result,null,2));
}
async function manaInTown({evaluate,click,label,until,sleep,assert,errors}){
  await evaluate(`(()=>{
    const s=Estado.novo();Aventura.init(s);s.intro=-1;s.tutorial=false;s.scene='town';s.mana=0;
    s.adv.clock=0;s.adv.ranks.magic_quick_channel=3;Estado.salvar(s,'teste');
    const tick=Aventura.tick;Aventura.tick=(state,dt)=>{window.r18Mana=state;return tick(state,dt);};
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  const read=()=>evaluate("({scene:r18Mana.scene,clock:r18Mana.adv.clock,mana:r18Mana.mana,hud:Number(document.querySelector('#meter-mana b').textContent)})");
  await until("Number(document.querySelector('#meter-mana b')?.textContent)>=7");
  await click('#settings');const before=await read();
  await sleep(2200);const paused=await read();assert.deepEqual(paused,before);
  await label('Retomar jogo');await until('r18Mana.mana>='+String(before.mana+2));
  const after=await read();assert.equal(after.mana,after.hud);assert.equal(before.mana,before.hud);assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(output,'mana-no-vale.json'),JSON.stringify({before,paused,after},null,2)+'\n');
}
module.exports=async function(browser){
  const {evaluate,assert,errors}=browser;
  fs.mkdirSync(output,{recursive:true});
  const variant=process.env.PROTO_CHEFES_R18,caster=['apenas-magia','apenas-magia-longa','rotacao-por-chefe','elder-rota'].includes(variant);
  if(variant==='mana-no-vale')return manaInTown(browser);
  const raw=fs.readFileSync(path.join(root,caster?'campanha-45-r15':'campanha-45-r17','partida-final.json'),'utf8');
  if(variant==='filme')return film(browser,raw);
  await evaluate('window.r18BossRaw='+JSON.stringify(raw)+';void 0');
  const rows=[];
  const singlePolicy=['rotacao-por-chefe','elder-rota'].includes(variant);
  const policies=singlePolicy?[variant]:caster?['conjurador','conjurador-abastecido']:variant==='resposta'?['resposta']:[false,true];
  const families=caster?['staff']:['sword','bow','staff'];
  const indices=variant==='elder-rota'?[0]:[0,1,2,3];
  for(const seed of [1492271417,1377371928,1933287346])for(const index of indices)for(const family of families)for(const defend of policies){
    const limitSeconds=variant==='apenas-magia-longa'||singlePolicy?600:caster?300:120;
    const args=[index,family,seed,defend,limitSeconds].map(arg=>JSON.stringify(arg)).join(',');
    rows.push(await evaluate('('+runDuel.toString()+')(window.r18BossRaw,'+args+')'));
  }
  assert.equal(rows.length,3*indices.length*families.length*policies.length);
  assert.ok(rows.every(r=>r.initialLevel===63&&r.phases.length&&r.firstDamage!==null&&(caster?r.blows===0:r.blows>0)));
  assert.ok(rows.filter(r=>r.family==='staff').every(r=>r.casts>0));assert.deepEqual(errors,[]);
  assert.ok(rows.filter(r=>r.defend==='conjurador-abastecido'||singlePolicy).every(r=>r.potions===2));
  fs.writeFileSync(path.join(output,variant+'.json'),JSON.stringify(rows,null,2)+'\n');
  console.table(rows.filter(r=>r.seed===1492271417).map(r=>({boss:r.boss,arma:r.family,def:r.defend,TTK:r.ttk,acoes:r.actions.length,perda:r.damageTaken,KO:r.dead,restante:r.remainingHp})));
};
