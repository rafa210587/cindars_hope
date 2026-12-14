'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {make,source,trace}=require('./minis-r23.cjs'),mage=require('./maga-r23.cjs');
const trainingPlans={
  melee:{melee_iron_grip:4,melee_guarded_stance:2,melee_dual_wield_flow:1,'melee.avanco_aco':3,melee_whirl_cut:3,'melee.grito_desafio':3,melee_two_handed_momentum:1,melee_battle_dash:1,'melee.investida_quebra_guarda':1},
  magic:{magic_mana_well:4,magic_arcane_edge:4,magic_fire_spark:4,magic_quick_channel:2},
  ranged:{ranged_steady_hand:2,ranged_marked_prey:1,ranged_long_sight:1}
};
const bindings=['skill_melee_avanco_aco','skill_melee_investida_quebra_guarda','skill_melee_whirl_cut','skill_melee_grito_desafio'];
module.exports=async tools=>{
  const {mode,dir,prepare,c,load,evaluate,click,press,walk,until,sleep,errors}=tools;
  const file=path.join(dir,'formacao-comprada.json');
  if(mode==='espada-preparo'){
    await mage({...tools,trainingPlans,bindings,mode:'formacao',afterTraining:async raw=>{
      const invested=await prepare(raw,{strength:31,dexterity:32},'especialista-espada');fs.writeFileSync(file,invested);
    }});return;
  }
  const expert=mode!=='espada-controle',reserve=mode==='espada-reserva',raw=expert?fs.readFileSync(file,'utf8'):await prepare(source,{strength:31,dexterity:32},'controle-espada');
  const result=[];
  for(const floor of [68,70]){
    await load();
    const cfg=await evaluate('(()=>{const {s,e,f}=('+make.toString()+')('+[raw,floor,'espada'].map(JSON.stringify).join(',')+');Estado.salvar(s,"campanha");return {id:e.id,population:f.enemies.length,place:[s.x,s.y],enemyPlace:[e.x,e.y],gear:s.adv.right,left:s.adv.left,worn:s.adv.worn,ranks:s.adv.ranks,attributes:s.adv.attributes,sheet:Object.fromEntries(Aventura.stats(s).map(r=>[r.id,r.value]))}})()');
    await load();await evaluate('('+trace.toString()+')('+JSON.stringify(cfg.id)+',true,36)');await click('#start');await until('!!mini23.last');
    const inputs=[];let lastDefense=-2,guards=0,dodges=0;
    for(let i=0;i<320;i++){
      const v=await evaluate('(()=>{const s=mini23.hero,a=s.adv,r=mini23.last,threat=a.visited[a.run+"-"+a.floor].enemies.filter(x=>x.hp&&x.pending&&Math.hypot((s.x-x.x)*3072,(s.y-x.y)*2048)<160).sort((l,r)=>l.pending.at-r.pending.at)[0];return {...r,done:mini23.done,threat:threat&&{id:threat.pending.id,remaining:threat.pending.at-a.clock},guarding:Aventura.guardActive(s),dodgeReady:(a.cooldowns.dodge||0)<=a.clock,weaponReady:(a.cooldowns.weapon||0)<=a.clock,slots:a.slots,guardTo:a.guard,blockFactor:Aventura.stats(s).find(r=>r.id==="blockReduction").value};})()');
      if(v.done)break;
      const remaining=v.threat?.remaining,danger=remaining!=null&&remaining<.32&&v.clock-lastDefense>.45;
      const toward=Math.abs(v.dx)>Math.abs(v.dy)?v.dx>0?'d':'a':v.dy>0?'s':'w';
      if(danger&&v.vigor>=7){
        lastDefense=v.clock;
        if(++guards%2===0&&v.dodgeReady){
          await walk(v.escape,35);await press(' ','Space');dodges++;inputs.push({clock:v.clock,key:'Space',threat:v.threat,energy:v.vigor});
        }else{
          await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Shift',code:'ShiftLeft',modifiers:8});
          await sleep(Math.min(420,Math.max(120,remaining*1000+90)));
          const active=await evaluate('Aventura.guardActive(mini23.hero)');
          await c('Input.dispatchKeyEvent',{type:'keyUp',key:'Shift',code:'ShiftLeft'});
          inputs.push({clock:v.clock,key:'Shift',active,threat:v.threat,energy:v.vigor});
        }
        continue;
      }
      if(v.distance>37){
        if(expert&&v.slotReady[0]&&v.distance<=110&&v.vigor>=40&&(!reserve||v.distance>85)){
          await walk(toward,28);await press('1','Digit1');inputs.push({clock:v.clock,key:'1',distance:v.distance,energy:v.vigor});
        }else{await walk(i%6===5?v.escape:toward,105);inputs.push({clock:v.clock,key:toward,distance:v.distance});}
      }else if(v.weaponReady&&v.vigor>=12){
        const key=v.vigor>=35?'q':'x';await press(key,key==='q'?'KeyQ':'KeyX');inputs.push({clock:v.clock,key,distance:v.distance,energy:v.vigor});
      }else if(expert&&v.slotReady[1]&&v.vigor>=48&&(!reserve||v.threat?.id.includes('guard'))){
        await press('2','Digit2');inputs.push({clock:v.clock,key:'2',energy:v.vigor});
      }
      await sleep(60);
    }
    const log=await evaluate('({first:mini23.first,last:{...mini23.last,hp:mini23.hero.hp,dead:mini23.hero.adv.dead},events:mini23.events,rows:mini23.rows})');
    result.push({floor,cfg,inputs,...log});fs.writeFileSync(path.join(dir,mode+'.json'),JSON.stringify(result,null,2));
    console.log(floor,cfg.gear,log.last.hp,log.last.foe,(log.last.clock-log.first.clock).toFixed(2),guards,dodges);
  }
  assert.deepEqual(errors,[]);
};
