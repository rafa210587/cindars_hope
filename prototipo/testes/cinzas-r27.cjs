'use strict';
const fs=require('node:fs'),path=require('node:path');
function prepare(raw,kind,move,reach,uses){
  const s=Estado.carregar('teste',{getItem:()=>raw}),a=s.adv,f=a.visited[a.run+'-'+a.floor];
  Aventura.view(s);
  for(const e of f.enemies.filter(o=>o.hp&&o.type===kind)){
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const p={x:e.x+dx*reach/3072,y:e.y+dy*reach/2048};
      if(!Aventura.sight(s,e,p))continue;
      if(move==='wardenBash'&&!Array.from({length:25},(_,i)=>i*4).every(n=>PisoCaverna.clear(p.x+dx*n/3072,p.y+dy*n/2048,f.nodes)))continue;
      const sign=[1,-1].find(side=>Array.from({length:15},(_,i)=>i*4).every(n=>
        PisoCaverna.clear(p.x+side*Math.abs(dy)*n/3072,p.y+side*Math.abs(dx)*n/2048,f.nodes)));
      if(!sign)continue;
      const key=dx?(sign>0?'s':'w'):(sign>0?'d':'a');
      for(const other of f.enemies)if(other!==e){
        if(move==='doomVerse'&&other.type===e.type&&other.pack===e.pack){other.distracted=a.clock+30;other.pending=null;}
        else other.sealed=true;
      }
      Object.assign(s,p);
      if(move==='riftPounce'||move==='phaseBackstab')a.heading=dx>0?'right':dx<0?'left':dy>0?'down':'up';
      if(move==='oathDrain'||move==='doomVerse')a.heading=dx>0?'left':dx<0?'right':dy>0?'up':'down';
      if(move==='blackstoneBurst'){e.hp=1;a.heading=dx>0?'left':dx<0?'right':dy>0?'up':'down';}
      delete e.pending;
      e.next=a.clock+(move==='blackstoneBurst'?30:move==='oathDrain'?2:1);
      e.uses=uses;
      a.target=e.id;
      Estado.salvar(s,'campanha');return {id:e.id,key,toward:dx>0?'a':dx<0?'d':dy>0?'w':'s',weaponReady:a.cooldowns.weapon||0,enemyHP:e.hp,floor:a.floor,run:a.run,hp:s.hp,corruption:a.corruption||0};
    }
  }
  throw Error('Sem ponto livre para o ensaio');
}
function observe(id,move){
  const tick=Aventura.tick,q=window.cinzas={events:[]},seen=new WeakSet();
  Aventura.tick=function(s,dt){
    const a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies.find(o=>o.id===id);
    const before={x:s.x,y:s.y,energy:s.energy,enemyHP:e.hp,wear:a.durability[a.right]};
    const result=tick(s,dt);
    q.last={enemyHP:e.hp,hp:s.hp,x:s.x,y:s.y,clock:a.clock,pending:e.pending,breathRestUntil:e.breathRestUntil,dot:a.dot?.status,corruption:a.corruption||0,shadowBlind:Math.max(0,(a.shadowBlindUntil||0)-a.clock),weakness:Math.max(0,(a.weaknessUntil||0)-a.clock),silenced:a.silenceUntil>a.clock};
    if(move==='sparkBreath'&&e.breathRestUntil>a.clock){
      q.breathHP??=before.enemyHP;
      if(q.breathHP>e.hp)q.counter??={damage:q.breathHP-e.hp,remaining:e.breathRestUntil-a.clock};
    }
    if(move==='blackstoneBurst'){
      const blast=a.visited[a.run+'-'+a.floor].blasts?.find(b=>b.id===id&&b.art===move);
      if(blast)q.target??={...blast};
    }
    if(e.pending?.id===move)q.target??={...e.pending};
    for(const ev of Aventura.effects(s))if(ev.actor===id&&!seen.has(ev)){
      seen.add(ev);q.events.push({kind:ev.kind,art:ev.art,amount:ev.amount,radius:ev.radiusPx,time:a.clock,displacement:Math.hypot((s.x-before.x)*3072,(s.y-before.y)*2048),stagger:Math.max(0,(a.staggerUntil||0)-a.clock),rootTime:Math.max(0,(a.rootUntil||0)-a.clock),fear:Math.max(0,(a.fearUntil||0)-a.clock),confusion:Math.max(0,(a.confusedUntil||0)-a.clock),dot:a.dot?.status,vigorChange:s.energy-before.energy,wearChange:(a.durability[a.right]||0)-(before.wear||0),healing:move==='oathDrain'?e.hp-before.enemyHP:undefined,returnSwing:ev.returnSwing});
    }
    return result;
  };
}
const trials={
    PROTO_ENCONTRAO_R36:['campanha-45-r36/encontrao','campanha-45-r35/apos-guardiao-188-80.json','enemy_drow_shadow_warden','wardenBash',38,1],
    PROTO_FAISCA_R39:['campanha-45-r39/faisca','campanha-45-r38/apos-guardiao-190-100.json','enemy_draconic_wyrmling','sparkBreath',50,1],
    PROTO_VERSO_R38:['campanha-45-r38/verso','campanha-45-r37/apos-guardiao-189-100.json','enemy_dread_choir','doomVerse',24,2],
    PROTO_HINO_R37:['campanha-45-r37/hino','campanha-45-r36/apos-guardiao-189-90.json','enemy_dread_chorister','dreadHymn',74,2],
    PROTO_PULSO_R37:['campanha-45-r37/pulso','campanha-45-r36/checkpoint-nivel-78.json','enemy_void_husk','huskPulse',74,1],
    PROTO_LAMENTO_R36:['campanha-45-r36/lamento','campanha-45-r35/apos-guardiao-188-80.json','enemy_ninrorin_echo_shade','echoWail',74,1],
    PROTO_ESTOURO_R35:['campanha-45-r35/estouro','campanha-45-r33/apos-guardiao-187-75.json','enemy_blackstone_thrall','blackstoneBurst',20,0],
    PROTO_PASSO_R35:['campanha-45-r35/passo','campanha-45-r34/checkpoint-nivel-75.json','enemy_ninrorin_phasewalker','phaseBackstab',60,1],
    PROTO_FENDA_R34:['campanha-45-r34/fenda','campanha-45-r33/partida-final.json','enemy_abyssal_riftstalker','riftPounce',60,1],
    PROTO_SOMBRA_R34:['campanha-45-r34/sombra','campanha-45-r33/partida-final.json','enemy_nyx_shade_elemental','shadeGrasp',38,1],
    PROTO_DRENO_R33:['campanha-45-r33/dreno','campanha-45-r32/apos-guardiao-185-70.json','enemy_oathless_shade','oathDrain',36,1],
    PROTO_SALVA_R33:['campanha-45-r33/salva','campanha-45-r31/apos-guardiao-183-80.json','enemy_void_spitter','corrosiveVolley',112,1],
    PROTO_SANGUESSUGA_R33:['campanha-45-r33/sanguessuga','campanha-45-r31/apos-guardiao-183-80.json','enemy_void_tick','voidLeech',24,1],
    PROTO_LITANIA_R32:['campanha-45-r32/litania','campanha-45-r31/apos-guardiao-183-90.json','enemy_ninrorin_void_acolyte','acolyteVoidLitany',112,1],
    PROTO_BOLT_R32:['campanha-45-r32/projetil','campanha-45-r31/apos-guardiao-183-90.json','enemy_ninrorin_void_acolyte','acolyteVoidBolt',112,0],
    PROTO_CEIFADOR_R31:['campanha-45-r31/ceifador','campanha-45-r30/partida-final.json','enemy_abyssal_void_reaver','reaverPhaseRend',52,1],
    PROTO_DANCA_R31:['campanha-45-r31/danca','campanha-45-r25/checkpoint-primeiro-nivel.json','enemy_drow_shadowblade','shadowDance',40,1],
    PROTO_TENTACULO_R31:['campanha-45-r31/tentaculo','campanha-45-r30/partida-final.json','enemy_abyssal_lurker','lurkerGrasp',88,1],
    PROTO_RASGO_R30:['campanha-45-r30/rasgo','campanha-45-r27/checkpoint-primeiro-92.json','enemy_reality_render','action_reality_render_special',52,1],
    PROTO_NINHADA_R29:['campanha-45-r29/ninhada','campanha-45-r28/checkpoint-andar-100.json','enemy_corrupted_draconic_spawn','toxicBroodBreath',52,1],
    PROTO_FERRAO_R28:['campanha-45-r28/ferrao','campanha-45-r27/checkpoint-primeiro-98.json','enemy_blackstone_wyvern','wyvernBarbedSting'],
    PROTO_SOPRO_R28:['campanha-45-r28/sopro','campanha-45-r27/checkpoint-primeiro-100.json','enemy_draconic_void_wyrm','voidWyrmBreathBeam'],
    PROTO_CINZAS_R27:['campanha-45-r27/cinzas','campanha-45-r26/checkpoint-primeiro-91.json','enemy_draconic_ashspitter','action_draconic_ashspitter_ember_cloud']
  };
const requestedTrial=()=>Object.keys(trials).find(key=>process.env[key]);
module.exports=async({c,load,evaluate,click,press,walk,sleep,until,record,assert,errors})=>{
  const base=path.join(__dirname,'../evidencia/pos-correcoes');
  const [trialFolder,checkpoint,species,move,reach=52,uses=2]=trials[requestedTrial()];
  const mobile=process.env.PROTO_TOQUE_AREA;
  if(mobile){
    const [width,height]=mobile.split('x').map(Number);
    await c('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
    await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  }
  const folder=mobile?trialFolder+'/toque-'+mobile:trialFolder;
  fs.mkdirSync(path.join(base,folder),{recursive:true});
  const raw=fs.readFileSync(path.join(base,checkpoint),'utf8'),rows=[];
  for(const response of (move==='doomVerse'&&!mobile?['parado','lateral','interromper']:move==='sparkBreath'&&!mobile?['parado','lateral','contra-ataque']:['parado','lateral'])){
    await load();const config=await evaluate('('+prepare.toString()+')('+JSON.stringify(raw)+','+JSON.stringify(species)+','+JSON.stringify(move)+','+reach+','+uses+')');
    await load();await evaluate('('+observe.toString()+')('+JSON.stringify(config.id)+','+JSON.stringify(move)+')');await click('#start');await until('!!cinzas.last');
    const clip=await evaluate('(()=>{const r=document.querySelector("#world").getBoundingClientRect();return {x:Math.round(r.x+r.width/2-212),y:Math.round(r.y+r.height/2-150),width:424,height:300};})()');
    const play=async()=>{
      if(move==='oathDrain'||move==='blackstoneBurst'){
        await until('cinzas.last.clock>='+config.weaponReady);await press('x','KeyX');await until('cinzas.last.enemyHP<'+config.enemyHP);
      }
      await until('!!cinzas.target');
      if(response==='interromper'){
        await press('x','KeyX');await until('cinzas.last.enemyHP<'+config.enemyHP);
        await until('cinzas.last.clock>cinzas.target.at+.2');return;
      }
      if(response==='lateral'&&mobile){
        const axis={a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]}[config.key];
        const stick=await evaluate('(()=>{const r=document.querySelector("#moveStick").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,r:r.width*.35}})()');
        assert.ok(stick.r>0);
        const point={id:1,x:stick.x+axis[0]*stick.r,y:stick.y+axis[1]*stick.r};
        await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
        await sleep(680);
        await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      }else if(response==='lateral'||response==='contra-ataque')await walk(config.key,['blackstoneBurst','echoWail','dreadHymn','huskPulse','doomVerse'].includes(move)?680:move==='corrosiveVolley'?550:360);
      await until('cinzas.events.some(e=>e.art==='+JSON.stringify(move)+'&&e.kind==="release")');
      if(response==='contra-ataque'){
        await walk({w:'s',s:'w',a:'d',d:'a'}[config.key],350);await walk(config.toward,160);
        await press('x','KeyX');await until('!!cinzas.counter');
      }
      await sleep(move==='shadowDance'?1100:600);
    };
    if(mobile)await play();else await record('pos-correcoes/'+folder+'/'+response,play,Infinity,clip);
    const trial=await evaluate('cinzas'),hits=trial.events.filter(e=>e.kind==='impact'&&e.art===move);
    rows.push({response,config,...trial});
    fs.writeFileSync(path.join(base,folder,'navegador.json'),JSON.stringify(rows,null,2));
    assert.equal(hits.length,response==='parado'?(move==='shadowDance'?3:1):0);
    if(move==='sparkBreath'){
      assert.equal(trial.target.conePx,64);
      const release=trial.events.find(event=>event.art===move&&event.kind==='release');
      assert.equal(trial.last.breathRestUntil-release.time,2);
    }else if(move==='doomVerse'){
      assert.equal(trial.target.duration,2);assert.equal(trial.target.voices.length,3);
      assert.equal(trial.last.corruption-config.corruption,response==='parado'?1:0);
      if(response==='interromper'){
        assert.ok(trial.events.some(ev=>ev.art===move&&ev.kind==='deflect'));
        assert.ok(!trial.events.some(ev=>ev.art===move&&ev.kind==='release'));
      }
    }else if(move==='dreadHymn'||move==='huskPulse'){
      assert.equal(trial.target.radiusPx,80);
      if(move==='dreadHymn')assert.equal(await evaluate('document.querySelector(".vitals").classList.contains("under-fear")'),response==='parado');
      else assert.equal(trial.last.corruption-config.corruption,response==='parado'?1:0);
    }else if(move==='wardenBash'){
      assert.equal(trial.target.conePx,48);
      if(hits.length){assert.ok(hits[0].stagger>0);assert.ok(hits[0].displacement>0&&hits[0].displacement<=96.01);}
    }else if(move==='echoWail'){
      assert.equal(trial.target.radiusPx,80);
      if(hits.length)assert.ok(hits[0].fear>0&&hits[0].fear<=2.0001);
    }else if(move==='blackstoneBurst'){
      assert.equal(trial.last.enemyHP,0);assert.equal(trial.target.radiusPx,48);
      assert.equal(trial.last.corruption-config.corruption,response==='parado'?1:0);
    }else if(move==='phaseBackstab'){
      assert.equal(trial.target.flank,true);assert.equal(trial.target.radiusPx,32);
      if(hits.length)assert.ok(hits[0].amount>0);
    }else if(move==='riftPounce'){
      assert.equal(trial.target.flank,true);assert.equal(trial.target.radiusPx,32);
      if(hits.length)assert.equal(hits[0].dot,'status_bleed');
    }else if(move==='shadeGrasp'){
      assert.equal(trial.last.shadowBlind>0,response==='parado');
    }else if(move==='oathDrain'){
      if(hits.length){assert.ok(hits[0].amount>0);assert.equal(hits[0].healing,Math.round(hits[0].amount*.5));}
    }else if(move==='voidLeech'){
      if(hits.length){assert.ok(hits[0].vigorChange<=-9.5);assert.ok(hits[0].wearChange<0);}
    }else if(move==='corrosiveVolley'){
      assert.equal(trial.target.volley.length,3);if(hits.length)assert.ok(hits[0].wearChange<0);
    }else if(move==='acolyteVoidLitany'){
      assert.equal(trial.target.radiusPx,32);assert.equal(trial.last.weakness>0,response==='parado');
    }else if(move==='acolyteVoidBolt'){
      assert.equal(trial.target.form,1);assert.equal(trial.last.weakness,0);
    }else if(move==='reaverPhaseRend'){
      assert.equal(trial.target.chargeWidth,16);if(hits.length)assert.equal(hits[0].confusion,2);
    }else if(move==='shadowDance'){
      if(hits.length){
        assert.deepEqual(hits.map(hit=>hit.returnSwing),[false,true,false]);
        assert.notEqual(hits[0].dot,'status_bleed');assert.notEqual(hits[1].dot,'status_bleed');assert.equal(hits[2].dot,'status_bleed');
      }
    }else if(move==='lurkerGrasp'){
      assert.equal(trial.target.beamWidth,12);
      if(hits.length){assert.ok(hits[0].displacement>0&&hits[0].displacement<=64.01);assert.ok(hits[0].rootTime>0);}
    }else if(move==='voidWyrmBreathBeam'){
      assert.equal(trial.target.beamWidth,12);assert.equal(trial.last.corruption-config.corruption,response==='parado'?1:0);
    }else if(move==='action_reality_render_special'){
      assert.equal(trial.target.chargeWidth,16);assert.equal(trial.last.silenced,response==='parado');
      assert.equal(await evaluate('document.querySelector("[data-touch-action=magic]").disabled'),response==='parado');
    }else if(move==='toxicBroodBreath')assert.equal(trial.target.conePx,64);
    else assert.equal(trial.target.radiusPx,24);
    assert.deepEqual(errors,[]);
  }
};
module.exports.requestedTrial=requestedTrial;
